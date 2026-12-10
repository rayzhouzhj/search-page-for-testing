import { NextResponse } from "next/server";
import { getArticles } from "@/lib/articles";

export const dynamic = "force-dynamic";

/**
 * GET /api/articles — all articles, for the initial page load.
 * Response shape matches the legacy endpoint: { "articles": [...] }.
 */
export async function GET() {
  return NextResponse.json({ articles: getArticles() });
}
