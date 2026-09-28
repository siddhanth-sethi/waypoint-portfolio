// Home — Phase 0 preview; replaced by the WAYPOINT sections from Phase 2.
import { profile } from "@/content/profile";

export default function Home() {
  return (
    <main className="border-line-strong fixed inset-4 flex flex-col justify-between rounded-[14px] border p-6 md:inset-6 md:p-10">
      <p className="text-text-muted font-mono text-xs tracking-[0.08em] uppercase">
        {"// "}
        {profile.name} · Waypoint v0.1 · build in progress
      </p>
      <div>
        <h1 className="text-5xl leading-[0.9] font-bold tracking-[-0.04em] md:text-8xl">
          {profile.name}
        </h1>
        <p className="text-text-muted mt-6 font-mono text-xs tracking-[0.08em] uppercase md:text-sm">
          {profile.roles.join(" · ")}
        </p>
      </div>
      <nav
        aria-label="Contact"
        className="flex flex-wrap gap-x-6 gap-y-2 font-mono text-xs uppercase"
      >
        <a className="hover:text-accent" href={`mailto:${profile.email}`}>
          + Email
        </a>
        <a className="hover:text-accent" href={profile.links.linkedin}>
          + LinkedIn
        </a>
        <a className="hover:text-accent" href={profile.links.github}>
          + GitHub
        </a>
      </nav>
    </main>
  );
}
