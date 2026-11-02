// og — dynamic Open Graph cards in the site's language (brief §15): the 1px inset frame, mono metadata,
// wide Unbounded type and the aurora accent. Rendered at build time by next/og; static TTF instances
// from scripts/subset-fonts.py (Satori reads neither WOFF2 nor variable fonts).
import { readFile } from "node:fs/promises";
import { join } from "node:path";
import { ImageResponse } from "next/og";

export const ogSize = { width: 1200, height: 630 };
export const ogContentType = "image/png";

const fonts = async () => [
  {
    name: "Unbounded",
    data: await readFile(join(process.cwd(), "assets/og/unbounded-800.ttf")),
    weight: 800 as const,
  },
  {
    name: "GeistMono",
    data: await readFile(join(process.cwd(), "assets/og/geist-mono-500.ttf")),
    weight: 500 as const,
  },
];

const C = { bg: "#070a12", text: "#eef2fa", muted: "#8a93a8", line: "rgba(226,236,255,0.22)" };

export async function ogCard({
  kicker,
  title,
  subtitle,
  meta,
}: {
  kicker: string;
  title: string;
  subtitle: string;
  meta: string;
}) {
  // Fit the longest word to the 840px text column (Unbounded ExtraBold is ~0.86em per capital).
  const longest = Math.max(...title.split(/\s+/).map((w) => w.length));
  const size = Math.min(128, Math.floor(840 / (longest * 0.86)));
  return new ImageResponse(
    <div style={{ width: "100%", height: "100%", display: "flex", background: C.bg, padding: 28 }}>
      <div
        style={{
          flex: 1,
          display: "flex",
          flexDirection: "column",
          justifyContent: "space-between",
          border: `1px solid ${C.line}`,
          borderRadius: 14,
          padding: "44px 56px",
          backgroundImage:
            "radial-gradient(60% 70% at 85% 30%, rgba(154,215,255,0.14), transparent 70%)",
        }}
      >
        <div
          style={{
            display: "flex",
            justifyContent: "space-between",
            fontFamily: "GeistMono",
            fontSize: 20,
            letterSpacing: 2,
            color: C.muted,
          }}
        >
          <span>{kicker.toUpperCase()}</span>
          <span>{meta.toUpperCase()}</span>
        </div>
        <div style={{ display: "flex", alignItems: "flex-end", justifyContent: "space-between" }}>
          <div style={{ display: "flex", flexDirection: "column", maxWidth: 860 }}>
            <div
              style={{
                fontFamily: "Unbounded",
                fontSize: size,
                lineHeight: 0.92,
                letterSpacing: -2,
                color: C.text,
              }}
            >
              {title.toUpperCase()}
            </div>
            <div
              style={{
                fontFamily: "GeistMono",
                fontSize: 24,
                color: C.muted,
                marginTop: 28,
                lineHeight: 1.4,
              }}
            >
              {subtitle}
            </div>
            <div
              style={{
                display: "flex",
                width: 280,
                height: 4,
                marginTop: 30,
                backgroundImage: "linear-gradient(90deg, #6ee7c8, #9ad7ff 45%, #a78bfa)",
              }}
            />
          </div>
          <svg width="150" height="230" viewBox="0 0 150 230">
            <path
              d="M75 4 L140 108 L75 226 L10 108 Z"
              fill="none"
              stroke={C.text}
              strokeOpacity="0.7"
              strokeWidth="2"
            />
            <path
              d="M10 108 L75 128 L140 108 M75 4 L75 128 L75 226"
              fill="none"
              stroke={C.text}
              strokeOpacity="0.35"
              strokeWidth="1.5"
            />
          </svg>
        </div>
      </div>
    </div>,
    { ...ogSize, fonts: await fonts() },
  );
}
