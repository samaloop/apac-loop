import type { Metadata } from "next";
import Link from "next/link";
import PageHero from "../components/PageHero";
import { faqGroups } from "../data/faq";
import { contactEmailUrl, event, helpWhatsAppUrl } from "../data/event";
import { travelPartner } from "../data/venue";

export const metadata: Metadata = {
  title: "Help & FAQ | APAC Coaching Conference Bali 2027",
  description:
    "Answers about the conference, tickets and payment, venue and travel, and the APAC Cultural Dinner at Bintang Bali Resort, 22–23 September 2027.",
};

const groupColors = ["bg-(--brand-coral)", "bg-(--brand-teal)", "bg-(--brand-yellow)", "bg-(--brand-lilac)"];

export default function FaqPage() {
  return (
    <div className="flex flex-col bg-(--brand-cream) text-(--brand-ink)">
      <PageHero
        eyebrow="Help & FAQ"
        title="Questions,"
        highlight="answered."
        description="Everything you need to know before joining us at The Next Frontier."
      />

      <div className="mx-auto grid w-full max-w-6xl gap-10 px-6 py-16 md:grid-cols-[minmax(0,260px)_minmax(0,1fr)] md:gap-14">
        {/* Topic navigation */}
        <nav aria-label="FAQ topics" className="md:sticky md:top-24 md:self-start">
          <p className="mb-4 text-sm font-bold uppercase tracking-[0.14em] text-(--brand-coral)">Topics</p>
          <ul className="flex flex-wrap gap-2 md:flex-col md:gap-0 md:border-l-2 md:border-(--brand-ink)/15">
            {faqGroups.map((group, i) => (
              <li key={group.id}>
                <a
                  href={`#${group.id}`}
                  className="flex items-center gap-3 border-2 border-(--brand-ink) bg-white px-3 py-2 text-sm font-bold transition-colors hover:bg-(--brand-tint) md:-ml-0.5 md:border-0 md:border-l-2 md:border-transparent md:bg-transparent md:px-4 md:py-3 md:hover:border-(--brand-coral) md:hover:bg-transparent"
                >
                  <span className={`h-2.5 w-2.5 shrink-0 rounded-full ${groupColors[i % groupColors.length]}`} aria-hidden />
                  {group.title}
                </a>
              </li>
            ))}
          </ul>
        </nav>

        {/* Question groups */}
        <div className="flex flex-col gap-16">
          {faqGroups.map((group, i) => (
            <section key={group.id} id={group.id} className="flex scroll-mt-24 flex-col gap-4">
              <div className="flex flex-col gap-2">
                <span className={`h-2 w-16 ${groupColors[i % groupColors.length]}`} aria-hidden />
                <h2 className="text-3xl font-bold tracking-tight sm:text-4xl">{group.title}</h2>
                {group.intro && <p className="text-lg leading-8">{group.intro}</p>}
              </div>
              <div className="flex flex-col border-t border-(--brand-text)/60">
                {group.items.map((item) => (
                  <details key={item.question} className="group border-b border-(--brand-text)/60 py-4">
                    <summary className="flex cursor-pointer list-none items-center justify-between gap-4 text-lg font-bold decoration-(--brand-coral) decoration-2 underline-offset-4 hover:underline">
                      {item.question}
                      <span className="shrink-0 text-2xl transition-transform group-open:rotate-45" aria-hidden>
                        +
                      </span>
                    </summary>
                    <div className="mt-3 flex flex-col gap-3 text-base leading-7">
                      {item.answer.map((paragraph, p) => (
                        <div key={p} className="flex flex-col gap-3">
                          <p>{paragraph}</p>
                          {p === 0 && item.list && (
                            <ul className="flex flex-col gap-2">
                              {item.list.map((line) => (
                                <li key={line} className="flex items-start gap-3">
                                  <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="3" className="mt-1 h-4 w-4 shrink-0 text-(--brand-coral)" aria-hidden>
                                    <path d="m4 12 5 5L20 6" />
                                  </svg>
                                  {line}
                                </li>
                              ))}
                            </ul>
                          )}
                        </div>
                      ))}
                      {(item.contact || item.travelPartner) && (
                        <div className="flex flex-wrap gap-x-6 gap-y-2 pt-1">
                          {item.contact && (
                            <a
                              href={contactEmailUrl}
                              className="link-arrow flex w-fit items-center gap-2 border-b-2 border-(--brand-ink) pb-0.5 text-sm font-bold"
                            >
                              Email our conference team <span aria-hidden>→</span>
                            </a>
                          )}
                          {item.travelPartner && (
                            <a
                              href={travelPartner.url}
                              target="_blank"
                              rel="noopener noreferrer"
                              className="link-arrow flex w-fit items-center gap-2 border-b-2 border-(--brand-ink) pb-0.5 text-sm font-bold"
                            >
                              Hotels, tours &amp; transfers with {travelPartner.name} <span aria-hidden>↗</span>
                            </a>
                          )}
                        </div>
                      )}
                    </div>
                  </details>
                ))}
              </div>
            </section>
          ))}
        </div>
      </div>

      {/* Still have questions */}
      <section className="bg-(--brand-blue) text-white">
        <div className="mx-auto flex w-full max-w-4xl flex-col items-center gap-5 px-6 py-20 text-center">
          <p className="text-sm font-bold uppercase tracking-[0.14em] text-(--brand-yellow)">Still have questions?</p>
          <h2 className="text-4xl font-bold tracking-tight sm:text-5xl">
            We&apos;re here to <em className="font-bold text-(--brand-yellow)">help.</em>
          </h2>
          <p className="max-w-2xl text-lg leading-8 text-white/90">
            Whether you have questions about registration, travel arrangements or your overall conference
            experience, our team will be happy to assist you.
          </p>
          <div className="mt-2 flex flex-wrap justify-center gap-3">
            <a
              href={contactEmailUrl}
              className="btn-yellow-on-dark flex h-14 items-center rounded-full bg-(--brand-yellow) px-10 text-base font-bold uppercase text-(--brand-ink)"
            >
              Email us
            </a>
            <a
              href={helpWhatsAppUrl}
              target="_blank"
              rel="noopener noreferrer"
              className="flex h-14 items-center rounded-full border-2 border-white px-10 text-base font-bold uppercase transition-colors hover:bg-white hover:text-(--brand-ink)"
            >
              WhatsApp our team
            </a>
          </div>
          <p className="text-base">
            Email:{" "}
            <a href={contactEmailUrl} className="font-bold text-(--brand-yellow) underline underline-offset-4">
              {event.email}
            </a>
          </p>
          <p className="pt-4 text-base text-white/80">
            We look forward to welcoming you to Bali for an inspiring and memorable experience at The Next
            Frontier.
          </p>
          <Link href="/register" className="text-sm font-bold underline underline-offset-4">
            Ready to join? Register now
          </Link>
        </div>
      </section>
    </div>
  );
}
