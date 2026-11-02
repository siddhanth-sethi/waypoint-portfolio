// seo — site URL, JSON-LD and shared metadata (brief §15). Every value comes from /content; placeholder
// fields are already stripped by lib/content (D-001), so nothing unconfirmed reaches structured data.
import { profile } from "@/content/profile";
import type { Project } from "@/lib/content";
import { real } from "@/lib/placeholder";

export const SITE_URL = (process.env.NEXT_PUBLIC_SITE_URL ?? "https://siddhanthsethi.com").replace(
  /\/$/,
  "",
);
export const SITE_NAME = "Siddhanth Sethi";
export const url = (path = "/") => `${SITE_URL}${path}`;

/** Serialises JSON-LD for a <script> tag; "<" is escaped so content can never close the tag. */
export const jsonLd = (data: object) => JSON.stringify(data).replace(/</g, "\\u003c");

const sameAs = () =>
  [
    profile.links.github,
    profile.links.linkedin,
    profile.links.leetcode,
    real(profile.links.x),
  ].filter(Boolean) as string[];

export function personLd() {
  return {
    "@context": "https://schema.org",
    "@type": "Person",
    "@id": url("/#person"),
    name: profile.name,
    url: url("/"),
    email: `mailto:${profile.email}`,
    jobTitle: profile.roles.slice(0, 3),
    description: profile.pitch,
    alumniOf: { "@type": "CollegeOrUniversity", name: profile.education.school },
    address: { "@type": "PostalAddress", addressCountry: "IN" },
    sameAs: sameAs(),
  };
}

export function websiteLd() {
  return {
    "@context": "https://schema.org",
    "@type": "WebSite",
    "@id": url("/#website"),
    name: SITE_NAME,
    url: url("/"),
    author: { "@id": url("/#person") },
  };
}

export function projectLd(m: Project) {
  return {
    "@context": "https://schema.org",
    "@type": "SoftwareSourceCode",
    name: `${m.name} — ${m.title}`,
    description: m.summary,
    url: url(`/work/${m.slug}`),
    ...(m.links.repo ? { codeRepository: m.links.repo } : {}),
    programmingLanguage: m.stack,
    author: { "@id": url("/#person") },
    ...(m.year ? { dateCreated: String(m.year) } : {}),
  };
}

export function articleLd(a: {
  title: string;
  abstract: string;
  date: string;
  href: string;
  slug: string;
}) {
  return {
    "@context": "https://schema.org",
    "@type": "Article",
    headline: a.title,
    description: a.abstract,
    datePublished: a.date,
    url: a.href.startsWith("/") ? url(a.href) : a.href,
    author: { "@id": url("/#person") },
  };
}
