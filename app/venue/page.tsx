import type { Metadata } from "next";
import { pageMetadata } from "@/app/data/seo";
import Image from "next/image";
import { event } from "../data/event";
import { travelPartner, venue } from "../data/venue";
import PageHero from "../components/PageHero";
import RegisterLink from "@/app/components/RegisterLink";
import EmailLink from "@/app/components/EmailLink";

export const metadata: Metadata = pageMetadata({
  path: "/venue",
  title: "Venue & Bali",
  description:
    "Bintang Bali Resort, South Kuta, 22–23 September 2027: the conference venue, hotels, sightseeing tours, airport transfers and travel tips for Bali.",
});

// Booked through our travel partner's own site (app/data/venue.ts). Only
// facts that won't change here: no prices, which they are still updating.
const partnerCards = [
  {
    label: "Stay",
    title: "Hotels near the venue",
    body: `Bintang Bali Resort and ${travelPartner.hotelCount - 1} more partner hotels from 3 to 5 stars, a short walk from the venue, with special conference rates.`,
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
    title: "Airport and transfers",
    body: "Fly into I Gusti Ngurah Rai International Airport (DPS). Arrange an airport taxi, hotel transfer or available ride-hailing service, and allow extra time for local traffic. Private transfers timed to your flight are also available from our travel partner.",
    cta: "Book a transfer",
    href: travelPartner.transfersUrl,
    color: "bg-(--brand-yellow)",
  },
];

