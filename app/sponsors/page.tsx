import type { Metadata } from "next";
import { pageMetadata } from "@/app/data/seo";
import PageHero from "../components/PageHero";
import EmailLink from "@/app/components/EmailLink";

export const metadata: Metadata = pageMetadata({
  path: "/sponsors",
  title: "Sponsorship Partners",
  description:
    "Partner with APAC Coaching Conference 2027 in Bali and connect with a specialist international audience of coaches, leaders, HR and L&D professionals and changemakers.",
});

// Editorial master, section 07. Package amounts and benefits are published
// only once approved, so the levels show their descriptions alone.
const levels = [
  {
    name: "Frontier Sponsorship",
    body: "Our premier sponsorship opportunity, designed for organisations seeking prominent visibility and meaningful engagement.",
    color: "bg-(--brand-yellow)",
    premier: true,
  },
  {
    name: "Impact Sponsorship",
    body: "Connect your brand with leadership, people development and organisational transformation.",
    color: "bg-(--brand-coral)",
  },
  {
    name: "Community Sponsorship",
    body: "Support the coaching community and participate in a shared learning experience.",
    color: "bg-(--brand-teal)",
  },
  {
    name: "Supporting Sponsorship",
    body: "Contribute to the conference and connect with a specialist professional audience.",
    color: "bg-(--brand-lilac)",
  },
];

// Partnership enquiries go to the partnership inbox, with a ready-made subject.
const PARTNERSHIP_EMAIL = "partnership@apacconference2027.com";

const rings = (at: string, step: number, alpha: number) =>
  `repeating-radial-gradient(circle at ${at}, transparent 0 ${step - 1}px, rgb(255 255 255 / ${alpha}) ${step - 1}px ${step}px)`;

export default function SponsorsPage() {
  return (
    <div className="flex flex-col bg-(--brand-cream) text-(--brand-ink)">
      <PageHero
        eyebrow="Sponsorship Partners"
        title="Together at"
        highlight="the frontier."
        description="Invest in people. Transform organisations. Create impact beyond borders."
      />

      {/* Intro + purpose */}
      <section className="mx-auto grid w-full max-w-6xl gap-10 px-6 py-20 md:grid-cols-2 md:gap-16">
        <p className="text-2xl font-semibold leading-snug sm:text-3xl">
          Partner with APAC Coaching Conference Bali 2027 and connect with a specialist international
          audience of coaches, leaders, HR and L&amp;D professionals and changemakers.
        </p>
        <div className="flex flex-col gap-4">
          <p className="text-sm font-bold uppercase tracking-[0.14em] text-(--brand-coral)">A sponsorship with purpose</p>
          <p className="text-lg leading-8">
            Our sponsorships bring together organisations that believe in human potential, conscious
            leadership and meaningful change. Explore opportunities for brand recognition, professional
            engagement and organisational learning.
          </p>
        </div>
      </section>

      {/* Sponsorship levels */}
      <section className="bg-white">
        <div className="mx-auto flex w-full max-w-6xl flex-col gap-10 px-6 py-20">
          <h2 className="text-4xl font-bold tracking-tight sm:text-5xl">
            Sponsorship <em className="font-bold text-(--brand-coral)">opportunities.</em>
          </h2>
          <div className="grid gap-5 md:grid-cols-3">
            {levels.map((level) => (
              <div
                key={level.name}
                className={`flex flex-col border-2 border-(--brand-blue) bg-white ${level.premier ? "shadow-[10px_10px_0_var(--brand-blue)] md:col-span-3" : ""}`}
              >
                <div
                  className={`flex items-end rounded-tr-[56px] px-7 pt-10 pb-5 ${level.color}`}
                  style={{ backgroundImage: rings("100% 0%", 22, 0.28) }}
                >
                  <h3 className="text-3xl font-bold tracking-tight">{level.name}</h3>
                </div>
                <div className="flex flex-1 flex-col gap-3 px-7 py-7">
                  {level.premier && (
                    <p className="w-fit bg-(--brand-ink) px-2.5 py-1 text-[11px] font-bold uppercase tracking-[0.1em] text-white">
                      Premier sponsorship
                    </p>
                  )}
                  <p className="text-lg leading-8">{level.body}</p>
                </div>
              </div>
            ))}
          </div>
          <p className="text-sm text-(--brand-text)">
            Package details and benefits are shared in the sponsorship proposal.
          </p>
        </div>
      </section>

      {/* Become a partner */}
      <section className="bg-(--brand-blue) text-white" style={{ backgroundImage: rings("90% 20%", 60, 0.07) }}>
        <div className="mx-auto grid w-full max-w-6xl gap-8 px-6 py-20 md:grid-cols-[minmax(0,1.3fr)_minmax(0,1fr)] md:items-center">
          <div className="flex flex-col gap-4">
            <p className="text-sm font-bold uppercase tracking-[0.14em] text-(--brand-yellow)">Become a sponsorship partner</p>
            <h2 className="text-4xl font-bold leading-tight sm:text-5xl">Let&apos;s build the frontier together.</h2>
            <p className="text-lg leading-8 text-white/90">
              We welcome conversations with organisations whose purpose aligns with The Next Frontier.
              Contact our team to request the sponsorship proposal and discuss available opportunities.
            </p>
            <p className="text-lg">
              Email:{" "}
              <EmailLink email={PARTNERSHIP_EMAIL} className="font-bold text-(--brand-yellow) underline underline-offset-4">
                {PARTNERSHIP_EMAIL}
              </EmailLink>
            </p>
          </div>
          <div className="flex flex-col gap-3 sm:flex-row md:flex-col md:items-start">
            <EmailLink
              email={PARTNERSHIP_EMAIL}
              subject="Partnering with APAC Coaching Conference Bali 2027"
              className="btn-yellow-on-dark flex h-14 items-center justify-center rounded-full bg-(--brand-yellow) px-10 text-base font-bold uppercase text-(--brand-ink)"
            >
              Become a sponsorship partner
            </EmailLink>
            <EmailLink
              email={PARTNERSHIP_EMAIL}
              subject="Sponsorship proposal request: APAC Coaching Conference Bali 2027"
              className="flex h-14 items-center justify-center rounded-full border-2 border-white px-10 text-base font-bold uppercase transition-colors hover:bg-white hover:text-(--brand-ink)"
            >
              Request sponsorship proposal
            </EmailLink>
          </div>
        </div>
      </section>

      {/* Partner recognition: approved names and logos only, once confirmed */}
      <section className="mx-auto flex w-full max-w-6xl flex-col items-center gap-8 px-6 py-20 text-center">
        <p className="text-sm font-bold uppercase tracking-[0.14em] text-(--brand-coral)">Sponsorship Partners</p>
        <div className="grid w-full grid-cols-2 border-y border-(--brand-text)/50 sm:grid-cols-4">
          {Array.from({ length: 4 }, (_, i) => (
            <div
              key={i}
              className="flex h-24 items-center justify-center border-r border-(--brand-text)/30 px-3 text-sm text-(--brand-text)/70 last:border-r-0"
            >
              Sponsor to be announced
            </div>
          ))}
        </div>
      </section>
    </div>
  );
}
