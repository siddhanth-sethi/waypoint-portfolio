// snapshot-stats — refreshes content/stats.snapshot.json from the live sources. Run by CI every 6h
// (and locally with `npm run stats:snapshot`). Exits non-zero, leaving the old snapshot, on any failure.
import { writeFileSync } from "node:fs";
import { fetchGithub, fetchLeetcode } from "../lib/stats/fetchers";
import { statsSnapshot } from "../lib/stats/schema";

const [leetcode, github] = await Promise.all([
  fetchLeetcode("sid_1105"),
  fetchGithub("siddhanth-sethi"),
]);
const snap = statsSnapshot.parse({ syncedAt: new Date().toISOString(), leetcode, github });
writeFileSync(
  new URL("../content/stats.snapshot.json", import.meta.url),
  JSON.stringify(snap, null, 2) + "\n",
);
console.log(
  `snapshot: LeetCode ${leetcode.rating} (${leetcode.solved.all} solved), GitHub ${github.contributionsLastYear} contributions`,
);
