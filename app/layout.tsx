import type { Metadata } from "next";
import { SITE_NAME, SITE_URL } from "@/lib/seo";
import localFont from "next/font/local";
import { analyticsEnabled, analyticsScript } from "@/lib/analytics";
import { prepaintScript } from "@/lib/prepaint";
import "./globals.css";

// Self-hosted, tightly subset faces (scripts/subset-fonts.py, D-055): only the characters this site
// renders and only the weights it uses — 33 KB in all, against 72 KB for Google's full latin subsets.
// Body and mono use display: optional (D-053): text paints once, in the metric-matched fallback if the
// font isn't there within ~100ms, so a late font never re-paints the LCP text or shifts layout; it is
// cached for every later page. Only the display face is preloaded (brief §6.3).
const geistSans = localFont({
  src: "./fonts/geist.woff2",
  variable: "--font-geist-sans",
  weight: "400 600",
  display: "optional",
  preload: false,
});
// Mono falls back to the system monospace (not Next's Arial-based metric match), so a first visit
// that paints before Geist Mono arrives still reads as the HUD: mono, uppercase, tracked.
const geistMono = localFont({
  src: "./fonts/geist-mono.woff2",
  variable: "--font-geist-mono",
  weight: "400 600",
  display: "optional",
  preload: false,
  adjustFontFallback: false,
  fallback: ["ui-monospace", "SFMono-Regular", "Menlo", "Consolas", "Roboto Mono", "monospace"],
});

// Display: Unbounded ExtraBold, chosen at Checkpoint 1. The only preloaded face.
const unbounded = localFont({
  src: "./fonts/unbounded-800.woff2",
  variable: "--font-unbounded",
  weight: "800",
  display: "swap",
});

export const metadata: Metadata = {
  metadataBase: new URL(SITE_URL),
  alternates: { canonical: "/" },
  openGraph: { type: "website", siteName: SITE_NAME, locale: "en_IN", url: "/" },
  twitter: { card: "summary_large_image" },
  title: "Siddhanth Sethi — Product Manager, Full-Stack Engineer & Designer",
  description:
    "Siddhanth Sethi builds products end-to-end: product management, full-stack systems, UI/UX design and technical writing.",
};

export default function RootLayout({ children }: LayoutProps<"/">) {
  const fonts = [geistSans, geistMono, unbounded].map((f) => f.variable).join(" ");
  return (
    <html lang="en" data-theme="night" className={`${fonts} antialiased`} suppressHydrationWarning>
      <head>
        {/* Applies saved theme, motion and HUD preferences before first paint; arms the intro (D-034). */}
        <script dangerouslySetInnerHTML={{ __html: prepaintScript }} />
        {analyticsEnabled && <script dangerouslySetInnerHTML={{ __html: analyticsScript }} />}
      </head>
      <body className="min-h-dvh">{children}</body>
    </html>
  );
}
