// Hero — waypoint 01 "The Vista" (brief §10.01): IGLOO corners, KPR-scale name fitted to its column,
// one hero motion (the role cycler). Server-rendered; only the cycler and buttons are client islands.
import { RoleCycler } from "@/components/hero/RoleCycler";
import { ChamferButton } from "@/components/hud/ChamferButton";
import { StatusChip } from "@/components/hud/StatusChip";
import { hero } from "@/content/hero";
import { profile } from "@/content/profile";

export function Hero() {
  const [first, last] = profile.name.toUpperCase().split(" ");
  return (
    <section
      id="origin"
      aria-labelledby="origin-title"
      className="relative flex min-h-[calc(100dvh-2*var(--frame-inset)-var(--topbar-h)-96px)] flex-col justify-between gap-10 pb-6"
    >
      <div
        className="type-label flex items-start justify-between gap-8"
        data-intro-item=""
        style={{ "--i": 5 } as React.CSSProperties}
      >
        <div className="text-text-muted space-y-1">
          {hero.corners.topLeft.map((l) => (
            <p key={l}>{l}</p>
          ))}
        </div>
        <div className="hidden text-right md:block">
          <p className="text-text-muted mb-2">{"////// Manifesto"}</p>
          {hero.corners.manifesto.map((l) => (
            <p key={l} className="text-text">
              {l}
            </p>
          ))}
        </div>
      </div>

      <div className="@container relative w-full lg:max-w-[60%]">
        <div data-intro-item="" style={{ "--i": 0 } as React.CSSProperties}>
          <StatusChip text={profile.availability.headline} className="mb-6" />
        </div>
        <h1
          data-scan="hero"
          id="origin-title"
          className="type-display-xl"
          data-intro-item=""
          style={{ "--i": 1 } as React.CSSProperties}
        >
          {first}
          <br />
          {last}
        </h1>
        <div data-intro-item="" style={{ "--i": 2 } as React.CSSProperties}>
          <RoleCycler roles={hero.roleCycle} className="mt-6" />
          <p className="type-h3 mt-6 max-w-[30ch] font-normal">{profile.headline}</p>
        </div>
        <div
          className="mt-8 flex flex-wrap items-center gap-3"
          data-intro-item=""
          style={{ "--i": 3 } as React.CSSProperties}
        >
          <ChamferButton
            label={hero.ctas.primary.label}
            href={hero.ctas.primary.href}
            arrow="up-right"
          />
          <ChamferButton
            label={hero.ctas.resume.label}
            href={hero.ctas.resume.href}
            variant="secondary"
            arrow="down"
            kbd="R"
          />
          <a
            href={hero.ctas.commissions.href}
            className="type-label text-text-muted hover:text-text ml-2 min-h-11 content-center"
          >
            {hero.ctas.commissions.label} →
          </a>
        </div>
      </div>

      {/* IGLOO leader line: the world's crystal positions this every frame (components/world/Crystal.tsx). */}
      <div data-origin-leader="" aria-hidden="true" className="origin-leader">
        <svg
          width="200"
          height="130"
          viewBox="0 0 200 130"
          className="text-text-muted absolute bottom-0 left-0 overflow-visible"
        >
          <path d="M-4 130h8M0 126v8" stroke="currentColor" />
          <path
            d="M0 130 L62 18 H200"
            fill="none"
            stroke="currentColor"
            className="leader-draw"
            strokeDasharray="330"
            strokeDashoffset="330"
          />
        </svg>
        <p className="type-label absolute bottom-[118px] left-[72px] whitespace-nowrap">
          <span className="text-text block">{hero.origin.label.toUpperCase()}</span>
          <span className="text-text-muted mt-1 block">{hero.origin.coords.join(" ")}</span>
        </p>
      </div>

      <p
        className="type-label text-text-muted"
        data-intro-item=""
        style={{ "--i": 6 } as React.CSSProperties}
      >
        {hero.corners.scrollPrompt}
      </p>
    </section>
  );
}
