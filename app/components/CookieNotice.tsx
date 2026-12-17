"use client";

import { useEffect, useSyncExternalStore } from "react";
import { usePathname } from "next/navigation";
import {
  analyticsLoaded,
  clearAnalyticsCookies,
  loadAnalytics,
  readCookieChoice,
  saveCookieChoice,
  subscribeCookieChoice,
} from "@/lib/analytics";

const buttonClass =
  "flex h-11 flex-1 items-center justify-center rounded-full border border-(--brand-blue) px-6 text-sm font-bold sm:flex-none";

// Asks before Google Analytics is loaded. Not shown on the staff pages.
export default function CookieNotice() {
  const pathname = usePathname();
  // "pending" on the server, so the notice never flashes for returning visitors.
  const choice = useSyncExternalStore(subscribeCookieChoice, readCookieChoice, () => "pending" as const);

  useEffect(() => {
    if (choice === "accepted") loadAnalytics();
  }, [choice, pathname]);

  if (choice !== null || pathname.startsWith("/admin")) return null;

  function decline() {
    saveCookieChoice("declined");
    clearAnalyticsCookies();
    // A script that is already running can only be stopped by a reload.
    if (analyticsLoaded()) window.location.reload();
  }

  return (
    <section
      aria-label="Cookie notice"
      className="fixed inset-x-0 bottom-0 z-50 border-t-2 border-(--brand-blue) bg-white text-(--brand-ink)"
    >
      <div className="mx-auto flex w-full max-w-6xl flex-col gap-4 px-6 py-4 sm:flex-row sm:items-center sm:justify-between">
        <p className="text-sm leading-6">
          We’d like to use Google Analytics cookies to see how visitors use this site. They are only set if you accept.
        </p>
        <div className="flex shrink-0 gap-3">
          <button type="button" onClick={decline} className={`btn-outline ${buttonClass}`}>
            Decline
          </button>
          <button type="button" onClick={() => saveCookieChoice("accepted")} className={`btn-outline ${buttonClass}`}>
            Accept
          </button>
        </div>
      </div>
    </section>
  );
}

// Footer link: shows the notice again so the choice can be changed.
export function CookieSettingsButton({ className }: { className?: string }) {
  return (
    <button type="button" onClick={() => saveCookieChoice(null)} className={className}>
      Cookie settings
    </button>
  );
}
