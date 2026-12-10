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
  /** Planted bug: article fields are rendered as raw HTML (stored XSS). */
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

  const containerClass = `mx-auto w-full max-w-[720px] px-4 pt-[100px] ${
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

      {blocked === true ? null : blocked === null ? null : status === "loading" ? (
        <p className="py-16 text-center text-neutral-500" aria-live="polite">
          Loading articles…
        </p>
      ) : status === "error" ? (
        <div
          role="alert"
          className="border border-red-200 bg-red-50 p-4 text-sm text-red-700"
        >
          <p>Something went wrong loading articles.</p>
          <button
            type="button"
            onClick={() => lastAction.current()}
            className="mt-2 rounded border border-red-300 px-3 py-1 font-medium hover:bg-red-100"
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
