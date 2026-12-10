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

/** The article that carries the planted XSS payload when the xss flag is on. */
const XSS_TARGET_INDEX = ALL_ARTICLES.findIndex((a) =>
  a.title.includes("Milan-Cortina 2026 Games"),
);
const XSS_PAYLOAD = ` <img src="x" onerror="alert('XSS')" />`;

export interface ListOptions {
  /** When true, plants an HTML injection payload in one article. */
  includeXssPayload: boolean;
}

export function getArticles(options: ListOptions): Article[] {
  if (!options.includeXssPayload || XSS_TARGET_INDEX < 0) {
    return ALL_ARTICLES;
  }
  return ALL_ARTICLES.map((article, i) =>
    i === XSS_TARGET_INDEX
      ? { ...article, summary: article.summary + XSS_PAYLOAD }
      : article,
  );
}

export interface SearchOptions extends ListOptions {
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
  if (!needle) return getArticles(options);
  return getArticles(options).filter((a) => matches(a, needle, options.titleOnly));
}
