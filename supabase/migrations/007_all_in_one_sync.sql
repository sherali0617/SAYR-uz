-- SAYR Consolidated Production Sync Migration (002 -> 006, 100% Idempotent)
-- Copy-paste and Run once in Supabase Dashboard -> SQL Editor to eliminate 404 PGRST205 & enable all social/search/privacy features.

-- 1. Storage bucket MIME & 50MB limit (002)
update storage.buckets
set
  file_size_limit = 52428800,
  allowed_mime_types = array['image/jpeg', 'image/png', 'image/webp', 'video/mp4', 'video/webm']
where id = 'hava-media';

-- 2. Anti-XSS & length constraints (002)
do $$
begin
  if not exists (select 1 from pg_constraint where conname = 'chk_posts_caption_safe') then
    alter table public.posts
      add constraint chk_posts_caption_safe
      check (char_length(caption) <= 1000 and caption !~* '<\s*script|javascript:|onerror\s*=');
  end if;

  if not exists (select 1 from pg_constraint where conname = 'chk_reels_caption_safe') then
    alter table public.reels
      add constraint chk_reels_caption_safe
      check (char_length(caption) <= 1000 and caption !~* '<\s*script|javascript:|onerror\s*=');
  end if;

  if not exists (select 1 from pg_constraint where conname = 'chk_comments_body_safe') then
    alter table public.comments
      add constraint chk_comments_body_safe
      check (char_length(trim(body)) between 1 and 800 and body !~* '<\s*script|javascript:|onerror\s*=');
  end if;

  if not exists (select 1 from pg_constraint where conname = 'chk_chat_body_safe') then
    alter table public.chat_messages
      add constraint chk_chat_body_safe
      check (char_length(trim(body)) between 1 and 800 and body !~* '<\s*script|javascript:|onerror\s*=');
  end if;

  if not exists (select 1 from pg_constraint where conname = 'chk_tours_text_safe') then
    alter table public.tours
      add constraint chk_tours_text_safe
      check (
        char_length(trim(title)) between 3 and 160
        and char_length(description) <= 1500
        and title !~* '<\s*script|javascript:'
        and description !~* '<\s*script|javascript:'
      );
  end if;
end $$;

-- 3. Follows & Follow Requests table + RLS (003 + 004 + 005)
create table if not exists public.follows (
  follower_id uuid not null references public.profiles(id) on delete cascade,
  following_username text not null,
  status text not null default 'accepted',
  created_at timestamptz default now(),
  primary key (follower_id, following_username)
);

alter table public.follows
  add column if not exists status text not null default 'accepted';

do $$
begin
  if not exists (select 1 from pg_constraint where conname = 'chk_follows_status') then
    alter table public.follows
      add constraint chk_follows_status check (status in ('pending', 'accepted'));
  end if;
end $$;

grant select on public.follows to anon, authenticated;
grant insert, update, delete on public.follows to authenticated;
alter table public.follows enable row level security;

drop policy if exists "Public follows read" on public.follows;
create policy "Public follows read" on public.follows for select using (true);

drop policy if exists "Users manage own follows" on public.follows;
create policy "Users manage own follows" on public.follows
  for insert with check (auth.uid() = follower_id);

drop policy if exists "Recipient accepts or updates follow status" on public.follows;
create policy "Recipient accepts or updates follow status" on public.follows
  for update using (
    auth.uid() = follower_id
    or exists (
      select 1 from public.profiles p
      where p.id = auth.uid() and p.username = following_username
    )
  )
  with check (
    auth.uid() = follower_id
    or exists (
      select 1 from public.profiles p
      where p.id = auth.uid() and p.username = following_username
    )
  );

drop policy if exists "Recipient declines incoming follow request" on public.follows;
create policy "Recipient declines incoming follow request" on public.follows
  for delete using (
    auth.uid() = follower_id
    or exists (
      select 1 from public.profiles p
      where p.id = auth.uid() and p.username = following_username
    )
  );

-- 4. Profiles account_type & public read (005)
alter table public.profiles
  add column if not exists account_type text default 'traveler';

drop policy if exists "Public profiles read" on public.profiles;
create policy "Public profiles read" on public.profiles for select using (true);

-- 5. Atomic comments_count trigger (005)
create or replace function public.handle_comments_count()
returns trigger
language plpgsql
security definer
set search_path = public
as $$
begin
  if tg_op = 'INSERT' then
    if new.target_type = 'post' and new.target_id ~* '^[0-9a-f-]{36}$' then
      update public.posts set comments_count = comments_count + 1 where id = new.target_id::uuid;
    elsif new.target_type = 'reel' and new.target_id ~* '^[0-9a-f-]{36}$' then
      update public.reels set comments_count = comments_count + 1 where id = new.target_id::uuid;
    end if;
    return new;
  elsif tg_op = 'DELETE' then
    if old.target_type = 'post' and old.target_id ~* '^[0-9a-f-]{36}$' then
      update public.posts set comments_count = greatest(0, comments_count - 1) where id = old.target_id::uuid;
    elsif old.target_type = 'reel' and old.target_id ~* '^[0-9a-f-]{36}$' then
      update public.reels set comments_count = greatest(0, comments_count - 1) where id = old.target_id::uuid;
    end if;
    return old;
  end if;
  return null;
