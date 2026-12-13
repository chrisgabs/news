# API contract fixtures

Phase 0 reference for the three endpoints the UI uses. Fly.io is down, so nothing here was recorded from a live server. Every expected value is derived by hand from the Go source in `news-api` (`internal/server/server.go`, main at `56ad0bf`) and checked against `seed/articles.json` by `check-fixtures.mjs`.

Phase 1 golden tests must return the same JSON for every case with `"golden": true`.

## Files

- `seed/articles.json`: 9 article rows in the `articles` table shape (snake_case columns, nulls where the schema allows them). Phase 1 loads these into a Supabase development branch. Never production.
- `articles.json`: cases for `/api/articles`.
- `articles-count.json`: cases for `/api/articlesCount`.
- `metadata.json`: cases for `/api/metadata`.
- `check-fixtures.mjs`: no dependencies. Runs the golden cases against the seed with the intended semantics below. Run with `node tests/fixtures/api/check-fixtures.mjs`.

Each case has `id`, `query` (the raw query string, empty for none), `status`, `golden`, `body` (parsed JSON, `null` meaning JSON `null`), and a `note`. A `goBehaviour` field describes what the current Go code does where that differs from the golden value.

Route mapping: the Go paths `/articles`, `/articlesCount`, `/metadata` are called as `/api/articles`, `/api/articlesCount`, `/api/metadata` by the SvelteKit app.

## Query-string semantics (current Go code)

`offset` and `limit`
- Go interpolates both values into the SQL with `fmt.Sprintf`, with no parsing or clamping.
- Missing, non-integer, or negative values make Postgres fail, so Go writes nothing and the response is an empty body with status 200. The defaults for `/api/articles` are therefore undefined. Phase 1 must choose them. No golden case depends on a default.
- `limit=0` returns no rows and the body is `null`.

`ignoredTags`
- Split on `,`. Each tag is trimmed of spaces only (`strings.Trim(tag, " ")`), so tabs are not trimmed. Inner spaces stay: `Tech Gadgets` is one tag.
- Empty `ignoredTags` (`ignoredTags=` or absent) becomes the list `['']`. The empty string is therefore always excluded when the param is empty or absent.
- A non-empty list with an empty segment (for example `Politics,`) also contains `''`, so `''` is excluded.
- A non-empty list without an empty segment (for example `Sports,Showbiz`) does not exclude `''`, so rows with category `''` are returned or counted.
- Only the first value is used when the param repeats (`url.Query().Get`).
- `+` decodes to a space. Send `%2B` for a literal plus.
- Go pastes the value into SQL. Quotes break the query, which is the injection defect. The golden value treats the whole input as one literal tag (see `articles-sql-literal`).

Row filter (all three endpoints except `/metadata`)
- Included when `category` is not NULL and is not in the list from `ignoredTags`. `category IS NULL` rows are never returned or counted, because `NULL NOT IN (...)` is NULL in SQL.

`/api/articles` ordering and shape
- Ordered by `published_date desc`. Seed dates are distinct, so the order is fully determined. Go does not break ties.
- Each item is `{title, author, publisher, summary, url, publishedDate, category, image_url}`. `summary`, `category`, and `image_url` are coalesced to `""`.
- `title`, `author`, `publisher`, `url`, and `published_date` are scanned into Go strings without coalesce. A NULL there makes the scan fail, which gives an empty body. The schema must make them NOT NULL.
- No rows: Go's nil slice marshals to `null`, not `[]`.
- `publishedDate` is the `time.Time` from lib/pq formatted as RFC3339Nano. The fixtures use UTC (`Z`). The real output depends on the column type and the session time zone, so Phase 1 must check it.

`/api/articlesCount`
- Same row filter and `ignoredTags` rules. Returns a bare JSON integer, for example `7`.
- `offset` and `limit` are not read.

`/api/metadata`
- Returns `{"allCategories": [...], "articlesCount": n}` (Go marshals map keys in sorted order).
- `articlesCount` counts every row, including NULL and `''` categories. It is not the same as `/api/articlesCount` with defaults (7 vs 9 on the seed).
- `allCategories` is the distinct non-NULL categories in SQL `order by category`, so `''` appears first. With no rows it is `null`.
- Takes no query parameters.

Headers (all routes): `Content-Type: application/json`, `Access-Control-Allow-Origin` echoes the request `Origin`, `Access-Control-Allow-Methods: GET, OPTIONS`, `Access-Control-Allow-Headers: Origin, X-Requested-With, Content-Type, Accept`, `Access-Control-Allow-Credentials: true`. Go's JSON escapes `<`, `>`, `&` as `\u003c`, `\u003e`, and `\u0026`. Parsed JSON is unaffected.

There is no `category` query parameter. `category` only appears in the response rows and in `allCategories`.

## Decisions Phase 1 must make

1. Defaults for `offset` and `limit` on `/api/articles`. Go has none.
2. Empty result: keep `null` (Go and the goldens) or change to `[]` (the UI would need a check).
3. Whether `''` categories should exist at all. The Go TODO says to ensure none exist. The goldens keep Go's behaviour, including `''` in `allCategories`.
4. The `ignoredTags` empty-string and trailing-comma behaviour above. The goldens keep it.
5. Time zone and format of `publishedDate`.
