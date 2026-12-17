import type { Metadata } from "next";
import { Poppins } from "next/font/google";
import Navbar from "./components/Navbar";
import Footer from "./components/Footer";
import CookieNotice from "./components/CookieNotice";
import "./globals.css";

// The redesign's one typeface, site-wide (regular to extra bold, plus the
// bold italic used for the highlighted word in headings).
const poppins = Poppins({
  variable: "--font-poppins",
  subsets: ["latin"],
  weight: ["400", "500", "600", "700", "800"],
  style: ["normal", "italic"],
  display: "swap",
});

export const metadata: Metadata = {
  title: "APAC Coaching Conference Bali 2027 | The Next Frontier",
  description:
    "Join coaches, leaders and changemakers at Bintang Bali Resort, 22–23 September 2027, for two days of onsite learning, connection and cultural celebration.",
};

export default function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  return (
    <html lang="en" className={`${poppins.variable} h-full antialiased`}>
      <body className="min-h-full flex flex-col">
        <Navbar />
        <main className="flex flex-1 flex-col">{children}</main>
        <Footer />
        <CookieNotice />
      </body>
    </html>
  );
}
