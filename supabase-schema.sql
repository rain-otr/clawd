-- ============================================================
-- Ajay's Art — Supabase Database Schema
-- ============================================================
-- How to run this:
-- 1. Go to supabase.com → your project → SQL Editor
-- 2. Paste this entire file and click "Run"
-- ============================================================

-- ── Updated_at trigger ──────────────────────────────────────

create or replace function update_updated_at()
returns trigger language plpgsql as $$
begin
  new.updated_at = now();
  return new;
end;
$$;

-- ── 1. form_submissions ─────────────────────────────────────

create table if not exists form_submissions (
  id                uuid primary key default gen_random_uuid(),
  created_at        timestamptz not null default now(),
  updated_at        timestamptz not null default now(),
  submission_type   text not null,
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
create index if not exists idx_form_submissions_created on form_submissions(created_at desc);

create trigger trg_form_submissions_updated_at
  before update on form_submissions
  for each row execute function update_updated_at();

-- ── 2. students ─────────────────────────────────────────────

create table if not exists students (
  id                    uuid primary key default gen_random_uuid(),
  created_at            timestamptz not null default now(),
  updated_at            timestamptz not null default now(),
  first_name            text,
  last_name             text,
  email                 text unique,
  phone                 text,
  student_type          text,
  class_interest        text,
  current_class         text,
  experience_level      text,
  status                text not null default 'active',
  source_submission_id  uuid references form_submissions(id) on delete set null,
  notes                 text,
  payload               jsonb not null default '{}'::jsonb
);

create index if not exists idx_students_email on students(email);
create index if not exists idx_students_status on students(status);

create trigger trg_students_updated_at
  before update on students
  for each row execute function update_updated_at();

-- ── 3. invoices ─────────────────────────────────────────────

create table if not exists invoices (
  id              uuid primary key default gen_random_uuid(),
  created_at      timestamptz not null default now(),
  updated_at      timestamptz not null default now(),
  invoice_number  text unique,
  student_id      uuid references students(id) on delete set null,
  customer_name   text,
  customer_email  text,
  issue_date      date,
  due_date        date,
  status          text not null default 'draft',
  line_items      jsonb not null default '[]'::jsonb,
  subtotal        numeric not null default 0,
  tax             numeric not null default 0,
  discount        numeric not null default 0,
  total           numeric not null default 0,
  amount_paid     numeric not null default 0,
  balance_due     numeric not null default 0,
  notes           text,
  payload         jsonb not null default '{}'::jsonb
);

create index if not exists idx_invoices_status on invoices(status);
create index if not exists idx_invoices_number on invoices(invoice_number);
create index if not exists idx_invoices_customer_email on invoices(customer_email);
create index if not exists idx_invoices_student_id on invoices(student_id);

create trigger trg_invoices_updated_at
  before update on invoices
  for each row execute function update_updated_at();

-- ── 4. payments ─────────────────────────────────────────────

create table if not exists payments (
  id            uuid primary key default gen_random_uuid(),
  created_at    timestamptz not null default now(),
  invoice_id    uuid references invoices(id) on delete cascade,
  amount        numeric not null,
  payment_date  date not null default current_date,
  method        text,
  reference     text,
  notes         text,
  payload       jsonb not null default '{}'::jsonb
);

create index if not exists idx_payments_invoice_id on payments(invoice_id);

-- ── 5. products ─────────────────────────────────────────────

create table if not exists products (
  id          uuid primary key default gen_random_uuid(),
  created_at  timestamptz not null default now(),
  updated_at  timestamptz not null default now(),
  title       text not null,
  description text,
  price       numeric not null default 0,
  category    text,
  image_url   text,
  status      text not null default 'active',
  payload     jsonb not null default '{}'::jsonb
);

create index if not exists idx_products_status on products(status);

create trigger trg_products_updated_at
  before update on products
  for each row execute function update_updated_at();


-- ============================================================
-- ROW LEVEL SECURITY (RLS)
-- ============================================================
-- IMPORTANT: The policies below are for preview/development only.
-- They allow anonymous access to make testing easier.
-- Before going live, replace these with authenticated admin policies.
-- See README-FIRST.md → "Before You Launch" section.
-- ============================================================

alter table form_submissions enable row level security;
alter table students enable row level security;
alter table invoices enable row level security;
alter table payments enable row level security;
alter table products enable row level security;

-- form_submissions: anon can insert (public forms)
create policy "anon can insert form_submissions"
  on form_submissions for insert
  to anon
  with check (true);

-- PREVIEW ONLY — replace with auth check before launch
create policy "preview: anon can read form_submissions"
  on form_submissions for select
  to anon
  using (true);

create policy "preview: anon can update form_submissions"
  on form_submissions for update
  to anon
  using (true);

-- students — PREVIEW ONLY
create policy "preview: anon can select students"
  on students for select to anon using (true);

create policy "preview: anon can insert students"
  on students for insert to anon with check (true);

create policy "preview: anon can update students"
  on students for update to anon using (true);

create policy "preview: anon can delete students"
  on students for delete to anon using (true);

-- invoices — PREVIEW ONLY
create policy "preview: anon can select invoices"
  on invoices for select to anon using (true);

create policy "preview: anon can insert invoices"
  on invoices for insert to anon with check (true);

create policy "preview: anon can update invoices"
  on invoices for update to anon using (true);

create policy "preview: anon can delete invoices"
  on invoices for delete to anon using (true);

-- payments — PREVIEW ONLY
create policy "preview: anon can select payments"
  on payments for select to anon using (true);

create policy "preview: anon can insert payments"
  on payments for insert to anon with check (true);

-- products — PREVIEW ONLY
create policy "preview: anon can select products"
  on products for select to anon using (true);

create policy "preview: anon can insert products"
  on products for insert to anon with check (true);

create policy "preview: anon can update products"
  on products for update to anon using (true);

create policy "preview: anon can delete products"
  on products for delete to anon using (true);
