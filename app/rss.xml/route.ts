// GET /rss.xml — the Archive as RSS 2.0 (brief §10.05). Valid with zero items until writing exists.
import { profile } from "@/content/profile";
import { writing } from "@/lib/content";

export const dynamic = "force-static";

const esc = (s: string) => s.replace(/[<>&'"]/g, (c) => `&#${c.charCodeAt(0)};`);

export function GET() {
  const site = process.env.NEXT_PUBLIC_SITE_URL ?? "https://siddhanthsethi.com";
  const items = writing
    .map((a) => {
      const link = a.href.startsWith("/") ? site + a.href : a.href;
      return `<item><title>${esc(a.title)}</title><link>${esc(link)}</link><guid>${esc(link)}</guid><pubDate>${new Date(a.date).toUTCString()}</pubDate><description>${esc(a.abstract)}</description></item>`;
    })
    .join("");
  const xml = `<?xml version="1.0" encoding="UTF-8"?><rss version="2.0"><channel><title>${esc(profile.name)} — The Archive</title><link>${site}</link><description>Writing and research by ${esc(profile.name)}.</description>${items}</channel></rss>`;
  return new Response(xml, { headers: { "content-type": "application/rss+xml; charset=utf-8" } });
}
