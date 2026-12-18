import type { Metadata } from "next";
import ManualRegistration from "./ManualRegistration";

export const metadata: Metadata = {
  title: "Manual registration | APAC Bali 2027",
  robots: { index: false, follow: false },
};

// Team-only: add participants who paid outside the website (bank transfer, cash).
export default function ManualRegistrationPage() {
  return <ManualRegistration />;
}
