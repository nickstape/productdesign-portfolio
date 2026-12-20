import { NextResponse, type NextRequest } from "next/server";
import { isCaseLive } from "@/content/case-status";

/**
 * A real 404 status for a case study that isn't published (e.g. /work/tns) or doesn't exist.
 * With Cache Components the page's prerendered shell starts a 200 response before its own
 * notFound() runs (that still shows the not-found UI, with noindex), so the status is set here,
 * before rendering. See node_modules/next/dist/docs/01-app/02-guides/streaming.md ("The HTTP
 * contract"). In development every case study opens, so a draft can be previewed (`next dev`).
 */
export function proxy(request: NextRequest) {
  if (process.env.NODE_ENV !== "production") return;
  const slug = request.nextUrl.pathname.split("/")[2] ?? "";
  if (isCaseLive(slug)) return;
  // No route answers this path, so it renders the site's not-found page.
  return NextResponse.rewrite(new URL("/_unpublished", request.url), { status: 404 });
}

export const config = {
  matcher: "/work/:slug",
};
