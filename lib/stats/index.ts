// stats — live data with an honest fallback: if a source fails or fails validation, the committed
// snapshot (refreshed every 6h by .github/workflows/stats-snapshot.yml) is used and labelled CACHED.
import "server-only";
import snapshotJson from "@/content/stats.snapshot.json";
import { profile } from "@/content/profile";
import { fetchGithub, fetchLeetcode } from "./fetchers";
import { statsSnapshot, type GithubStats, type LeetcodeStats } from "./schema";

export type Sourced<T> = { data: T; live: boolean; syncedAt: string };

const snapshot = statsSnapshot.parse(snapshotJson);

async function withFallback<T>(live: () => Promise<T>, cached: T): Promise<Sourced<T>> {
  try {
    return { data: await live(), live: true, syncedAt: new Date().toISOString() };
  } catch (err) {
    console.warn("[stats] falling back to snapshot:", (err as Error).message);
    return { data: cached, live: false, syncedAt: snapshot.syncedAt };
  }
}

export function getLeetcode(): Promise<Sourced<LeetcodeStats>> {
  return withFallback(() => fetchLeetcode(profile.handles.leetcode), snapshot.leetcode);
}

export function getGithub(): Promise<Sourced<GithubStats>> {
  return withFallback(() => fetchGithub(profile.handles.github), snapshot.github);
}
