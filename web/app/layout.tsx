import type { Metadata } from "next";
import { Geist, Geist_Mono } from "next/font/google";
import "./globals.css";

// Self-hosted at build time by next/font; same weights the prototype requested.
// adjustFontFallback is off so glyphs Geist lacks (the → in "Apply now →") fall back to the
// same system sans-serif as the prototype, not to next/font's resized-Arial fallback.
const geist = Geist({ subsets: ["latin"], adjustFontFallback: false, weight: ["300", "400", "500", "600"], variable: "--font-geist" });
const geistMono = Geist_Mono({ subsets: ["latin"], adjustFontFallback: false, weight: ["400", "500"], variable: "--font-geist-mono" });

export const metadata: Metadata = {
  title: "UXathon 2027",
  description:
    "UXathon 2027 is UBC UX Hub's 24-hour design competition: solve a real design brief and pitch it to industry judges. Applications close Dec 26, 2026 at 11:59 PM PT.",
};

// Paints the hero entrance's start state before first paint (no flash before hydration).
// hooks/useHeroEntrance.ts takes over and removes the class.
const ENTRANCE = `if(!matchMedia("(prefers-reduced-motion: reduce)").matches)document.documentElement.classList.add("entering")`;

export default function RootLayout({ children }: Readonly<{ children: React.ReactNode }>) {
  return (
    <html lang="en" className={`${geist.variable} ${geistMono.variable}`} suppressHydrationWarning>
      <head>
        <script dangerouslySetInnerHTML={{ __html: ENTRANCE }} />
      </head>
      <body>{children}</body>
    </html>
  );
}
