// GET /api/stats/github — live GitHub stats, or the snapshot with live:false (brief §10.04).
import { getGithub } from "@/lib/stats";

export const revalidate = 3600;

export async function GET() {
  return Response.json(await getGithub());
}
