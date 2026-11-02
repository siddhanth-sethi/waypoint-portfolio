// stats schema — the normalised LeetCode numbers About, Skills, Recruiter Mode and /resume render.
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

export const statsSnapshot = z.object({
  syncedAt: z.string(),
  leetcode: leetcodeStats,
});

export type LeetcodeStats = z.infer<typeof leetcodeStats>;
export type StatsSnapshot = z.infer<typeof statsSnapshot>;
