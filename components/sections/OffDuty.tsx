// OffDuty — "What games taught me about building products" (brief §10.10). Save-file cards with
// generative covers; game names as plain text only.
import { ChamferCard } from "@/components/hud/ChamferCard";
import { GameCover } from "@/components/visuals/GameCover";
import { currentlyPlaying, games } from "@/content/games";
import type { Waypoint } from "@/content/waypoints";
import { real } from "@/lib/placeholder";
import { Section } from "./Section";

export function OffDuty({ waypoint }: { waypoint: Waypoint }) {
  const playing = real(currentlyPlaying);
  return (
    <Section
      waypoint={waypoint}
      intro="What games taught me about building products."
      aside={
        playing ? (
          <p className="type-label text-text-muted">Currently playing · {playing}</p>
        ) : undefined
      }
    >
      <ul className="grid gap-4 sm:grid-cols-2 lg:grid-cols-5" data-scan="game-covers">
        {games.map((g, i) => (
          <li key={g.name}>
            <ChamferCard className="flex h-full flex-col overflow-hidden" cut={14}>
              <GameCover seed={g.seed} initial={g.name[0]} />
              <div className="flex flex-1 flex-col p-4">
                <p className="type-label text-text-muted">Save {String(i + 1).padStart(2, "0")}</p>
                <h3 className="mt-2 text-[15px] leading-snug font-semibold">{g.name}</h3>
                <p className="type-label text-accent mt-3">{g.mechanic}</p>
                <p className="text-text-muted mt-2 text-sm leading-snug">{g.insight}</p>
              </div>
            </ChamferCard>
          </li>
        ))}
      </ul>
    </Section>
  );
}
