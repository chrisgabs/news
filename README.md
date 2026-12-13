# news

A news aggregator for Philippine publishers. One repository holds everything:

- **Web app**: SvelteKit (Svelte 5, Tailwind 3), deployed on Vercel. UI from the [`bayquen-brand`](https://github.com/chrisgabs/brand) kit.
- **API**: SvelteKit routes under `src/routes/api` (`/api/articles`, `/api/articlesCount`, `/api/metadata`), reading Postgres on Supabase through `src/lib/server/db.ts`.
- **Scraper**: TypeScript in `src/lib/scraper`, entry point `scripts/scrape.ts` (`npm run scrape`).
- **Database**: Supabase Postgres; schema in `supabase/migrations`.
- **Schedule**: `.github/workflows/scrape.yml` runs the scraper daily at 06:00 Manila time (22:00 UTC) and can be run by hand from the Actions tab.

## Setup

```bash
npm install
cp .env_template .env   # then fill in DATABASE_URL
npm run dev
```

## Environment variables

| Name | Used by | Notes |
| --- | --- | --- |
| `DATABASE_URL` | app, API routes, scraper | Postgres connection string. Use the Supabase pooled URL; the client sets `prepare: false`. |
| `DATABASE_URL_DEV` | tests | Development database for the scraper integration test. Never a production database. |

Never commit `.env` files. In GitHub, `DATABASE_URL` is the repository Actions secret used by the scrape workflow; in Vercel it is a project environment variable.

## Commands

| Command | What it does |
| --- | --- |
| `npm run dev` | Start the dev server |
| `npm run build` / `npm run preview` | Production build / preview it |
| `npm run check` | `svelte-kit sync` and `svelte-check` |
| `npm test` | Run Vitest |
| `npm run scrape` | Fetch every feed and insert new articles |

## Tests

Tests that touch the database need a development database, never production:

```bash
DATABASE_URL="$DATABASE_URL_DEV" npm test
```

Leave `DATABASE_URL` unset otherwise. Parser tests and fixtures live in `tests/`; API route tests sit next to the routes.

## Database

Apply the files in `supabase/migrations` in order to a Supabase project (CLI `supabase db push`, or the SQL editor).

## Brand kit

`bayquen-brand` is installed from GitHub over HTTPS (`git+https://github.com/chrisgabs/brand.git#<branch>`), so `npm install` needs network access to that repo. Update it with `npm update bayquen-brand`.

## Hosting

The app runs on Vercel and the database on Supabase. The old Go API and its Fly.io deployment are retired. See `REDESIGN_PLAN.md` for the migration history.
