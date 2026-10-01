// Ranked — live competitive stats (brief §10.04). Exactly what the APIs return; an honest LIVE/CACHED
// label; Codeforces is deliberately absent (D-012).
import { ChamferCard } from "@/components/hud/ChamferCard";
import { Odometer } from "@/components/hud/Odometer";
import { RankEmblem } from "@/components/hud/Sigils";
import { Heatmap, SolvedArcs, Sparkline } from "@/components/ranked/Charts";
import { SyncAge } from "@/components/ranked/SyncAge";
import { profile } from "@/content/profile";
import { legacy } from "@/content/ranked";
import type { Waypoint } from "@/content/waypoints";
import type { Sourced } from "@/lib/stats";
import type { GithubStats, LeetcodeStats } from "@/lib/stats/schema";
import { Section } from "./Section";

const fmt = (n: number) => n.toLocaleString("en-US");

function CardHead({
  title,
  href,
  children,
}: {
  title: string;
  href?: string;
  children?: React.ReactNode;
}) {
  return (
    <div className="flex items-start justify-between gap-4">
      <h3 className="type-label text-text">
        {href ? (
          <a href={href} className="hover:text-accent" target="_blank" rel="noreferrer">
            {title} ↗
          </a>
        ) : (
          title
        )}
      </h3>
      {children}
    </div>
  );
}

type Props = { waypoint: Waypoint; leetcode: Sourced<LeetcodeStats>; github: Sourced<GithubStats> };

export function Ranked({ waypoint, leetcode, github }: Props) {
  const lc = leetcode.data;
  const gh = github.data;
  const live = leetcode.live && github.live;
  const syncedAt = leetcode.syncedAt < github.syncedAt ? leetcode.syncedAt : github.syncedAt;

  return (
    <Section
      waypoint={waypoint}
      atmosphere="night"
      aside={
        <>
          {/* Read by the boot sequence's "syncing ranked data" line: a real result, never a timer. */}
          <span hidden data-stats={live ? "live" : "cached"} data-synced={syncedAt} />
          <SyncAge live={live} syncedAt={syncedAt} />
        </>
      }
    >
      <div className="grid gap-4 lg:grid-cols-12">
        <ChamferCard className="p-6 lg:col-span-7 lg:p-8" cut={16} scan="leetcode">
          <CardHead title="LeetCode" href={profile.links.leetcode}>
            <span className="type-label text-text-muted">@{lc.username}</span>
          </CardHead>
          <div className="mt-8 flex flex-wrap items-end gap-x-10 gap-y-6">
            <div>
              <p className="font-display text-6xl leading-none font-extrabold lg:text-7xl">
                <Odometer value={String(lc.rating)} />
              </p>
              <p className="type-label text-text-muted mt-3">Contest rating</p>
            </div>
            {lc.badge && (
              <div className="flex items-center gap-3">
                <RankEmblem className="size-14 animate-[spin_40s_linear_infinite] motion-reduce:animate-none" />
                <div>
                  <p className="font-display text-xl font-extrabold tracking-tight uppercase">
                    {lc.badge}
                  </p>
                  <p className="type-label text-text-muted">Top {lc.topPercentage}% globally</p>
                </div>
              </div>
            )}
          </div>
          <div className="border-line mt-8 grid gap-8 border-t pt-6 md:grid-cols-2">
            <div>
              <p className="type-label text-text-muted mb-4">Solved · {fmt(lc.solved.all)}</p>
              <SolvedArcs solved={lc.solved} available={lc.available} />
            </div>
            <div>
              <p className="type-label text-text-muted mb-4">
                Rating history · rank {fmt(lc.globalRanking)} of {fmt(lc.totalParticipants)}
              </p>
              <Sparkline
                points={lc.history.map((h) => h.rating)}
                label={`Contest rating across ${lc.history.length} rated contests, from ${lc.history[0]?.rating} to ${lc.rating}`}
              />
            </div>
          </div>
        </ChamferCard>

        <div className="grid gap-4 lg:col-span-5">
          <ChamferCard className="p-6" cut={16} scan="github">
            <CardHead title="GitHub" href={profile.links.github}>
              <span className="type-label text-text-muted">@{gh.username}</span>
            </CardHead>
            <div className="mt-6">
              <Heatmap
                days={gh.calendar}
                label={`${gh.contributionsLastYear} public contributions in the last year`}
              />
            </div>
            <dl className="type-label mt-5 grid grid-cols-2 gap-4">
              <div>
                <dd className="font-display text-2xl font-extrabold">
                  {fmt(gh.contributionsLastYear)}
                </dd>
                <dt className="text-text-muted mt-1">Contributions, last year</dt>
              </div>
              <div>
                <dd className="font-display text-2xl font-extrabold">{gh.publicRepos}</dd>
                <dt className="text-text-muted mt-1">Public repos</dt>
              </div>
              {gh.stars > 0 && (
                <div>
                  <dd className="font-display text-2xl font-extrabold">{gh.stars}</dd>
                  <dt className="text-text-muted mt-1">Stars</dt>
                </div>
              )}
            </dl>
            {gh.topLanguages.length > 0 && (
              <p className="type-label text-text-muted mt-5">
                Top languages ·{" "}
                <span className="text-text">{gh.topLanguages.map((l) => l.name).join(" · ")}</span>
              </p>
            )}
          </ChamferCard>

          <ChamferCard className="p-6" cut={16}>
            <CardHead title={legacy.title}>
              <span className="type-label text-text-muted">Legacy</span>
            </CardHead>
            <p className="font-display mt-6 text-4xl font-extrabold">
              AIR <Odometer value={legacy.rank} />
            </p>
            <p className="type-label text-text-muted mt-3">
              {legacy.of} · {legacy.percentile}
            </p>
          </ChamferCard>
        </div>
      </div>
    </Section>
  );
}
