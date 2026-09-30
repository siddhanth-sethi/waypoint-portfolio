import type { Metadata } from "next";
import { Geist, Geist_Mono, Unbounded } from "next/font/google";
import { ToastMount } from "@/components/hud/ToastMount";
import { prepaintScript } from "@/lib/prepaint";
import "./globals.css";

const geistSans = Geist({ variable: "--font-geist-sans", subsets: ["latin"], display: "swap" });
const geistMono = Geist_Mono({
  variable: "--font-geist-mono",
  subsets: ["latin"],
  display: "swap",
  preload: false,
});

// Display: Unbounded, chosen at Checkpoint 1. The only preloaded face (brief §6.3).
const unbounded = Unbounded({ variable: "--font-unbounded", subsets: ["latin"], display: "swap" });

export const metadata: Metadata = {
  metadataBase: new URL(process.env.NEXT_PUBLIC_SITE_URL ?? "https://siddhanthsethi.com"),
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
      </head>
      <body className="min-h-dvh">
        {children}
        <ToastMount />
      </body>
    </html>
  );
}
