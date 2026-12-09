import Image from "next/image";
import Link from "next/link";
import { contactEmailUrl, event } from "@/app/data/event";
import { venue } from "@/app/data/venue";

// Editorial master, section 10. Privacy Notice is added once its text exists.
const footerLinks = [
  { href: "/about", label: "About" },
  { href: "/agenda", label: "Agenda" },
  { href: "/#speakers", label: "Speakers" },
  { href: "/venue", label: "Venue & Bali" },
  { href: "/sponsors", label: "Partners & Sponsors" },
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
                {event.date} · {venue.name}, {event.location}
              </span>
            </p>
          </div>
          <nav aria-label="Footer" className="flex max-w-xl flex-wrap gap-x-6 gap-y-2 text-sm uppercase lg:justify-end">
            {footerLinks.map((link) => (
              <Link key={link.href} href={link.href} className="py-1 hover:text-(--brand-yellow)">
                {link.label}
              </Link>
            ))}
            <a href={contactEmailUrl} className="py-1 hover:text-(--brand-yellow)">
              Contact
            </a>
          </nav>
        </div>
        <div className="flex flex-col gap-2 text-sm text-(--brand-rule) sm:flex-row sm:items-center sm:justify-between">
          <p>© 2027 {event.organizer}. Conference information is subject to confirmation.</p>
          <a
            href="https://www.loop-indonesia.com/"
            target="_blank"
            rel="noopener noreferrer"
            className="flex items-center gap-3 transition-opacity hover:opacity-75"
          >
            <span>In Strategic Partnership With</span>
            <Image src="/images/Logo-loop.webp" alt="Loop Institute of Coaching" width={200} height={68} className="h-10 w-auto sm:h-12" />
          </a>
        </div>
      </div>
    </footer>
  );
}
