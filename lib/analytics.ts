// Google Tag Manager, which loads Google Analytics (G-HWW2KSZXKL) and, once added
// there, Google Ads tags from its own
// settings. Browser only. Loads on the live domain only, so local work isn't
// counted, and never on the staff pages (/admin).
import { getPricingTier, orderSubtotalSGD, ticketCategoryLabel, ticketPriceFor } from "@/app/data/pricing";

const GTM_ID = "GTM-MGHH62DP";
const LIVE_HOSTS = ["apacconference2027.com", "www.apacconference2027.com"];
const PURCHASE_KEY = "pending-purchase";
// EEA, UK and Switzerland (ISO 3166-1 codes): ads stay off for visitors here.
const CONSENT_REQUIRED_REGIONS = [
  "AT", "BE", "BG", "HR", "CY", "CZ", "DK", "EE", "FI", "FR", "DE", "GR", "HU", "IE", "IT", "LV", "LT",
  "LU", "MT", "NL", "PL", "PT", "RO", "SK", "SI", "ES", "SE", "IS", "LI", "NO", "GB", "CH",
];
// Xendit invoices last at most 24 hours; an older saved purchase is stale.
const PURCHASE_MAX_AGE_MS = 24 * 60 * 60 * 1000;

declare global {
  interface Window {
    dataLayer?: unknown[];
  }
}

// ---- Loading -------------------------------------------------------------

let loaded = false;

// Google only reads its commands as an `arguments` object, not an array.
function gtag(..._args: unknown[]) {
  void _args;
  // eslint-disable-next-line prefer-rest-params
  window.dataLayer!.push(arguments);
}

// Loads the container once. Returns false where tracking is off.
export function loadAnalytics(): boolean {
  if (loaded) return true;
  if (!LIVE_HOSTS.includes(location.hostname)) return false;
  if (location.pathname.startsWith("/admin")) return false;
  loaded = true;

  window.dataLayer = window.dataLayer ?? [];
  // Google Ads measurement (which ad led to a registration) and remarketing
  // audiences are on. Visitors from the EEA, UK and Switzerland, where ad
  // cookies need opt-in consent and the site shows no consent banner, keep ads
  // off: the more specific region rule below wins for them. The emails and
  // phone numbers typed into the registration form are never sent to Google.
  // The Privacy Notice must mention Google Analytics and Google Ads cookies.
  gtag("consent", "default", {
    analytics_storage: "granted",
    ad_storage: "granted",
    ad_user_data: "granted",
    ad_personalization: "granted",
  });
  gtag("consent", "default", {
    analytics_storage: "granted",
    ad_storage: "denied",
    ad_user_data: "denied",
    ad_personalization: "denied",
    region: CONSENT_REQUIRED_REGIONS,
  });
  gtag("js", new Date());
  window.dataLayer.push({ "gtm.start": Date.now(), event: "gtm.js" });

  const script = document.createElement("script");
  script.async = true;
  script.src = `https://www.googletagmanager.com/gtm.js?id=${GTM_ID}`;
  document.head.appendChild(script);
  return true;
}

// ---- Ticket events -------------------------------------------------------

type TrackedTicket = { ticketType?: string; isMember?: boolean };

// Ticket types and prices only: never names, emails or phone numbers.
function orderDetails(tickets: TrackedTicket[]) {
  const { ticketType = "", isMember = false } = tickets[0] ?? {};
  const tier = getPricingTier(ticketType);
  return {
    currency: "SGD",
    value: orderSubtotalSGD(tickets),
    items: [
      {
        item_id: tier?.sku ?? ticketType,
        item_name: ticketCategoryLabel(ticketType, isMember, tickets.length),
        price: tier ? ticketPriceFor(tier, isMember, tickets.length) : 0,
        quantity: tickets.length,
      },
    ],
  };
}

// The buyer is going to pay. The order is also saved in this browser, so the
// success page can report it after Xendit's payment page sends them back.
export function trackCheckout(provider: "paypal" | "xendit", transactionId: string, tickets: TrackedTicket[]) {
  if (!loadAnalytics()) return;
  const details = orderDetails(tickets);
  gtag("event", "begin_checkout", { ...details, payment_type: provider });
  try {
    localStorage.setItem(
      PURCHASE_KEY,
      JSON.stringify({ savedAt: Date.now(), purchase: { ...details, transaction_id: transactionId, payment_type: provider } })
    );
  } catch {
    // Storage blocked: the sale just isn't reported to Analytics.
  }
}

// On the success page. Reads the saved order once, so a refresh isn't counted.
export function trackPurchase() {
  if (!loadAnalytics()) return;
  try {
    const raw = localStorage.getItem(PURCHASE_KEY);
    localStorage.removeItem(PURCHASE_KEY);
    if (!raw) return;
    const { savedAt, purchase } = JSON.parse(raw) as { savedAt: number; purchase: object };
    if (Date.now() - savedAt < PURCHASE_MAX_AGE_MS) gtag("event", "purchase", purchase);
  } catch {
    // Storage blocked or unreadable.
  }
}
