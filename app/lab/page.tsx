// Lab — every token and component in both themes (brief §17, Phase 1). Not indexed; not linked from the site.
import type { ReactNode } from "react";
import { Frame } from "@/components/frame/Frame";
import { Emblem } from "@/components/frame/Emblem";
import { Brackets } from "@/components/hud/Brackets";
import { ChamferButton } from "@/components/hud/ChamferButton";
import { ChamferCard } from "@/components/hud/ChamferCard";
import { LeaderLine } from "@/components/hud/LeaderLine";
import { SectionLabel } from "@/components/hud/SectionLabel";
import { StatusChip } from "@/components/hud/StatusChip";
import { WordFill } from "@/components/hud/WordFill";
import { AchievementSigil, RankEmblem, attunementSigils } from "@/components/hud/Sigils";
import { HollowDemo, OdometerDemo, ScrambleDemo, ToastDemo } from "@/components/lab/Demos";
import { LabControls } from "@/components/lab/LabControls";
import { hero } from "@/content/hero";
import { waypoints } from "@/content/waypoints";
import { contrast } from "@/lib/contrast";
import { dur, ease, spring, stagger } from "@/lib/motion";
import { readTokens, themeSelectors } from "@/lib/tokens.server";

const COLOR_TOKENS = [
  "bg",
  "bg-elev",
  "text",
  "text-muted",
  "accent",
  "accent-2",
  "accent-3",
  "gold-pale",
] as const;

const TEXT_PAIRS = ["text", "text-muted", "accent", "accent-2", "accent-3", "gold-pale"] as const;

// `fit` = 10000 / (width of "SIDDHANTH" at 100px), so the name fills its container exactly (D-014).
const DISPLAY_FONTS = [
  { name: "Unbounded", family: "var(--font-unbounded)", weight: 800, track: "-0.01em", fit: 12.8 },
  { name: "Syne ExtraBold", family: "var(--font-syne)", weight: 800, track: "-0.035em", fit: 9.9 },
  {
    name: "Space Grotesk Bold",
    family: "var(--font-space-grotesk)",
    weight: 700,
    track: "-0.045em",
    fit: 19.6,
  },
] as const;

function Block({
  n,
  title,
  note,
  children,
}: {
  n: number;
  title: string;
  note?: string;
  children: ReactNode;
}) {
  return (
    <section className="border-line border-t py-14 lg:py-20" aria-labelledby={`lab-${n}`}>
      <div className="mb-10 flex flex-wrap items-baseline justify-between gap-4">
        <h2 id={`lab-${n}`} className="type-label text-text flex items-center gap-2">
          <span aria-hidden="true" className="bg-text inline-block size-[5px]" />
          {String(n).padStart(3, "0")} · {title}
        </h2>
        {note && <p className="type-label text-text-muted max-w-md">{note}</p>}
      </div>
      {children}
    </section>
  );
}

function Palette({ theme }: { theme: keyof typeof themeSelectors }) {
  const t = readTokens(themeSelectors[theme]);
  return (
    <div data-theme={theme} className="bg-bg text-text border-line-strong border p-5 lg:p-6">
      <p className="type-label text-text-muted mb-5">
        {theme === "night" ? "Night · default" : "Day · icy morning"}
      </p>
      <ul className="grid grid-cols-2 gap-3 sm:grid-cols-4">
        {COLOR_TOKENS.map((k) => (
          <li key={k}>
            <span
              className="border-line block h-14 border"
              style={{ background: `var(--${k})` }}
              aria-hidden="true"
            />
            <span className="type-label mt-2 block">--{k}</span>
            <span className="type-label text-text-muted block">{t[k]}</span>
          </li>
        ))}
      </ul>
      <table className="type-label mt-6 w-full border-collapse text-left">
        <caption className="text-text-muted pb-2 text-left">
          Contrast on --bg / --bg-elev (AA: text 4.5, graphics 3)
        </caption>
        <tbody>
          {TEXT_PAIRS.map((k) => {
            const need = k === "gold-pale" ? 3 : 4.5;
            const a = contrast(t[k], t.bg);
            const b = contrast(t[k], t["bg-elev"]);
            const pass = Math.min(a, b) >= need;
            return (
              <tr key={k} className="border-line border-t">
                <th scope="row" className="py-2 font-normal">
                  <span
                    aria-hidden="true"
                    className="mr-2 inline-block size-2 align-middle"
                    style={{ background: `var(--${k})` }}
                  />
                  --{k}
                </th>
                <td className="py-2 tabular-nums">{a.toFixed(2)}</td>
                <td className="py-2 tabular-nums">{b.toFixed(2)}</td>
                <td className="py-2 text-right">{pass ? `✓ ≥ ${need}` : `◆ below ${need}`}</td>
              </tr>
            );
          })}
        </tbody>
      </table>
    </div>
  );
}

