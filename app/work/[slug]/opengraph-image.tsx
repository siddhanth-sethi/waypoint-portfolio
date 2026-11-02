// Per-project Open Graph card (brief §15).
import { profile } from "@/content/profile";
import { projects } from "@/lib/content";
import { ogCard, ogContentType, ogSize } from "@/lib/og";

export const size = ogSize;
export const contentType = ogContentType;

export function generateStaticParams() {
  return projects.map((m) => ({ slug: m.slug }));
}

export const alt = `A project from ${profile.name}'s portfolio`;

export default async function Image({ params }: { params: Promise<{ slug: string }> }) {
  const { slug } = await params;
  const i = projects.findIndex((x) => x.slug === slug);
  const m = projects[i];
  return ogCard({
    kicker: `// ${profile.name}`,
    title: m?.name ?? profile.name,
    subtitle: m?.title ?? "",
    meta: `Project ${String(i + 1).padStart(3, "0")}${m?.status === "shipped" ? " · Shipped" : ""}`,
  });
}
