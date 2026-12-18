"use client";

import { useEffect } from "react";
import { trackPurchase } from "@/lib/analytics";

// Reports the finished order to Google Analytics.
export default function PurchaseTracker() {
  useEffect(() => trackPurchase(), []);
  return null;
}
