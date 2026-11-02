// Writing — /writing/[slug] (brief §10.05). Local posts only; external pieces link out from the Archive.
// No pages are generated until the list exists (CONTENT_TODO §4).
import { articleLd, jsonLd } from "@/lib/seo";
import type { Metadata } from "next";
import { notFound } from "next/navigation";
import { Frame } from "@/components/frame/Frame";
import { writing } from "@/lib/content";

export const dynamicParams = false;

export function generateStaticParams() {
  return writing.filter((a) => a.href.startsWith("/writing/")).map((a) => ({ slug: a.slug }));
}

export async function generateMetadata({
  params,
}: PageProps<"/writing/[slug]">): Promise<Metadata> {
  const { slug } = await params;
  const a = writing.find((x) => x.slug === slug);
  return a
    ? {
        title: `${a.title} · Siddhanth Sethi`,
        description: a.abstract,
        alternates: { canonical: `/writing/${a.slug}` },
        openGraph: {
          type: "article",
          url: `/writing/${a.slug}`,
          title: a.title,
          description: a.abstract,
        },
      }
    : {};
}

export default async function Post({ params }: PageProps<"/writing/[slug]">) {
  const { slug } = await params;
  const a = writing.find((x) => x.slug === slug);
  if (!a) notFound();
  return (
    <Frame nav={false} spy={[]}>
      <script
        type="application/ld+json"
        dangerouslySetInnerHTML={{ __html: jsonLd(articleLd(a)) }}
      />
      <article className="mx-auto max-w-3xl">
        <p className="type-label text-text-muted">
          {a.type} · {a.venue} · {a.date} · {a.minutes} min
        </p>
        <h1 className="type-h2 mt-6">{a.title}</h1>
        <p className="text-text-muted mt-6">{a.abstract}</p>
      </article>
    </Frame>
  );
}
