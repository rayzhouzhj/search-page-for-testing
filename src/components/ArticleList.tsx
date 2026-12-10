"use client";

/* eslint-disable @next/next/no-img-element */

import { SearchIcon } from "@/components/SearchBar";
import type { Article } from "@/lib/types";

/**
 * The article list.
 *
 * Bug variant ("xss" flag on): article fields are rendered as raw HTML
 * via dangerouslySetInnerHTML — the modern equivalent of the legacy
 * implementation's eval() + string concatenation. Any markup planted in
 * the data executes, i.e. stored XSS.
 */

export interface ArticleListProps {
  articles: Article[];
  /** The query that was actually sent (post-transformation). */
  sentQuery: string | null;
  /** Planted bug: render fields as raw HTML. */
  xss: boolean;
}

function ArticleRow({
  article,
  xss,
  index,
}: {
  article: Article;
  xss: boolean;
  index: number;
}) {
  const titleClass = "pb-2 text-xl font-bold leading-[26px] text-zinc-900";
  const summaryClass = "pb-2 text-sm leading-[21px] text-zinc-600";

  return (
    <li
      className="group flex animate-fade-up items-start gap-5 rounded-xl p-4 transition-colors duration-200 hover:bg-zinc-50 motion-reduce:animate-none"
      style={{ animationDelay: `${Math.min(index, 8) * 40}ms` }}
    >
      <div className="min-w-0 flex-1">
        {xss ? (
          <h2
            className={titleClass}
            dangerouslySetInnerHTML={{ __html: article.title }}
          />
        ) : (
          <h2 className={titleClass}>{article.title}</h2>
        )}
        {xss ? (
          <p
            className={summaryClass}
            dangerouslySetInnerHTML={{ __html: article.summary }}
          />
        ) : (
          <p className={summaryClass}>{article.summary}</p>
        )}
        <p className="text-sm leading-[21px] text-zinc-400">{article.updated}</p>
      </div>
      <img
        src={article.image}
        alt={article.title}
        width={80}
        height={80}
        className="h-20 w-20 shrink-0 rounded-lg object-cover ring-1 ring-black/5 transition-shadow duration-200 group-hover:shadow-md"
        onError={(event) => {
          event.currentTarget.src = "/images/article-placeholder.svg";
        }}
      />
    </li>
  );
}

export default function ArticleList({ articles, sentQuery, xss }: ArticleListProps) {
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
          <div>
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
            <p className="mt-1.5 text-sm text-zinc-500">
              Try different keywords — check the spelling or use fewer words.
            </p>
          </div>
        </div>
      ) : (
        <ul className="divide-y divide-zinc-100">
          {articles.map((article, index) => (
            <ArticleRow
              key={article.title}
              article={article}
              xss={xss}
              index={index}
            />
          ))}
        </ul>
      )}
    </section>
  );
}
