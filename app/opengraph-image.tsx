// Home Open Graph card (brief §15).
import { profile } from "@/content/profile";
import { ogCard, ogContentType, ogSize } from "@/lib/og";

export const alt = `${profile.name} — ${profile.roles.slice(0, 3).join(", ")}`;
export const size = ogSize;
export const contentType = ogContentType;

export default function Image() {
  return ogCard({
    kicker: `// ${profile.name}`,
    title: profile.name,
    subtitle: profile.roles.slice(0, 3).join(" · "),
    meta: "Portfolio · 2026",
  });
}
