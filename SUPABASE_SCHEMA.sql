create table if not exists public.reports (
  id uuid primary key,
  lines jsonb not null,
  created_at timestamptz not null default now()
);

create table if not exists public.leads (
  id bigint generated always as identity primary key,
  email text not null,
  company text,
  role text,
  spend_band text,
  report_id uuid not null references public.reports(id),
  created_at timestamptz not null default now()
);

alter table public.reports enable row level security;
alter table public.leads enable row level security;
