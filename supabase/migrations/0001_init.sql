-- Schema written from the code that uses it: news-api queries and the scraper's inserts.
create table articles (
	id bigint generated always as identity primary key,
	title text not null,
	author text not null,
	publisher text not null,
	summary text,
	url text not null,
	published_date timestamptz not null,
	scraped_date timestamptz not null default now(),
	category text,
	image_url text
);

create index articles_published_date_idx on articles (published_date desc);
create index articles_category_idx on articles (category);

create table articles_metrics (
	id bigint generated always as identity primary key,
	publisher text not null,
	articles_quantity integer not null,
	scraped_at timestamptz not null default now()
);

-- The app connects as the table owner; RLS without policies keeps the Data API (anon, authenticated) out.
alter table articles enable row level security;
alter table articles_metrics enable row level security;
