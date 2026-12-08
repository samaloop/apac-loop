import type { Metadata } from "next";
import Image from "next/image";
import { event } from "../data/event";
import { travelPartner } from "../data/venue";
import PageHero from "../components/PageHero";
import RegisterLink from "@/app/components/RegisterLink";

export const metadata: Metadata = {
  title: "Venue & Bali | APAC Coaching Conference 2027",
  description: "Venue, hotel and travel information for APAC Coaching Conference 2027 in Bali.",
};

// Booked through our travel partner's own site (app/data/venue.ts). Only
// facts that won't change here: no prices, which they are still updating.
const partnerCards = [
  {
    label: "Stay",
    title: "Hotels near the venue",
    body: `${travelPartner.hotelCount} partner hotels from 3 to 5 stars, a short walk from the conference venue in Kuta, with special conference rates.`,
    cta: "View hotels & rates",
    href: travelPartner.hotelsUrl,
    color: "bg-(--brand-coral)",
  },
  {
    label: "Explore",
    title: "Sightseeing tours",
    body: `${travelPartner.tourCount} guided tours on ${travelPartner.tourDates}, the days before and after the conference: temples, waterfalls, adventure, art and wellness at The Yoga Barn in Ubud.`,
    cta: "Browse tours",
    href: travelPartner.toursUrl,
    color: "bg-(--brand-teal)",
  },
  {
    label: "Arrive",
    title: "Airport transfers",
    body: "Private transfers from Ngurah Rai International Airport (DPS) to your hotel, timed to your flight.",
    cta: "Book a transfer",
    href: travelPartner.transfersUrl,
    color: "bg-(--brand-yellow)",
  },
];

const travelTips = [
  "Check current entry and visa requirements with official Indonesian authorities.",
  "Allow additional journey time when travelling between areas in Bali.",
  "Choose lightweight clothing and bring a layer for air-conditioned conference spaces.",
  "Review travel insurance and health guidance before departure.",
];

export default function VenuePage() {
  return (
    <div className="flex flex-col bg-(--brand-cream) text-(--brand-ink)">
      <PageHero
        eyebrow="Destination Bali"
        title="Meet where connection"
        highlight="comes naturally."
      />

      {/* Photo with the destination card overlapping its lower left */}
      <section className="relative">
        <div className="relative flex min-h-[28rem] w-full items-end sm:h-[37.5rem]">
          <Image src="/images/design/venue-hero.webp" alt="Bali temple by the lake" fill sizes="100vw" className="object-cover" />
          <div className="relative mx-auto w-full max-w-6xl px-6 pt-40">
            <div className="flex max-w-2xl flex-col gap-4 bg-(--brand-blue)/80 p-8 text-white backdrop-blur-sm sm:p-12">
              <h2 className="text-3xl font-bold uppercase sm:text-5xl">{event.location}</h2>
              <p className="leading-7 sm:text-lg">
                Experience the power of connection, collaboration and community in Bali, a
                destination renowned for its warmth, culture and inspiration.
              </p>
              <p className="leading-7 sm:text-lg">
                The exact venue address has not yet been announced. Map, transfer and accessibility
                details will be published here once confirmed.
              </p>
              <p className="font-bold text-(--brand-yellow)">{event.date}</p>
            </div>
          </div>
        </div>
      </section>

      <section className="mx-auto flex w-full max-w-6xl flex-col gap-10 px-6 py-20">
        <div className="flex flex-col gap-3">
          <p className="text-base font-bold uppercase sm:text-xl">Plan your stay</p>
          <h2 className="text-5xl font-bold tracking-[-0.05em] sm:text-7xl lg:text-[88px] lg:leading-none">
            Stay &amp; <em className="font-bold text-(--brand-coral)">explore Bali.</em>
          </h2>
          <p className="max-w-3xl text-lg leading-8">
            Come a few days early or stay on after the conference. Our official travel partner,{" "}
            <strong>{travelPartner.name}</strong>, has arranged hotels, sightseeing tours and airport
            transfers for participants.
          </p>
        </div>

        <div className="grid gap-5 md:grid-cols-3">
          {partnerCards.map((card) => (
            <a
              key={card.title}
              href={card.href}
              target="_blank"
              rel="noopener noreferrer"
              className="group flex flex-col border-2 border-(--brand-blue) bg-white transition duration-300 hover:shadow-[0_18px_40px_-16px_rgb(0_17_44_/_0.45)] motion-safe:hover:-translate-y-1"
            >
              <div className={`flex h-24 items-end rounded-tr-[48px] px-6 pb-4 ${card.color}`}>
                <p className="text-sm font-bold uppercase tracking-[0.14em] text-(--brand-ink)">{card.label}</p>
              </div>
              <div className="flex flex-1 flex-col gap-4 px-6 py-7">
                <h3 className="text-2xl font-bold">{card.title}</h3>
                <p className="flex-1 text-base leading-7">{card.body}</p>
                <span className="link-arrow flex w-fit items-center gap-2 border-b-2 border-(--brand-ink) pb-1 text-sm font-bold">
                  {card.cta} <span aria-hidden>↗</span>
                </span>
              </div>
            </a>
          ))}
        </div>

        <div className="flex flex-col gap-5 border-2 border-dashed border-(--brand-blue)/50 bg-white px-6 py-6 sm:flex-row sm:items-center sm:justify-between sm:px-8">
          <p className="max-w-3xl text-base leading-7">
            Hotels, tours and transfers are booked and invoiced by {travelPartner.name}, separately from
            your conference ticket. For questions about your stay or holiday plans, contact them directly.
          </p>
          <div className="flex shrink-0 flex-wrap gap-3">
            <a
              href={travelPartner.bookingUrl}
              target="_blank"
              rel="noopener noreferrer"
              className="btn-yellow flex h-12 items-center rounded-full bg-(--brand-yellow) px-6 text-sm font-bold uppercase"
            >
              Book your stay
            </a>
            <a
              href={travelPartner.whatsappUrl}
              target="_blank"
              rel="noopener noreferrer"
              className="btn-outline flex h-12 items-center rounded-full border border-(--brand-blue) px-6 text-sm font-bold uppercase"
            >
              WhatsApp {travelPartner.name}
            </a>
          </div>
        </div>

        <div className="grid gap-8 bg-(--brand-blue) px-8 py-12 text-white md:grid-cols-[minmax(0,1fr)_minmax(0,1.6fr)] md:items-center md:px-16">
          <div className="flex flex-col gap-3">
            <p className="text-base font-bold uppercase text-(--brand-yellow) sm:text-xl">Before you travel</p>
            <h2 className="text-4xl font-bold leading-tight sm:text-5xl">Leave space for Bali.</h2>
          </div>
          <ul className="flex flex-col gap-5 text-base leading-7 sm:text-lg">
            {travelTips.map((tip) => (
              <li key={tip}>{tip}</li>
            ))}
          </ul>
        </div>

        <div className="flex flex-col gap-6 sm:flex-row sm:items-center sm:justify-between">
          <p className="text-lg sm:text-2xl">
            Secure your conference ticket first, then plan your stay.
          </p>
          <RegisterLink
            href="/register"
            className="btn-yellow flex h-12 w-fit shrink-0 items-center rounded-full bg-(--brand-yellow) px-7 text-sm font-bold uppercase"
          >
            Register now
          </RegisterLink>
        </div>
      </section>
    </div>
  );
}
