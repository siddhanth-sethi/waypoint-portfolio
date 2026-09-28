import type { Metadata } from "next";
import { Geist, Geist_Mono, Space_Grotesk, Syne, Unbounded } from "next/font/google";
import { Providers } from "@/components/providers/Providers";
import { ToastMount } from "@/components/hud/ToastMount";
import "./globals.css";

const geistSans = Geist({ variable: "--font-geist-sans", subsets: ["latin"], display: "swap" });
const geistMono = Geist_Mono({
  variable: "--font-geist-mono",
  subsets: ["latin"],
  display: "swap",
  preload: false,
});

// Display candidates for Checkpoint 1 (DECISIONS D-015). Only the provisional pick is preloaded;
// after Siddhanth chooses, the other two are deleted.
const unbounded = Unbounded({ variable: "--font-unbounded", subsets: ["latin"], display: "swap" });
const syne = Syne({ variable: "--font-syne", subsets: ["latin"], display: "swap", preload: false });
const spaceGrotesk = Space_Grotesk({
  variable: "--font-space-grotesk",
  subsets: ["latin"],
  display: "swap",
  preload: false,
});

export const metadata: Metadata = {
  metadataBase: new URL(process.env.NEXT_PUBLIC_SITE_URL ?? "https://siddhanthsethi.com"),
  title: "Siddhanth Sethi — Product Manager, Full-Stack Engineer & Designer",
  description:
    "Siddhanth Sethi builds products end-to-end: product management, full-stack systems, UI/UX design and technical writing.",
};

export default function RootLayout({ children }: LayoutProps<"/">) {
  const fonts = [geistSans, geistMono, unbounded, syne, spaceGrotesk]
    .map((f) => f.variable)
    .join(" ");
  return (
    <html lang="en" className={`${fonts} antialiased`} suppressHydrationWarning>
      <body className="min-h-dvh">
        <Providers>
          {children}
          <ToastMount />
        </Providers>
      </body>
    </html>
  );
}