// Editorial master, section 05 "Before you travel".
const travelTips = [
  "Check current visa and entry requirements with official Indonesian authorities.",
  "Arrange suitable travel and medical insurance and consider flexible bookings.",
  "Wear lightweight smart casual clothing and bring a light layer for air-conditioned rooms.",
  "Bring comfortable walking shoes: some session rooms are a 4–7 minute walk through tropical gardens.",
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
          <Image
            src="/images/design/venue-resort-courtyard.webp"
            alt="Courtyard garden and Balinese tower at Bintang Bali Resort"
            fill
            sizes="100vw"
            className="object-cover object-[50%_35%]"
          />
          <div className="relative mx-auto w-full max-w-6xl px-6 pt-40">
            <div className="flex max-w-2xl flex-col gap-4 bg-(--brand-blue)/80 p-8 text-white backdrop-blur-sm sm:p-12">
              <h2 className="text-3xl font-bold uppercase sm:text-5xl">{venue.name}</h2>
              <p className="font-bold text-(--brand-yellow)">
                {venue.address} · {event.date}
              </p>
              <p className="leading-7 sm:text-lg">{venue.description}</p>
              <a
                href={venue.mapUrl}
                target="_blank"
                rel="noopener noreferrer"
                className="btn-white mt-2 flex h-12 w-fit items-center rounded-full bg-white px-7 text-sm font-bold uppercase text-(--brand-ink)"
              >
                View location
              </a>
            </div>
          </div>
        </div>
      </section>

      <section className="mx-auto flex w-full max-w-6xl flex-col gap-10 px-6 py-20">
        <div className="flex flex-col gap-3">
          <h2 className="text-5xl font-bold tracking-[-0.05em] sm:text-7xl lg:text-[88px] lg:leading-none">
            Plan your <em className="font-bold text-(--brand-coral)">stay.</em>
          </h2>
        </div>

        {/* Official conference hotel */}
        <div className="grid gap-6 border-2 border-(--brand-blue) bg-(--brand-tint) px-6 py-8 sm:px-10 md:grid-cols-[minmax(0,1fr)_minmax(0,1.6fr)] md:items-center">
          <div className="flex flex-col gap-2">
            <p className="text-sm font-bold uppercase tracking-[0.14em] text-(--brand-coral)">Official conference hotel</p>
            <h3 className="text-3xl font-bold">{venue.name}</h3>
          </div>
          <p className="text-lg leading-8">
            {venue.name} is our conference venue. Staying onsite offers convenient access to sessions and
            opportunities to connect with fellow delegates. Special conference rates are available through
            our travel partner.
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
          <div className="flex max-w-3xl flex-col gap-3">
            <p className="text-base leading-7">
              Prefer to have your travel arranged for you? Our official travel partner, {travelPartner.name},
              can book your hotel, tours and airport transfers. This is entirely optional: you are welcome
              to make your own travel arrangements.
            </p>
            <p className="text-sm leading-6 text-(--brand-text)/80">
              <span className="font-bold">Please note:</span> all bookings made through {travelPartner.name},
              including confirmation, invoicing, payment, changes and cancellations, are managed directly
              by {travelPartner.name} and are separate from your conference registration. For questions
              about your stay or holiday plans, please contact them directly.
            </p>
          </div>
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
              WhatsApp Travel Partner
            </a>
          </div>
        </div>

        <div className="grid gap-8 bg-(--brand-blue) px-8 py-12 text-white md:grid-cols-[minmax(0,1fr)_minmax(0,1.6fr)] md:items-center md:px-16">
          <h2 className="text-4xl font-bold leading-tight sm:text-5xl">
            Before you <em className="font-bold text-(--brand-yellow)">travel.</em>
          </h2>
          <ul className="flex flex-col gap-5 text-base leading-7 sm:text-lg">
            {travelTips.map((tip) => (
              <li key={tip} className="flex items-start gap-3">
                <span className="mt-2.5 h-1.5 w-1.5 shrink-0 rounded-full bg-(--brand-yellow)" aria-hidden />
                {tip}
              </li>
            ))}
          </ul>
        </div>

        {/* Comfort and accessibility */}
        <div className="grid gap-5 md:grid-cols-2">
          <div className="flex flex-col gap-4 border-2 border-(--brand-ink) bg-white px-8 py-9">
            <p className="text-sm font-bold uppercase tracking-[0.14em] text-(--brand-coral)">On site</p>
            <h3 className="text-3xl font-bold">Dress comfortably. Enjoy the journey.</h3>
            <p className="text-lg leading-8">
              Our conference experience extends beyond the meeting rooms. As you move between sessions,
              enjoy the resort’s lush tropical gardens, fresh air and informal conversations with fellow
              delegates.
            </p>
          </div>
          <div className="flex flex-col gap-4 border-2 border-(--brand-ink) bg-white px-8 py-9">
            <p className="text-sm font-bold uppercase tracking-[0.14em] text-(--brand-coral)">For everyone</p>
            <h3 className="text-3xl font-bold">Accessibility and prayer facilities</h3>
            <p className="text-lg leading-8">
              Prayer facilities are available at the venue. If you have specific mobility or accessibility
              requirements, please contact our team in advance so suitable arrangements can be explored.
            </p>
          </div>
        </div>

        {/* Closing */}
        <div className="flex flex-col gap-6 bg-(--brand-coral) px-8 py-10 text-(--brand-ink) sm:px-12 md:flex-row md:items-center md:justify-between">
          <div className="flex max-w-2xl flex-col gap-2">
            <p className="text-3xl font-bold leading-tight sm:text-4xl">
              Come for the conference. <em className="font-bold text-white">Stay for the experience.</em>
            </p>
            <p className="text-lg leading-8">
              Leave space to explore Bali’s cultural heritage, landscapes, cuisine and hospitality before or
              after the conference.
            </p>
          </div>
          <div className="flex shrink-0 flex-wrap gap-3">
            <RegisterLink
              href="/register"
              className="btn-yellow-on-dark flex h-12 items-center rounded-full bg-(--brand-yellow) px-7 text-sm font-bold uppercase text-(--brand-ink)"
            >
              Register now
            </RegisterLink>
            <EmailLink
              className="flex h-12 items-center rounded-full border-2 border-(--brand-ink) px-7 text-sm font-bold uppercase transition-colors hover:bg-(--brand-ink) hover:text-white"
            >
              Contact our team
            </EmailLink>
          </div>
        </div>
      </section>
    </div>
  );
}
