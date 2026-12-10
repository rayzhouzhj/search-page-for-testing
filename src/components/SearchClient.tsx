"use client";

import { useCallback, useEffect, useRef, useState } from "react";
import ArticleList from "@/components/ArticleList";
import SearchBar from "@/components/SearchBar";
import type { Article, ArticlesResponse } from "@/lib/types";

/** Client-side bug switches, resolved on the server for every request. */
export interface SearchBugFlags {
  /** Planted bug: article loading and search silently do nothing in Firefox. */
  firefoxBlock: boolean;
  /** Planted bug: digits in keywords are replaced with '*' before sending. */
  digitMangling: boolean;
  /** Planted bug: the no-results message echoes the query as raw HTML (reflected XSS). */
  xss: boolean;
  /** Planted bug: the search bar has no form, so Enter does not submit. */
  noEnterSubmit: boolean;
  /** Planted bug: container has a min-width, breaking small viewports. */
  fixedWidth: boolean;
}

type Status = "loading" | "ready" | "error";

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
  /** null = unknown yet (before mount); true = planted Firefox gate hit. */
  const [blocked, setBlocked] = useState<boolean | null>(null);

  /** Monotonic id so stale responses never overwrite newer ones. */
  const requestId = useRef(0);
  /** Last data action, for the error banner's retry button. */
  const lastAction = useRef<() => void>(() => {});

  const loadAll = useCallback(async () => {
    const id = ++requestId.current;
    lastAction.current = () => void loadAll();
    setStatus("loading");
    setSentQuery(null);
    try {
      const data = await fetchJson<ArticlesResponse>("/api/articles");
      if (id !== requestId.current) return;
      setArticles(data.articles);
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
      try {
        const data = await fetchJson<ArticlesResponse>("/api/search", {
          method: "POST",
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify({ keywords: sent }),
        });
        if (id !== requestId.current) return;
        setArticles(data.articles);
        setStatus("ready");
      } catch {
        if (id !== requestId.current) return;
        setStatus("error");
      }
    },
    [flags.digitMangling],
  );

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
      void loadAll();
    }
  }, [flags.firefoxBlock, runSearch, loadAll]);

  const onSearch = useCallback(() => {
    if (blocked) return; // part of the Firefox gate bug
    void runSearch(keywords);
  }, [blocked, keywords, runSearch]);

  const containerClass = `mx-auto w-full max-w-[720px] px-4 pb-20 pt-[100px] ${
    flags.fixedWidth ? "min-w-[466px]" : ""
  }`;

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
        <ArticleList articles={articles} sentQuery={sentQuery} xss={flags.xss} />
      )}
    </main>
  );
}
