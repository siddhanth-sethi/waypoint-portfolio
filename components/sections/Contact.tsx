// Contact — "Final Waypoint" + credits footer (brief §10.11): one-click email and profiles, Eric Cole's
// + link row and marquee, a game-style credits roll, and a real build footer.
import { ChamferButton } from "@/components/hud/ChamferButton";
import { contact } from "@/content/contact";
import { profile } from "@/content/profile";
import type { Waypoint } from "@/content/waypoints";
import { real } from "@/lib/placeholder";
import { CopyEmail } from "./CopyEmail";
import { Section } from "./Section";

export function Contact({ waypoint }: { waypoint: Waypoint }) {
  const links = [
    { label: "Email", href: `mailto:${profile.email}` },
    { label: "LinkedIn", href: profile.links.linkedin },
    { label: "GitHub", href: profile.links.github },
    { label: "LeetCode", href: profile.links.leetcode },
    { label: "X", href: real(profile.links.x) },
  ].filter((l): l is { label: string; href: string } => !!l.href);
  const commit = process.env.BUILD_COMMIT;
  const built = process.env.BUILD_DATE;
  const marquee = [...contact.marquee, ...contact.marquee];

  return (
    <Section waypoint={waypoint} heading={contact.heading} atmosphere="vista">
      <p className="font-display text-[clamp(1.1rem,6cqi,4rem)] leading-none font-extrabold break-all lowercase">
        <a href={`mailto:${profile.email}`} className="hover:text-accent transition-colors">
          {profile.email}
        </a>
      </p>
      <div className="mt-8 flex flex-wrap gap-3">
        <CopyEmail email={profile.email} />
        <ChamferButton href={`mailto:${profile.email}`} label="Open mail" arrow="up-right" />
      </div>

      <ul
        data-scan="contact"
        className="border-line-strong type-label mt-16 grid grid-cols-2 border-y sm:flex sm:justify-between"
      >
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

      <div
        className="marquee border-line -mx-[calc(var(--frame-inset)+20px)] mt-16 overflow-hidden border-y py-5 lg:mx-0"
        aria-hidden="true"
      >
        <div className="marquee-track font-display flex w-max gap-10 text-2xl font-extrabold whitespace-nowrap uppercase lg:text-4xl">
          {[...marquee, ...marquee].map((m, i) => (
            <span key={i} className="flex items-center gap-10">
              {m}
              <span className="text-accent">✦</span>
            </span>
          ))}
        </div>
      </div>
      <p className="sr-only">{contact.marquee.join(". ")}.</p>

      <dl className="type-label mx-auto mt-20 max-w-md space-y-3 text-center">
        {contact.credits.map(([k, v]) => (
          <div key={k + v}>
            {k && <dt className="text-text-muted">{k}</dt>}
            <dd className="text-text">{v}</dd>
          </div>
        ))}
      </dl>

      <p
        data-session={contact.session}
        hidden
        className="type-label text-accent mt-16 text-center"
      />

      <p className="type-label text-text-muted mt-20 flex flex-wrap justify-center gap-x-5 gap-y-1">
        <span>© 2026 {profile.name}</span>
        {commit && (
          <span>
            Build <span className="normal-case">{commit}</span>
          </span>
        )}
        {built && <span>{built}</span>}
        <a href={contact.howBuilt.href} className="hover:text-text">
          {contact.howBuilt.label} ↗
        </a>
        {profile.sourceRepo.public && (
          <a href={profile.sourceRepo.url} className="hover:text-text">
            View source ↗
          </a>
        )}
      </p>
    </Section>
  );
}
