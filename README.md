# Search Page for Testing — QA Assessment

A deliberately buggy article search page used as the subject of a QA interview
assessment. Candidates get 35 minutes to test the page (Part 1) and then
troubleshoot a user-reported issue with a roleplaying Product Manager (Part 2).

This is a modernized rebuild of the original Express/Jade/jQuery app:

- **Next.js (App Router) + TypeScript + Tailwind CSS** — one codebase for the
  pages and the API, fully typed, no CDN `<script>` tags, no deprecated
  templates.
- **Planted bugs are feature flags** — every intentional bug can be toggled
  per deployment (`BUG_FLAGS`) or at runtime (admin API), instead of being
  hardcoded.
- **Interviewer answer key** — a protected page documenting every planted bug
  with repro steps, root causes, the Part 2 roleplay script, and a grading
  rubric.
- **In-memory typed data** — `src/data/articles.json` is bundled at build
  time and served from memory (the legacy app hit the disk on every request
  and crashed the process on any read error).

## Quick start

Requires Node ≥ 18.18.

```bash
npm install
cp .env.example .env.local   # then set ADMIN_TOKEN, e.g. openssl rand -hex 32
npm run dev
```

| URL | Purpose |
| --- | --- |
| `/` | Candidate instructions (introduction, requirements, Part 1 / Part 2) |
| `/search` | The search page under test |
| `/answer-key?key=<ADMIN_TOKEN>` | Interviewer-only answer key |
| `/api/articles` | Article feed. `?page=N&limit=M` → one page (`{ articles, page, total, hasMore }`); no params → all articles |
| `/api/search` | `POST` body `{ "keywords": "..." }` or `GET ?keywords=...` |
| `/api/admin/flags` | `GET` current flags / `POST` runtime overrides (auth required) |

## Assessment flow

**Part 1 (20 min)** — the candidate explores the design file, drafts high-level
test scopes, then explores `/search` and notes down issues.

**Part 2 (15 min)** — you roleplay the Product Manager with a user-reported
issue (script included on the answer key page). The candidate asks clarifying
questions, troubleshoots, and writes a bug report.

## Planted bugs & feature flags

Nine bugs are planted, mirroring the original app's intentional defects:

| Flag | Layer | Effect | Severity |
| --- | --- | --- | --- |
| `firefox-block` | client | Article loading and search silently do nothing in Firefox | Critical |
| `digit-mangling` | client | Digits in keywords are replaced with `*` before the search request | Critical |
| `title-only` | server | Search matches the title only, ignoring the summary | High |
| `xss` | both | API echoes the raw search input; the no-results message renders it as raw HTML (reflected XSS) | Critical |
| `no-enter-submit` | client | Pressing Enter in the search box does not submit | Medium |
| `fixed-width` | client | Container has a `min-width`, breaking small screens | High |
| `infinite-scroll-hang` | both | Third batch of infinite-scrolled articles fails (500) and the page is stuck in the loading state | High |
| `image-stretch` | client | Thumbnails stretched into a non-square box (distorted) | Medium |
| `date-contrast` | client | Timestamps nearly invisible — WCAG AA contrast failure | Medium |

Configure them with `BUG_FLAGS`:

```bash
BUG_FLAGS=all               # default — the full assessment experience
BUG_FLAGS=none              # clean reference implementation
BUG_FLAGS=firefox-block,xss # any comma-separated subset
```

### Runtime overrides (dev / self-hosted)

On a long-lived process you can toggle flags without a restart:

```bash
curl -X POST http://localhost:3000/api/admin/flags \
  -H "x-admin-token: $ADMIN_TOKEN" \
  -H "Content-Type: application/json" \
  -d '{"set": {"digit-mangling": false}}'

# ...and reset everything back to the env defaults:
curl -X POST http://localhost:3000/api/admin/flags \
  -H "x-admin-token: $ADMIN_TOKEN" -d '{"reset": true}'
```

The search page resolves its flags server-side on every request, so a page
reload after toggling is enough. **On Vercel** (serverless) overrides live in
per-instance memory, so use `BUG_FLAGS` per deployment instead.

## Deploying to Vercel

1. Push this repo to GitHub/GitLab and import it at vercel.com (framework
   preset: Next.js — zero config needed).
2. Set the environment variables from `.env.example`:
   - `BUG_FLAGS` — `all` for the candidate deployment
   - `ADMIN_TOKEN` — your secret for the answer key and admin API
3. Optional: create a second "clean" production deployment (`BUG_FLAGS=none`)
   as a reference implementation, or per-bug preview deployments by changing
   `BUG_FLAGS` and redeploying.

## Project structure

```
src/
├── app/
│   ├── page.tsx                  # candidate instructions (/)
│   ├── search/page.tsx           # page under test — resolves bug flags server-side
│   ├── answer-key/page.tsx       # interviewer answer key (token-protected)
│   └── api/
│       ├── articles/route.ts     # GET all articles
│       ├── search/route.ts       # POST { keywords } / GET ?keywords=
│       └── admin/flags/route.ts  # GET/POST bug flag overrides (token-protected)
├── components/
│   ├── SearchClient.tsx          # state, fetching, bug behavior (client)
│   ├── SearchBar.tsx              # accessible form — or the no-form bug variant
│   └── ArticleList.tsx           # escaped rendering — or the raw-HTML bug variant
├── data/articles.json            # article data (bundled, typed)
└── lib/
    ├── articles.ts               # in-memory repository + search
    ├── bug-flags.ts              # flag parsing, runtime overrides
    ├── answer-key.ts             # bug catalog, PM script, rubric
    ├── auth.ts                   # timing-safe admin token check
    └── types.ts
```

## Notes for interviewers

- The answer key (`/answer-key`) is the source of truth for grading: repro
  steps, root causes, the PM script, and the rubric.
- Client-side bug code ships in the page bundle (as it did in the original
  app's public `test.js`), so reading the source is a legitimate discovery
  path. Grade on observed behavior, repro quality, and root-cause
  articulation.
- `title-only` never ships to the client — it only affects API responses.
  The `xss` flaw is deliberately quiet: nothing fires during normal use,
  only when someone deliberately probes the search box or the API (the
  classic input-sanitization probe — e.g. POST /api/search echoes the raw
  input back in its JSON response while the flag is on).
- The search page uses infinite scroll (10 articles per batch, powered by
  `?page=&limit=` on /api/articles). With `infinite-scroll-hang` off it
  works flawlessly to the end of the feed; with it on, the third batch
  fails and the page is stuck loading — see the answer key.
- Article data is refreshed from scmp.com/live; the search anchors used in
  the answer key are "2027" (digits), "supremacy" (summary-only phrase),
  and "Olympic" / "Dune" (title terms).
- The original `data/users.json` (plaintext credentials for a commented-out
  Basic-auth experiment) was removed.

## Scripts

```bash
npm run dev    # development server
npm run build  # production build
npm start      # production server
npm run lint   # eslint (next/core-web-vitals + typescript)
```
