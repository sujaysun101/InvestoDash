import type { Metadata } from "next";
import localFont from "next/font/local";

import { Toaster } from "@/components/ui/toaster";

import "./globals.css";

const geistSans = localFont({
  src: "./fonts/GeistVF.woff",
  variable: "--font-geist-sans",
  weight: "100 900",
});

const geistMono = localFont({
  src: "./fonts/GeistMonoVF.woff",
  variable: "--font-geist-mono",
  weight: "100 900",
});

const siteUrl =
  process.env.NEXT_PUBLIC_SITE_URL?.replace(/\/$/, "") ??
  "https://investodash.vercel.app";

export const metadata: Metadata = {
  metadataBase: new URL(siteUrl),
  title: {
    default: "InvestoDash",
    template: "%s · InvestoDash",
  },
  description:
    "AI-powered deal OS for angel investors — diligence reports, thesis fit, pipeline, and side-by-side compare.",
  openGraph: {
    title: "InvestoDash",
    description:
      "Upload pitch decks, run VC-style diligence, and manage deal flow from inbox to invested.",
    type: "website",
    siteName: "InvestoDash",
    url: siteUrl,
  },
  twitter: {
    card: "summary_large_image",
    title: "InvestoDash",
    description:
      "AI-powered deal OS for angel investors — diligence, thesis fit, and pipeline in one place.",
  },
};

export default function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  return (
    <html
      lang="en"
      className={`${geistSans.variable} ${geistMono.variable} dark`}
      suppressHydrationWarning
    >
      <body className="min-h-screen bg-background font-sans text-foreground antialiased">
        {children}
        <Toaster richColors position="top-right" theme="dark" />
      </body>
    </html>
  );
}
