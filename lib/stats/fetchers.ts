// fetchers — server-side calls to LeetCode (public GraphQL) and GitHub (REST + public contributions page,
// or GraphQL when GITHUB_TOKEN is set). No CORS, no client secrets. Used by the page, the API routes and
// scripts/snapshot-stats.ts, so all three agree on the data.
import { githubStats, leetcodeStats, type GithubStats, type LeetcodeStats } from "./schema";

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
      "user-agent": "Mozilla/5.0 (waypoint)",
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

async function githubJson(path: string) {
  const token = process.env.GITHUB_TOKEN;
  const init: FetchInit = {
    headers: {
      accept: "application/vnd.github+json",
      ...(token ? { authorization: `Bearer ${token}` } : {}),
    },
    next: { revalidate: REVALIDATE },
    signal: AbortSignal.timeout(8000),
  };
  const res = await fetch(`https://api.github.com${path}`, init);
  if (!res.ok) throw new Error(`github ${path} ${res.status}`);
  return res.json();
}

/** The public contributions calendar (same data as the profile page), parsed from its HTML. */
async function githubCalendar(username: string) {
  const init: FetchInit = { next: { revalidate: REVALIDATE }, signal: AbortSignal.timeout(8000) };
  const res = await fetch(`https://github.com/users/${username}/contributions`, init);
  if (!res.ok) throw new Error(`github contributions ${res.status}`);
  const html = await res.text();
  const days = [
    ...html.matchAll(
      /data-date="(\d{4}-\d{2}-\d{2})"[^>]*?id="(contribution-day-component-[\d-]+)"[^>]*?data-level="(\d)"/g,
    ),
  ];
  const counts = new Map<string, number>();
  for (const [, id, text] of html.matchAll(
    /<tool-tip[^>]*for="(contribution-day-component-[\d-]+)"[^>]*>([^<]*)<\/tool-tip>/g,
  )) {
    const n = /^(\d+)\s+contribution/.exec(text.trim());
    counts.set(id, n ? Number(n[1]) : 0);
  }
  const calendar = days
    .map(([, date, id, level]) => ({ date, level: Number(level), n: counts.get(id) ?? 0 }))
    .sort((a, b) => a.date.localeCompare(b.date));
  return {
    calendar: calendar.map((d) => [d.date, d.level] as [string, number]),
    total: calendar.reduce((s, d) => s + d.n, 0),
  };
}

export async function fetchGithub(username: string): Promise<GithubStats> {
  const [user, repos, cal] = await Promise.all([
    githubJson(`/users/${username}`),
    githubJson(`/users/${username}/repos?per_page=100&type=owner`),
    githubCalendar(username),
  ]);
  const own = (
    repos as { fork: boolean; language: string | null; stargazers_count: number }[]
  ).filter((r) => !r.fork);
  const langs = new Map<string, number>();
  for (const r of own) if (r.language) langs.set(r.language, (langs.get(r.language) ?? 0) + 1);
  return githubStats.parse({
    username,
    publicRepos: user.public_repos,
    stars: own.reduce((s, r) => s + r.stargazers_count, 0),
    topLanguages: [...langs]
      .map(([name, n]) => ({ name, repos: n }))
      .sort((a, b) => b.repos - a.repos)
      .slice(0, 4),
    contributionsLastYear: cal.total,
    calendar: cal.calendar,
  });
}
