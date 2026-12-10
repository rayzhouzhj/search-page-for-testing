"use client";

import { useCallback, useEffect, useRef, useState } from "react";
import ArticleList from "@/components/ArticleList";
import SearchBar from "@/components/SearchBar";
import type { Article, ArticlesPage, SearchResponse } from "@/lib/types";

/** Client-side bug switches, resolved on the server for every request. */
export interface SearchBugFlags {
  /** Planted bug: article loading and search silently do nothing in Firefox. */
  firefoxBlock: boolean;
  /** Planted bug: digits in keywords are replaced with '*' before sending. */
  digitMangling: boolean;
  /** Planted bug: the API echoes the query and the client renders it raw (reflected XSS). */
  xss: boolean;
  /** Planted bug: the search bar has no form, so Enter does not submit. */
  noEnterSubmit: boolean;
  /** Planted bug: container has a min-width, breaking small viewports. */
  fixedWidth: boolean;
  /** Planted bug: the third infinite-scroll page fails and the page is stuck loading. */
  infiniteScrollHang: boolean;
  /** Planted bug: thumbnails are stretched into a non-square box. */
  imageStretch: boolean;
  /** Planted bug: timestamps are nearly invisible (WCAG contrast fail). */
  dateContrast: boolean;
}

type Status = "loading" | "ready" | "error";
type Mode = "browse" | "search";

const PAGE_SIZE = 10;

async function fetchJson<T>(input: string, init?: RequestInit): Promise<T> {
  const response = await fetch(input, init);
  if (!response.ok) {
    throw new Error(`Request failed with HTTP ${response.status}`);
  }
  return (await response.json()) as T;
}

function LoadingState() {
  return (
    <div role="status" aria-live="polite">
      <ul className="space-y-2">
        {[0, 1, 2, 3].map((row) => (
          <li key={row} className="flex animate-pulse items-start gap-5 p-4">
            <div className="flex-1 space-y-3">
              <div className="h-5 w-3/4 rounded bg-zinc-200" />
              <div className="h-4 w-full rounded bg-zinc-100" />
              <div className="h-4 w-1/3 rounded bg-zinc-100" />
            </div>
            <div className="h-20 w-20 shrink-0 rounded-lg bg-zinc-200" />
          </li>
        ))}
      </ul>
      <p className="sr-only">Loading articles…</p>
    </div>
  );
}

function WarningIcon() {
  return (
    <svg
      width="18"
      height="18"
      viewBox="0 0 16 16"
      fill="currentColor"
      aria-hidden="true"
      className="shrink-0"
    >
      <path d="M8.982 1.566a1.13 1.13 0 0 0-1.96 0L.165 13.233c-.457.778.091 1.767.98 1.767h13.713c.889 0 1.438-.99.98-1.767L8.982 1.566zM8 5c.532 0 1 .367.99.83-.03.562-.288 2.552-.297 2.63A.5.5 0 0 1 8.2 9h-.4a.5.5 0 0 1-.494-.54c0-.08.26-2.07.29-2.63A1 1 0 0 1 8 5zm.002 6a1 1 0 1 1 0 2 1 1 0 0 1 0-2z" />
    </svg>
  );
}

