import type { Metadata } from "next";
import { pageMetadata } from "@/app/data/seo";
import Image from "next/image";
import Link from "next/link";
import PageHero from "../components/PageHero";
import RegisterLink from "@/app/components/RegisterLink";

export const metadata: Metadata = pageMetadata({
  path: "/about",
  title: "About",
  description:
    "The community, collaborators and purpose behind APAC Coaching Conference 2027 in Bali, organised by the Asia Pacific Alliance of Coaches.",
});

const organizations = [
  {
    eyebrow: "About APAC",
    website: { href: "https://apacoaches.org/", label: "Visit apacoaches.org" },
    logo: { src: "/images/logo_apac.webp", alt: "Asia Pacific Alliance of Coaches", width: 310, height: 174 },
    lead: "The Asia Pacific Alliance of Coaches (APAC) brings together coaches and professionals across the region to foster connection, shared learning and dialogue about the evolving role of coaching.",
    body: ["Its biennial conference creates a space to explore new possibilities and strengthen the impact of coaching across people, organisations and society."],
  },
  {
    eyebrow: "About Loop Institute of Coaching",
    website: { href: "https://www.loop-indonesia.com/", label: "Visit loop-indonesia.com" },
    logo: { src: "/images/design/logo-loop-new.webp", alt: "Loop Institute of Coaching", width: 316, height: 108 },
    lead: "Pioneering Coaching Excellence in Indonesia",
    body: [
      "Established in 2009 by Ina Rizqie Amalia, MCC, and Kurnia Siregar, MCC, Loop Institute of Coaching is one of the pioneers in advancing professional coaching and building coaching cultures in Indonesia.",
      "Through its ICF-accredited coaching education programmes (Level 1, Level 2 and Continuing Coach Education), executive coaching and leadership development initiatives, Loop has supported hundreds of organisations and reached more than 31,000 programme participants.",
      "As the Official Strategic Local Partner of the APAC Coaching Conference Bali 2027, Loop shares APAC’s commitment to advancing coaching, developing people and creating meaningful impact across borders.",
    ],
  },
];

// Organising & Steering Committee. Add `photo` (square image in
// /public/images/committee/) once we have it; until then the card shows initials.
const committee: { name: string; credential?: string; roles: string[]; photo?: string }[] = [
  { name: "Ina Rizqie Amalia", credential: "MCC", roles: ["Conference Co-Chair", "Co-founder, Loop Institute of Coaching"], photo: "/images/committee/ina-rizqie-amalia.webp" },
  { name: "M. Kurnia Siregar", credential: "MCC", roles: ["Conference Co-Chair", "Co-founder, Loop Institute of Coaching"], photo: "/images/committee/kurnia-siregar.webp" },
  { name: "Suyin Ong", credential: "MCC", roles: ["APAC President"], photo: "/images/committee/suyin-ong-2.webp" },
  { name: "Irene Chia", credential: "PCC", roles: ["APAC Past President"], photo: "/images/committee/irene-chia.webp" },
  { name: "Lydia Goh", credential: "PCC", roles: ["Co-founder, APAC"], photo: "/images/committee/lydia-goh.webp" },
];

const initials = (name: string) =>
  name
    .split(" ")
    .filter((part) => /^[A-Z][a-z]/.test(part))
    .slice(0, 2)
    .map((part) => part[0])
    .join("");

// The three pillars (people, systems, society), in the conference copy.
const lenses = [
  { title: "For people", body: "Inspire individuals to unlock their potential and lead with purpose." },
  { title: "For systems", body: "Transform organisations through conscious leadership, learning and collaboration." },
  { title: "For society", body: "Shape a more inclusive, connected and empowered future." },
];

