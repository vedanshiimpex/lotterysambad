-- Lottery Sambad — full Postgres schema (Supabase)
-- ============================================================
-- Run this file in the Supabase SQL Editor (or via `supabase db push`
-- using supabase/migrations/0001_init.sql, which is an identical copy).
--
-- Design notes:
-- * NEVER store fabricated lottery numbers. The `results` table starts
--   EMPTY (see supabase/seed.sql) and is only filled by the verified
--   fetch-results Edge Function or by an admin after manual verification.
-- * `results` is UNIQUE(draw_id, draw_date): one row per draw per day,
--   so a re-run can never create a duplicate result.
-- * Row Level Security is enabled on EVERY table below.
-- * The `service_role` key BYPASSES RLS by design in Supabase/Postgres:
--   the fetch-results Edge Function and admin scripts use the service
--   role key and are therefore not restricted by these policies. The
--   service-role key must never be shipped to the browser or committed.
-- * Public (anon) access is read-only and limited to published content.
-- * Admin write access is gated on profiles.role = 'admin' for the
--   calling user (auth.uid()). See the is_admin() helper below.
-- * This site is an independent information portal. It is NOT affiliated
--   with, endorsed by, or acting for any government lottery department.

-- ------------------------------------------------------------------
-- Helpers
-- ------------------------------------------------------------------

-- One shared updated_at maintainer for all tables that carry the column.
create or replace function public.set_updated_at()
returns trigger
language plpgsql
as $$
begin
  new.updated_at = now();
  return new;
end;
$$;

-- True when the calling user has an admin profile row.
-- SECURITY DEFINER so the check itself is not blocked by profiles RLS.
create or replace function public.is_admin()
returns boolean
language sql
security definer
stable
as $$
  select exists (
    select 1 from public.profiles p
    where p.id = auth.uid()
      and p.role = 'admin'
  );
$$;

-- ------------------------------------------------------------------
-- draws — the three daily draws (reference data, seeded in seed.sql)
-- ------------------------------------------------------------------
create table if not exists public.draws (
  id                 text primary key,              -- e.g. 'dear-morning-1pm'
  slug               text not null unique,          -- '1pm' | '6pm' | '8pm'
  name               text not null,                 -- 'Dear Morning Lottery'
  state              text not null,                 -- 'Nagaland' | 'Sikkim'
  draw_time_ist      time not null,                 -- 13:00 / 18:00 / 20:00
  draw_time_label    text not null,                 -- '1:00 PM'
  first_prize_amount text not null default '₹1 Crore',
  active             boolean not null default true,
  created_at         timestamptz not null default now(),
  updated_at         timestamptz not null default now()
);

-- ------------------------------------------------------------------
-- results — one verified result per draw per day
-- ------------------------------------------------------------------
create table if not exists public.results (
  id                 uuid primary key default gen_random_uuid(),
  draw_id            text not null references public.draws (id) on delete restrict,
  draw_date          date not null,
  first_prize        text,                          -- 5 digits + series letter, e.g. 12345A
  first_prize_amount text,
  prize_table        jsonb not null default '[]'::jsonb,
  -- awaited: draw not yet held/published
  -- published: verified and visible to the public
  -- pending_verification: fetched but failed a validation check; needs a human
  -- failed: fetch/validation failed and no usable data was obtained
  status             text not null default 'awaited'
                     check (status in ('awaited', 'published', 'pending_verification', 'failed')),
  source_url         text,                          -- official PDF/page the numbers came from
  sheet_image_url    text,
  sheet_pdf_url      text,
  published_at       timestamptz,
  verified_at        timestamptz,                   -- set only when a human (or a fully
                                                    -- validated automated run) verifies the row
  last_checked_at    timestamptz,                   -- last automation attempt for this row
  created_at         timestamptz not null default now(),
  updated_at         timestamptz not null default now(),
  constraint results_draw_date_unique unique (draw_id, draw_date),
  constraint results_first_prize_format
    check (first_prize is null or first_prize ~ '^[0-9]{5}[A-Z]$')
);

