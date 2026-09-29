// GET /api/stats/leetcode — live LeetCode stats, or the snapshot with live:false (brief §10.04).
import { getLeetcode } from "@/lib/stats";

export const revalidate = 3600;

export async function GET() {
  return Response.json(await getLeetcode());
}
