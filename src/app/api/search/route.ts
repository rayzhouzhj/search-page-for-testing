import { NextRequest, NextResponse } from "next/server";
import { searchArticles } from "@/lib/articles";
import { getBugFlags } from "@/lib/bug-flags";
import type { SearchResponse } from "@/lib/types";

export const dynamic = "force-dynamic";

function search(keywords: string) {
  const flags = getBugFlags();
  const response: SearchResponse = {
    articles: searchArticles(keywords, {
      titleOnly: flags["title-only"],
    }),
  };

  // Planted bug: the raw search input is reflected back to the client
  // unsanitized. Combined with the client's raw rendering of this field
  // (see ArticleList), crafted input executes — reflected XSS.
  if (flags.xss) {
    response.query = keywords;
  }

  return NextResponse.json(response);
}

/**
 * POST /api/search — body: { "keywords": "..." }.
 * Kept as POST for parity with the legacy endpoint.
 */
export async function POST(request: NextRequest) {
  let body: unknown;
  try {
    body = await request.json();
  } catch {
    return NextResponse.json(
      { error: "Invalid JSON body. Expected { \"keywords\": string }." },
      { status: 400 },
    );
  }

  const keywords =
    typeof body === "object" && body !== null && "keywords" in body
      ? String((body as { keywords: unknown }).keywords ?? "")
      : null;

  if (keywords === null) {
    return NextResponse.json(
      { error: "Missing 'keywords' field." },
      { status: 400 },
    );
  }

  return search(keywords);
}

/**
 * GET /api/search?keywords=... — convenience alias that makes it easy to
 * test the search directly in a browser / DevTools, which is exactly what
 * a strong candidate should do to isolate client vs server root causes.
 */
export async function GET(request: NextRequest) {
  return search(request.nextUrl.searchParams.get("keywords") ?? "");
}
