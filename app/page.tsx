import type { Metadata } from "next";
import Image from "next/image";
import { eventJsonLd, jsonLdScript, pageMetadata, SITE_NAME } from "./data/seo";
import Link from "next/link";
import { event } from "./data/event";
import { pillars } from "./data/pillars";
import { venue } from "./data/venue";
import Countdown from "./components/Countdown";
import RegisterLink from "@/app/components/RegisterLink";
import { featuredSpeakers, mainSpeakers, speakerHref, type Speaker } from "./data/speakers";
import {
  formatSGD,
  GROUP_MAX_SIZE,
  GROUP_MIN_SIZE,
  pricingTiers,
  ticketInclusions,
  tierDateRange,
  tierStatus,
  type TierStatus,
} from "./data/pricing";
import EmailLink from "@/app/components/EmailLink";

// Title above a row of the speaker lineup, with a rule either side.
function SpeakerRowLabel({ children }: { children: React.ReactNode }) {
  return (
    <div className="flex w-full max-w-3xl items-center gap-4">
      <span className="h-px flex-1 bg-white/30" aria-hidden />
      <h3 className="text-center text-sm font-bold uppercase tracking-[0.14em] text-(--brand-yellow) sm:text-base">
        {children}
      </h3>
      <span className="h-px flex-1 bg-white/30" aria-hidden />
    </div>
  );
}

// A speaker card in the lineup. Speakers with a profile page link to it and
// lift, zoom and show "View profile" on hover / keyboard focus.
function SpeakerTile({ speaker, size }: { speaker: Speaker; size: "lg" | "sm" }) {
  const href = speakerHref(speaker);
  const lg = size === "lg";
  const body = (
    <>
      <div className="relative aspect-[4/5] shrink-0 overflow-hidden bg-slate-200">
        <Image
          src={speaker.cardPhoto}
          alt={speaker.name}
          fill
          sizes={lg ? "160px" : "128px"}
          className="object-cover object-top transition-transform duration-500 ease-out motion-safe:group-hover:scale-110 motion-safe:group-focus-visible:scale-110"
        />
        {href && (
          <span className="absolute inset-x-0 bottom-0 flex translate-y-full items-center justify-center gap-1 bg-(--brand-yellow) py-1.5 text-[10px] font-bold uppercase tracking-wider text-(--brand-ink) transition-transform duration-300 group-hover:translate-y-0 group-focus-visible:translate-y-0 sm:text-[11px]">
            View profile <span aria-hidden>→</span>
          </span>
        )}
      </div>
      {/* Grows with the text; the row stretches every card to the tallest one. */}
      <div className={`flex grow flex-col items-center justify-center gap-0.5 py-2 text-center ${lg ? "min-h-16 px-2" : "min-h-14 px-1.5"}`}>
        <p className={`font-bold leading-tight text-(--brand-coral) ${lg ? "text-xs" : "text-[11px]"}`}>
          {speaker.name}
          {speaker.credential && <span className="font-semibold">, {speaker.credential}</span>}
        </p>
        <p className={`leading-tight text-(--brand-text) ${lg ? "text-[11px]" : "text-[10px]"}`}>{speaker.role}</p>
      </div>
    </>
  );
  const frame = `flex flex-col overflow-hidden bg-white ${lg ? "w-36 sm:w-40" : "w-28 sm:w-32"}`;

  if (!href) return <div className={frame}>{body}</div>;
  return (
    <Link
      href={href}
      aria-label={`${speaker.name}${speaker.credential ? `, ${speaker.credential}` : ""}, ${speaker.role}: view profile`}
      className={`${frame} group outline-none ring-(--brand-yellow) transition duration-300 ease-out hover:shadow-[0_18px_40px_-12px_rgb(0_0_0_/_0.6)] hover:ring-4 focus-visible:ring-4 motion-safe:hover:-translate-y-2 motion-safe:focus-visible:-translate-y-2`}
    >
      {body}
    </Link>
  );
}

type CardColor = "yellow" | "coral" | "teal" | "lilac";

const pillarColors: CardColor[] = ["coral", "teal", "yellow"];

const days = [
  {
    label: "Day 1 · Wednesday",
    date: "22 September",
    title: "Gather. Expand. Connect.",
    body: "Inspiring keynotes, interactive breakout sessions, thematic conversations and an evening of cross-cultural celebration.",
  },
  {
    label: "Day 2 · Thursday",
    date: "23 September",
    title: "Explore. Integrate. Act.",
    body: "Fresh perspectives, practical exploration and collective reflection to turn insights into meaningful action.",
  },
];

const whyAttend = [
  "Explore fresh perspectives on coaching and leadership.",
  "Discover practical approaches to people and organisational development.",
  "Learn through experiential sessions and meaningful conversations.",
  "Connect with an international community of practitioners and leaders.",
];

// The ticket table highlights the tier on sale today, so rebuild the page
// every minute to move the highlight soon after a sale period ends.
export const revalidate = 60;

