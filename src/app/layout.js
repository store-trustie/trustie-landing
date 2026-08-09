import { Inter } from "next/font/google";
import "./globals.css";
import JsonLd from "@/components/JsonLd";
import CookieBanner from "@/components/CookieBanner";

const inter = Inter({
  variable: "--font-inter",
  subsets: ["latin"],
});

const siteUrl = process.env.NEXT_PUBLIC_SITE_URL || "https://trustie.store";

export const metadata = {
  metadataBase: new URL(siteUrl),
  title: {
    default: "Trustie Reviews - AI-Powered Shopify Product Reviews & Social Proof App",
    template: "%s | Trustie Reviews",
  },
  description:
    "Boost your Shopify store's conversions with Trustie Reviews. Collect photo & video reviews, import seamlessly from AliExpress & CSV, display high-converting widgets, and automate replies with AI Autopilot.",
  keywords: [
    "Shopify product reviews app",
    "AliExpress review importer",
    "Shopify photo reviews widget",
    "Shopify video reviews",
    "eCommerce social proof",
    "AI review autopilot",
    "Shopify review automation",
    "Loox alternative",
    "Judge.me alternative",
    "Trustie reviews",
  ],
  authors: [{ name: "Trustie Team", url: siteUrl }],
  creator: "Trustie",
  publisher: "Trustie",
  alternates: {
    canonical: "/",
  },
  openGraph: {
    title: "Trustie Reviews - AI-Powered Shopify Product Reviews",
    description:
      "Collect photo & video reviews, import from AliExpress in seconds, and boost conversion rates with AI-powered social proof for Shopify.",
    url: siteUrl,
    siteName: "Trustie Reviews",
    locale: "en_US",
    type: "website",
  },
  twitter: {
    card: "summary_large_image",
    title: "Trustie Reviews - AI-Powered Shopify Product Reviews",
    description:
      "Collect photo & video reviews, import from AliExpress in seconds, and boost conversion rates with AI-powered social proof for Shopify.",
  },
  robots: {
    index: true,
    follow: true,
    googleBot: {
      index: true,
      follow: true,
      "max-video-preview": -1,
      "max-image-preview": "large",
      "max-snippet": -1,
    },
  },
};

export default function RootLayout({ children }) {
  return (
    <html lang="en" className={`${inter.variable} h-full antialiased`}>
      <head>
        <JsonLd />
      </head>
      <body className="min-h-full flex flex-col bg-[#FDFDFD] text-[#111111]">
        {children}
        <CookieBanner />
      </body>
    </html>
  );
}

