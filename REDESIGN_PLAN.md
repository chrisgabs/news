# Redesign and merge plan: PH Tech News Digest

Status: draft. Phase 0 has not started. Open decisions are listed below and must be answered before the phase that depends on them.

## Goal

1. Make the site look like the Blueprint design (Ledger layout, approved in the web and phone mockup).
2. Merge the three repos into this one SvelteKit repo, deployed on Vercel.
3. Retire the Go API on Fly.io. Keep Supabase as the database.
4. Port the Python scraper to TypeScript, inside this repo.

Rules for every phase: `npm run build` and `npm run check` pass before each commit. Small commits. No pushes and nothing touches `origin`. Each phase is a local branch merged with `--no-ff`.

## Current state

- **news** (this repo): SvelteKit 2, Svelte 4, Tailwind 3, shadcn-style UI, dark mode. Its `/api/*` routes forward to the Go API through `API_ENDPOINT` in `src/lib/server/env.ts`.
- **news-api** (Go, Fly.io, region hkg): serves `/articles`, `/articlesCount` and `/metadata` from Postgres. Schema is in `res/news.sql`. Its SQL is built with `fmt.Sprintf` from query-string values, which allows SQL injection (Phase 1 fixes this).
- **news-scraper** (Python, run by hand, not deployed): reads the NoypiGeeks, GMA and Inquirer feeds and writes to `articles` and `articles_metrics`.

## Contract to keep

The UI depends on these responses. Keep them identical while the back end changes, so the UI and back end can be worked on in parallel.

- `GET /api/articles?offset&limit&ignoredTags` returns `[{title, author, publisher, summary, url, publishedDate, category, image_url}]`.
- `GET /api/articlesCount?ignoredTags` returns a number.
- `GET /api/metadata` returns the category list. Confirm its exact shape in `news-api/internal/server/server.go` during Phase 0.

## Open decisions

1. **Svelte 5 upgrade** for the brand components (recommended: yes). Blocks Phase 4a.
2. **Drop dark mode** as on the `me` site (recommended: yes). Used in Phase 4b.
3. **Scrape schedule**: GitHub Actions hourly (recommended) or Vercel cron (Hobby plan, daily). Used in Phase 3.
4. **Supabase schema**: confirm the live Supabase tables match `res/news.sql`, and the connection string to use. Needed in Phase 1.

## Phase 0: Baseline (branch `redesign/blueprint`)

- [ ] Confirm `npm run build` and `npm run check` pass on `main`.
- [ ] Capture screenshots of the current site at 390px and 1280px, for comparison.
- [ ] Record the live JSON for each of the three endpoints from Fly.io, as golden fixtures for Phase 1 (`tests/fixtures/`).
- [ ] Answer open decisions 1 to 4.

## Phase 1: Database layer and API port (branch `feat/db-port`)

Owner: back-end session. Files: `src/lib/server/db.ts`, `src/routes/api/**`, `src/lib/server/env.ts`.

- [ ] Add the `postgres` package (postgres.js). Connect through `DATABASE_URL`, using Supabase's pooled (transaction mode) string, with `prepare: false`.
- [ ] Replace the three `/api` proxy routes with direct queries. Keep the same JSON (contract above).
- [ ] Parameterize every query. Replace the string-joined `ignoredTags` list with an array parameter (`NOT (category = ANY($1))`). Parse `offset` and `limit` as integers and clamp `limit`.
- [ ] Remove the Go-service proxy code and `API_ENDPOINT`.
- [ ] Tests: Vitest unit tests for the query-string parsing. Golden tests that compare each route with the Phase 0 fixtures. A test that SQL-looking input is treated as a literal string.
- [ ] Verify on a Vercel preview deployment against Supabase, then switch production over.
- [ ] Only after a production check passes: stop Fly.io (`fly apps destroy` is Phase 5, not here).

Done when: all three routes return the same JSON as the fixtures, and no SQL is built by string concatenation (`grep` check).

## Phase 2: Scraper in TypeScript (branch `feat/scraper-ts`)

Owner: scraper session. Files: `src/lib/scraper/**`, `scripts/scrape.ts`. Depends on the `db.ts` helper from Phase 1 (merge it first).

- [ ] Port `main.py`, `parser.py`, `news_parser.py` (parseGMA, parseInquirer, parseNoypiGeeks) and `normalization.py`. Use `rss-parser` for the feeds and `cheerio` for article pages.
- [ ] Keep the behavior: skip articles older than the latest stored date, sort by date, insert, record per-publisher counts.
- [ ] Write inserts in one transaction.
- [ ] Tests: fixture feeds and HTML from each publisher. Run against a Supabase development branch, never production.
- [ ] Run the Python and TypeScript scrapers on the same fixtures and compare the rows they produce.

