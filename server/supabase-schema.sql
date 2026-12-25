-- Run once in the Supabase SQL Editor.
-- The server creates the public portfolio-media Storage bucket on startup using the service-role key.
create table if not exists public.portfolio_records (
  collection text not null,
  id text not null,
  data jsonb not null check (jsonb_typeof(data) = 'object'),
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now(),
  primary key (collection, id)
);

create index if not exists portfolio_records_collection_idx
  on public.portfolio_records (collection);

create unique index if not exists portfolio_records_featured_slug_idx
  on public.portfolio_records ((data ->> 'slug'))
  where collection = 'featured_projects';

alter table public.portfolio_records enable row level security;

revoke all on public.portfolio_records from anon, authenticated;
grant select, insert, update, delete on public.portfolio_records to service_role;

notify pgrst, 'reload schema';
