"use client";

import { useEffect } from "react";
import { usePathname } from "next/navigation";
import { loadAnalytics } from "@/lib/analytics";

// Loads Google Analytics (via Tag Manager) on the live site. Page changes inside
// the site are picked up by Analytics itself; the path here only covers
// arriving on /admin first and then moving to a public page.
export default function Analytics() {
  const pathname = usePathname();
  useEffect(() => {
    loadAnalytics();
  }, [pathname]);
  return null;
}
