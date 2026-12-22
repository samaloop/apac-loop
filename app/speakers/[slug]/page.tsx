import type { Metadata } from "next";
import { pageMetadata } from "@/app/data/seo";
import Image from "next/image";
import Link from "next/link";
import { notFound } from "next/navigation";
import RegisterLink from "@/app/components/RegisterLink";
import { getSpeaker, speakerHref, speakersWithProfiles, speakers, type Speaker } from "@/app/data/speakers";
import { event } from "@/app/data/event";

// Concentric rings, the site's recurring motif.
const rings = (at: string, step: number, alpha: number) =>
  `repeating-radial-gradient(circle at ${at}, transparent 0 ${step - 1}px, rgb(255 255 255 / ${alpha}) ${step - 1}px ${step}px)`;

const tileColors = ["bg-(--brand-coral)", "bg-(--brand-teal)", "bg-(--brand-yellow)"];

export function generateStaticParams() {
  return speakersWithProfiles.map((speaker) => ({ slug: speaker.slug }));
}

export async function generateMetadata({ params }: PageProps<"/speakers/[slug]">): Promise<Metadata> {
  const { slug } = await params;
  const speaker = getSpeaker(slug);
  if (!speaker?.profile) return {};
  const { photo } = speaker.profile;
  return pageMetadata({
    path: `/speakers/${speaker.slug}`,
    title: `${speaker.name} | Speakers`,
    description: `${speaker.name}, ${speaker.profile.headline}. ${speaker.profile.intro}`,
    // A .jpg copy sits next to each photo: WhatsApp and LinkedIn don't always show .webp.
    image: { url: photo.src.replace(/\.(webp|png)$/, ".jpg"), width: photo.width, height: photo.height, alt: speaker.name },
  });
}