export default function AboutPage() {
  return (
    <div className="flex flex-col bg-(--brand-cream) text-(--brand-ink)">
      <PageHero
        eyebrow="About the conference"
        title="Coaching beyond"
        highlight="boundaries."
        description="Meet the community, collaborators and purpose behind APAC Coaching Conference Bali 2027."
      />

      <section className="mx-auto flex w-full max-w-6xl flex-col px-6 py-16">
        {organizations.map((org, i) => (
          <div
            key={org.eyebrow}
            className={`grid gap-8 py-12 md:grid-cols-[minmax(0,1fr)_minmax(0,1.75fr)] ${i > 0 ? "border-t border-[#b0b0b0]" : ""}`}
          >
            <div className="flex flex-col gap-6">
              <p className="text-base font-bold uppercase sm:text-xl">{org.eyebrow}</p>
              <a href={org.website.href} target="_blank" rel="noopener noreferrer" className="w-fit transition-opacity hover:opacity-75">
                <Image src={org.logo.src} alt={org.logo.alt} width={org.logo.width} height={org.logo.height} className="h-auto w-56 sm:w-72" />
              </a>
            </div>
            <div className="flex flex-col gap-4 text-lg leading-8">
              <p className="font-bold">{org.lead}</p>
              {org.body.map((paragraph) => (
                <p key={paragraph}>{paragraph}</p>
              ))}
              <a
                href={org.website.href}
                target="_blank"
                rel="noopener noreferrer"
                className="link-arrow mt-2 flex w-fit items-center gap-2 border-b-2 border-(--brand-ink) pb-1 text-base font-bold"
              >
                {org.website.label} <span aria-hidden>↗</span>
              </a>
            </div>
          </div>
        ))}
      </section>

      <section className="border-t border-[#b0b0b0] bg-(--brand-cream)">
        <div className="mx-auto flex w-full max-w-6xl flex-col gap-10 px-6 py-20">
          <h2 className="text-4xl font-bold leading-tight tracking-[-0.05em] sm:text-6xl">
            Organising &amp; <em className="font-bold text-(--brand-coral)">Steering Committee</em>
          </h2>
          <ul className="grid grid-cols-2 gap-x-6 gap-y-10 sm:grid-cols-3 lg:grid-cols-5">
            {committee.map((member) => (
              <li key={member.name} className="flex flex-col items-center gap-4 text-center">
                <div className="relative h-32 w-32 overflow-hidden rounded-full border-4 border-white bg-(--brand-blue) shadow-[6px_6px_0_var(--brand-yellow)] sm:h-36 sm:w-36">
                  {member.photo ? (
                    <Image src={member.photo} alt={member.name} fill sizes="144px" className="object-cover" />
                  ) : (
                    <span className="flex h-full w-full items-center justify-center text-4xl font-bold text-white" aria-hidden>
                      {initials(member.name)}
                    </span>
                  )}
                </div>
                <div className="flex flex-col gap-1">
                  <p className="text-lg font-bold leading-snug">
                    {member.name}
                    {member.credential && <>, {member.credential}</>}
                  </p>
                  {member.roles.map((role) => (
                    <p key={role} className="text-xs font-bold uppercase tracking-[0.08em] text-(--brand-coral)">{role}</p>
                  ))}
                </div>
              </li>
            ))}
          </ul>
        </div>
      </section>

      <section className="bg-white">
        <div className="mx-auto grid w-full max-w-6xl gap-12 px-6 py-24 md:grid-cols-2">
          <div className="flex flex-col justify-between gap-10">
            <div className="flex flex-col gap-6">
              <h2 className="text-4xl leading-tight tracking-[-0.05em] sm:text-6xl">
                Why <em className="font-bold text-(--brand-coral)">The Next Frontier?</em>
              </h2>
              <p className="text-lg leading-8">
                In a rapidly changing world, the questions facing leaders, coaches and communities are
                becoming more complex. The Next Frontier invites us to move beyond familiar approaches,
                embrace uncertainty and explore how human-centred practices can create lasting impact.
              </p>
            </div>
            <div className="flex flex-wrap gap-4">
              <Link
                href="/agenda"
                className="btn-yellow flex h-16 w-fit items-center rounded-full bg-(--brand-yellow) px-10 text-lg font-bold uppercase"
              >
                Explore the agenda
              </Link>
              <RegisterLink
                href="/register"
                className="btn-outline flex h-16 w-fit items-center rounded-full border-2 border-(--brand-ink) px-10 text-lg font-bold uppercase"
              >
                Register now
              </RegisterLink>
            </div>
          </div>
          <ul className="flex flex-col">
            {lenses.map((lens) => (
              <li key={lens.title} className="flex flex-col gap-2 border-b border-[#b0b0b0] py-6 last:border-b-0">
                <h2 className="text-3xl font-bold tracking-[-0.05em]">{lens.title}</h2>
                <p className="text-lg leading-7">{lens.body}</p>
              </li>
            ))}
          </ul>
        </div>
      </section>

      <section className="bg-(--brand-blue) text-white">
        <div className="mx-auto w-full max-w-6xl px-6 py-16 text-center">
          <p className="text-2xl font-bold uppercase tracking-tight sm:text-4xl">
            One region. One coaching community.{" "}
            <em className="font-bold text-(--brand-yellow)">One shared future.</em>
          </p>
        </div>
      </section>
    </div>
  );
}
