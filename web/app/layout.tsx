import type { Metadata } from "next";
import { Geist, Geist_Mono } from "next/font/google";
import { readFileSync } from "node:fs";
import { join } from "node:path";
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

// The loading animation lives in the repo's /loader folder (edit it there). Its markup is inlined
// at build time so it covers the page from the very first paint; scripts/copy-loader.mjs serves its
// script, styles and photos from /loader/. The script starts the moment it's parsed and fires
// `loader:reveal` when the hero's entrance should begin (hooks/useHeroEntrance.ts waits for it).
const LOADER =
  readFileSync(join(process.cwd(), "..", "loader", "loader.html"), "utf8").replace(/^<!--[\s\S]*?-->\s*/, "") +
  '<script src="/loader/loader.js"></script>';

// Paints the hero entrance's start state before first paint (no flash before hydration).
// hooks/useHeroEntrance.ts takes over and removes the class.
const ENTRANCE = `if(!matchMedia("(prefers-reduced-motion: reduce)").matches)document.documentElement.classList.add("entering")`;

export default function RootLayout({ children }: Readonly<{ children: React.ReactNode }>) {
  return (
    <html lang="en" className={`${geist.variable} ${geistMono.variable}`} suppressHydrationWarning>
      <head>
        <script dangerouslySetInnerHTML={{ __html: ENTRANCE }} />
        {/* eslint-disable-next-line @next/next/no-css-tags -- a plain file copied from /loader at build time */}
        <link rel="stylesheet" href="/loader/loader.css" />
      </head>
      <body>
        <div id="ux-loader" dangerouslySetInnerHTML={{ __html: LOADER }} suppressHydrationWarning />
        {children}
      </body>
    </html>
  );
}