export default async function SpeakerPage({ params }: PageProps<"/speakers/[slug]">) {
  const { slug } = await params;
  const speaker = getSpeaker(slug);
  if (!speaker?.profile) notFound();
  const profile = speaker.profile;

  const nameParts = speaker.name.split(" ");
  const lastName = nameParts.pop() ?? speaker.name;
  const firstNames = nameParts.join(" ");
  const firstName = speaker.firstName ?? nameParts[0] ?? speaker.name;
  const credentials = profile.headline.split("·").map((part) => part.trim());
  const largePhoto = profile.photo.width >= 600;

  const related = (profile.related ?? []).map(getSpeaker).filter((s): s is Speaker => Boolean(s?.profile));
  const others = speakers.filter((s) => s.slug !== speaker.slug);

  return (
    <div className="flex flex-col text-(--brand-text)">
      {/* Hero */}
      <section className="relative overflow-hidden bg-(--brand-night) text-white">
        <div className="absolute inset-0" style={{ backgroundImage: rings("85% 40%", 56, 0.06) }} aria-hidden />
        <svg viewBox="0 0 400 260" className="pointer-events-none absolute -left-40 bottom-0 hidden h-56 w-auto opacity-40 md:block" aria-hidden>
          <path d="M370 260 A230 230 0 0 0 0 75" fill="none" stroke="var(--brand-teal)" strokeOpacity="0.5" strokeWidth="46" />
        </svg>

        <div className="relative mx-auto grid w-full max-w-6xl items-center gap-12 px-6 pt-10 pb-20 md:grid-cols-[1.1fr_0.9fr] md:pt-14 md:pb-24">
          <div className="flex flex-col gap-6">
            <Link
              href="/#speakers"
              className="link-arrow flex w-fit items-center gap-2 border-b-2 border-white/40 pb-1 text-sm font-bold text-white/90"
            >
              <span aria-hidden className="inline-block rotate-180">→</span> Speaker lineup
            </Link>
            <p className="text-sm font-bold uppercase tracking-[0.14em] text-(--brand-yellow) sm:text-base">
              Speaker · {event.tagline}
            </p>
            <h1 className="text-5xl font-extrabold uppercase leading-[0.95] tracking-tight sm:text-7xl">
              {firstNames && <span className="block">{firstNames}</span>}
              <em className="block font-extrabold text-(--brand-yellow-text)">{lastName}</em>
            </h1>
            <ul className="flex flex-wrap gap-2">
              {credentials.map((credential) => (
                <li key={credential} className="border border-white/40 px-3 py-1.5 text-xs font-semibold sm:text-sm">
                  {credential}
                </li>
              ))}
            </ul>
            <p className="max-w-xl text-lg leading-8 text-white/90">{profile.intro}</p>
          </div>

          {largePhoto ? (
            <div className="relative mx-auto w-full max-w-sm md:ml-auto">
              <div className="absolute inset-0 translate-x-4 translate-y-4 bg-(--brand-yellow)" aria-hidden />
              <div
                className="relative overflow-hidden border-2 border-white bg-(--brand-blue)"
                style={{ aspectRatio: `${Math.min(profile.photo.width, profile.photo.height * 0.95)} / ${profile.photo.height}` }}
              >
                <Image
                  src={profile.photo.src}
                  alt={speaker.name}
                  fill
                  priority
                  sizes="(min-width: 768px) 384px, 90vw"
                  className="object-cover object-top"
                />
              </div>
            </div>
          ) : (
            <div className="relative mx-auto flex aspect-square w-72 items-center justify-center sm:w-80 md:ml-auto">
              <div className="absolute inset-0 rounded-full bg-(--brand-blue)" style={{ backgroundImage: rings("50% 50%", 18, 0.16) }} aria-hidden />
              <div className="relative h-48 w-48 overflow-hidden rounded-full border-4 border-(--brand-yellow) sm:h-52 sm:w-52">
                <Image src={profile.photo.src} alt={speaker.name} fill priority sizes="208px" className="object-cover" />
              </div>
            </div>
          )}
        </div>
      </section>

      {/* Quick facts */}
      <section className="bg-(--brand-cream)">
        <div className="mx-auto grid w-full max-w-6xl gap-5 px-6 py-14 sm:grid-cols-3">
          {profile.facts.map((fact, i) => (
            <div
              key={fact.label}
              className={`flex flex-col gap-2 rounded-tr-[64px] p-6 pb-8 text-(--brand-ink) ${tileColors[i % tileColors.length]}`}
              style={{ backgroundImage: rings("100% 0%", 22, 0.25) }}
            >
              <p className="text-4xl font-extrabold tracking-tight sm:text-5xl">{fact.value}</p>
              <p className="text-sm font-medium leading-6">{fact.label}</p>
            </div>
          ))}
        </div>
      </section>

      {/* Biography */}
      <section className="bg-white">
        <div className="mx-auto grid w-full max-w-6xl gap-12 px-6 py-20 md:grid-cols-[0.8fr_1.2fr]">
          <div className="flex flex-col gap-6 md:sticky md:top-24 md:self-start">
            <p className="text-xs font-bold uppercase tracking-[0.12em] text-(--brand-coral) sm:text-sm">About {firstName}</p>
            <h2 className="text-4xl font-bold tracking-tight text-(--brand-ink) sm:text-5xl">
              Where {firstName} <em className="text-(--brand-coral)">focuses.</em>
            </h2>
            <ul className="flex flex-wrap gap-2">
              {profile.focus.map((item) => (
                <li key={item} className="bg-(--brand-tint) px-3 py-2 text-sm font-semibold text-(--brand-ink)">
                  {item}
                </li>
              ))}
            </ul>
          </div>
          <div className="flex flex-col gap-6 text-lg leading-8">
            {profile.bio.map((paragraph, i) => (
              <p
                key={i}
                className={
                  i === 0
                    ? "text-xl leading-9 text-(--brand-ink) first-letter:float-left first-letter:mr-3 first-letter:text-7xl first-letter:font-extrabold first-letter:leading-[0.85] first-letter:text-(--brand-coral)"
                    : ""
                }
              >
                {paragraph}
              </p>
            ))}
            {profile.links?.map((link) => (
              <a
                key={link.href}
                href={link.href}
                target="_blank"
                rel="noopener noreferrer"
                className="link-arrow mt-2 flex w-fit items-center gap-2 border-b-2 border-(--brand-ink) pb-1 text-base font-bold text-(--brand-ink)"
              >
                {link.label} <span aria-hidden>↗</span>
              </a>
            ))}
          </div>
        </div>
      </section>

      {/* Beyond coaching */}
      {profile.beyond && (
        <section className="bg-(--brand-blue) text-white" style={{ backgroundImage: rings("10% 90%", 60, 0.07) }}>
          <div className="mx-auto flex w-full max-w-4xl flex-col items-center gap-6 px-6 py-20 text-center">
            <p className="text-xs font-bold uppercase tracking-[0.12em] text-(--brand-yellow) sm:text-sm">Beyond coaching</p>
            <p className="text-2xl font-semibold leading-snug sm:text-3xl">{profile.beyond}</p>
          </div>
        </section>
      )}

      {/* Works alongside */}
      {related.length > 0 && (
        <section className="bg-(--brand-cream)">
          <div className="mx-auto flex w-full max-w-6xl flex-col gap-6 px-6 py-16">
            <p className="text-xs font-bold uppercase tracking-[0.12em] text-(--brand-coral) sm:text-sm">Also speaking</p>
            {related.map((other) => (
              <Link
                key={other.slug}
                href={speakerHref(other)!}
                className="group flex flex-col items-start gap-6 border-2 border-(--brand-blue) bg-white p-5 transition duration-300 hover:shadow-[0_18px_40px_-16px_rgb(0_17_44_/_0.45)] motion-safe:hover:-translate-y-1 sm:flex-row sm:items-center sm:p-6"
              >
                <div className="relative h-28 w-24 shrink-0 overflow-hidden">
                  <Image
                    src={other.cardPhoto}
                    alt={other.name}
                    fill
                    sizes="96px"
                    className="object-cover transition-transform duration-500 motion-safe:group-hover:scale-110"
                  />
                </div>
                <div className="flex flex-1 flex-col gap-1">
                  <p className="text-2xl font-bold text-(--brand-ink)">{other.name}</p>
                  <p className="text-sm">{other.profile!.headline}</p>
                  <p className="mt-1 text-base">{other.profile!.intro}</p>
                </div>
                <span className="link-arrow flex items-center gap-2 border-b-2 border-(--brand-ink) pb-1 text-sm font-bold text-(--brand-ink)">
                  View profile <span aria-hidden>→</span>
                </span>
              </Link>
            ))}
          </div>
        </section>
      )}

      {/* More speakers + call to action */}
      <section className="bg-(--brand-night) text-white" style={{ backgroundImage: rings("90% 10%", 64, 0.06) }}>
        <div className="mx-auto flex w-full max-w-6xl flex-col items-center gap-10 px-6 py-20 text-center">
          <div className="flex flex-col items-center gap-3">
            <p className="text-xs font-bold uppercase tracking-[0.12em] text-(--brand-yellow) sm:text-sm">Meet the voices shaping tomorrow</p>
            <h2 className="text-4xl font-bold tracking-tight sm:text-5xl">
              More <span className="text-(--brand-coral)">speakers</span>
            </h2>
          </div>
          <div className="flex flex-wrap justify-center gap-5 sm:gap-8">
            {others.map((other) => {
              const href = speakerHref(other);
              const card = (
                <>
                  <div className="relative aspect-[4/5] overflow-hidden bg-slate-200">
                    <Image
                      src={other.cardPhoto}
                      alt={other.name}
                      fill
                      sizes="128px"
                      className="object-cover object-top transition-transform duration-500 motion-safe:group-hover:scale-110"
                    />
                  </div>
                  <div className="flex h-14 flex-col items-center justify-center px-1.5">
                    <p className="text-[11px] font-bold leading-tight text-(--brand-coral)">{other.name}</p>
                    <p className="text-[10px] leading-tight text-(--brand-text)">{other.role}</p>
                  </div>
                </>
              );
              const frame = "flex w-28 flex-col overflow-hidden bg-white sm:w-32";
              return href ? (
                <Link
                  key={other.slug}
                  href={href}
                  className={`${frame} group ring-(--brand-yellow) transition duration-300 hover:ring-4 focus-visible:ring-4 motion-safe:hover:-translate-y-2`}
                >
                  {card}
                </Link>
              ) : (
                <div key={other.slug} className={frame}>
                  {card}
                </div>
              );
            })}
          </div>
          <div className="flex flex-col items-center gap-4 pt-4">
            <p className="max-w-lg text-lg text-white/90">
              Join {firstName} and coaches from across Asia Pacific in Bali, {event.date}.
            </p>
            <RegisterLink className="btn-yellow-on-dark flex h-14 items-center rounded-full bg-(--brand-yellow) px-10 text-base font-bold uppercase text-(--brand-ink)">
              Register now
            </RegisterLink>
          </div>
        </div>
      </section>
    </div>
  );
}
