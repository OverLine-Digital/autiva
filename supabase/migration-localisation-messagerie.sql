-- ============================================================================
-- Autiva : localisation (pays), informations par type, publications photo, messagerie interne
-- À exécuter UNE fois : Supabase > SQL Editor > coller > Run. Peut être relancé sans risque (rien n'est supprimé).
-- ============================================================================

-- 1. Annonces : informations propres au type de véhicule (specs) et pays du véhicule
alter table public.vehicles add column if not exists specs jsonb not null default '{}'::jsonb;
alter table public.vehicles add column if not exists country text not null default 'CG';
alter table public.products add column if not exists country text not null default 'CG';
-- 2. Services : pays, villes desservies, informations pratiques
alter table public.shops add column if not exists country text not null default 'CG';
alter table public.shops add column if not exists service_cities text[] not null default '{}';
alter table public.shops add column if not exists info jsonb not null default '{}'::jsonb;
-- 3. Reels : publications photo (façon Instagram)
alter table public.reels add column if not exists kind text not null default 'video';
alter table public.reels add column if not exists photos text[] not null default '{}';

do $$ begin
  if not exists (select 1 from pg_constraint where conname = 'vehicles_country_ck') then alter table public.vehicles add constraint vehicles_country_ck check (country ~ '^[A-Z]{2}$'); end if;
  if not exists (select 1 from pg_constraint where conname = 'products_country_ck') then alter table public.products add constraint products_country_ck check (country ~ '^[A-Z]{2}$'); end if;
  if not exists (select 1 from pg_constraint where conname = 'shops_country_ck') then alter table public.shops add constraint shops_country_ck check (country ~ '^[A-Z]{2}$'); end if;
  if not exists (select 1 from pg_constraint where conname = 'vehicles_specs_is_object') then alter table public.vehicles add constraint vehicles_specs_is_object check (jsonb_typeof(specs) = 'object'); end if;
  if not exists (select 1 from pg_constraint where conname = 'vehicles_specs_size') then alter table public.vehicles add constraint vehicles_specs_size check (pg_column_size(specs) <= 12000); end if;
  if not exists (select 1 from pg_constraint where conname = 'shops_info_is_object') then alter table public.shops add constraint shops_info_is_object check (jsonb_typeof(info) = 'object'); end if;
  if not exists (select 1 from pg_constraint where conname = 'shops_cities_max') then alter table public.shops add constraint shops_cities_max check (cardinality(service_cities) <= 30); end if;
  if not exists (select 1 from pg_constraint where conname = 'reels_kind_ck') then alter table public.reels add constraint reels_kind_ck check (kind in ('video', 'photos')); end if;
  if not exists (select 1 from pg_constraint where conname = 'reels_photos_max') then alter table public.reels add constraint reels_photos_max check (cardinality(photos) <= 10); end if;
end $$;
create index if not exists vehicles_country_city_idx on public.vehicles (country, city);
create index if not exists shops_country_city_idx on public.shops (country, city);

-- 4. Messagerie interne : conversations et messages (visibles seulement par les deux personnes concernées)
create table if not exists public.conversations (
  id uuid primary key default gen_random_uuid(),
  buyer_id uuid not null references auth.users(id) on delete cascade,
  seller_id uuid not null references auth.users(id) on delete cascade,
  buyer_name text, seller_name text,
  subject_type text not null check (subject_type in ('vehicle', 'product', 'shop', 'general')),
  subject_id uuid, subject_title text check (char_length(subject_title) <= 200),
  last_body text, last_message_at timestamptz not null default now(), created_at timestamptz not null default now(),
  buyer_unread int not null default 0, seller_unread int not null default 0,
  check (buyer_id <> seller_id),
  unique (buyer_id, seller_id, subject_type, subject_id)
);
create table if not exists public.messages (
  id uuid primary key default gen_random_uuid(),
  conversation_id uuid not null references public.conversations(id) on delete cascade,
  sender_id uuid not null references auth.users(id) on delete cascade,
  body text not null check (char_length(body) between 1 and 2000),
  created_at timestamptz not null default now(), read_at timestamptz
);
create index if not exists conversations_buyer_idx on public.conversations (buyer_id, last_message_at desc);
create index if not exists conversations_seller_idx on public.conversations (seller_id, last_message_at desc);
create index if not exists messages_conv_idx on public.messages (conversation_id, created_at);

alter table public.conversations enable row level security;
alter table public.messages enable row level security;
drop policy if exists conv_select on public.conversations;
create policy conv_select on public.conversations for select to authenticated using ((select auth.uid()) in (buyer_id, seller_id));
drop policy if exists conv_insert on public.conversations;
create policy conv_insert on public.conversations for insert to authenticated with check ((select auth.uid()) = buyer_id and buyer_id <> seller_id);
drop policy if exists msg_select on public.messages;
create policy msg_select on public.messages for select to authenticated using (exists (select 1 from public.conversations c where c.id = conversation_id and (select auth.uid()) in (c.buyer_id, c.seller_id)));
drop policy if exists msg_insert on public.messages;
create policy msg_insert on public.messages for insert to authenticated with check (sender_id = (select auth.uid()) and exists (select 1 from public.conversations c where c.id = conversation_id and (select auth.uid()) in (c.buyer_id, c.seller_id)));

-- À chaque message : mise à jour de la conversation (aperçu, date, messages non lus de l'autre personne)
create or replace function public.on_message_insert() returns trigger language plpgsql security definer set search_path = public as $$
begin
  update public.conversations c set last_body = left(new.body, 200), last_message_at = new.created_at,
    buyer_unread = c.buyer_unread + (case when new.sender_id = c.seller_id then 1 else 0 end),
    seller_unread = c.seller_unread + (case when new.sender_id = c.buyer_id then 1 else 0 end)
  where c.id = new.conversation_id;
  return new;
end $$;
revoke all on function public.on_message_insert() from public, anon, authenticated;
drop trigger if exists trg_message_insert on public.messages;
create trigger trg_message_insert after insert on public.messages for each row execute function public.on_message_insert();

-- Marquer une discussion comme lue (appelé par l'application)
create or replace function public.mark_conversation_read(conv uuid) returns void language plpgsql security definer set search_path = public as $$
begin
  update public.conversations set buyer_unread = 0 where id = conv and buyer_id = auth.uid();
  update public.conversations set seller_unread = 0 where id = conv and seller_id = auth.uid();
  update public.messages set read_at = now() where conversation_id = conv and sender_id <> auth.uid() and read_at is null
    and exists (select 1 from public.conversations c where c.id = conv and auth.uid() in (c.buyer_id, c.seller_id));
end $$;
revoke all on function public.mark_conversation_read(uuid) from public, anon;
grant execute on function public.mark_conversation_read(uuid) to authenticated;

-- Messages en direct
do $$ begin alter publication supabase_realtime add table public.messages; exception when duplicate_object then null; when undefined_object then null; end $$;
