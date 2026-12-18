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
  report_consent boolean not null default false,
  created_at timestamptz not null default now()
);

alter table public.reports enable row level security;
alter table public.leads enable row level security;

alter table public.leads
  add column if not exists report_consent boolean not null default false;

create index if not exists leads_report_id_idx on public.leads(report_id);
create index if not exists leads_email_idx on public.leads(email);

notify pgrst, 'reload schema';