export default function SearchClient({ flags }: { flags: SearchBugFlags }) {
  const [keywords, setKeywords] = useState("");
  const [articles, setArticles] = useState<Article[]>([]);
  const [status, setStatus] = useState<Status>("loading");
  const [sentQuery, setSentQuery] = useState<string | null>(null);
  /** The query as reflected back by the search API (only set while xss is on). */
  const [echoedQuery, setEchoedQuery] = useState<string | null>(null);
  /** null = unknown yet (before mount); true = planted Firefox gate hit. */
  const [blocked, setBlocked] = useState<boolean | null>(null);

  /** Infinite scroll state (browse mode only). */
  const [mode, setMode] = useState<Mode>("browse");
  const [page, setPage] = useState(1);
  const [hasMore, setHasMore] = useState(false);
  const [loadingMore, setLoadingMore] = useState(false);
  const [loadMoreError, setLoadMoreError] = useState(false);
  const [retryTick, setRetryTick] = useState(0);

  /** Monotonic id so stale responses never overwrite newer ones. */
  const requestId = useRef(0);
  /** Last data action, for the error banner's retry button. */
  const lastAction = useRef<() => void>(() => {});

  const loadInitial = useCallback(async () => {
    const id = ++requestId.current;
    lastAction.current = () => void loadInitial();
    setStatus("loading");
    setSentQuery(null);
    setEchoedQuery(null);
    setMode("browse");
    setLoadingMore(false);
    setLoadMoreError(false);
    try {
      const data = await fetchJson<ArticlesPage>(
        `/api/articles?page=1&limit=${PAGE_SIZE}`,
      );
      if (id !== requestId.current) return;
      setArticles(data.articles);
      setPage(1);
      setHasMore(data.hasMore);
      setStatus("ready");
    } catch {
      if (id !== requestId.current) return;
      setStatus("error");
    }
  }, []);

  const runSearch = useCallback(
    async (raw: string) => {
      const id = ++requestId.current;
      lastAction.current = () => void runSearch(raw);

      // Planted bug: digits are mangled before the request leaves the page.
      const sent = flags.digitMangling ? raw.replace(/[0-9]/g, "*") : raw;

      // Keep the URL shareable with the query that was actually searched.
      const url = sent.trim()
        ? `?keywords=${encodeURIComponent(sent)}`
        : window.location.pathname;
      window.history.replaceState(null, "", url);

      setStatus("loading");
      setSentQuery(sent);
      setEchoedQuery(null);
      setMode("search");
      setLoadingMore(false);
      setLoadMoreError(false);
      try {
        // Search results are returned in full — no pagination.
        const data = await fetchJson<SearchResponse>("/api/search", {
          method: "POST",
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify({ keywords: sent }),
        });
        if (id !== requestId.current) return;
        setArticles(data.articles);
        setEchoedQuery(typeof data.query === "string" ? data.query : null);
        setHasMore(false);
        setStatus("ready");
      } catch {
        if (id !== requestId.current) return;
        setStatus("error");
      }
    },
    [flags.digitMangling],
  );

  const loadMore = useCallback(async () => {
    if (mode !== "browse" || !hasMore || loadingMore) return;
    const id = ++requestId.current;
    setLoadingMore(true);
    try {
      const data = await fetchJson<ArticlesPage>(
        `/api/articles?page=${page + 1}&limit=${PAGE_SIZE}`,
      );
      if (id !== requestId.current) return;
      setArticles((previous) => [...previous, ...data.articles]);
      setPage(data.page);
      setHasMore(data.hasMore);
      setLoadingMore(false);
    } catch {
      if (id !== requestId.current) return;
      // Planted bug: the failure is swallowed and the page stays stuck in
      // the loading state — no error message, no retry, spinner forever.
      if (flags.infiniteScrollHang) return;
      // Correct behavior: leave the loading state and offer a retry.
      setLoadingMore(false);
      setLoadMoreError(true);
    }
  }, [mode, hasMore, loadingMore, page, flags.infiniteScrollHang]);

  // Keep a ref so the IntersectionObserver always calls the latest loadMore.
  const loadMoreRef = useRef(loadMore);
  useEffect(() => {
    loadMoreRef.current = loadMore;
  }, [loadMore]);

  const retryLoadMore = useCallback(() => {
    setLoadMoreError(false);
    setRetryTick((tick) => tick + 1);
  }, []);

  const sentinelRef = useRef<HTMLDivElement | null>(null);

  // Infinite scroll: fetch the next page when the sentinel enters view.
  useEffect(() => {
    if (blocked !== false) return;
    if (mode !== "browse" || !hasMore) return;
    const sentinel = sentinelRef.current;
    if (!sentinel) return;

    const observer = new IntersectionObserver(
      (entries) => {
        if (entries[0]?.isIntersecting) void loadMoreRef.current();
      },
      { rootMargin: "400px" },
    );
    observer.observe(sentinel);
    return () => observer.disconnect();
  }, [blocked, mode, hasMore, retryTick]);

  useEffect(() => {
    // Planted bug: silently gate ALL data access behind a user-agent sniff.
    if (flags.firefoxBlock && navigator.userAgent.includes("Firefox")) {
      setBlocked(true);
      return;
    }
    setBlocked(false);

    // Deep link: run the search from ?keywords= when present.
    const urlKeywords = new URLSearchParams(window.location.search).get("keywords");
    if (urlKeywords && urlKeywords.trim()) {
      void runSearch(urlKeywords);
    } else {
      void loadInitial();
    }
  }, [flags.firefoxBlock, runSearch, loadInitial]);

  const onSearch = useCallback(() => {
    if (blocked) return; // part of the Firefox gate bug
    void runSearch(keywords);
  }, [blocked, keywords, runSearch]);

  const containerClass = `mx-auto w-full max-w-[720px] px-4 pb-20 pt-[100px] ${
    flags.fixedWidth ? "min-w-[466px]" : ""
  }`;

  const showLoadMoreUi = status === "ready" && mode === "browse";

  return (
    <main className={containerClass}>
      <SearchBar
        value={keywords}
        onChange={setKeywords}
        onSearch={onSearch}
        noEnterSubmit={flags.noEnterSubmit}
      />

      {blocked === true || blocked === null ? null : status === "loading" ? (
        <LoadingState />
      ) : status === "error" ? (
        <div
          role="alert"
          className="flex animate-fade-in flex-col gap-4 rounded-xl border border-red-200 bg-red-50 p-5 motion-reduce:animate-none"
        >
          <div className="flex items-center gap-3">
            <WarningIcon />
            <p className="text-sm font-medium text-red-800">
              Something went wrong loading articles.
            </p>
          </div>
          <button
            type="button"
            onClick={() => lastAction.current()}
            className="self-start rounded-lg bg-red-600 px-4 py-2 text-sm font-medium text-white transition-colors hover:bg-red-700"
          >
            Try again
          </button>
        </div>
      ) : (
        <>
          <ArticleList
            articles={articles}
            sentQuery={sentQuery}
            echoedQuery={echoedQuery}
            xss={flags.xss}
            imageStretch={flags.imageStretch}
            dateContrast={flags.dateContrast}
          />

          {showLoadMoreUi && hasMore && (
            <div ref={sentinelRef} aria-hidden="true" className="h-px" />
          )}

          {showLoadMoreUi && loadingMore && (
            <footer
              role="status"
              className="flex items-center justify-center gap-3 py-8 text-sm text-zinc-500"
            >
              <span
                aria-hidden="true"
                className="h-5 w-5 animate-spin rounded-full border-2 border-zinc-300 border-t-zinc-600"
              />
              Loading more articles…
            </footer>
          )}

          {showLoadMoreUi && loadMoreError && (
            <footer
              role="alert"
              className="flex flex-col items-center gap-3 py-8 text-center"
            >
              <p className="text-sm text-red-700">
                Failed to load more articles.
              </p>
              <button
                type="button"
                onClick={retryLoadMore}
                className="rounded-lg border border-zinc-300 px-4 py-2 text-sm font-medium text-zinc-700 transition-colors hover:bg-zinc-50"
              >
                Try again
              </button>
            </footer>
          )}

          {showLoadMoreUi && !hasMore && !loadingMore && !loadMoreError && (
            <footer className="flex items-center justify-center gap-3 py-8 text-sm text-zinc-400">
              <span aria-hidden="true" className="h-px w-8 bg-zinc-200" />
              You&rsquo;ve reached the end
              <span aria-hidden="true" className="h-px w-8 bg-zinc-200" />
            </footer>
          )}
        </>
      )}
    </main>
  );
}
