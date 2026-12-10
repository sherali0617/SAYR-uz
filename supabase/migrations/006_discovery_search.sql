-- SAYR Scalable Discovery, Search & Real Reviews Migration (Idempotent)
-- Run in Supabase Dashboard -> SQL Editor

create extension if not exists pg_trgm;

-- 1. Enrich destinations with verified discovery fields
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

-- 2. Scalable search, filter, and geo indexes
create index if not exists idx_destinations_category on public.destinations (category);
create index if not exists idx_destinations_region_key on public.destinations (region_key);
create index if not exists idx_destinations_price_tier on public.destinations (price_tier);
create index if not exists idx_destinations_coords on public.destinations (lat, lng);
create index if not exists idx_destinations_tags_gin on public.destinations using gin (tags);
create index if not exists idx_destinations_name_trgm on public.destinations using gin ((name::text) gin_trgm_ops);

-- 3. Real star ratings on destination reviews (comments)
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

-- 4. Server-side search + Haversine distance RPC for scalable catalogs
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
