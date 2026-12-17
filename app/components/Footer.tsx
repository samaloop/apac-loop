import Image from "next/image";
import Link from "next/link";
import { event } from "@/app/data/event";
import { venue } from "@/app/data/venue";
import EmailLink from "@/app/components/EmailLink";
import { CookieSettingsButton } from "@/app/components/CookieNotice";

// Editorial master, section 10. Privacy Notice is added once its text exists.
const footerLinks = [
  { href: "/about", label: "About" },
  { href: "/agenda", label: "Agenda" },
  { href: "/#speakers", label: "Speakers" },
  { href: "/venue", label: "Venue & Bali" },
  { href: "/sponsors", label: "Sponsorship Partners" },
  { href: "/faq", label: "FAQ" },
  { href: "/terms", label: "Terms & Conditions" },
];

export default function Footer() {
  return (
    <footer className="bg-(--brand-blue) font-[family-name:var(--font-brand)] text-white">
      <div className="mx-auto flex w-full max-w-6xl flex-col gap-8 px-6 pt-12 pb-8">
        <div className="flex flex-col gap-8 border-b border-(--brand-rule) pb-8 lg:flex-row lg:items-center lg:justify-between">
          <div className="flex items-center gap-6">
            <Image src="/images/logo_apac.webp" alt="APAC" width={175} height={98} className="h-16 w-auto sm:h-20" />
            <p className="text-lg font-bold uppercase leading-snug sm:text-2xl">
              {event.tagline}
              <br />
              <span className="text-base font-semibold normal-case text-white/85 sm:text-lg">
                {event.date} · {venue.name}, {event.city}
              </span>
            </p>
          </div>
          <nav aria-label="Footer" className="flex max-w-xl flex-wrap gap-x-6 gap-y-2 text-sm uppercase lg:justify-end">
            {footerLinks.map((link) => (
              <Link key={link.href} href={link.href} className="py-1 hover:text-(--brand-yellow)">
                {link.label}
              </Link>
            ))}
            <EmailLink className="py-1 hover:text-(--brand-yellow)">
              Contact
            </EmailLink>
            <CookieSettingsButton className="cursor-pointer py-1 uppercase hover:text-(--brand-yellow)" />
          </nav>
        </div>
        <div className="flex flex-col gap-4 text-sm text-(--brand-rule) sm:flex-row sm:items-center sm:justify-between">
          {/* 20% shorter than the APAC logo: it is wider, so equal heights look bigger. */}
          <a
            href="https://www.loop-indonesia.com/"
            target="_blank"
            rel="noopener noreferrer"
            className="flex items-center gap-4 transition-opacity hover:opacity-75"
          >
            <span>In Strategic Partnership With</span>
            <Image src="/images/Logo-loop.webp" alt="Loop Institute of Coaching" width={188} height={64} className="h-[51px] w-auto sm:h-16" />
          </a>
          <p className="sm:text-right">© 2027 {event.organizer}. Conference information is subject to confirmation.</p>
        </div>
      </div>
    </footer>
  );
}
