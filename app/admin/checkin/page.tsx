import type { Metadata } from "next";
import CheckinScanner from "./CheckinScanner";

export const metadata: Metadata = {
  title: "Check-in | APAC Bali 2027",
  robots: { index: false, follow: false },
};

// Event-day check-in desk, made for a phone held in portrait.
export default function CheckinPage() {
  return <CheckinScanner />;
}
