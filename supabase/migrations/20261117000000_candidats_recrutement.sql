-- Lot 5 : parcours pédagogique séparé candidat → intégration.
-- Aucun lien n'est créé avec les salariés ou les données de paie.
create table if not exists public.candidats_recrutement (
  id text not null,
  user_id uuid not null references auth.users(id) on delete cascade,
  data jsonb not null,
  updated_at timestamptz not null default now(),
  primary key (user_id, id)
);

alter table public.candidats_recrutement enable row level security;
drop policy if exists "owner_all" on public.candidats_recrutement;
create policy "owner_all" on public.candidats_recrutement for all to authenticated
  using (auth.uid() = user_id) with check (auth.uid() = user_id);

revoke all on public.candidats_recrutement from anon;
