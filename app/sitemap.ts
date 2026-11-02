// sitemap.xml (brief §15): every public page. /lab is a design-system workbench and stays unlisted.
import type { MetadataRoute } from "next";
import { projects, writing } from "@/lib/content";
import { url } from "@/lib/seo";

export default function sitemap(): MetadataRoute.Sitemap {
  const now = new Date();
  return [
    { url: url("/"), lastModified: now, changeFrequency: "weekly", priority: 1 },
    { url: url("/?mode=recruiter"), lastModified: now, changeFrequency: "weekly", priority: 0.9 },
    { url: url("/resume"), lastModified: now, changeFrequency: "monthly", priority: 0.8 },
    ...projects.map((m) => ({
      url: url(`/work/${m.slug}`),
      lastModified: now,
      changeFrequency: "monthly" as const,
      priority: 0.7,
    })),
    ...writing
      .filter((a) => a.href.startsWith("/writing/"))
      .map((a) => ({
        url: url(a.href),
        lastModified: new Date(a.date),
        changeFrequency: "yearly" as const,
        priority: 0.6,
      })),
  ];
}
