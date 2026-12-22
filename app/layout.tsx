import type { Metadata } from "next";
import { Poppins } from "next/font/google";
import Navbar from "./components/Navbar";
import Footer from "./components/Footer";
import Analytics from "./components/Analytics";
import "./globals.css";
import { SITE_NAME, SITE_URL } from "./data/seo";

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
  // Lets share images and canonical links use the real address (without it
  // they pointed at localhost).
  metadataBase: new URL(SITE_URL),
  title: { default: `${SITE_NAME} | The Next Frontier`, template: `%s | ${SITE_NAME}` },
  applicationName: SITE_NAME,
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
        <Analytics />
      </body>
    </html>
  );
}
