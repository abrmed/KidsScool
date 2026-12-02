-- KidsSchool : boîte de dépôt des résultats des enfants (à coller une seule fois dans Supabase → SQL Editor → Run).
-- Les résultats arrivent CHIFFRÉS par l'appareil de l'enfant : la base ne voit qu'un identifiant de famille
-- (empreinte d'un jeton secret) et un texte illisible. Personne ne peut lire la table directement :
-- seules les deux fonctions ci-dessous sont permises, et il faut connaître l'identifiant de la famille.
-- Le script peut être relancé sans danger.

create table if not exists public.depots (
  famille  text        not null check (char_length(famille) = 64),
  id       text        not null check (char_length(id) between 1 and 64),
  contenu  text        not null check (char_length(contenu) <= 400000),
  recu_le  timestamptz not null default now(),
  primary key (famille, id)
);

alter table public.depots enable row level security;
revoke all on table public.depots from anon, authenticated;

-- Déposer un résultat (appareil de l'enfant). Un même résultat n'est jamais déposé deux fois.
create or replace function public.deposer(p_famille text, p_id text, p_contenu text)
returns void
language sql
security definer
set search_path = public
as $$
  insert into public.depots (famille, id, contenu)
  values (p_famille, p_id, p_contenu)
  on conflict (famille, id) do nothing;
$$;

-- Lire les résultats reçus depuis une date (Espace parents).
create or replace function public.lire(p_famille text, p_apres timestamptz)
returns table (id text, contenu text, recu_le timestamptz)
language sql
stable
security definer
set search_path = public
as $$
  select d.id, d.contenu, d.recu_le
  from public.depots d
  where d.famille = p_famille and d.recu_le > p_apres
  order by d.recu_le
  limit 1000;
$$;

revoke all on function public.deposer(text, text, text) from public;
revoke all on function public.lire(text, timestamptz) from public;
grant execute on function public.deposer(text, text, text) to anon;
grant execute on function public.lire(text, timestamptz) to anon;
