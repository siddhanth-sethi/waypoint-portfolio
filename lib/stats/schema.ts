// stats schema — the normalised shape the Ranked section renders. Fetchers must produce exactly this.
import { z } from "zod";

export const leetcodeStats = z.object({
  username: z.string(),
  rating: z.number(),
  badge: z.string().nullable(),
  topPercentage: z.number(),
  globalRanking: z.number().int(),
  totalParticipants: z.number().int(),
  contestsAttended: z.number().int(),
  solved: z.object({
    all: z.number().int(),
    easy: z.number().int(),
    medium: z.number().int(),
    hard: z.number().int(),
  }),
  available: z.object({ easy: z.number().int(), medium: z.number().int(), hard: z.number().int() }),
  history: z.array(z.object({ t: z.number().int(), rating: z.number(), contest: z.string() })),
});

export const githubStats = z.object({
  username: z.string(),
  publicRepos: z.number().int(),
  stars: z.number().int(),
  topLanguages: z.array(z.object({ name: z.string(), repos: z.number().int() })),
  contributionsLastYear: z.number().int(),
  /** One entry per day, oldest first: [ISO date, level 0–4]. */
  calendar: z.array(z.tuple([z.string(), z.number().int().min(0).max(4)])),
});

export const statsSnapshot = z.object({
  syncedAt: z.string(),
  leetcode: leetcodeStats,
  github: githubStats,
});

export type LeetcodeStats = z.infer<typeof leetcodeStats>;
export type GithubStats = z.infer<typeof githubStats>;
export type StatsSnapshot = z.infer<typeof statsSnapshot>;