export const metadata: Metadata = pageMetadata({
  path: "/",
  title: `${SITE_NAME} | The Next Frontier`,
  description:
    "Join coaches, leaders and changemakers at Bintang Bali Resort, Bali, 22–23 September 2027, for two days of onsite learning, connection and cultural celebration.",
});

const tierStatusLabel: Record<TierStatus, string> = {
  ended: "Ended",
  "on-sale": "On sale now",
  next: "Opening soon",
  upcoming: "Coming up",
};

// A short selection from the editorial master's Help & FAQ (section 08).
const faqs = [
  {
    question: "Who should attend the conference?",
    answer:
      "The conference welcomes professional and aspiring coaches, executives, business leaders, HR and L&D professionals, educators, consultants and anyone passionate about human development, leadership and transformation.",
  },
  {
    question: "Where will the conference take place?",
    answer:
      "The conference will be held at Bintang Bali Resort, South Kuta, Bali, Indonesia, on 22–23 September 2027.",
  },
  {
    question: "What is the official language of the conference?",
    answer:
      "English is the official language of the conference. All keynote presentations, breakout sessions, facilitated discussions and learning content will be delivered in English.",
  },
  {
    question: "Will the conference be available online or in a hybrid format?",
    answer:
      "No. The conference is exclusively an in-person experience, with all sessions conducted onsite at Bintang Bali Resort.",
  },
  {
    question: "What is included in my conference ticket?",
    answer:
      "Full access to the two-day onsite conference, the Conference Kit, lunches and refreshments, the APAC Cultural Dinner on 22 September 2027 and applicable Indonesian taxes.",
  },
];

const colorClass: Record<CardColor, string> = {
  yellow: "bg-(--brand-yellow)",
  coral: "bg-(--brand-coral)",
  teal: "bg-(--brand-teal)",
  lilac: "bg-(--brand-lilac)",
};

// Concentric rings, the design's recurring motif (speaker section, cards).
const rings = (at: string, step: number, alpha: number) =>
  `repeating-radial-gradient(circle at ${at}, transparent 0 ${step - 1}px, rgb(255 255 255 / ${alpha}) ${step - 1}px ${step}px)`;

function Eyebrow({ children, className = "" }: { children: React.ReactNode; className?: string }) {
  return (
    <p className={`text-xs font-bold uppercase tracking-[0.12em] sm:text-sm ${className}`}>
      {children}
    </p>
  );
}

function Photo({
  src,
  alt,
  className = "",
  sizes = "(min-width: 768px) 33vw, 50vw",
}: {
  src: string;
  alt: string;
  className?: string;
  sizes?: string;
}) {
  return (
    <div className={`relative overflow-hidden ${className}`}>
      <Image src={src} alt={alt} fill sizes={sizes} className="object-cover" />
    </div>
  );
}

