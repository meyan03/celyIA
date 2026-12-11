-- Cely IA · schéma initial
-- Sécurité : Row Level Security sur toutes les tables, chaque utilisateur
-- n'accède qu'à ses propres données. Le statut premium n'est modifiable que
-- côté serveur (service role). Le quota gratuit est vérifié en base.

create extension if not exists "pgcrypto";

-- ---------------------------------------------------------------- profils
create table public.profiles (
  id uuid primary key references auth.users (id) on delete cascade,
  prenom text check (char_length(prenom) <= 60),
  ville text not null default 'Paris' check (char_length(ville) <= 80),
  style_profile jsonb not null default '{}'::jsonb,
  onboarding_termine boolean not null default false,
  consentement_ia boolean not null default false,
  consentement_ia_at timestamptz,
  is_premium boolean not null default false,
  created_at timestamptz not null default now()
);

alter table public.profiles enable row level security;

create policy "profil: lecture par son propriétaire"
  on public.profiles for select using (auth.uid() = id);
create policy "profil: mise à jour par son propriétaire"
  on public.profiles for update using (auth.uid() = id) with check (auth.uid() = id);

-- L'utilisateur ne peut modifier que ces colonnes (pas is_premium).
revoke update on public.profiles from authenticated, anon;
grant update (prenom, ville, style_profile, onboarding_termine, consentement_ia, consentement_ia_at)
  on public.profiles to authenticated;

-- Création automatique du profil à l'inscription.
create or replace function public.handle_new_user()
returns trigger language plpgsql security definer set search_path = '' as $$
begin
  insert into public.profiles (id, prenom)
  values (new.id, left(coalesce(new.raw_user_meta_data ->> 'prenom', ''), 60));
  return new;
end;
$$;

create trigger on_auth_user_created
  after insert on auth.users
  for each row execute function public.handle_new_user();

-- ---------------------------------------------------------------- vêtements
create table public.items (
  id uuid primary key default gen_random_uuid(),
  user_id uuid not null default auth.uid() references auth.users (id) on delete cascade,
  nom text not null check (char_length(nom) between 1 and 80),
  categorie text not null check (categorie in
    ('haut', 'bas', 'robe', 'veste', 'chaussures', 'sac', 'accessoire')),
  couleurs text[] not null default '{}',
  saisons text[] not null default '{}',
  styles text[] not null default '{}',
  occasions text[] not null default '{}',
  matiere text check (char_length(matiere) <= 60),
  marque text check (char_length(marque) <= 60),
  reference text check (char_length(reference) <= 80),
  prix numeric(8, 2) check (prix >= 0),
  photo_path text,
  nb_portes integer not null default 0 check (nb_portes >= 0),
  dernier_porte date,
  created_at timestamptz not null default now()
);

create index items_user_idx on public.items (user_id, created_at desc);
alter table public.items enable row level security;

create policy "vêtements: accès du propriétaire"
  on public.items for all using (auth.uid() = user_id) with check (auth.uid() = user_id);

-- Quota gratuit : 30 vêtements au total (toutes méthodes d'ajout confondues).
create or replace function public.check_items_quota()
returns trigger language plpgsql security definer set search_path = '' as $$
declare
  premium boolean;
  total integer;
begin
  select is_premium into premium from public.profiles where id = new.user_id;
  if coalesce(premium, false) then
    return new;
  end if;
  perform pg_advisory_xact_lock(hashtext(new.user_id::text));
  select count(*) into total from public.items where user_id = new.user_id;
  if total >= 30 then
    raise exception 'QUOTA_ATTEINT' using errcode = 'P0001',
      hint = 'La version gratuite est limitée à 30 vêtements.';
  end if;
  return new;
end;
$$;

create trigger items_quota
  before insert on public.items
  for each row execute function public.check_items_quota();

-- ---------------------------------------------------------------- tenues
create table public.outfits (
  id uuid primary key default gen_random_uuid(),
  user_id uuid not null default auth.uid() references auth.users (id) on delete cascade,
  titre text not null check (char_length(titre) between 1 and 80),
  description text check (char_length(description) <= 400),
  conseil text check (char_length(conseil) <= 400),
  occasion text check (char_length(occasion) <= 40),
  item_ids uuid[] not null default '{}',
  favori boolean not null default false,
  meteo jsonb,
  created_at timestamptz not null default now()
);

create index outfits_user_idx on public.outfits (user_id, created_at desc);
alter table public.outfits enable row level security;

create policy "tenues: accès du propriétaire"
  on public.outfits for all using (auth.uid() = user_id) with check (auth.uid() = user_id);

-- ---------------------------------------------------------------- planning
create table public.planning (
  id uuid primary key default gen_random_uuid(),
  user_id uuid not null default auth.uid() references auth.users (id) on delete cascade,
  jour date not null,
  outfit_id uuid not null references public.outfits (id) on delete cascade,
  porte boolean not null default false,
  created_at timestamptz not null default now(),
  unique (user_id, jour)
);

alter table public.planning enable row level security;

create policy "planning: accès du propriétaire"
  on public.planning for all using (auth.uid() = user_id) with check (auth.uid() = user_id);

-- Marquer une tenue comme portée : incrémente le compteur de chaque pièce.
create or replace function public.marquer_porte(p_planning_id uuid)
returns void language plpgsql security invoker set search_path = '' as $$
declare
  ids uuid[];
  d date;
begin
  update public.planning set porte = true
    where id = p_planning_id and user_id = auth.uid() and porte = false
    returning jour, (select item_ids from public.outfits o where o.id = outfit_id) into d, ids;
  if ids is null then
    return;
  end if;
  update public.items
    set nb_portes = nb_portes + 1,
        dernier_porte = greatest(coalesce(dernier_porte, d), d)
    where id = any(ids) and user_id = auth.uid();
end;
$$;

-- ---------------------------------------------------------------- stockage photos
insert into storage.buckets (id, name, public, file_size_limit, allowed_mime_types)
values ('vetements', 'vetements', false, 5242880, array['image/jpeg', 'image/png', 'image/webp'])
on conflict (id) do nothing;

-- Chaque utilisateur ne peut lire/écrire que dans son dossier <user_id>/...
create policy "photos: lecture du propriétaire"
  on storage.objects for select
  using (bucket_id = 'vetements' and (storage.foldername(name))[1] = auth.uid()::text);
create policy "photos: ajout du propriétaire"
  on storage.objects for insert
  with check (bucket_id = 'vetements' and (storage.foldername(name))[1] = auth.uid()::text);
create policy "photos: suppression du propriétaire"
  on storage.objects for delete
  using (bucket_id = 'vetements' and (storage.foldername(name))[1] = auth.uid()::text);
