import articlesJson from "@/data/articles.json";
import type { Article } from "@/lib/types";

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
