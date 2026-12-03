import type { Metadata } from "next";
import { Inter } from "next/font/google";
import "./globals.css";
import Header from "@/components/Header";
import Footer from "@/components/Footer";
import { SITE_URL, organizationJsonLd, websiteJsonLd } from "@/lib/seo";

const inter = Inter({ subsets: ["latin"], display: "swap" });

const googleVerification = process.env.NEXT_PUBLIC_GOOGLE_SITE_VERIFICATION;

export const metadata: Metadata = {
  metadataBase: new URL(SITE_URL),
  title: {
    default: "Lottery Sambad Result Today – 1 PM, 6 PM & 8 PM Results",
    template: "%s | Lottery Sambad",
  },
  description:
    "Check Lottery Sambad Result Today. Get the latest Dear Lottery 1 PM, 6 PM and 8 PM results, complete result sheets, previous results and daily lottery updates.",
  keywords: ["Lottery Sambad", "Lottery Sambad Result Today", "Dear Lottery", "Nagaland State Lottery", "Sikkim State Lottery"],
  robots: { index: true, follow: true },
  ...(googleVerification ? { verification: { google: googleVerification } } : {}),
};

export default function RootLayout({ children }: { children: React.ReactNode }) {
  return (
    <html lang="en-IN">
      <head>
        <script
          type="application/ld+json"
          dangerouslySetInnerHTML={{ __html: JSON.stringify(organizationJsonLd()) }}
        />
        <script
          type="application/ld+json"
          dangerouslySetInnerHTML={{ __html: JSON.stringify(websiteJsonLd()) }}
        />
      </head>
      <body className={inter.className}>
        <Header />
        <main className="mx-auto min-h-[60vh] w-full max-w-6xl px-4 py-6">{children}</main>
        <Footer />
      </body>
    </html>
  );
}
