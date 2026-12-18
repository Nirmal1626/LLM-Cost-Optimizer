alter table public.reports
  add column user_id uuid references auth.users(id) on delete set null;

create index reports_user_id_created_at_idx
  on public.reports(user_id, created_at desc);

grant select, insert on public.reports to authenticated;

create policy "Users can read their own reports"
  on public.reports
  for select
  to authenticated
  using (auth.uid() = user_id);

create policy "Users can create their own reports"
  on public.reports
  for insert
  to authenticated
  with check (auth.uid() = user_id);

insert into storage.buckets (id, name, public, file_size_limit, allowed_mime_types)
values ('report-pdfs', 'report-pdfs', false, 5242880, array['application/pdf'])
on conflict (id) do update
set public = false,
    file_size_limit = excluded.file_size_limit,
    allowed_mime_types = excluded.allowed_mime_types;

create policy "Users can upload report PDFs to their folder"
  on storage.objects
  for insert
  to authenticated
  with check (
    bucket_id = 'report-pdfs'
    and (storage.foldername(name))[1] = (select auth.uid()::text)
  );

create policy "Users can read their report PDFs"
  on storage.objects
  for select
  to authenticated
  using (
    bucket_id = 'report-pdfs'
    and (storage.foldername(name))[1] = (select auth.uid()::text)
  );

create policy "Users can replace their report PDFs"
  on storage.objects
  for update
  to authenticated
  using (
    bucket_id = 'report-pdfs'
    and (storage.foldername(name))[1] = (select auth.uid()::text)
  )
  with check (
    bucket_id = 'report-pdfs'
    and (storage.foldername(name))[1] = (select auth.uid()::text)
  );

create policy "Users can delete their report PDFs"
  on storage.objects
  for delete
  to authenticated
  using (
    bucket_id = 'report-pdfs'
    and (storage.foldername(name))[1] = (select auth.uid()::text)
  );

alter publication supabase_realtime add table public.reports;