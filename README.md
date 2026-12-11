# Search Page for Testing — QA Assessment

A deliberately buggy article search page used as the subject of a QA interview
assessment. Candidates get **35 minutes total**: 20 minutes to test the page
(Part 1), then 15 minutes to troubleshoot a user-reported issue with a
roleplaying Product Manager (Part 2).

> **Interviewer shortcut:** [Quick start](#quick-start) → open `/answer-key` →
> read [Notes for interviewers](#notes-for-interviewers). Candidates only need
> the introduction (`/`) and the search page (`/search`).

Built on **Next.js 15 (App Router) · React 19 · TypeScript · Tailwind CSS 4**.
This is a modernized rebuild of the original Express/Jade/jQuery app:

- **One codebase for pages and API** — fully typed, no CDN `<script>` tags, no
  deprecated templates.
- **Planted bugs are feature flags** — every intentional bug can be toggled
  per deployment (`BUG_FLAGS`) or at runtime (admin API), instead of being
  hardcoded.
- **Interviewer answer key** — a protected page documenting every planted bug
  with repro steps, root causes, the Part 2 roleplay script, and a grading
  rubric.
- **In-memory typed data** — 30 real articles from scmp.com/live, bundled at
  build time and served from memory (the legacy app hit the disk on every
  request and crashed the process on any read error).
- **Infinite scroll feed** — 10 articles per batch, powered by a paginated
  `/api/articles` endpoint.

## Quick start

Requires Node ≥ 18.18.

```bash
npm install
cp .env.example .env.local   # then set ADMIN_TOKEN (see below)
npm run dev
```

Open <http://localhost:3000> for the candidate view. The interviewer answer key
is at <http://localhost:3000/answer-key?key=$ADMIN_TOKEN>.

Generate a token with:

```bash
openssl rand -hex 32
```

### Environment variables

| Variable | Required | Default | Purpose |
| --- | --- | --- | --- |
| `BUG_FLAGS` | No | `all` | Which planted bugs are active: `all`, `none`, or a comma-separated list of bug ids. |
| `ADMIN_TOKEN` | Yes, for interviewer access | — | Protects `/answer-key` and the admin flags API. If unset, the answer key stays locked and the admin API returns 401. |

Locally, `npm run dev` and `npm start` read `.env.local`; restart after
changing it.

## Pages & API

| URL | Purpose |
| --- | --- |
| `/` | Candidate instructions (introduction, requirements, Part 1 / Part 2) |
| `/search` | The search page under test (infinite scroll, 10 articles per batch; search results are returned in full) |
| `/answer-key?key=<ADMIN_TOKEN>` | Interviewer-only answer key (the key can also be entered in the page's form) |
| `/api/articles` | Article feed. `?page=N&limit=M` → one page (`{ articles, page, total, hasMore }`, `limit` capped at 100); no params → all 30 articles |
| `/api/search` | `POST` body `{ "keywords": "..." }` or `GET ?keywords=`. Returns all matches, unpaginated |
| `/api/admin/flags` | `GET` current flags / `POST` runtime overrides. Send the token as `x-admin-token`; `GET` also accepts `?key=` |

## Assessment flow

| Stage | Time | What happens |
| --- | --- | --- |
| Part 1 | 20 min | The candidate explores the design file, drafts high-level test scopes, then explores `/search` and notes down issues. |
| Hand-off | — | The candidate informs you when Part 1 is done and can ask clarifying questions. |
| Part 2 | 15 min | You roleplay the Product Manager with a user-reported issue (script on the answer key page). The candidate asks clarifying questions, troubleshoots, and writes a bug report. |
| Review | — | Walk through the findings together and grade with the answer-key rubric. |

## Toggling flags

`BUG_FLAGS` sets the defaults per deployment; the admin API applies runtime
overrides without a restart. The authoritative list of bug ids and what each
does is the answer key.

```bash
BUG_FLAGS=all      # default — the full assessment experience
BUG_FLAGS=none     # clean reference implementation
BUG_FLAGS=<ids>    # any comma-separated subset
```

```bash
# What is active right now?
curl -H "x-admin-token: $ADMIN_TOKEN" http://localhost:3000/api/admin/flags

# Turn one bug off (overrides merge with what is already set):
curl -X POST http://localhost:3000/api/admin/flags \
  -H "x-admin-token: $ADMIN_TOKEN" \
  -H "Content-Type: application/json" \
  -d '{"set": {"<bug-id>": false}}'

# ...and reset everything back to the env defaults:
curl -X POST http://localhost:3000/api/admin/flags \
  -H "x-admin-token: $ADMIN_TOKEN" -d '{"reset": true}'
```

The search page, API routes, and answer key resolve flags server-side on
every request. Overrides live in process memory: restarting the server clears
them, and **on Vercel** (serverless) each instance has its own memory — use
`BUG_FLAGS` per deployment instead.

## Deploying to Vercel

1. Push this repo to GitHub/GitLab and import it at vercel.com (framework
   preset: Next.js — zero config needed).
2. Set the environment variables from `.env.example`:
   - `BUG_FLAGS` — `all` for the candidate deployment
   - `ADMIN_TOKEN` — your secret for the answer key and admin API
3. Optional: create a second "clean" production deployment (`BUG_FLAGS=none`)
   as a reference implementation, or per-bug preview deployments by changing
   `BUG_FLAGS` and redeploying.

### Smoke test a deployment

```bash
BASE_URL=https://your-deployment.vercel.app

curl -s "$BASE_URL/api/articles"                                                   # expect 30 articles
curl -s -o /dev/null -w "%{http_code}\n" "$BASE_URL/api/articles?page=1&limit=10"  # expect 200
curl -s "$BASE_URL/api/search?keywords=news"                                      # expect a JSON result body
curl -s -o /dev/null -w "%{http_code}\n" "$BASE_URL/answer-key?key=$ADMIN_TOKEN"  # expect 200
```

## Project structure

```
src/
├── app/
│   ├── layout.tsx                # root layout (Roboto font)
│   ├── globals.css               # Tailwind + animation tokens
│   ├── not-found.tsx             # 404 page
│   ├── page.tsx                  # candidate instructions (/)
│   ├── search/page.tsx           # page under test — resolves bug flags server-side
│   ├── answer-key/page.tsx       # interviewer answer key (token-protected)
│   └── api/
│       ├── articles/route.ts     # GET article feed (all, or paginated via page/limit)
│       ├── search/route.ts       # POST { keywords } / GET ?keywords=
│       └── admin/flags/route.ts  # GET/POST bug flag overrides (token-protected)
├── components/
│   ├── SearchClient.tsx          # state, fetching, infinite scroll (client)
│   ├── SearchBar.tsx             # search input + submit behavior
│   └── ArticleList.tsx           # article rows + empty state
├── data/articles.json            # 30 articles from scmp.com/live (bundled, typed)
└── lib/
    ├── articles.ts               # in-memory repository, pagination + search
    ├── bug-flags.ts              # flag parsing, runtime overrides
    ├── answer-key.ts             # bug catalog, PM script, rubric
    ├── auth.ts                   # timing-safe admin token check
    └── types.ts                  # shared data/response types

public/images/                    # design preview + article placeholder
```

## Notes for interviewers

### Before the interview

- Deploy with `BUG_FLAGS=all` and `ADMIN_TOKEN` set; open `/search` in Chrome
  and Firefox and confirm the intended behavior.
- If you are reusing a running server, reset any runtime overrides left over
  from a previous session.
- Keep the answer key out of the candidate's view — it lists every bug,
  including the Part 2 script.

### Grading notes

- The answer key (`/answer-key`) is the source of truth for grading: repro
  steps, root causes, the PM script, and the rubric.
- Client-side bug code ships in the page bundle (as it did in the original
  app's public `test.js`), so reading the source is a legitimate discovery
  path. Grade on observed behavior, repro quality, and root-cause
  articulation.
- Article data is refreshed from scmp.com/live; if you refresh the dataset,
  update the search anchors referenced in `src/lib/answer-key.ts`.
- The original `data/users.json` (plaintext credentials for a commented-out
  Basic-auth experiment) is not part of this rebuild.
- There is no automated test suite: verification is manual. `npm run lint`
  and `npm run build` are the repository checks.

## Scripts

```bash
npm run dev    # development server (http://localhost:3000)
npm run build  # production build (includes type-check + lint)
npm start      # serve the production build
npm run lint   # eslint (next/core-web-vitals + typescript)
```