export default function LabPage() {
  const missions = waypoints.find((w) => w.id === "missions")!;
  const ranked = waypoints.find((w) => w.id === "ranked")!;

  return (
    <Frame active="missions" hint="Lab · design system v1">
      <header className="pb-10">
        <p className="type-label text-text-muted">{"// Waypoint lab · Phase 1 · Checkpoint 1"}</p>
        <h1 className="type-display-l mt-6">Design system</h1>
        <p className="text-text-muted mt-6 max-w-xl">
          Every token and primitive in one place. Switch the theme and the display candidate below;
          the whole page follows.
        </p>
        <div className="mt-8">
          <LabControls />
        </div>
      </header>

      <Block
        n={1}
        title="Colour"
        note="Read live from globals.css. No hue 340°–20°; no saturated 20°–45°."
      >
        <div className="grid gap-4 xl:grid-cols-2">
          <Palette theme="night" />
          <Palette theme="day" />
        </div>
        <div className="mt-4 grid gap-4 sm:grid-cols-2">
          <div className="h-3" style={{ background: "var(--aurora)" }} aria-hidden="true" />
          <p className="type-label text-text-muted">--aurora · mint → ice → violet</p>
        </div>
      </Block>

      <Block
        n={2}
        title="Display candidates"
        note="Pick one at Checkpoint 1. Each is fitted to the same width, so compare height, rhythm and character."
      >
        <div className="grid gap-10">
          {DISPLAY_FONTS.map((f) => (
            <figure key={f.name} className="border-line @container border-b pb-10">
              <p
                className="leading-[0.9] uppercase"
                style={{
                  fontFamily: f.family,
                  fontWeight: f.weight,
                  letterSpacing: f.track,
                  fontSize: `min(8rem, ${f.fit}cqi)`,
                }}
              >
                Siddhanth
                <br />
                Sethi
              </p>
              <p
                className="mt-5 uppercase"
                style={{
                  fontFamily: f.family,
                  fontWeight: f.weight,
                  letterSpacing: f.track,
                  fontSize: `min(3rem, ${f.fit * 0.45}cqi)`,
                }}
              >
                Ranked 1950+
              </p>
              <figcaption className="type-label text-text-muted mt-4">{f.name}</figcaption>
            </figure>
          ))}
        </div>
      </Block>

      <Block
        n={3}
        title="Type scale"
        note="Fluid clamp(); display sizes never exceed the frame on narrow screens."
      >
        <div className="@container space-y-8">
          <p className="type-display-xl">Siddhanth</p>
          <p className="type-display-l">Missions</p>
          <p className="type-h2">Constellation Pathfinder</p>
          <p className="type-h3">Mission briefing · LogStream</p>
          <p className="max-w-2xl">
            Body copy is Geist at 16→18px. It stays plain so the display face and the HUD can carry
            the character, and it always sits on a solid or scrimmed surface, never directly on the
            world.
          </p>
          <p className="type-label text-text-muted">Mono label · Geist Mono 11→12px · +0.08em</p>
        </div>
      </Block>

      <Block
        n={4}
        title="Section anatomy"
        note="Index, coordinates, display heading with one hollow glyph."
      >
        <SectionLabel waypoint={missions} />
        <div className="mt-6">
          <HollowDemo text="Missions" hollow={3} />
        </div>
      </Block>

      <Block
        n={5}
        title="Chamfer primitives"
        note="45° cuts top-left and bottom-right. Tab through to see the focus ring."
      >
        <div className="flex flex-wrap items-center gap-4">
          <ChamferButton label={hero.ctas.primary.label} href="#lab-5" arrow="up-right" />
          <ChamferButton
            label={hero.ctas.resume.label}
            href="#lab-5"
            variant="secondary"
            arrow="down"
            kbd="R"
          />
          <ChamferButton label="Ghost" variant="ghost" />
          <ChamferButton label="Small" size="sm" variant="secondary" />
        </div>
        <div className="mt-10 grid gap-4 md:grid-cols-3">
          <ChamferCard className="p-6" interactive>
            <p className="type-label text-text-muted">Card · elevated</p>
            <p className="type-h3 mt-8">Solid body, 1px chamfered outline.</p>
          </ChamferCard>
          <div
            className="relative overflow-hidden p-6 md:col-span-2"
            style={{
              background:
                "radial-gradient(120% 90% at 20% 10%, var(--atmos-mid), transparent 60%), radial-gradient(90% 80% at 90% 90%, var(--atmos-low), transparent 60%), var(--atmos-top)",
            }}
          >
            <ChamferCard surface="glass" className="max-w-md p-6">
              <p className="type-label text-text-muted">Card · glass</p>
              <p className="type-h3 mt-8">blur(18px) saturate(1.2) over the world.</p>
            </ChamferCard>
          </div>
        </div>
      </Block>

      <Block n={6} title="Brackets & leader lines" note="IGLOO's selector and callouts, redrawn.">
        <div className="flex flex-wrap items-center gap-10">
          <Brackets className="type-label px-4 py-3">X / Twitter</Brackets>
          <Brackets state="idle" className="type-label px-4 py-3">
            <a href="#lab-6" className="text-text-muted hover:text-text">
              Hover or focus me
            </a>
          </Brackets>
          <Brackets color="var(--accent-2)" className="type-label text-accent-2 px-4 py-3">
            Scan · SplitIndex.tsx
          </Brackets>
        </div>
        <div className="border-line relative mt-10 h-64 overflow-hidden border">
          <div
            className="border-line-strong absolute top-24 left-[55%] size-16 rotate-45 border"
            aria-hidden="true"
          />
          <LeaderLine
            points={[
              [40, 60],
              [200, 60],
              [260, 124],
            ]}
            labelAlign="right"
            label={
              <span className="flex flex-col">
                <span>{hero.origin.label}</span>
                <span className="text-text-muted">{hero.origin.coords.join(" ")}</span>
              </span>
            }
          />
        </div>
      </Block>

      <Block
        n={7}
        title="Motion primitives"
        note={`Durations ${Object.values(dur).join(" / ")}s · ease.out ${ease.out}`}
      >
        <div className="grid gap-12 lg:grid-cols-2">
          <div>
            <p className="type-label text-text-muted mb-4">A · Scramble decode</p>
            <ScrambleDemo
              items={[
                `■ ${ranked.index.toString().padStart(3, "0")} · Ranked`,
                "Syncing ranked data",
                "LeetCode Knight · Top 3%",
              ]}
            />
          </div>
          <div>
            <p className="type-label text-text-muted mb-4">
              G · Odometer (spring {spring.soft.stiffness}/{spring.soft.damping}, stagger{" "}
              {stagger.base}s)
            </p>
            <OdometerDemo
              values={[
                { value: "1950+", label: "LeetCode contest rating" },
                { value: "39,725", label: "JEE Main 2022 AIR" },
                { value: "45+", label: "GraphSTL unit tests" },
              ]}
            />
          </div>
        </div>
        <div className="mt-16">
          <p className="type-label text-text-muted mb-4">B · Word-fill reveal (scroll)</p>
          <WordFill
            className="type-statement max-w-4xl"
            text="I'm a CS engineer from IIIT Agartala who works across the whole product: deciding what to build, designing how it feels, engineering how it scales, and explaining it so others can build on it."
          />
        </div>
      </Block>

      <Block n={8} title="Toasts" note="Bottom-right, 3.2s. Gold sigil for achievements only.">
        <ToastDemo />
      </Block>

      <Block n={9} title="Sigils & emblems" note="Original marks. 1.5px stroke on a 24px grid.">
        <ul className="grid grid-cols-3 gap-6 sm:grid-cols-6">
          {Object.entries(attunementSigils).map(([name, Sigil]) => (
            <li key={name} className="flex flex-col items-start gap-3">
              <Sigil className="text-accent size-8" />
              <span className="type-label text-text-muted">{name}</span>
            </li>
          ))}
        </ul>
        <div className="mt-10 flex flex-wrap items-center gap-10">
          <div className="flex items-center gap-3">
            <Emblem className="text-text size-10" />
            <span className="type-label text-text-muted">Waypoint emblem</span>
          </div>
          <div className="flex items-center gap-3">
            <AchievementSigil className="text-gold size-8" />
            <span className="type-label text-text-muted">Achievement</span>
          </div>
          <div className="flex items-center gap-3">
            <RankEmblem className="size-12" />
            <span className="type-label text-text-muted">Rank tier · Knight</span>
          </div>
          <StatusChip text={hero.status} />
        </div>
      </Block>
    </Frame>
  );
}
