create table if not exists public.journal_audit (
  id text not null,
  user_id uuid not null default auth.uid() references auth.users(id) on delete cascade,
  data jsonb not null,
  updated_at timestamptz not null default now(),
  primary key (user_id, id)
);
alter table public.journal_audit enable row level security;
drop policy if exists "owner_all" on public.journal_audit;
create policy "owner_all" on public.journal_audit for all to authenticated
  using ((select auth.uid()) = user_id)
  with check ((select auth.uid()) = user_id);
revoke all on public.journal_audit from anon;
