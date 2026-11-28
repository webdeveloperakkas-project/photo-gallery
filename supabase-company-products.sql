-- Nexa Company Products catalogue
-- Run this file in the Supabase SQL Editor for project hguwdcmwqcpswyxtskcb.
create table if not exists public.company_products (
  id uuid primary key default gen_random_uuid(),
  category text not null check (category in ('Website','Software','Social Account','Tools')),
  name text not null,
  price numeric(14,2) not null check (price >= 0),
  currency text not null check (currency in ('USD','EUR','GBP','BDT')),
  short_description text not null,
  description text not null,
  features jsonb not null default '[]'::jsonb,
  image_url text not null,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);
create index if not exists company_products_created_at_idx on public.company_products (created_at desc);
create index if not exists company_products_category_created_idx on public.company_products (category, created_at desc);
alter table public.company_products enable row level security;
drop policy if exists "Company products are publicly readable" on public.company_products;
create policy "Company products are publicly readable" on public.company_products for select using (true);
drop policy if exists "Nexa admins manage company products" on public.company_products;
create policy "Nexa admins manage company products" on public.company_products for all to authenticated
using ((auth.jwt() -> 'app_metadata' ->> 'role') = 'admin')
with check ((auth.jwt() -> 'app_metadata' ->> 'role') = 'admin');