comment on column public.results.first_prize is
  'Winning first-prize ticket number in the standard Dear Lottery format: 5 digits followed by one series letter (e.g. 12345A). NULL until verified.';

create index if not exists results_draw_date_status_idx
  on public.results (draw_date, status);
create index if not exists results_draw_id_draw_date_idx
  on public.results (draw_id, draw_date);
create index if not exists results_status_idx
  on public.results (status);

-- ------------------------------------------------------------------
-- prize_tiers — reference list of prize tiers per draw (amounts only,
-- never winning numbers; numbers live in results.prize_table)
-- ------------------------------------------------------------------
create table if not exists public.prize_tiers (
  id           uuid primary key default gen_random_uuid(),
  draw_id      text not null references public.draws (id) on delete cascade,
  tier_label   text not null,                       -- e.g. '1st Prize'
  amount       text not null,                       -- e.g. '₹1 Crore'
  sort_order   integer not null default 0,
  created_at   timestamptz not null default now(),
  updated_at   timestamptz not null default now()
);

-- ------------------------------------------------------------------
-- articles — blog / guide posts
-- ------------------------------------------------------------------
create table if not exists public.articles (
  id               uuid primary key default gen_random_uuid(),
  slug             text not null unique,
  title            text not null,
  content          text not null,                   -- full article body (Markdown)
  excerpt          text,
  author           text not null default 'Lottery Sambad Team',
  category         text not null default 'guides',
  meta_title       text,
  meta_description text,
  published        boolean not null default false,
  published_at     timestamptz,
  created_at       timestamptz not null default now(),
  updated_at       timestamptz not null default now()
);

create index if not exists articles_slug_idx on public.articles (slug);
create index if not exists articles_published_idx on public.articles (published, published_at desc);

-- ------------------------------------------------------------------
-- faqs — frequently asked questions
-- ------------------------------------------------------------------
create table if not exists public.faqs (
  id         uuid primary key default gen_random_uuid(),
  question   text not null,
  answer     text not null,
  category   text not null default 'general',
  sort_order integer not null default 0,
  published  boolean not null default true,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);

create index if not exists faqs_category_sort_idx on public.faqs (category, sort_order);

-- ------------------------------------------------------------------
-- seo_pages — per-route SEO metadata (title / description overrides)
-- ------------------------------------------------------------------
create table if not exists public.seo_pages (
  id          uuid primary key default gen_random_uuid(),
  path        text not null unique,                 -- e.g. '/lottery-sambad-1-pm-result'
  title       text not null,
  description text not null,
  published   boolean not null default true,
  created_at  timestamptz not null default now(),
  updated_at  timestamptz not null default now()
);

-- ------------------------------------------------------------------
-- ad_slots — AdSense / ad placements (disabled until approved)
-- ------------------------------------------------------------------
create table if not exists public.ad_slots (
  id           uuid primary key default gen_random_uuid(),
  slot_key     text not null unique,                -- e.g. 'homepage-top'
  placement    text not null,                       -- where the slot renders
  enabled      boolean not null default false,
  publisher_id text,                               -- AdSense publisher id; NULL until approved
  created_at   timestamptz not null default now(),
  updated_at   timestamptz not null default now()
);

-- ------------------------------------------------------------------
-- automation_logs — one row per automated fetch attempt
-- ------------------------------------------------------------------
create table if not exists public.automation_logs (
  id         uuid primary key default gen_random_uuid(),
  job_name   text not null,                         -- e.g. 'fetch-results'
  draw_slug  text,                                 -- '1pm' | '6pm' | '8pm' | null
  draw_date  date,
  status     text not null
             check (status in ('success', 'failed', 'skipped', 'failed_validation', 'pending_verification')),
  message    text,
  source_url text,
  created_at timestamptz not null default now()
);

create index if not exists automation_logs_created_at_idx
  on public.automation_logs (created_at desc);
create index if not exists automation_logs_job_date_idx
  on public.automation_logs (job_name, draw_date);

