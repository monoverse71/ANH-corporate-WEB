import type { Metadata, Viewport } from "next";
import localFont from "next/font/local";
import { isIndexable, siteUrl } from "@/lib/env";

const sans = localFont({ src: "./fonts/hanken-grotesk.woff2", weight: "100 900", variable: "--font-sans", display: "swap" });
const serif = localFont({ src: "./fonts/source-serif-4.woff2", weight: "200 900", variable: "--font-serif", display: "swap" });

export const metadata: Metadata = {
  metadataBase: new URL(siteUrl),
  robots: isIndexable ? undefined : { index: false, follow: false },
};
export const viewport: Viewport = { themeColor: "#06182c", width: "device-width", initialScale: 1 };

export default function RootLayout({ children }: { children: React.ReactNode }) {
  return (
    <html lang="en" className={`${sans.variable} ${serif.variable}`}>
      <body>{children}</body>
    </html>
  );
}
