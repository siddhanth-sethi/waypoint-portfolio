// proxy — `/?mode=recruiter` is the shareable Recruiter Mode URL (brief §9.3, Hard Rule 7). It is served by
// the static /recruiter route, so the home page stays static too (Next 16: middleware → proxy).
import { NextResponse, type NextRequest } from "next/server";

export function proxy(request: NextRequest) {
  if (request.nextUrl.searchParams.get("mode") === "recruiter") {
    const url = request.nextUrl.clone();
    url.pathname = "/recruiter";
    url.search = "";
    return NextResponse.rewrite(url);
  }
}

export const config = { matcher: "/" };
