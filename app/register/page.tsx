import type { Metadata } from "next";
import { pageMetadata } from "@/app/data/seo";
import Link from "next/link";
import { Suspense } from "react";
import PageHero from "../components/PageHero";
import RegistrationForm from "../components/RegistrationForm";
import { salesPeriod } from "../data/pricing";
import { registrationOpen, REGISTRATION_CLOSED_LABEL } from "../data/registration";
import { event } from "../data/event";
import { getSgdToIdrRate } from "@/lib/fx";
import { cookies } from "next/headers";
import { connection } from "next/server";
import { VERIFICATION_COOKIE, getMemberVerification, type MemberVerification } from "@/lib/apac";
import EmailLink from "@/app/components/EmailLink";

// The membership confirmed in this browser (after "Confirm APAC membership"),
// if still usable. A lookup failure just means "not verified".
async function loadMemberVerification(): Promise<MemberVerification | null> {
  try {
    const id = (await cookies()).get(VERIFICATION_COOKIE)?.value;
    return await getMemberVerification(id);
  } catch (error) {
    console.error("Failed to load APAC verification", error);
    return null;
  }
}

export const metadata: Metadata = pageMetadata({
  path: "/register",
  title: "Register",
  description:
    "Register for APAC Coaching Conference 2027 at Bintang Bali Resort, Bali, 22–23 September 2027. APAC member and non-member tickets, with secure online payment.",
});

export default async function RegisterPage() {
  // Always render per request. Cookies are only read while sales are open, so a
  // build made before the opening date would otherwise save a static "opens
  // soon" page that can't refresh itself once sales open.
  await connection();
  // Same cached rate the Xendit route charges with, so the shown IDR total matches.
  const { rate: idrRate } = await getSgdToIdrRate();
  const sales = salesPeriod();
  const isOpen = registrationOpen && sales === "open";
  const closedLabel = sales === "after" ? "Registration has closed" : REGISTRATION_CLOSED_LABEL;
  const verification = isOpen ? await loadMemberVerification() : null;
  const memberVerification = verification
    ? { memberId: verification.memberId, expires: verification.expires }
    : null;
  return (
    <div className="flex flex-col bg-(--brand-cream) text-(--brand-ink)">
      <PageHero
        eyebrow={isOpen ? "Registration is open" : closedLabel}
        eyebrowClassName="text-white"
        title="Join us at"
        highlight="the frontier."
        description={
          isOpen
            ? "Two days. One destination. An immersive in-person experience. Choose your ticket and secure your place in Bali."
            : sales === "after"
              ? "Registration for APAC Coaching Conference Bali 2027 has closed."
              : "Registration for APAC Coaching Conference Bali 2027 is not open yet. Please check back soon."
        }
      />
      <div className="mx-auto flex w-full max-w-6xl flex-col gap-12 px-6 pt-12 pb-20">
        {isOpen ? (
          <Suspense>
            <RegistrationForm idrRate={idrRate} memberVerification={memberVerification} />
          </Suspense>
        ) : (
          <div className="flex flex-col gap-3 border-2 border-(--brand-blue) bg-white px-6 py-10 text-center sm:px-12">
            <p className="text-2xl font-bold sm:text-3xl">{closedLabel}</p>
            <p className="text-base sm:text-lg">
              Questions in the meantime?{" "}
              <EmailLink className="font-bold underline">
                Email us at {event.email}
              </EmailLink>
              .
            </p>
          </div>
        )}
        <p className="text-center text-base sm:text-lg">
          Need more information first?{" "}
          <Link href="/venue" className="font-bold underline-offset-4 hover:underline">
            Plan your Bali stay
          </Link>{" "}
          or{" "}
          <Link href="/agenda" className="font-bold underline-offset-4 hover:underline">
            view the agenda
          </Link>
          .
        </p>
      </div>
    </div>
  );
}
