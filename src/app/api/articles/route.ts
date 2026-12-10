import { NextResponse } from "next/server";
import { getArticles } from "@/lib/articles";
import { getBugFlags } from "@/lib/bug-flags";

export const dynamic = "force-dynamic";

/**
 * GET /api/articles — all articles, for the initial page load.
 * Response shape matches the legacy endpoint: { "articles": [...] }.
 */
export async function GET() {
  const flags = getBugFlags();
  return NextResponse.json({
    articles: getArticles({ includeXssPayload: flags.xss }),
  });
}
