-- SchemeSaathi Verified Welfare Schemes Schema (Supabase PostgreSQL)
-- Run this migration in your Supabase SQL Editor to create and secure the schemes table.

create extension if not exists "pgcrypto";
create extension if not exists "pg_trgm";

create table if not exists public.schemes (
  id uuid primary key default gen_random_uuid(),
  name text not null,
  slug text not null unique,
  description text not null,
  purpose text not null,
  category text not null check (
    category in (
      'Education and scholarships',
      'Agriculture and farmers',
      'Women and child development',
      'Health and wellness',
      'Housing and shelter',
      'Employment and skill development',
      'Business and entrepreneurship',
      'Banking, financial services and insurance',
      'Social welfare and empowerment',
      'SC/ST/OBC and minority welfare',
      'Disability assistance',
      'Senior citizen welfare',
      'Rural development',
      'Sports and culture',
      'Transport and infrastructure'
    )
  ),
  government_level text not null check (government_level in ('Central', 'State', 'UT')),
  target_audience text not null,
  state text not null default 'All India',
  eligibility jsonb not null default '[]'::jsonb,
  eligibility_rules jsonb not null default '{}'::jsonb,
  benefits jsonb not null default '[]'::jsonb,
  required_documents jsonb not null default '[]'::jsonb,
  application_steps jsonb not null default '[]'::jsonb,
  official_source_url text not null,
  official_application_url text not null,
  last_verified_at date not null,
  verification_status text not null default 'unverified' check (verification_status in ('verified', 'unverified')),
  scheme_status text not null default 'active' check (
    scheme_status in ('active', 'discontinued', 'expired', 'temporarily_closed')
  ),
  status_note text,
  available_languages jsonb not null default '["English", "Hindi"]'::jsonb,
  unavailable_fields jsonb not null default '[]'::jsonb,
  ministry_or_department text not null,
  search_tsv tsvector generated always as (
    to_tsvector(
      'english',
      coalesce(name, '') || ' ' ||
      coalesce(description, '') || ' ' ||
      coalesce(purpose, '') || ' ' ||
      coalesce(category, '') || ' ' ||
      coalesce(target_audience, '') || ' ' ||
      coalesce(state, '') || ' ' ||
      coalesce(ministry_or_department, '')
    )
  ) stored,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);

create index if not exists idx_schemes_category on public.schemes (category);
create index if not exists idx_schemes_gov_level on public.schemes (government_level);
create index if not exists idx_schemes_state on public.schemes (state);
create index if not exists idx_schemes_verification on public.schemes (verification_status);
create index if not exists idx_schemes_status on public.schemes (scheme_status);
create index if not exists idx_schemes_name_lower on public.schemes (lower(name));
create index if not exists idx_schemes_filter_combo on public.schemes (category, government_level, state);
create index if not exists idx_schemes_search_tsv on public.schemes using gin (search_tsv);
create index if not exists idx_schemes_name_trgm on public.schemes using gin (name gin_trgm_ops);

-- Auto-update updated_at timestamp on server-side updates
create or replace function public.set_schemes_updated_at()
returns trigger
language plpgsql
as $$
begin
  new.updated_at = now();
  return new;
end;
$$;

drop trigger if exists trg_schemes_updated_at on public.schemes;
create trigger trg_schemes_updated_at
  before update on public.schemes
  for each row
  execute function public.set_schemes_updated_at();

-- Enable Row Level Security
alter table public.schemes enable row level security;

-- Public read access for verified records only
drop policy if exists "Allow public read access to verified schemes" on public.schemes;
create policy "Allow public read access to verified schemes"
  on public.schemes
  for select
  to anon, authenticated
  using (verification_status = 'verified');

-- Allow full management strictly to authorized server-side service_role
drop policy if exists "Allow service_role full access to schemes" on public.schemes;
create policy "Allow service_role full access to schemes"
  on public.schemes
  for all
  to service_role
  using (true)
  with check (true);

-- Restrict inserts/updates/deletes strictly from browser roles
revoke insert, update, delete on public.schemes from anon, authenticated;
