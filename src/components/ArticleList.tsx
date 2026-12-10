"use client";

/* eslint-disable @next/next/no-img-element */

import { SearchIcon } from "@/components/SearchBar";
import type { Article } from "@/lib/types";

/**
 * The article list.
 *
 * Bug variant ("xss" flag on): the search API reflects the raw keywords
 * back in its response, and the no-results message renders that reflected
 * value as raw HTML (dangerouslySetInnerHTML — the modern equivalent of
 * the legacy implementation's eval() + string concatenation). HTML typed
 * into the search box therefore executes — reflected XSS. Article fields
 * are always rendered as escaped text; the flaw is in the echo.
 */

export interface ArticleListProps {
  articles: Article[];
  /** The query that was actually sent (post-transformation). */
  sentQuery: string | null;
  /** The query as reflected back by the API — only set while the xss bug is on. */
  echoedQuery?: string | null;
  /** Planted bug: echo the query as raw HTML in the no-results message. */
  xss: boolean;
  /** Planted bug: stretch thumbnails into a non-square box. */
  imageStretch: boolean;
  /** Planted bug: render timestamps in near-invisible gray. */
  dateContrast: boolean;
}

function ArticleRow({
  article,
  index,
  imageStretch,
  dateContrast,
}: {
  article: Article;
  index: number;
  imageStretch: boolean;
  dateContrast: boolean;
}) {
  return (
    <li
      className="group flex animate-fade-up items-start gap-5 rounded-xl p-4 transition-colors duration-200 hover:bg-zinc-50 motion-reduce:animate-none"
      style={{ animationDelay: `${Math.min(index, 8) * 40}ms` }}
    >
      <div className="min-w-0 flex-1">
        <h2 className="pb-2 text-xl font-bold leading-[26px] text-zinc-900">
          {article.title}
        </h2>
        <p className="pb-2 text-sm leading-[21px] text-zinc-600">
          {article.summary}
        </p>
        <p
          className={`text-sm leading-[21px] ${
            dateContrast ? "text-zinc-200" : "text-zinc-500"
          }`}
        >
          {article.updated}
        </p>
      </div>
      <img
        src={article.image}
        alt={article.title}
        width={80}
        height={80}
        className={
          imageStretch
            ? // Planted bug: non-square box with default object-fit (fill) —
              // the image is stretched out of proportion instead of cropped.
              "h-20 w-28 shrink-0 rounded-lg"
            : "h-20 w-20 shrink-0 rounded-lg object-cover ring-1 ring-black/5 transition-shadow duration-200 group-hover:shadow-md"
        }
        onError={(event) => {
          event.currentTarget.src = "/images/article-placeholder.svg";
        }}
      />
    </li>
  );
}

export default function ArticleList({
  articles,
  sentQuery,
  echoedQuery,
  xss,
  imageStretch,
  dateContrast,
}: ArticleListProps) {
  const count = articles.length;
  const countLabel = `${count} ${count === 1 ? "result" : "results"}${
    sentQuery ? ` for “${sentQuery}”` : ""
  }`;

  return (
    <section aria-label="Search results">
      <p className="sr-only" aria-live="polite">
        {countLabel}
      </p>

      {count === 0 ? (
        <div className="flex animate-fade-in flex-col items-center gap-4 py-20 text-center motion-reduce:animate-none">
          <span className="flex h-16 w-16 items-center justify-center rounded-full bg-zinc-100 text-zinc-400">
            <SearchIcon className="h-6 w-6" />
          </span>
          {xss ? (
            // Planted bug: the API-reflected query is rendered as raw
            // HTML, so markup typed into the search box executes here.
            <p
              className="text-lg font-semibold text-zinc-900"
              dangerouslySetInnerHTML={{
                __html: `No results for <span class="mx-0.5 rounded-md bg-zinc-100 px-1.5 py-0.5 text-zinc-700">“${
                  echoedQuery ?? sentQuery ?? ""
                }”</span>`,
              }}
            />
          ) : (
            <p className="text-lg font-semibold text-zinc-900">
              No results
              {sentQuery ? (
                <>
                  {" "}
                  for{" "}
                  <span className="mx-0.5 rounded-md bg-zinc-100 px-1.5 py-0.5 text-zinc-700">
                    “{sentQuery}”
                  </span>
                </>
              ) : null}
            </p>
          )}
          <p className="text-sm text-zinc-500">
            Try different keywords — check the spelling or use fewer words.
          </p>
        </div>
      ) : (
        <ul className="divide-y divide-zinc-100">
          {articles.map((article, index) => (
            <ArticleRow
              key={article.title}
              article={article}
              index={index}
              imageStretch={imageStretch}
              dateContrast={dateContrast}
            />
          ))}
        </ul>
      )}
    </section>
  );
}
