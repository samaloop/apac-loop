// Google Tag Manager, which loads Google Analytics (G-HWW2KSZXKL) from its own
// settings. Browser only. Nothing loads or is stored until the visitor accepts
// the cookie notice, and only on the live domain, so local work isn't counted.
import { getPricingTier, orderSubtotalSGD, ticketCategoryLabel, ticketPriceFor } from "@/app/data/pricing";

const GTM_ID = "GTM-MGHH62DP";
const LIVE_HOSTS = ["apacconference2027.com", "www.apacconference2027.com"];
const CONSENT_KEY = "cookie-consent";
const PURCHASE_KEY = "pending-purchase";
// Xendit invoices last at most 24 hours; an older saved purchase is stale.
const PURCHASE_MAX_AGE_MS = 24 * 60 * 60 * 1000;

export type CookieChoice = "accepted" | "declined";

declare global {
  interface Window {
    dataLayer?: unknown[];
  }
}

// ---- The visitor's choice ------------------------------------------------

const listeners = new Set<() => void>();
// Holds the choice when the browser blocks storage.
let memoryChoice: CookieChoice | null = null;

export function readCookieChoice(): CookieChoice | null {
  try {
    const stored = localStorage.getItem(CONSENT_KEY);
    if (stored === "accepted" || stored === "declined") return stored;
  } catch {
    // Storage blocked.
  }
  return memoryChoice;
}

export function subscribeCookieChoice(listener: () => void) {
  listeners.add(listener);
  return () => {
    listeners.delete(listener);
  };
}

export function saveCookieChoice(choice: CookieChoice | null) {
  memoryChoice = choice;
  try {
    if (choice) localStorage.setItem(CONSENT_KEY, choice);
    else localStorage.removeItem(CONSENT_KEY);
    if (choice === "declined") localStorage.removeItem(PURCHASE_KEY);
  } catch {
    // Storage blocked: the choice lasts for this page only.
  }
  listeners.forEach((listener) => listener());
}

// Removes Google's cookies after a visitor changes their mind.
export function clearAnalyticsCookies() {
  const domain = location.hostname.replace(/^www\./, "");
  for (const cookie of document.cookie.split("; ")) {
    const name = cookie.split("=")[0];
    if (!name.startsWith("_ga")) continue;
    document.cookie = `${name}=; Max-Age=0; path=/`;
    document.cookie = `${name}=; Max-Age=0; path=/; domain=.${domain}`;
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

export function analyticsLoaded() {
  return loaded;
}

// Loads the container once. Returns false when tracking isn't allowed.
export function loadAnalytics(): boolean {
  if (loaded) return true;
  if (!LIVE_HOSTS.includes(location.hostname)) return false;
  if (location.pathname.startsWith("/admin")) return false;
  if (readCookieChoice() !== "accepted") return false;
  loaded = true;

  window.dataLayer = window.dataLayer ?? [];
  // Visit statistics only: no ad cookies, and no use of the emails and phone
  // numbers typed into the registration form. Change this (and the cookie
  // notice) before running ad retargeting.
  gtag("consent", "default", {
    analytics_storage: "granted",
    ad_storage: "denied",
    ad_user_data: "denied",
    ad_personalization: "denied",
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