-- ------------------------------------------------------------------
-- audit_logs — admin actions (who changed what, when)
-- ------------------------------------------------------------------
create table if not exists public.audit_logs (
  id         uuid primary key default gen_random_uuid(),
  actor      text,                                  -- user id or email of the admin
  action     text not null,                         -- e.g. 'results.publish'
  table_name text,
  record_id  text,
  details    jsonb not null default '{}'::jsonb,
  created_at timestamptz not null default now()
);

create index if not exists audit_logs_created_at_idx
  on public.audit_logs (created_at desc);

-- ------------------------------------------------------------------
-- contacts — contact-form submissions
-- ------------------------------------------------------------------
create table if not exists public.contacts (
  id         uuid primary key default gen_random_uuid(),
  name       text not null,
  email      text not null,
  message    text not null,
  created_at timestamptz not null default now()
);

-- ------------------------------------------------------------------
-- profiles — app roles for Supabase Auth users
-- ------------------------------------------------------------------
create table if not exists public.profiles (
  id    uuid primary key references auth.users (id) on delete cascade,
  role  text not null default 'editor' check (role in ('admin', 'editor')),
  email text,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);

-- ------------------------------------------------------------------
-- updated_at triggers
-- ------------------------------------------------------------------
drop trigger if exists draws_set_updated_at on public.draws;
create trigger draws_set_updated_at
  before update on public.draws
  for each row execute function public.set_updated_at();

drop trigger if exists results_set_updated_at on public.results;
create trigger results_set_updated_at
  before update on public.results
  for each row execute function public.set_updated_at();

drop trigger if exists prize_tiers_set_updated_at on public.prize_tiers;
create trigger prize_tiers_set_updated_at
  before update on public.prize_tiers
  for each row execute function public.set_updated_at();

drop trigger if exists articles_set_updated_at on public.articles;
create trigger articles_set_updated_at
  before update on public.articles
  for each row execute function public.set_updated_at();

drop trigger if exists faqs_set_updated_at on public.faqs;
create trigger faqs_set_updated_at
  before update on public.faqs
  for each row execute function public.set_updated_at();

drop trigger if exists seo_pages_set_updated_at on public.seo_pages;
create trigger seo_pages_set_updated_at
  before update on public.seo_pages
  for each row execute function public.set_updated_at();

drop trigger if exists ad_slots_set_updated_at on public.ad_slots;
create trigger ad_slots_set_updated_at
  before update on public.ad_slots
  for each row execute function public.set_updated_at();

drop trigger if exists profiles_set_updated_at on public.profiles;
create trigger profiles_set_updated_at
  before update on public.profiles
  for each row execute function public.set_updated_at();

-- ------------------------------------------------------------------
-- Row Level Security
-- ------------------------------------------------------------------
alter table public.draws           enable row level security;
alter table public.results         enable row level security;
alter table public.prize_tiers     enable row level security;
alter table public.articles        enable row level security;
alter table public.faqs            enable row level security;
alter table public.seo_pages       enable row level security;
alter table public.ad_slots        enable row level security;
alter table public.automation_logs enable row level security;
alter table public.audit_logs      enable row level security;
alter table public.contacts        enable row level security;
alter table public.profiles        enable row level security;

-- --- draws: public read of active draws; admin writes
drop policy if exists "draws_public_read" on public.draws;
create policy "draws_public_read" on public.draws
  for select using (active = true);

drop policy if exists "draws_admin_write" on public.draws;
create policy "draws_admin_write" on public.draws
  for all using (public.is_admin()) with check (public.is_admin());

-- --- results: public read ONLY of published rows; admin writes
drop policy if exists "results_public_read_published" on public.results;
create policy "results_public_read_published" on public.results
  for select using (status = 'published');

drop policy if exists "results_admin_write" on public.results;
create policy "results_admin_write" on public.results
  for all using (public.is_admin()) with check (public.is_admin());

-- --- prize_tiers: public read; admin writes
drop policy if exists "prize_tiers_public_read" on public.prize_tiers;
create policy "prize_tiers_public_read" on public.prize_tiers
  for select using (true);

drop policy if exists "prize_tiers_admin_write" on public.prize_tiers;
create policy "prize_tiers_admin_write" on public.prize_tiers
  for all using (public.is_admin()) with check (public.is_admin());

