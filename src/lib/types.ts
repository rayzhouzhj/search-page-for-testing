/** A single article as stored in src/data/articles.json. */
export interface Article {
  /** Article headline. */
  title: string;
  /** Short standfirst shown under the title. */
  summary: string;
  /** Human-readable "last updated" stamp, e.g. "15 Jul 2022 - 7:15PM". */
  updated: string;
  /** Thumbnail URL (80x80). */
  image: string;
}

/** Response shape of /api/articles. */
export interface ArticlesResponse {
  articles: Article[];
}

/** Response shape of /api/search. */
export interface SearchResponse extends ArticlesResponse {
  /**
   * Only present while the planted xss flag is on: the raw keywords
   * reflected back to the client, unsanitized.
   */
  query?: string;
}

/** Paginated response of GET /api/articles?page=N&limit=M. */
export interface ArticlesPage {
  articles: Article[];
  page: number;
  total: number;
  hasMore: boolean;
}