end;
$$;

drop trigger if exists on_comment_added on public.comments;
create trigger on_comment_added
  after insert on public.comments
  for each row execute procedure public.handle_comments_count();

drop trigger if exists on_comment_removed on public.comments;
create trigger on_comment_removed
  after delete on public.comments
  for each row execute procedure public.handle_comments_count();

-- 6. Private DM RLS protection (005)
drop policy if exists "Public chat read" on public.chat_messages;
create policy "Public rooms and participant DMs read" on public.chat_messages
  for select using (
    room_id not like 'dm:%' and room_id not like 'dm-%'
    or auth.uid() = author_id
    or exists (
      select 1 from public.profiles p
      where p.id = auth.uid()
        and (
          lower(p.username) = lower(split_part(room_id, ':', 2))
          or lower(p.username) = lower(split_part(room_id, ':', 3))
          or room_id = 'dm-' || p.username
        )
    )
  );

-- 7. Discovery enrichment, star ratings & search_destinations RPC (006)
create extension if not exists pg_trgm;

alter table public.destinations
  add column if not exists city jsonb default '{}'::jsonb,
  add column if not exists country jsonb default '{"uz":"O‘zbekiston","ru":"Узбекистан","en":"Uzbekistan"}'::jsonb,
  add column if not exists is_international boolean default false,
  add column if not exists address jsonb default '{}'::jsonb,
  add column if not exists opening_hours jsonb,
  add column if not exists verified_price jsonb,
  add column if not exists price_tier text default 'unverified',
  add column if not exists contact jsonb,
  add column if not exists tags text[] default '{}',
  add column if not exists last_updated date default current_date;

do $$
begin
  if not exists (select 1 from pg_constraint where conname = 'chk_destinations_price_tier') then
    alter table public.destinations
      add constraint chk_destinations_price_tier
      check (price_tier in ('free', 'budget', 'mid', 'premium', 'unverified'));
  end if;
end $$;

create index if not exists idx_destinations_category on public.destinations (category);
create index if not exists idx_destinations_region_key on public.destinations (region_key);
create index if not exists idx_destinations_price_tier on public.destinations (price_tier);
create index if not exists idx_destinations_coords on public.destinations (lat, lng);
create index if not exists idx_destinations_tags_gin on public.destinations using gin (tags);
create index if not exists idx_destinations_name_trgm on public.destinations using gin ((name::text) gin_trgm_ops);

alter table public.comments
  add column if not exists rating int;

do $$
begin
  if not exists (select 1 from pg_constraint where conname = 'chk_comments_rating') then
    alter table public.comments
      add constraint chk_comments_rating
      check (rating is null or (rating between 1 and 5));
  end if;
end $$;

create index if not exists idx_comments_target on public.comments (target_type, target_id, created_at desc);

create or replace function public.search_destinations(
  search_query text default null,
  cat_filter text default null,
  reg_filter text default null,
  tier_filter text default null,
  user_lat double precision default null,
  user_lng double precision default null,
  max_km double precision default null
)
returns table (
  id uuid,
  slug text,
  name jsonb,
  city jsonb,
  region jsonb,
  country jsonb,
  region_key text,
  category text,
  price_tier text,
  lat double precision,
  lng double precision,
  distance_km double precision
)
language sql
stable
set search_path = public
as $$
  with base as (
    select
      d.*,
      case
        when user_lat is not null and user_lng is not null then
          6371 * 2 * asin(
            sqrt(
              power(sin(radians((d.lat - user_lat) / 2)), 2) +
              cos(radians(user_lat)) * cos(radians(d.lat)) *
              power(sin(radians((d.lng - user_lng) / 2)), 2)
            )
          )
        else null
      end as dist_km
    from public.destinations d
    where
      (cat_filter is null or cat_filter = 'all' or d.category = cat_filter)
      and (reg_filter is null or reg_filter = 'all' or d.region_key = reg_filter)
      and (tier_filter is null or tier_filter = 'all' or d.price_tier = tier_filter)
      and (
        search_query is null or trim(search_query) = ''
        or d.name::text ilike '%' || trim(search_query) || '%'
        or d.city::text ilike '%' || trim(search_query) || '%'
        or d.region::text ilike '%' || trim(search_query) || '%'
        or d.description::text ilike '%' || trim(search_query) || '%'
        or array_to_string(d.tags, ' ') ilike '%' || trim(search_query) || '%'
      )
  )
  select
    id, slug, name, city, region, country, region_key, category, price_tier, lat, lng, dist_km
  from base
  where (max_km is null or dist_km is null or dist_km <= max_km)
  order by
    case when dist_km is not null then dist_km else 999999 end asc,
    rating desc;
$$;

grant execute on function public.search_destinations(text, text, text, text, double precision, double precision, double precision) to anon, authenticated;

-- 8. Immediately refresh PostgREST schema cache
notify pgrst, 'reload schema';
