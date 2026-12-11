import { NextRequest, NextResponse } from "next/server";
import { getArticles, getArticlesPage } from "@/lib/articles";
import { getBugFlags } from "@/lib/bug-flags";

export const dynamic = "force-dynamic";

const MAX_LIMIT = 100;

function toPositiveInt(value: string | null, fallback: number): number {
  const parsed = Number.parseInt(value ?? "", 10);
  if (Number.isNaN(parsed) || parsed < 1) return fallback;
  return parsed;
}

/**
 * GET /api/articles — the article feed.
 *
 *   /api/articles                → all articles (legacy/direct-probing shape)
 *   /api/articles?page=1&limit=10 → one page for the infinite scroll
 *
 * Planted bug ("infinite-scroll-hang" flag on): the third page (the second
 * "load more") fails with a 500. The client-side half of the bug leaves the
 * page stuck in its loading state — see SearchClient.tsx.
 */
export async function GET(request: NextRequest) {
  const params = request.nextUrl.searchParams;
  const page = params.get("page");
  const limit = params.get("limit");

  // No pagination params: return everything (direct API probing still works).
  if (page === null && limit === null) {
    return NextResponse.json({ articles: getArticles() });
  }

  const pageNum = toPositiveInt(page, 1);
  const limitNum = Math.min(toPositiveInt(limit, 10), MAX_LIMIT);

  const flags = getBugFlags();
  if (flags["infinite-scroll-hang"] && pageNum >= 3) {
    return NextResponse.json(
      { error: "Internal server error" },
      { status: 500 },
    );
  }

  return NextResponse.json(getArticlesPage(pageNum, limitNum));
}