-- --- articles: public read only when published; admin writes
drop policy if exists "articles_public_read_published" on public.articles;
create policy "articles_public_read_published" on public.articles
  for select using (published = true);

drop policy if exists "articles_admin_write" on public.articles;
create policy "articles_admin_write" on public.articles
  for all using (public.is_admin()) with check (public.is_admin());

-- --- faqs: public read only when published; admin writes
drop policy if exists "faqs_public_read_published" on public.faqs;
create policy "faqs_public_read_published" on public.faqs
  for select using (published = true);

drop policy if exists "faqs_admin_write" on public.faqs;
create policy "faqs_admin_write" on public.faqs
  for all using (public.is_admin()) with check (public.is_admin());

-- --- seo_pages: public read only when published; admin writes
drop policy if exists "seo_pages_public_read_published" on public.seo_pages;
create policy "seo_pages_public_read_published" on public.seo_pages
  for select using (published = true);

drop policy if exists "seo_pages_admin_write" on public.seo_pages;
create policy "seo_pages_admin_write" on public.seo_pages
  for all using (public.is_admin()) with check (public.is_admin());

-- --- ad_slots: public read only when enabled; admin writes
drop policy if exists "ad_slots_public_read_enabled" on public.ad_slots;
create policy "ad_slots_public_read_enabled" on public.ad_slots
  for select using (enabled = true);

drop policy if exists "ad_slots_admin_write" on public.ad_slots;
create policy "ad_slots_admin_write" on public.ad_slots
  for all using (public.is_admin()) with check (public.is_admin());

-- --- automation_logs: admin read only (never public — may contain
-- internal source URLs / error detail). Service role writes from the
-- Edge Function; admins may insert manually too.
drop policy if exists "automation_logs_admin_read" on public.automation_logs;
create policy "automation_logs_admin_read" on public.automation_logs
  for select using (public.is_admin());

drop policy if exists "automation_logs_admin_write" on public.automation_logs;
create policy "automation_logs_admin_write" on public.automation_logs
  for all using (public.is_admin()) with check (public.is_admin());

-- --- audit_logs: admin read only.
drop policy if exists "audit_logs_admin_read" on public.audit_logs;
create policy "audit_logs_admin_read" on public.audit_logs
  for select using (public.is_admin());

drop policy if exists "audit_logs_admin_write" on public.audit_logs;
create policy "audit_logs_admin_write" on public.audit_logs
  for all using (public.is_admin()) with check (public.is_admin());

-- --- contacts: anyone may submit (insert); only admins may read.
drop policy if exists "contacts_public_insert" on public.contacts;
create policy "contacts_public_insert" on public.contacts
  for insert with check (true);

drop policy if exists "contacts_admin_read" on public.contacts;
create policy "contacts_admin_read" on public.contacts
  for select using (public.is_admin());

-- --- profiles: a user reads/updates their own row; admins read all.
drop policy if exists "profiles_self_read" on public.profiles;
create policy "profiles_self_read" on public.profiles
  for select using (id = auth.uid() or public.is_admin());

drop policy if exists "profiles_self_update" on public.profiles;
create policy "profiles_self_update" on public.profiles
  -- A user may update their own row (e.g. email) but may NEVER promote
  -- themselves: the WITH CHECK rejects any new row with role 'admin',
  -- so role escalation through this policy is impossible. Admins update
  -- any row, including their own, through "profiles_admin_write".
  for update using (id = auth.uid()) with check (id = auth.uid() and role <> 'admin');

drop policy if exists "profiles_admin_write" on public.profiles;
create policy "profiles_admin_write" on public.profiles
  for all using (public.is_admin()) with check (public.is_admin());

-- NOTE: profiles.role can only be changed to 'admin' by an existing admin
-- (via the admin policy above) or directly in the Supabase dashboard / SQL
-- Editor by the project owner. There is no self-service promotion path:
-- the "profiles_self_update" policy rejects any update that would set
-- role = 'admin'. Create the first admin row manually in SQL:
--   insert into public.profiles (id, role, email)
--   values ('<auth-user-uuid>', 'admin', 'admin@example.com')
--   on conflict (id) do update set role = 'admin';
