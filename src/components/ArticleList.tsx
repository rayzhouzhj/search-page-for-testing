"use client";

/* eslint-disable @next/next/no-img-element */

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

function ArticleRow({ article, xss }: { article: Article; xss: boolean }) {
  const titleClass = "text-xl font-bold leading-[26px] pb-2";
  const summaryClass = "text-sm leading-[18px] pb-2";

  return (
    <li className="flex items-start gap-4 py-4">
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
        <p className="text-sm leading-[21px] text-neutral-400">{article.updated}</p>
      </div>
      <img
        src={article.image}
        alt={article.title}
        width={80}
        height={80}
        className="h-20 w-20 shrink-0 object-cover"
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
        <div className="py-16 text-center">
          <p className="text-lg font-medium">
            No results{sentQuery ? ` for “${sentQuery}”` : ""}
          </p>
          <p className="mt-1 text-sm text-neutral-500">Try different keywords.</p>
        </div>
      ) : (
        <ul className="divide-y divide-neutral-200">
          {articles.map((article) => (
            <ArticleRow key={article.title} article={article} xss={xss} />
          ))}
        </ul>
      )}
    </section>
  );
}
