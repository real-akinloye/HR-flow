import type { Metadata } from "next";
import { Barlow_Condensed, DM_Sans } from "next/font/google";
import "./globals.css";

const barlowCondensed = Barlow_Condensed({
  subsets: ["latin"],
  weight: ["600", "700", "800"],
  variable: "--font-display",
});

const dmSans = DM_Sans({
  subsets: ["latin"],
  weight: ["400", "500", "600", "700"],
  variable: "--font-sans",
});

const appBaseUrl =
  process.env.NEXT_PUBLIC_APP_URL ||
  (process.env.VERCEL_URL
    ? `https://${process.env.VERCEL_URL}`
    : "http://localhost:3000");

export const metadata: Metadata = {
  metadataBase: new URL(appBaseUrl),
  title: {
    default: "HR/FLOW — People, Connected",
    template: "%s | HR/FLOW",
  },
  description:
    "Internal HR, attendance, leave workflows, and hierarchy-aware department messaging platform.",
  openGraph: {
    type: "website",
    siteName: "HR/FLOW",
    title: "HR/FLOW — People, Connected",
    description:
      "Internal HR, attendance, leave workflows, and hierarchy-aware department messaging platform.",
  },
  twitter: {
    card: "summary_large_image",
    title: "HR/FLOW — People, Connected",
    description:
      "Internal HR, attendance, leave workflows, and hierarchy-aware department messaging platform.",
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
      className={`${barlowCondensed.variable} ${dmSans.variable}`}
    >
      <body>{children}</body>
    </html>
  );
}
