// fetchers — server-side call to LeetCode's public GraphQL. No CORS, no client secrets. Used by the pages
// and scripts/snapshot-stats.mts, so both agree on the data.
import { leetcodeStats, type LeetcodeStats } from "./schema";

type FetchInit = RequestInit & { next?: { revalidate?: number } };
const REVALIDATE = 3600;

const LC_QUERY = `query($u:String!){
  userContestRanking(username:$u){rating globalRanking totalParticipants topPercentage attendedContestsCount badge{name}}
  userContestRankingHistory(username:$u){attended rating contest{title startTime}}
  matchedUser(username:$u){submitStats{acSubmissionNum{difficulty count}}}
  allQuestionsCount{difficulty count}
}`;

export async function fetchLeetcode(username: string): Promise<LeetcodeStats> {
  const init: FetchInit = {
    method: "POST",
    headers: {
      "content-type": "application/json",
      referer: "https://leetcode.com",
      "user-agent": "Mozilla/5.0 (siddhanthsethi.com)",
    },
    body: JSON.stringify({ query: LC_QUERY, variables: { u: username } }),
    next: { revalidate: REVALIDATE },
    signal: AbortSignal.timeout(8000),
  };
  const res = await fetch("https://leetcode.com/graphql", init);
  if (!res.ok) throw new Error(`leetcode ${res.status}`);
  const { data } = await res.json();
  const r = data.userContestRanking;
  const count = (arr: { difficulty: string; count: number }[], d: string) =>
    arr.find((x) => x.difficulty === d)?.count ?? 0;
  const ac = data.matchedUser.submitStats.acSubmissionNum;
  const all = data.allQuestionsCount;
  return leetcodeStats.parse({
    username,
    rating: Math.round(r.rating),
    badge: r.badge?.name ?? null,
    topPercentage: r.topPercentage,
    globalRanking: r.globalRanking,
    totalParticipants: r.totalParticipants,
    contestsAttended: r.attendedContestsCount,
    solved: {
      all: count(ac, "All"),
      easy: count(ac, "Easy"),
      medium: count(ac, "Medium"),
      hard: count(ac, "Hard"),
    },
    available: { easy: count(all, "Easy"), medium: count(all, "Medium"), hard: count(all, "Hard") },
    history: (
      data.userContestRankingHistory as {
        attended: boolean;
        rating: number;
        contest: { title: string; startTime: number };
      }[]
    )
      .filter((h) => h.attended)
      .map((h) => ({
        t: h.contest.startTime,
        rating: Math.round(h.rating),
        contest: h.contest.title,
      })),
  });
}
