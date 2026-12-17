"use client";

import { useEffect } from "react";
import { trackPurchase } from "@/lib/analytics";

// Reports the finished order to Google Analytics, if the buyer accepted cookies.
export default function PurchaseTracker() {
  useEffect(() => trackPurchase(), []);
  return null;
}
