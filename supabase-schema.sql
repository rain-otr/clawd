-- ============================================================
-- Rain — Fine Art Photography — Supabase Database Schema
-- ============================================================
-- How to run this:
-- 1. Go to supabase.com → your project → SQL Editor
-- 2. Paste this entire file and click "Run"
-- ============================================================

create or replace function update_updated_at()
returns trigger language plpgsql as $$
begin
  new.updated_at = now();
  return new;
end;
$$;

-- ── 1. artworks ─────────────────────────────────────────────
-- One row per piece in the archive. tier drives product naming/treatment on the front end:
--   open      -> "The Archive Print"
--   limited   -> "The Collector Print"
--   collector -> "The Private Release" (bespoke, quoted, no direct checkout)

create table if not exists artworks (
  id            uuid primary key default gen_random_uuid(),
  created_at    timestamptz not null default now(),
  updated_at    timestamptz not null default now(),
  title         text not null,
  year          int,
  story         text,
  image_url     text,
  medium_tags   text[] not null default '{}',
  theme_tags    text[] not null default '{}',
  tier          text not null default 'open' check (tier in ('open', 'limited', 'collector')),
  edition_size  int,            -- null for open edition
  remaining     int,            -- null for open edition; decremented as numbered editions sell
  status        text not null default 'active' check (status in ('active', 'draft', 'sold_out', 'archived')),
  sort_order    int not null default 0,
  payload       jsonb not null default '{}'::jsonb
);

create index if not exists idx_artworks_tier on artworks(tier);
create index if not exists idx_artworks_status on artworks(status);

create trigger trg_artworks_updated_at
  before update on artworks
  for each row execute function update_updated_at();

-- ── 2. editions ─────────────────────────────────────────────
-- Substrate + size + price combinations available for a given artwork.
-- Collector-tier artworks typically have zero rows here — they route to enquiry instead.

create table if not exists editions (
  id            uuid primary key default gen_random_uuid(),
  created_at    timestamptz not null default now(),
  artwork_id    uuid not null references artworks(id) on delete cascade,
  substrate     text not null check (substrate in ('wood', 'metal')),
  size          text not null check (size in ('A4', 'A3', 'A2', 'A1', 'A0')),
  price         numeric not null default 0,
  remaining     int,    -- null = unlimited (open edition)
  payload       jsonb not null default '{}'::jsonb
);

create index if not exists idx_editions_artwork_id on editions(artwork_id);

-- ── 3. orders ───────────────────────────────────────────────
-- Direct PayFast checkout orders for open/limited tier purchases.

create table if not exists orders (
  id                 uuid primary key default gen_random_uuid(),
  created_at         timestamptz not null default now(),
  updated_at         timestamptz not null default now(),
  artwork_id         uuid references artworks(id) on delete set null,
  artwork_title      text,
  edition_id         uuid references editions(id) on delete set null,
  edition_substrate  text,
  edition_size       text,
  amount             numeric not null default 0,
  buyer_name         text,
  buyer_email        text,
  status             text not null default 'pending' check (status in ('pending', 'paid', 'failed', 'cancelled', 'refunded')),
  payfast_reference  text,
  payload            jsonb not null default '{}'::jsonb
);

create index if not exists idx_orders_status on orders(status);
create index if not exists idx_orders_artwork_id on orders(artwork_id);

create trigger trg_orders_updated_at
  before update on orders
  for each row execute function update_updated_at();

-- ── 4. collector_signups ────────────────────────────────────
-- Collector List email capture — no payment, primary conversion goal alongside direct sales.

create table if not exists collector_signups (
  id          uuid primary key default gen_random_uuid(),
  created_at  timestamptz not null default now(),
  name        text,
  email       text unique not null,
  interest    text,             -- free text: what they're after (substrate, theme, budget, etc.)
  source_page text,
  payload     jsonb not null default '{}'::jsonb
);

create index if not exists idx_collector_signups_email on collector_signups(email);

-- ── 5. form_submissions ─────────────────────────────────────
-- General contact / commission / collector-tier enquiry form.

create table if not exists form_submissions (
  id                uuid primary key default gen_random_uuid(),
  created_at        timestamptz not null default now(),
  updated_at        timestamptz not null default now(),
  submission_type   text not null,   -- 'contact' | 'commission' | 'collector_enquiry'
  source_page       text,
  first_name        text,
  last_name         text,
  name              text,
  email             text,
  phone             text,
  subject           text,
  message           text,
  status            text not null default 'new',
  payload           jsonb not null default '{}'::jsonb
);

create index if not exists idx_form_submissions_email on form_submissions(email);
create index if not exists idx_form_submissions_status on form_submissions(status);
create index if not exists idx_form_submissions_type on form_submissions(submission_type);

create trigger trg_form_submissions_updated_at
  before update on form_submissions
  for each row execute function update_updated_at();

-- ============================================================
-- ROW LEVEL SECURITY (RLS)
-- ============================================================
-- IMPORTANT: The policies below are for preview/development only.
-- They allow anonymous read/write so the static admin page can work without auth.
-- Before going live, replace the "preview" policies with an authenticated admin
-- check (Supabase Auth + a role claim) and keep only the public insert policies.
-- ============================================================

alter table artworks enable row level security;
alter table editions enable row level security;
alter table orders enable row level security;
alter table collector_signups enable row level security;
alter table form_submissions enable row level security;

-- artworks / editions — public can read active works; admin (preview: anon) can manage
create policy "public can read active artworks"
  on artworks for select to anon using (status = 'active' or status = 'sold_out');

create policy "preview: anon can manage artworks"
  on artworks for all to anon using (true) with check (true);

create policy "public can read editions"
  on editions for select to anon using (true);

create policy "preview: anon can manage editions"
  on editions for all to anon using (true) with check (true);

-- orders — anon can create (checkout), preview anon can read/update (admin)
create policy "anon can insert orders"
  on orders for insert to anon with check (true);

create policy "preview: anon can read orders"
  on orders for select to anon using (true);

create policy "preview: anon can update orders"
  on orders for update to anon using (true);

-- collector_signups — anon can insert/upsert; preview anon can read (admin)
create policy "anon can insert collector_signups"
  on collector_signups for insert to anon with check (true);

create policy "anon can update own collector_signups"
  on collector_signups for update to anon using (true);

create policy "preview: anon can read collector_signups"
  on collector_signups for select to anon using (true);

-- form_submissions — anon can insert; preview anon can read/update (admin)
create policy "anon can insert form_submissions"
  on form_submissions for insert to anon with check (true);

create policy "preview: anon can read form_submissions"
  on form_submissions for select to anon using (true);

create policy "preview: anon can update form_submissions"
  on form_submissions for update to anon using (true);
