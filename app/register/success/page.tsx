import type { Metadata } from "next";
import { pageMetadata } from "@/app/data/seo";
import Link from "next/link";
import { event } from "../../data/event";
import PageHero from "../../components/PageHero";
import EmailLink from "@/app/components/EmailLink";
import PurchaseTracker from "@/app/components/PurchaseTracker";

export const metadata: Metadata = pageMetadata({
  path: "/register/success",
  title: "You're registered",
  description:
    "Registration confirmed for APAC Coaching Conference 2027.",
  noIndex: true,
});

export default function RegisterSuccessPage() {
  return (
    <div className="flex flex-col bg-(--brand-cream) text-(--brand-ink)">
      <PurchaseTracker />
      <PageHero
        eyebrow="You’re registered"
        eyebrowClassName="text-white"
        title="See you at"
        highlight="the frontier."
        description="Thank you for registering! We look forward to welcoming you to Bali. Your registration confirmation will be sent to your email."
      />
      <div className="mx-auto flex w-full max-w-6xl flex-col gap-6 px-6 py-16 text-lg">
        <p className="text-2xl font-bold">See you in Bali, 22–23 September 2027!</p>
        <p>Your confirmation includes a QR code. Bring it, printed or on your phone, to check in at the venue.</p>
        <p>
          Paid but no confirmation yet? Check your spam or junk folder first, then contact our conference team at{" "}
          <EmailLink className="font-bold underline">
            {event.email}
          </EmailLink>{" "}
          with your registration details and proof of payment.
        </p>
        <div className="flex flex-wrap gap-4">
          <Link
            href="/venue"
            className="btn-yellow flex h-12 items-center rounded-full bg-(--brand-yellow) px-7 text-sm font-bold uppercase"
          >
            Plan your Bali stay
          </Link>
          <Link
            href="/"
            className="btn-outline flex h-12 items-center rounded-full border border-(--brand-blue) px-7 text-sm font-bold uppercase"
          >
            Back to home
          </Link>
        </div>
      </div>
    </div>
  );
}
