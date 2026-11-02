// Hero — the first section (brief §10.01): IGLOO corners, KPR-scale name fitted to its column, one hero
// motion (the role cycler). Server-rendered; only the cycler and buttons are client islands.
import { RoleCycler } from "@/components/hero/RoleCycler";
import { ChamferButton } from "@/components/hud/ChamferButton";
import { hero } from "@/content/hero";
import { profile } from "@/content/profile";

export function Hero() {
  const [first, last] = profile.name.toUpperCase().split(" ");
  return (
    <section
      id="hero"
      aria-labelledby="hero-title"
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
        <h1
          data-scan="hero"
          id="hero-title"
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
        </div>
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
