import type { Metadata } from "next";
import { pageMetadata } from "@/app/data/seo";
import PageHero from "../components/PageHero";
import { termsClosing, termsIntro, termsParts } from "../data/terms";
import EmailLink from "@/app/components/EmailLink";

export const metadata: Metadata = pageMetadata({
  path: "/terms",
  title: "Terms & Conditions",
  description:
    "Registration Terms & Conditions for APAC Coaching Conference 2027.",
});

export default function TermsPage() {
  // Clauses are numbered within each part, as in the editorial master.
  return (
    <div className="flex flex-col bg-(--brand-cream) text-(--brand-ink)">
      <PageHero
        eyebrow="Registration Terms & Conditions"
        title="Terms &"
        highlight="conditions."
        description={termsIntro}
      />

      <div className="mx-auto grid w-full max-w-6xl gap-10 px-6 py-16 md:grid-cols-[minmax(0,240px)_minmax(0,1fr)] md:gap-14">
        <nav aria-label="Terms sections" className="md:sticky md:top-24 md:self-start">
          <p className="mb-4 text-sm font-bold uppercase tracking-[0.14em] text-(--brand-coral)">Contents</p>
          <ol className="flex flex-col gap-4 text-sm">
            {termsParts.map((part) => (
              <li key={part.id} className="flex flex-col gap-1.5">
                <a href={`#${part.id}`} className="font-bold hover:underline">
                  {part.title}
                </a>
                <ol className="flex flex-col gap-1 border-l-2 border-(--brand-ink)/15 pl-3 text-(--brand-text)">
                  {part.clauses.map((clause, i) => (
                    <li key={clause.title}>
                      <a href={`#${part.id}-${i + 1}`} className="hover:text-(--brand-ink) hover:underline">
                        {i + 1}. {clause.title}
                      </a>
                    </li>
                  ))}
                </ol>
              </li>
            ))}
          </ol>
        </nav>

        <div className="flex flex-col gap-14">
          {termsParts.map((part) => (
            <section key={part.id} id={part.id} className="flex scroll-mt-24 flex-col gap-6">
              <h2 className="border-b-4 border-(--brand-coral) pb-3 text-3xl font-bold tracking-tight sm:text-4xl">
                {part.title}
              </h2>
              {part.clauses.map((clause, i) => (
                <article
                  key={clause.title}
                  id={`${part.id}-${i + 1}`}
                  className="grid scroll-mt-24 gap-3 border-b border-(--brand-text)/30 pb-6 sm:grid-cols-[3rem_minmax(0,1fr)]"
                >
                  <span className="text-2xl font-bold text-(--brand-coral)">{String(i + 1).padStart(2, "0")}</span>
                  <div className="flex flex-col gap-3">
                    <h3 className="text-xl font-bold">{clause.title}</h3>
                    {clause.paragraphs.map((paragraph, p) => (
                      <p key={p} className="text-base leading-7">
                        {paragraph}
                      </p>
                    ))}
                    {clause.contact && (
                      <EmailLink
                        className="link-arrow flex w-fit items-center gap-2 border-b-2 border-(--brand-ink) pb-0.5 text-sm font-bold"
                      >
                        Email our conference team <span aria-hidden>→</span>
                      </EmailLink>
                    )}
                  </div>
                </article>
              ))}
            </section>
          ))}
          <p className="text-lg font-semibold">{termsClosing}</p>
        </div>
      </div>
    </div>
  );
}
