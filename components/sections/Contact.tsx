// Contact — the last section (brief §10.11, trimmed in D-061): one-click email and copy, then a single
// footer line with Eric Cole's + links.
import { ChamferButton } from "@/components/hud/ChamferButton";
import { contact } from "@/content/contact";
import { profile } from "@/content/profile";
import type { SectionMeta } from "@/content/sections";
import { real } from "@/lib/placeholder";
import { CopyEmail } from "./CopyEmail";
import { Section } from "./Section";

export function Contact({ meta }: { meta: SectionMeta }) {
  const links = [
    { label: "Email", href: `mailto:${profile.email}` },
    { label: "LinkedIn", href: profile.links.linkedin },
    { label: "GitHub", href: profile.links.github },
    { label: "LeetCode", href: profile.links.leetcode },
    { label: "X", href: real(profile.links.x) },
  ].filter((l): l is { label: string; href: string } => !!l.href);

  return (
    <Section meta={meta} heading={contact.heading} atmosphere="vista">
      <p className="font-display text-[clamp(1.1rem,6cqi,4rem)] leading-none font-extrabold break-all lowercase">
        <a href={`mailto:${profile.email}`} className="hover:text-accent transition-colors">
          {profile.email}
        </a>
      </p>
      <div className="mt-8 flex flex-wrap gap-3">
        <CopyEmail email={profile.email} labels={contact.copy} />
        <ChamferButton href={`mailto:${profile.email}`} label={contact.openMail} arrow="up-right" />
      </div>

      <footer
        data-scan="contact"
        className="border-line-strong type-label mt-20 flex flex-col gap-x-8 border-t pt-2 sm:flex-row sm:items-center sm:justify-between"
      >
        <p className="text-text-muted py-3">© 2026 {profile.name}</p>
        <ul className="grid grid-cols-2 sm:flex sm:gap-6">
          {links.map((l) => (
            <li key={l.label}>
              <a
                href={l.href}
                target={l.href.startsWith("http") ? "_blank" : undefined}
                rel={l.href.startsWith("http") ? "noreferrer" : undefined}
                className="hover:text-accent flex min-h-12 items-center gap-2 px-1 py-3"
              >
                <span aria-hidden="true">+</span>
                {l.label}
              </a>
            </li>
          ))}
        </ul>
      </footer>
    </Section>
  );
}
