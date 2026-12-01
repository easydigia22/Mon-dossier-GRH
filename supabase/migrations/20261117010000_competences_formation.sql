-- Lot 6 : référentiel, évaluations et plan de développement pédagogiques.
create table if not exists public.competences_referentiel (
  id text not null, user_id uuid not null references auth.users(id) on delete cascade,
  data jsonb not null, updated_at timestamptz not null default now(), primary key (user_id, id)
);
create table if not exists public.entretiens_evaluation (
  id text not null, user_id uuid not null references auth.users(id) on delete cascade,
  data jsonb not null, updated_at timestamptz not null default now(), primary key (user_id, id)
);
create table if not exists public.actions_developpement (
  id text not null, user_id uuid not null references auth.users(id) on delete cascade,
  data jsonb not null, updated_at timestamptz not null default now(), primary key (user_id, id)
);

alter table public.competences_referentiel enable row level security;
alter table public.entretiens_evaluation enable row level security;
alter table public.actions_developpement enable row level security;

drop policy if exists "owner_all" on public.competences_referentiel;
create policy "owner_all" on public.competences_referentiel for all to authenticated using (auth.uid() = user_id) with check (auth.uid() = user_id);
drop policy if exists "owner_all" on public.entretiens_evaluation;
create policy "owner_all" on public.entretiens_evaluation for all to authenticated using (auth.uid() = user_id) with check (auth.uid() = user_id);
drop policy if exists "owner_all" on public.actions_developpement;
create policy "owner_all" on public.actions_developpement for all to authenticated using (auth.uid() = user_id) with check (auth.uid() = user_id);

revoke all on public.competences_referentiel from anon;
revoke all on public.entretiens_evaluation from anon;
revoke all on public.actions_developpement from anon;
