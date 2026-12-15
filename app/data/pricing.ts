// Ticket pricing, from the Website Editorial Master (Registration & payment).
// Prices are in SGD: the source of truth, shown everywhere and charged by
// PayPal as is; the Indonesian Xendit account bills the IDR equivalent.
// Every page and every payment route prices tickets through this file.

export type PricingTier = {
  id: string;
  name: string;
  // Short line under the name, e.g. "Best value".
  tagline: string;
  // First and last sale day, inclusive, in Bali time (WITA, UTC+8).
  startDate: string;
  endDate: string;
  memberPrice: number;
  nonMemberPrice: number;
  // Group Pass price per person; unset when no group rate is offered in this
  // period (a group then pays the non-member price, which is lower anyway).
  groupPricePerPerson?: number;
  sku: string;
};

export const pricingTiers: PricingTier[] = [
  {
    id: "super-early-bird",
    name: "Super Early Bird",
    tagline: "Best value",
    startDate: "2026-12-17",
    endDate: "2027-01-31",
    memberPrice: 495,
    nonMemberPrice: 595,
    sku: "APAC-SEB-2027",
  },
  {
    id: "early-bird",
    name: "Early Bird",
    tagline: "Plan ahead and save",
    startDate: "2027-02-01",
    endDate: "2027-05-31",
    memberPrice: 580,
    nonMemberPrice: 665,
    groupPricePerPerson: 605,
    sku: "APAC-EB-2027",
  },
  {
    id: "regular",
    name: "Regular",
    tagline: "Last chance for Bali",
    startDate: "2027-06-01",
    endDate: "2027-09-15",
    memberPrice: 630,
    nonMemberPrice: 735,
    groupPricePerPerson: 660,
    sku: "APAC-RG-2027",
  },
];

// Group Pass: exactly 3 people on one order. Larger groups contact the team.
export const GROUP_MIN_SIZE = 3;
export const GROUP_MAX_SIZE = 3;

// What every pass includes (editorial master).
export const ticketInclusions = [
  "Full access to the two-day onsite conference",
  "Keynotes and parallel breakout sessions",
  "Experiential learning and thematic conversations",
  "Networking opportunities",
  "Conference Kit",
  "Conference lunches and refreshments",
  "APAC Cultural Dinner on 22 September 2027",
  "Applicable Indonesian taxes",
];

const BALI_OFFSET = "+08:00";
const startOf = (tier: PricingTier) => Date.parse(`${tier.startDate}T00:00:00${BALI_OFFSET}`);
const endOf = (tier: PricingTier) => Date.parse(`${tier.endDate}T23:59:59${BALI_OFFSET}`);

// Where today falls against the whole sale period (first tier's start to last
// tier's end). Nothing can be bought outside it, even with registration on.
export function salesPeriod(now: Date = new Date()): "before" | "open" | "after" {
  if (now.getTime() < startOf(pricingTiers[0])) return "before";
  return now.getTime() > endOf(pricingTiers[pricingTiers.length - 1]) ? "after" : "open";
}

export type TierStatus = "ended" | "on-sale" | "next" | "upcoming";

// The tier being sold now: the first one that hasn't ended. Before the first
// sale date this is still the first tier (sold once registration opens).
export function currentTier(now: Date = new Date()): PricingTier {
  return pricingTiers.find((tier) => endOf(tier) >= now.getTime()) ?? pricingTiers[pricingTiers.length - 1];
}

// Grace after a sale period ends: a payment started before the switch can
// still finish at that price for this long (PayPal capture, Xendit invoice).
export const PRICE_SWITCH_GRACE_SECONDS = 15 * 60;

// Seconds until `tier` stops being sold, plus the grace period; 0 once over.
export function secondsUntilPriceEnds(tier: PricingTier, now: Date = new Date()): number {
  return Math.max(0, Math.floor((endOf(tier) - now.getTime()) / 1000) + PRICE_SWITCH_GRACE_SECONDS);
}

// True while a ticket of this tier may still be paid for: it is on sale now,
// or it ended less than the grace period ago.
export function isTierStillPayable(ticketType: string, now: Date = new Date()): boolean {
  const tier = getPricingTier(ticketType);
  if (!tier) return false;
  return tier.id === currentTier(now).id || (endOf(tier) < now.getTime() && secondsUntilPriceEnds(tier, now) > 0);
}

export function tierStatus(tier: PricingTier, now: Date = new Date()): TierStatus {
  const t = now.getTime();
  if (endOf(tier) < t) return "ended";
  if (tier.id === currentTier(now).id) return startOf(tier) <= t ? "on-sale" : "next";
  return "upcoming";
}

// "17 Dec 2026 – 31 Jan 2027"
export function tierDateRange(tier: PricingTier): string {
  const fmt = (iso: string) =>
    new Date(`${iso}T12:00:00${BALI_OFFSET}`).toLocaleDateString("en-GB", {
      day: "numeric",
      month: "short",
      year: "numeric",
      timeZone: "Asia/Makassar",
    });
  return `${fmt(tier.startDate)} – ${fmt(tier.endDate)}`;
}

export function getPricingTier(id: string): PricingTier | undefined {
  return pricingTiers.find((tier) => tier.id === id);
}

// Price per person for one ticket in an order of `orderSize` tickets.
// Member tickets need a confirmed APAC membership (lib/apac.ts); an order of
// GROUP_MIN_SIZE or more non-member tickets gets the Group Pass rate.
export function ticketPriceFor(tier: PricingTier, isMember: boolean, orderSize: number): number {
  if (isMember) return tier.memberPrice;
  if (orderSize >= GROUP_MIN_SIZE && tier.groupPricePerPerson) return tier.groupPricePerPerson;
  return tier.nonMemberPrice;
}

// Ticket category for emails and receipts, e.g. "Early Bird · Group Pass".
export function ticketCategoryLabel(ticketType: string, isMember: boolean, orderSize: number): string {
  const tier = getPricingTier(ticketType);
  const kind = isMember
    ? "APAC Member"
    : orderSize >= GROUP_MIN_SIZE && tier?.groupPricePerPerson
      ? "Group Pass"
      : "Non-Member";
  return `${tier?.name ?? ticketType} · ${kind}`;
}

// SGD subtotal for an order. Used by the registration
// form and every payment route, so what's shown is what's charged.
export function orderSubtotalSGD(tickets: { ticketType?: string; isMember?: boolean }[]): number {
  return tickets.reduce((sum, ticket) => {
    const tier = getPricingTier(ticket.ticketType ?? "");
    return tier ? sum + ticketPriceFor(tier, Boolean(ticket.isMember), tickets.length) : sum;
  }, 0);
}

// Tier prices are stored in SGD (the source of truth and the headline price).
// PayPal is charged in SGD directly; the Indonesian Xendit account can only
// charge IDR, so the SGD price is converted with the daily ECB rate fetched in
// lib/fx.ts. This fallback is used only when that fetch fails and no good
// rate is cached yet — update it by hand now and then.
export const SGD_TO_IDR_FALLBACK = 14250; // 1 SGD ≈ 14,250 IDR (Nov 2026)

// SGD → IDR: the whole-Rupiah amount Xendit is actually charged.
export function sgdToIDR(sgdAmount: number, rate: number): number {
  return Math.round(sgdAmount * rate);
}

// The headline price, shown everywhere the main price appears.
export function formatSGD(sgdAmount: number): string {
  return `S$ ${Math.round(sgdAmount).toLocaleString("en-SG")}`;
}
