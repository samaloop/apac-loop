// Search and link-preview settings shared by every public page: the site's
// main address, the share image, per-page metadata and the Event data Google
// reads for event listings. When adding a page, use pageMetadata() and add the
// page to app/sitemap.ts.
import type { Metadata } from "next";
import { event } from "./event";
import { venue } from "./venue";
import { speakers } from "./speakers";
import { pricingTiers, tierStatus } from "./pricing";

// The main address. www and other hosts point search engines here (canonical).
export const SITE_URL = "https://apacconference2027.com";
export const SITE_NAME = event.tagline; // "APAC Coaching Conference 2027"

// 1200×630 share image (the homepage hero), shown when a link is shared on
// WhatsApp, LinkedIn, Facebook, X…
export const SHARE_IMAGE = {
  url: "/images/og-image.jpg",
  width: 1200,
  height: 630,
  alt: `${SITE_NAME}: ${event.name}. ${event.date}, ${venue.name}, Bali, Indonesia`,
};

type PageSeo = {
  // Path of the page, e.g. "/about".
  path: string;
  // Short page title; " | APAC Coaching Conference 2027" is added by the layout.
  title: string;
  description: string;
  // Defaults to the share image.
  image?: { url: string; width: number; height: number; alt: string };
  // Pages that shouldn't appear in search results.
  noIndex?: boolean;
};

export function pageMetadata({ path, title, description, image = SHARE_IMAGE, noIndex = false }: PageSeo): Metadata {
  const fullTitle = path === "/" ? title : `${title} | ${SITE_NAME}`;
  return {
    title: path === "/" ? { absolute: title } : title,
    description,
    alternates: { canonical: path },
    openGraph: {
      type: "website",
      siteName: SITE_NAME,
      locale: "en_US",
      url: path,
      title: fullTitle,
      description,
      images: [image],
    },
    twitter: { card: "summary_large_image", title: fullTitle, description, images: [image.url] },
    ...(noIndex ? { robots: { index: false, follow: true } } : {}),
  };
}

// schema.org Event for the homepage (Google event listings). Prices come from
// app/data/pricing.ts, so they stay in step with the price table; ended sale
// periods are left out.
export function eventJsonLd(now: Date = new Date()) {
  const offers = pricingTiers
    .filter((tier) => tierStatus(tier, now) !== "ended")
    .flatMap((tier) =>
      [
        { label: "APAC Member", price: tier.memberPrice },
        { label: "Non-Member", price: tier.nonMemberPrice },
        ...(tier.groupPricePerPerson ? [{ label: "Group Pass (per person)", price: tier.groupPricePerPerson }] : []),
      ].map((option) => ({
        "@type": "Offer",
        name: `${tier.name} · ${option.label}`,
        price: option.price,
        priceCurrency: "SGD",
        availability: "https://schema.org/InStock",
        validFrom: `${tier.startDate}T00:00:00+08:00`,
        validThrough: `${tier.endDate}T23:59:59+08:00`,
        url: `${SITE_URL}/register`,
      }))
    );

  return {
    "@context": "https://schema.org",
    "@type": "Event",
    name: `${SITE_NAME}: ${event.name}`,
    description:
      "Two days of keynotes, breakout sessions, experiential learning and the APAC Cultural Dinner for coaches, leaders and changemakers from across Asia Pacific.",
    startDate: event.startsAt,
    endDate: "2027-09-23",
    eventStatus: "https://schema.org/EventScheduled",
    eventAttendanceMode: "https://schema.org/OfflineEventAttendanceMode",
    url: SITE_URL,
    image: [`${SITE_URL}${SHARE_IMAGE.url}`, `${SITE_URL}/images/design/venue-pool-sunset.webp`],
    location: {
      "@type": "Place",
      name: venue.name,
      address: {
        "@type": "PostalAddress",
        streetAddress: "Jl. Kartika Plaza",
        addressLocality: "Kuta",
        addressRegion: "Bali",
        postalCode: "80361",
        addressCountry: "ID",
      },
    },
    organizer: { "@type": "Organization", name: event.organizer, url: "https://apacoaches.org" },
    performer: speakers.map((speaker) => ({ "@type": "Person", name: speaker.name })),
    offers,
  };
}

// JSON for a <script type="application/ld+json">, with "<" escaped so the
// content can never close the script tag.
export function jsonLdScript(data: unknown): string {
  return JSON.stringify(data).replace(/</g, "\\u003c");
}
