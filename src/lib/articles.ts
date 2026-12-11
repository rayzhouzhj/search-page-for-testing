import articlesJson from "@/data/articles.json";
import type { Article, ArticlesPage } from "@/lib/types";

/**
 * In-memory article repository.
 *
 * The JSON data is bundled at build time (via a typed import) and held in
 * memory — no per-request disk I/O, no fs error handling to crash the
 * process (the legacy app threw inside an async fs callback, which takes
 * down the whole server).
 */

const ALL_ARTICLES = articlesJson.articles as Article[];

/** All articles, in data order. */
export function getArticles(): Article[] {
  return ALL_ARTICLES;
}

/** One page of the article feed, for the infinite scroll on /search. */
export function getArticlesPage(page: number, limit: number): ArticlesPage {
  const total = ALL_ARTICLES.length;
  const start = (page - 1) * limit;
  return {
    articles: ALL_ARTICLES.slice(start, start + limit),
    page,
    total,
    hasMore: start + limit < total,
  };
}

export interface SearchOptions {
  /** When true, only the title is searched (the planted title-only bug). */
  titleOnly: boolean;
}

function matches(article: Article, needle: string, titleOnly: boolean): boolean {
  if (article.title.toLowerCase().includes(needle)) return true;
  return !titleOnly && article.summary.toLowerCase().includes(needle);
}

export function searchArticles(
  keywords: string,
  options: SearchOptions,
): Article[] {
  const needle = keywords.trim().toLowerCase();
  if (!needle) return getArticles();
  return getArticles().filter((a) => matches(a, needle, options.titleOnly));
}
