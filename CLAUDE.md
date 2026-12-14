# CLAUDE.md

Single repository: SvelteKit app, `/api` routes, TypeScript scraper, Supabase schema and a scheduled workflow. No Go service, no Python, no Fly.io.

## Layout

- `src/routes`: pages and API routes (`api/articles`, `api/articlesCount`, `api/metadata`; params parsed in `api/params.ts`).
- `src/lib/designs`: Airy and Ledger designs; Ledger is the default (cookie or `?design=` overrides, see `shared/design.ts`).
- `src/lib/server/db.ts`: the only Postgres client (`postgres`, `prepare: false`). `env.ts` reads `DATABASE_URL`.
- `src/lib/scraper`, `scripts/scrape.ts`: scraper (`rss-parser`, `cheerio`). Parsing rules were ported from the Python scraper; do not change them casually.
- `supabase/migrations`: SQL schema.
- `tests`: scraper tests and fixtures (`tests/fixtures`).
- `.github/workflows/scrape.yml`: daily scrape, cron `0 22 * * *` (06:00 Asia/Manila).
- `REDESIGN_PLAN.md`: migration plan and status.

## Commands

`npm run dev`, `npm run build`, `npm run check`, `npm test`, `npm run scrape`.

## Rules

- Never build SQL by string concatenation; use the `sql` tagged template.
- Never run tests, scrapes or migrations against production. Leave `DATABASE_URL` unset and run `DATABASE_URL="$DATABASE_URL_DEV" npm test`.
- Never commit `.env` files or secrets. `.env_template` lists the variables (`DATABASE_URL`).
- `bayquen-brand` comes from GitHub over `git+https`; keep that resolved URL in `package-lock.json` (npm may rewrite it to `git+ssh`).
- Run `npm run check`, `npm run build` and tests before committing.