export default function Home() {
  // "THE NEXT" plain, "FRONTIER" in the gold gradient, as on the poster.
  const nameParts = event.name.split(" ");
  const heroTitleHighlight = nameParts.pop() ?? event.name;
  const heroTitleLead = nameParts.join(" ");

  return (
    <div
      className="flex flex-col text-(--brand-text)"
    >
      {/* Event details for Google (event listings in search). */}
      <script type="application/ld+json" dangerouslySetInnerHTML={{ __html: jsonLdScript(eventJsonLd()) }} />
      {/* Hero */}
      <section className="relative overflow-hidden bg-(--brand-night) text-white">
        <div className="absolute inset-0 z-0">
          <Image
            src="/images/header_background_1.webp"
            alt=""
            fill
            priority
            sizes="100vw"
            className="object-cover object-[30%_center] opacity-70 saturate-[0.85] sm:object-center"
          />
          {/* Soften the temple: fade it into the navy from the left and bottom. */}
          <div
            aria-hidden
            className="absolute inset-0 bg-linear-to-r from-(--brand-night) via-(--brand-night)/40 to-transparent"
          />
          <div
            aria-hidden
            className="absolute inset-x-0 bottom-0 h-1/3 bg-linear-to-t from-(--brand-night) to-transparent"
          />
          <Image
            src="/images/hero-dancer.webp"
            alt=""
            width={384}
            height={352}
            priority
            className="pointer-events-none absolute bottom-0 left-0 hidden h-auto sm:block sm:w-48 md:w-56 lg:w-64 xl:w-96"
          />
        </div>
        <div className="relative z-10 mx-auto flex w-full max-w-6xl flex-col gap-5 px-6 pt-20 pb-6 sm:pt-24 sm:pb-20">
          <Image src="/images/logo_apac.webp" alt="APAC" width={140} height={79} className="h-14 w-auto self-start sm:h-20" />
          <p className="text-lg font-bold sm:text-2xl">{event.tagline}</p>
          <h1 className="max-w-3xl text-5xl font-extrabold uppercase leading-[1.02] tracking-tight sm:text-7xl lg:text-8xl">
            {heroTitleLead && <span className="block">{heroTitleLead}</span>}
            <span
              className="block bg-clip-text text-transparent"
              style={{ backgroundImage: "linear-gradient(180deg, var(--brand-yellow), var(--brand-gold) 55%, #b9822a)" }}
            >
              {heroTitleHighlight}
            </span>
          </h1>
          <p className="flex flex-wrap items-center gap-x-3 gap-y-1 text-sm font-medium sm:text-base">
            <span>Inspiring People</span>
            <span className="h-1.5 w-1.5 rounded-full bg-(--brand-gold)" aria-hidden />
            <span>Transforming Systems</span>
            <span className="h-1.5 w-1.5 rounded-full bg-(--brand-gold)" aria-hidden />
            <span>Shaping Society</span>
          </p>
          <div className="flex flex-wrap items-center gap-4 pt-2 text-sm font-medium sm:pl-14 sm:text-base">
            <span className="flex items-center gap-2">
              <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.8" className="h-5 w-5 text-(--brand-gold)" aria-hidden>
                <rect x="3" y="5" width="18" height="16" rx="2" />
                <path d="M3 10h18M8 3v4M16 3v4" />
              </svg>
              {event.date}
            </span>
            <span className="hidden h-6 w-px bg-white/60 sm:block" aria-hidden />
            <span className="flex items-center gap-2">
              <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.8" className="h-5 w-5 text-(--brand-gold)" aria-hidden>
                <path d="M12 21s-7-6.1-7-11a7 7 0 0 1 14 0c0 4.9-7 11-7 11Z" />
                <circle cx="12" cy="10" r="2.5" />
              </svg>
              {venue.name}, {event.location}
            </span>
          </div>
          <p className="text-balance text-lg font-semibold sm:whitespace-nowrap sm:pl-14 sm:text-base md:text-xl">
            Where Coaching Meets Leadership and Human Transformation.
          </p>
          <div className="flex flex-wrap gap-3 sm:pl-14">
            <RegisterLink
              href="/register"
              className="btn-yellow-on-dark flex h-12 items-center rounded-full bg-(--brand-yellow) px-8 text-sm font-bold uppercase text-(--brand-ink)"
            >
              Register now
            </RegisterLink>
            <Link
              href="/agenda"
              className="flex h-12 items-center rounded-full border-2 border-white px-8 text-sm font-bold uppercase text-white transition-colors hover:bg-white hover:text-(--brand-ink)"
            >
              Explore the agenda
            </Link>
          </div>
          {/* Extra space above this row keeps the tagline and date clear of the dancer's raised hand. */}
          <div className="flex flex-wrap items-center gap-x-6 gap-y-4 pt-6 sm:pt-20 sm:pl-48 md:pt-24 md:pl-56 lg:pt-32 lg:pl-64 xl:pl-14">
            <a href="https://apacoaches.org/" target="_blank" rel="noopener noreferrer" className="flex flex-col text-xs transition-colors hover:text-(--brand-yellow)">
              <span className="text-white/80">Presented by</span>
              <span className="font-bold">{event.organizer} (APAC)</span>
            </a>
            <span className="hidden h-8 w-px bg-white/50 sm:block" aria-hidden />
            <a href="https://www.loop-indonesia.com/" target="_blank" rel="noopener noreferrer" className="flex items-center gap-3 text-xs transition-opacity hover:opacity-75">
              <span className="text-white/80">Official Local Strategic Partner</span>
              <Image src="/images/Logo-loop.webp" alt="Loop Institute of Coaching" width={200} height={68} className="h-11 w-auto sm:h-12" />
            </a>
          </div>
        </div>
        {/* Phones: the dancer gets her own scene in front of the temple, below the text, instead of squeezing into a corner. */}
        <div className="relative h-80 sm:hidden" aria-hidden>
          <Image
            src="/images/header_background_1.webp"
            alt=""
            fill
            sizes="100vw"
            className="object-cover object-[82%_55%] opacity-70 saturate-[0.85]"
          />
          {/* Same softening as the desktop hero: the temple fades into the navy from the left, top and bottom. */}
          <div className="absolute inset-0 bg-linear-to-r from-(--brand-night) via-(--brand-night)/40 to-transparent" />
          <div className="absolute inset-x-0 top-0 h-2/3 bg-linear-to-b from-(--brand-night) to-transparent" />
          <div className="absolute inset-x-0 bottom-0 h-1/3 bg-linear-to-t from-(--brand-night) to-transparent" />
          <Image
            src="/images/hero-dancer.webp"
            alt=""
            width={384}
            height={352}
            className="pointer-events-none absolute bottom-0 left-2 h-auto w-60"
          />
        </div>
      </section>

      {/* Countdown */}
      <section className="bg-(--brand-cream)">
        <div className="mx-auto flex w-full max-w-6xl flex-col gap-8 px-6 pt-16 pb-10 md:flex-row md:items-center md:justify-between">
          <div>
            <p className="text-lg font-bold uppercase text-(--brand-gold) sm:text-xl">Bali time</p>
            <p className="text-lg font-bold uppercase text-(--brand-ink) sm:text-xl">See you at the frontier</p>
          </div>
          <Countdown startsAt={event.startsAt} />
        </div>
      </section>

      {/* Intro */}
      <section className="bg-(--brand-cream)">
        <div className="mx-auto grid w-full max-w-6xl gap-10 px-6 pt-10 pb-24 md:grid-cols-2 md:gap-16">
          <div className="flex flex-col gap-3">
            <Eyebrow className="text-(--brand-gold)">More than a conference</Eyebrow>
            <h2 className="text-4xl font-bold leading-[1.1] tracking-tight text-(--brand-ink) sm:text-5xl">
              The future of leadership is <em className="font-bold text-(--brand-gold)">human.</em>
            </h2>
          </div>
          <div className="flex flex-col gap-4 md:pt-6">
            <p className="leading-7">
              Join coaches, leaders, people development professionals and changemakers from Asia
              Pacific and beyond for two days of discovery, dialogue and meaningful connection.
              Together, we will explore how coaching can unlock human potential, transform
              organisations and contribute to a better society.
            </p>
            <Link
              href="/about"
              className="link-arrow mt-2 flex w-fit items-center gap-2 border-b-2 border-(--brand-ink) pb-1 text-sm font-bold text-(--brand-ink)"
            >
              Discover the experience
              <span aria-hidden>→</span>
            </Link>
          </div>
        </div>
      </section>

      {/* Speakers */}
      <section
        id="speakers"
        className="scroll-mt-20 bg-(--brand-blue) text-white"
        style={{ backgroundImage: rings("18% 20%", 64, 0.08) }}
      >
        <div className="mx-auto flex w-full max-w-6xl flex-col items-center gap-12 px-6 py-24">
          <div className="flex max-w-md flex-col items-center gap-3 text-center">
            <Eyebrow className="text-(--brand-yellow)">Meet the voices shaping tomorrow</Eyebrow>
            <h2 className="text-4xl font-bold tracking-tight sm:text-5xl">
              <span className="text-(--brand-yellow)">Speaker</span>{" "}
              <span className="text-(--brand-coral)">lineup</span>
            </h2>
            <p className="leading-7 text-white/90">
              Discover leading thinkers and practitioners who are expanding the possibilities of
              coaching, leadership and human development.
            </p>
          </div>

          <div className="flex w-full flex-col items-center gap-6">
            <SpeakerRowLabel>Keynote speakers</SpeakerRowLabel>
            <div className="flex flex-wrap justify-center gap-6 sm:gap-10">
              {mainSpeakers.map((speaker) => (
                <SpeakerTile key={speaker.slug} speaker={speaker} size="lg" />
              ))}
            </div>
          </div>

          <div className="flex w-full flex-col items-center gap-6">
            <SpeakerRowLabel>Breakout room speakers</SpeakerRowLabel>
            <div className="flex flex-wrap justify-center gap-4 sm:gap-8">
              {featuredSpeakers.map((speaker) => (
                <SpeakerTile key={speaker.slug} speaker={speaker} size="sm" />
              ))}
            </div>
          </div>
          <div className="flex flex-col gap-2 text-center">
            <p className="text-balance text-3xl font-extrabold tracking-tight text-(--brand-yellow) sm:text-4xl">
              More inspiring voices to come.
            </p>
            <p className="text-balance text-lg text-white sm:text-xl">
              Stay tuned as we unveil more speakers and exciting sessions.
            </p>
          </div>
        </div>
      </section>

      {/* Pillars */}
      <section className="bg-(--brand-cream)">
        <div className="mx-auto flex w-full max-w-6xl flex-col gap-8 px-6 py-24">
          <div className="flex flex-col gap-3">
            <Eyebrow className="text-(--brand-ink)">Three lenses. One frontier.</Eyebrow>
            <h2 className="text-4xl font-bold tracking-tight text-(--brand-ink) sm:text-5xl">
              From insight to <em className="font-bold text-(--brand-coral)">impact.</em>
            </h2>
          </div>
          <div className="grid gap-6 sm:grid-cols-3">
            {pillars.map((pillar, i) => (
              <div
                key={pillar.id}
                className={`flex flex-col gap-4 rounded-tr-[96px] p-7 pb-10 text-(--brand-ink) ${colorClass[pillarColors[i]]}`}
              >
                <span className="text-2xl font-bold">{i + 1}</span>
                <h3 className="text-3xl font-bold leading-tight">{pillar.title}</h3>
                <p className="text-sm leading-6">{pillar.description}</p>
              </div>
            ))}
          </div>

          {/* Who should attend / why attend */}
          <div className="grid gap-6 pt-6 md:grid-cols-2">
            <div className="flex flex-col gap-4 border-2 border-(--brand-ink) bg-white p-7">
              <h3 className="text-2xl font-bold text-(--brand-ink)">Who should attend?</h3>
              <p className="leading-7">
                Professional and aspiring coaches, executives, business leaders, HR and L&amp;D
                professionals, educators, consultants and organisational development practitioners.
              </p>
              <p className="w-fit bg-(--brand-tint) px-3 py-1.5 text-sm font-bold text-(--brand-ink)">
                No coaching credential is required.
              </p>
            </div>
            <div className="flex flex-col gap-4 border-2 border-(--brand-ink) bg-white p-7">
              <h3 className="text-2xl font-bold text-(--brand-ink)">Why attend?</h3>
              <ul className="flex flex-col gap-3">
                {whyAttend.map((reason) => (
                  <li key={reason} className="flex items-start gap-3 leading-6">
                    <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="3" className="mt-1 h-4 w-4 shrink-0 text-(--brand-coral)" aria-hidden>
                      <path d="m4 12 5 5L20 6" />
                    </svg>
                    {reason}
                  </li>
                ))}
              </ul>
            </div>
          </div>
        </div>
      </section>

      {/* Two days */}
      <section className="bg-white">
        <div className="mx-auto flex w-full max-w-6xl flex-col gap-10 px-6 py-24">
          <div className="flex flex-col gap-3">
            <h2 className="text-4xl font-bold leading-[1.1] tracking-tight text-(--brand-ink) sm:text-5xl">
              Two days of
              <br />
              <em className="font-bold text-(--brand-coral)">discovery.</em>
            </h2>
          </div>
          <div className="grid items-center gap-10 md:grid-cols-[minmax(0,1fr)_minmax(0,2fr)]">
            <div className="relative aspect-[377/429] w-full max-w-sm bg-(--brand-night)">
              <Image
                src="/images/design/two-days-ballroom.webp"
                alt="Conference delegates at round tables listening to a speaker on stage"
                fill
                sizes="(min-width: 768px) 384px, 100vw"
                className="object-cover"
              />
              <span className="absolute -left-3 bottom-6 -rotate-3 bg-(--brand-yellow) px-3 py-1 text-[10px] font-bold uppercase text-(--brand-ink)">
                Program preview
              </span>
            </div>
            <div className="flex flex-col border-t border-(--brand-text)/60">
              {days.map((day) => (
                <Link
                  key={day.label}
                  href="/agenda"
                  className="group grid grid-cols-[auto_minmax(0,1fr)_auto] items-center gap-6 border-b border-(--brand-text)/60 py-8 sm:gap-10"
                >
                  <div>
                    <p className="text-xs font-bold uppercase text-(--brand-text)">{day.label}</p>
                    <p className="whitespace-nowrap text-lg font-bold text-(--brand-coral)">{day.date}</p>
                  </div>
                  <div>
                    <p className="text-xl font-bold text-(--brand-ink) sm:text-2xl">{day.title}</p>
                    <p className="mt-1 text-sm leading-6">{day.body}</p>
                  </div>
                  <span className="flex h-11 w-11 items-center justify-center rounded-full border-2 border-(--brand-ink) text-(--brand-ink) transition-colors group-hover:bg-(--brand-blue) group-hover:text-white" aria-hidden>
                    →
                  </span>
                </Link>
              ))}
              <Link
                href="/agenda"
                className="link-arrow mt-6 flex w-fit items-center gap-2 border-b-2 border-(--brand-ink) pb-1 text-sm font-bold text-(--brand-ink)"
              >
                Explore the agenda
                <span aria-hidden>→</span>
              </Link>
            </div>
          </div>
        </div>
      </section>

      {/* APAC Cultural Dinner */}
      <section className="bg-(--brand-coral) text-(--brand-ink)" style={{ backgroundImage: rings("92% 50%", 40, 0.18) }}>
        <div className="mx-auto grid w-full max-w-6xl gap-8 px-6 py-20 md:grid-cols-[minmax(0,1.1fr)_minmax(0,1fr)] md:items-center">
          <div className="flex flex-col gap-3">
            <Eyebrow className="text-(--brand-ink)">APAC Cultural Dinner · 22 September</Eyebrow>
            <h2 className="text-4xl font-bold leading-[1.1] tracking-tight sm:text-5xl">
              Many Cultures. One Community.
              <em className="block font-bold text-white">A Shared Celebration.</em>
            </h2>
          </div>
          <div className="flex flex-col gap-4">
            <p className="text-lg leading-8">
              Celebrate Indonesian hospitality and the diversity of our international community.
              Delegates from participating countries will be invited to share elements of their
              cultural heritage.
            </p>
            <p className="w-fit bg-(--brand-ink) px-4 py-2 text-sm font-bold uppercase tracking-wide text-white">
              Included in every conference ticket
            </p>
          </div>
        </div>
      </section>

      {/* Bali */}
      <section className="bg-(--brand-blue) text-white">
        <div className="mx-auto flex w-full max-w-6xl flex-col gap-10 px-6 py-24">
          <div className="flex flex-col gap-3">
            <Eyebrow className="text-(--brand-yellow)">Let Bali move you</Eyebrow>
            <h2 className="max-w-3xl text-4xl font-bold leading-[1.1] tracking-tight sm:text-5xl">
              Meet in a place where <span className="text-(--brand-teal)">connection</span> comes
              naturally.
            </h2>
            <p className="max-w-3xl pt-2 text-lg leading-8 text-white/90">
              Experience two inspiring days of learning and meaningful connections at {venue.name},
              surrounded by lush tropical gardens, a beautiful beachfront, breathtaking sunsets and the
              warmth of Balinese hospitality.
            </p>
          </div>
          <div className="grid h-[32rem] grid-cols-2 grid-rows-2 gap-3 md:grid-cols-[minmax(0,1.4fr)_minmax(0,1fr)_minmax(0,1fr)]">
            <Photo src="/images/design/venue-pool-sunset.webp" alt="Swimming pool with a Balinese gate and palm trees at sunset at Bintang Bali Resort"
              className="row-span-2"
              // A landscape photo in a tall slot: the slot's height decides the size needed.
              sizes="(min-width: 768px) 40vw, 100vw"
            />
            <Photo src="/images/design/venue-pool.webp" alt="Resort pool with a Balinese pavilion and palm trees" />
            <Photo src="/images/design/venue-beach-dining.webp" alt="Beachfront dining deck at sunset" className="hidden md:block md:row-span-2" />
            <Photo src="/images/design/venue-beach.webp" alt="Beach loungers and umbrellas by the sea" />
          </div>
          <div className="flex flex-col gap-6 border-2 border-white/80 p-6 sm:flex-row sm:items-center sm:justify-between">
            <div className="flex items-center gap-4">
              <svg viewBox="0 0 24 24" fill="currentColor" className="h-9 w-9 shrink-0" aria-hidden>
                <path d="M12 2a7 7 0 0 0-7 7c0 5.2 7 13 7 13s7-7.8 7-13a7 7 0 0 0-7-7Zm0 9.5A2.5 2.5 0 1 1 12 6.5a2.5 2.5 0 0 1 0 5Z" />
              </svg>
              <p className="text-lg font-bold leading-tight">
                {venue.name}
                <br />
                <span className="font-normal text-white/90">{venue.address}</span>
              </p>
            </div>
            <div className="flex flex-wrap gap-3">
              <Link
                href="/venue"
                className="btn-white flex h-12 items-center justify-center rounded-md bg-white px-8 text-sm font-bold text-(--brand-ink)"
              >
                Plan your stay
              </Link>
              <a
                href={venue.mapUrl}
                target="_blank"
                rel="noopener noreferrer"
                className="flex h-12 items-center justify-center rounded-md border-2 border-white px-8 text-sm font-bold text-white transition-colors hover:bg-white hover:text-(--brand-ink)"
              >
                View location
              </a>
            </div>
          </div>
        </div>
      </section>

      {/* Tickets (old /pricing links redirect here) */}
      <section id="pricing" className="scroll-mt-20 bg-(--brand-yellow)">
        <div className="mx-auto flex w-full max-w-6xl flex-col gap-12 px-6 py-24">
          <div className="flex flex-col gap-3">
            <Eyebrow className="text-(--brand-ink)">Your place at the frontier</Eyebrow>
            <h2 className="text-4xl font-bold tracking-tight text-(--brand-ink) sm:text-5xl">
              Choose your <em className="font-bold text-(--brand-coral)">ticket.</em>
            </h2>
            <p className="max-w-3xl pt-2 text-lg leading-8 text-(--brand-ink)">
              <strong>Register early. Enjoy greater savings.</strong> Take advantage of our exclusive
              Super Early Bird and Early Bird rates. Choose an APAC Member, Non-Member or Group Pass and
              secure your place at The Next Frontier.
            </p>
          </div>
          {/* Rate table: one row per sale period, the current one highlighted. */}
          <div className="border-2 border-(--brand-ink) bg-white text-(--brand-ink) shadow-[10px_10px_0_var(--brand-blue)]">
            <div className="hidden grid-cols-[1.6fr_1fr_1fr_1fr] gap-6 bg-(--brand-blue) px-8 py-5 text-sm font-bold uppercase tracking-[0.08em] text-white md:grid">
              <span>Ticket period</span>
              <span>APAC Member</span>
              <span>Non-Member</span>
              <span>
                Group Pass
                <span className="block text-[11px] font-medium normal-case tracking-normal text-white/80">
                  total for {GROUP_MIN_SIZE} people
                </span>
              </span>
            </div>
            {pricingTiers.map((tier) => {
              const status = tierStatus(tier);
              const current = status === "on-sale" || status === "next";
              const ended = status === "ended";
              // perPerson: shown under a group total, e.g. "S$ 605 / pax".
              const price = (value: number | undefined, label: string, perPerson?: number) => (
                <div className="flex flex-col">
                  <span className="text-xs font-semibold uppercase tracking-[0.08em] text-(--brand-text) md:hidden">{label}</span>
                  {value ? (
                    <>
                      <span className={`text-3xl font-extrabold tracking-tight ${ended ? "line-through" : ""}`}>
                        {formatSGD(value)}
                      </span>
                      {perPerson && <span className="text-sm font-semibold text-(--brand-text)">{formatSGD(perPerson)} / pax</span>}
                    </>
                  ) : (
                    <span className="text-lg font-semibold text-(--brand-text)">Non-Member rate</span>
                  )}
                </div>
              );
              return (
                <div
                  key={tier.id}
                  className={`grid grid-cols-2 gap-x-6 gap-y-5 border-t-2 border-(--brand-ink)/10 px-6 py-7 first-of-type:border-t-0 md:grid-cols-[1.6fr_1fr_1fr_1fr] md:items-center md:px-8 ${
                    current ? "relative bg-(--brand-tint)" : ""
                  } ${ended ? "opacity-50" : ""}`}
                >
                  {current && <span className="absolute inset-y-0 left-0 w-1.5 bg-(--brand-coral)" aria-hidden />}
                  <div className="col-span-2 flex flex-col gap-1 md:col-span-1">
                    <div className="flex flex-wrap items-center gap-3">
                      <h3 className="text-2xl font-bold tracking-tight">{tier.name}</h3>
                      <span
                        className={`px-2.5 py-1 text-[11px] font-bold uppercase tracking-[0.08em] ${
                          current ? "bg-(--brand-teal)" : "bg-(--brand-cream) text-(--brand-text)"
                        }`}
                      >
                        {tierStatusLabel[status]}
                      </span>
                    </div>
                    <p className="text-xs font-bold uppercase tracking-[0.08em] text-(--brand-coral)">{tier.tagline}</p>
                    <p className="text-sm text-(--brand-text)">{tierDateRange(tier)}</p>
                  </div>
                  {price(tier.memberPrice, "APAC Member")}
                  {price(tier.nonMemberPrice, "Non-Member")}
                  <div className="col-span-2 md:col-span-1">
                    {price(
                      tier.groupPricePerPerson && tier.groupPricePerPerson * GROUP_MIN_SIZE,
                      `Group Pass, total for ${GROUP_MIN_SIZE} people`,
                      tier.groupPricePerPerson,
                    )}
                  </div>
                </div>
              );
            })}
          </div>

          {/* Membership nudge: non-members can join APAC to get the member rate. */}
          <div className="-mt-4 flex flex-col gap-5 border-2 border-(--brand-ink) bg-(--brand-cream) px-6 py-6 text-(--brand-ink) sm:flex-row sm:items-center sm:justify-between md:px-8">
            <div className="flex flex-col gap-1">
              <p className="text-xl font-bold tracking-tight">Not an APAC Member yet?</p>
              <p className="text-sm leading-6 text-(--brand-text)">
                Join APAC to enjoy exclusive conference rates and year-round membership benefits.
              </p>
            </div>
            <a
              href="https://apacoaches.org/join-us/"
              target="_blank"
              rel="noopener noreferrer"
              className="btn-outline flex h-12 shrink-0 items-center justify-center rounded-full border-2 border-(--brand-ink) bg-(--brand-ink) px-8 text-sm font-bold uppercase text-white"
            >
              Join APAC
            </a>
          </div>

          {/* What every pass includes + register */}
          <div className="grid gap-10 md:grid-cols-[1.4fr_1fr] md:items-end">
            <div className="flex flex-col gap-4">
              <p className="text-lg font-bold text-(--brand-ink)">Every pass includes</p>
              <ul className="grid gap-x-8 gap-y-3 sm:grid-cols-2">
                {ticketInclusions.map((item) => (
                  <li key={item} className="flex items-start gap-3 text-sm text-(--brand-ink)">
                    <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="3" className="mt-0.5 h-4 w-4 shrink-0 text-(--brand-coral)" aria-hidden>
                      <path d="m4 12 5 5L20 6" />
                    </svg>
                    {item}
                  </li>
                ))}
              </ul>
            </div>
            <div className="flex flex-col gap-4 text-(--brand-ink)">
              <p className="text-sm leading-6">
                All prices are quoted in Singapore Dollars (SGD) and include applicable Indonesian taxes.
                PayPal charges in SGD; Indonesian payment methods via Xendit charge the IDR equivalent at
                the day’s exchange rate. Flights, accommodation, airport transfers, travel insurance and
                personal expenses are not included. Tickets are non-refundable for participant cancellations
                but transferable. The APAC Member rate is confirmed by logging in to your apacoaches.org
                account. Bringing more than{" "}
                {GROUP_MAX_SIZE} people?{" "}
                <EmailLink className="font-bold underline">
                  Contact us
                </EmailLink>
                .
              </p>
              <RegisterLink
                href="/register"
                className="btn-outline flex h-14 w-full items-center justify-center rounded-full border-2 border-(--brand-ink) bg-(--brand-ink) text-base font-bold uppercase text-white sm:w-72"
              >
                Register now
              </RegisterLink>
            </div>
          </div>
        </div>
      </section>

      {/* Partners */}
      <section className="bg-white">
        <div className="mx-auto flex w-full max-w-6xl flex-col items-center gap-10 px-6 py-24">
          <div className="flex flex-col items-center gap-3 text-center">
            <Eyebrow className="text-(--brand-ink)">Together at the frontier</Eyebrow>
            <h2 className="text-4xl font-bold tracking-tight text-(--brand-ink) sm:text-5xl">Sponsorship Partners</h2>
            <p className="max-w-xl leading-7">
              Meet the sponsors investing in the future of coaching and human-centred leadership.
            </p>
          </div>
          <div className="grid w-full grid-cols-2 border-y border-(--brand-text)/50 sm:grid-cols-3 lg:grid-cols-6">
            {Array.from({ length: 6 }, (_, i) => (
              <div
                key={i}
                className="flex h-24 items-center justify-center border-r border-(--brand-text)/30 px-3 text-center text-sm text-(--brand-text)/70 last:border-r-0"
              >
                Sponsor to be announced
              </div>
            ))}
          </div>
          <Link
            href="/sponsors"
            className="link-arrow flex items-center gap-2 border-b-2 border-(--brand-ink) pb-1 text-sm font-bold text-(--brand-ink)"
          >
            Explore sponsorship opportunities
            <span aria-hidden>→</span>
          </Link>
        </div>
      </section>

      {/* FAQ */}
      <section className="bg-(--brand-cream)">
        <div className="mx-auto grid w-full max-w-6xl gap-10 px-6 py-24 md:grid-cols-[minmax(0,2fr)_minmax(0,3fr)]">
          <div className="flex flex-col gap-3">
            <Eyebrow className="text-(--brand-ink)">Good to know</Eyebrow>
            <h2 className="text-4xl font-bold leading-[1.1] tracking-tight text-(--brand-ink) sm:text-5xl">
              Questions,
              <br />
              <em className="font-bold text-(--brand-coral)">answered.</em>
            </h2>
            <p className="mt-2 leading-7">
              Find answers about tickets, travel, conference language, accessibility and the Cultural
              Dinner.
            </p>
            <Link
              href="/faq"
              className="btn-outline mt-4 flex h-12 w-fit items-center rounded-full border-2 border-(--brand-ink) px-7 text-sm font-bold uppercase text-(--brand-ink)"
            >
              Read all FAQs
            </Link>
            <p className="mt-6 text-sm">Can’t find what you need?</p>
            <EmailLink
              className="link-arrow flex w-fit items-center gap-2 border-b-2 border-(--brand-ink) pb-1 text-sm font-bold text-(--brand-ink)"
            >
              Contact the conference team
              <span aria-hidden>→</span>
            </EmailLink>
          </div>
          <div className="flex flex-col border-t border-(--brand-text)/60">
            {faqs.map((faq, i) => (
              <details key={faq.question} open={i === 0} className="group border-b border-(--brand-text)/60 py-4">
                <summary className="flex cursor-pointer list-none items-center justify-between gap-4 font-bold text-(--brand-ink) decoration-(--brand-coral) decoration-2 underline-offset-4 hover:underline">
                  {faq.question}
                  <span className="text-xl transition-transform group-open:rotate-45" aria-hidden>
                    +
                  </span>
                </summary>
                <p className="mt-3 text-sm leading-6">{faq.answer}</p>
              </details>
            ))}
          </div>
        </div>
      </section>

      {/* Closing call to action */}
      <section className="relative overflow-hidden bg-(--brand-blue) text-white">
        <Image src="/images/design/cta-ballroom.webp" alt="" fill sizes="100vw" className="object-cover" />
        {/* Dark overlay so the white and yellow text stays readable on the photo. */}
        <div
          aria-hidden
          className="absolute inset-0 bg-(--brand-night)/65 bg-[radial-gradient(ellipse_at_center,rgb(0_17_44/0.35),transparent_70%)]"
        />
        <div className="relative mx-auto flex w-full max-w-4xl flex-col items-center gap-6 px-6 py-24 text-center">
          <p className="text-lg font-bold uppercase text-(--brand-yellow)">Bali · {event.date}</p>
          <h2 className="text-4xl font-extrabold uppercase leading-[1.05] tracking-tight sm:text-6xl">
            {event.name}
            <br />
            starts <em className="font-extrabold text-(--brand-yellow)">with us.</em>
          </h2>
          <p className="max-w-lg leading-7 text-white/90">
            The next frontier is not simply something we wait for. It is something we create
            together.
          </p>
          <RegisterLink
            href="/register"
            className="btn-yellow-on-dark flex h-12 items-center justify-center rounded-full bg-(--brand-yellow) px-10 text-sm font-bold text-(--brand-ink)"
          >
            Register Now
          </RegisterLink>
          <p className="pt-4 text-sm font-bold uppercase tracking-wide text-(--brand-yellow)">
            One Region. One Coaching Community. One Shared Future.
          </p>
        </div>
      </section>
    </div>
  );
}