Done when: the TypeScript output matches the Python output for the same fixtures. Delete the Python scraper only after that.

## Phase 3: Scheduled scrape (branch `feat/scrape-schedule`)

Depends on Phase 2. Uses decision 3.

- [ ] Option A (recommended): a GitHub Actions workflow on an hourly cron that runs `npm run scrape`, with `DATABASE_URL` as a repository secret.
- [ ] Option B: a Vercel cron that calls `/api/cron/scrape`, protected by `CRON_SECRET`. Daily only on the Hobby plan.
- [ ] A manual run and a scheduled run both insert articles and record metrics.

## Phase 4: Redesign (branch `redesign/blueprint`)

Can start right after Phase 0, in parallel with Phases 1 to 3, because the UI only depends on the contract above. Owner: redesign session. Files: `src/routes/**` (not `api/`), `src/lib/components/**`, `tailwind.config.js`, `src/app.css`, `package.json`.

- [ ] **4a. Svelte 5 upgrade** (decision 1). Migrate with Svelte's migration tooling. Keep the app working before any other change. Merge this before 4b to 4d.
- [ ] **4b. Shell**: install `bayquen-brand/svelte` from its local folder. Load `dist/tokens.css` and `dist/fonts.css`. Replace Inter and the shadcn colour variables. Header uses `Mark` and the mono title. `GridBackground` on the page. Remove dark mode (decision 2).
- [ ] **4c. Feed (Ledger)**: article row as a brand `Card` with `Tag`s and a 120px square thumbnail. Date dividers as `SectionHeader`. Skeleton rows in the same style. Pagination uses a new brand component (see 4e).
- [ ] **4d. Filters**: desktop sticky left rail (220px, ink right border). Mobile: a "Filters +" button that opens a drawer, a new brand component (see 4e).
- [ ] **4e. Brand kit additions** (in `bayquen-brand`, its own branch): `Pagination` and `Drawer` components, each with a README entry, a test, and a `CHANGELOG.md` entry. Minor version bump (0.2.0 to 0.3.0). Never hand-edit `dist/`; run `npm run build`.
- [ ] **4f. QA**: build and check. axe scan on the home page. Keyboard pass. Reduced-motion and touch fallbacks. Compare against the Phase 0 screenshots and the mockup. Contrast of every new text pair is 4.5:1 or better.

Done when: the home page matches the Ledger mockup at 390px, 768px and 1280px, and the build, check and axe scan pass.

## Phase 5: Cleanup (branch `chore/cleanup`)

- [ ] Remove the Go service's Fly.io configuration once Phase 1 has run in production for a few days.
- [ ] Archive the `news-api` and `news-scraper` repos (local archive only; no remote changes).
- [ ] Update `README.md` and `CLAUDE.md` for the single-repo layout: how to run the app, the scraper, and the database connection.

## Dependencies and parallel work

```
Phase 0 ──┬── Phase 1 (db-port) ──── Phase 2 (scraper-ts) ──── Phase 3 (schedule) ──┐
          │                                                                         │
          └── Phase 4a (svelte 5) ── 4b ── 4c ── 4d ── 4f    (4e in brand repo) ─────┴── Phase 5
```

- Phase 0 blocks everything.
- Phases 1 and 4 run in parallel. The UI keeps working because the contract is unchanged.
- Phase 2 starts once the `db.ts` helper from Phase 1 is merged. Phase 3 waits for Phase 2.
- Phase 4e (brand kit) runs in parallel with everything, in its own repo.
- Phase 5 comes last.

### How to run it in Claude Code

- Use one git worktree per branch, so each session has its own folder and checkout:
  `git worktree add ../news-db-port -b feat/db-port`, then open Claude Code in that folder.
- One session per branch. Each session reads this file and works only on its own phase.
- Each session owns its files. Only the owner changes `package.json`, the lockfile and `+layout.svelte`. Other sessions rebase when those change.
- Merge into `redesign/blueprint` in this order: Phase 1 first (it adds the Postgres dependency), then Phases 2 and 4 in either order, then Phase 3, then Phase 5.
- Rebase each branch on the main branch daily. Keep phase commits small.
- Update this file's checkboxes only in your own phase, so the plan stays a single source of truth.
- Phase 2 tests use a Supabase development branch, so they never write to production data.

## Risks

- Phase 1 changes what production serves. Keep Fly.io running until the Vercel routes are checked.
- Supabase's pooled connection needs `prepare: false`, or queries fail intermittently.
- The Python scraper's parsing rules are the spec for Phase 2. Do not change them while porting.
