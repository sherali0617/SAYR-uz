-- SAYR Location & Map Integration Migration (Idempotent)
-- Adds validated geographic location metadata to social posts (public.posts).

alter table public.posts
  add column if not exists latitude double precision,
  add column if not exists longitude double precision,
  add column if not exists place_name text,
  add column if not exists address text,
  add column if not exists location_source text default 'catalog',
  add column if not exists location_verified boolean default false;

do $$
begin
  if not exists (select 1 from pg_constraint where conname = 'chk_posts_coords_valid') then
    alter table public.posts
      add constraint chk_posts_coords_valid
      check (
        (latitude is null and longitude is null)
        or (
          latitude is not null
          and longitude is not null
          and latitude between -90 and 90
          and longitude between -180 and 180
          and not (abs(latitude) < 0.0001 and abs(longitude) < 0.0001)
        )
      );
  end if;

  if not exists (select 1 from pg_constraint where conname = 'chk_posts_location_source') then
    alter table public.posts
      add constraint chk_posts_location_source
      check (location_source is null or location_source in ('catalog', 'map_pick', 'search'));
  end if;

  if not exists (select 1 from pg_constraint where conname = 'chk_posts_location_text_safe') then
    alter table public.posts
      add constraint chk_posts_location_text_safe
      check (
        (place_name is null or (char_length(place_name) <= 140 and place_name !~* '<\s*script|javascript:|onerror\s*='))
        and (address is null or (char_length(address) <= 220 and address !~* '<\s*script|javascript:|onerror\s*='))
      );
  end if;
end $$;

create index if not exists idx_posts_coords on public.posts (latitude, longitude)
  where latitude is not null and longitude is not null;

notify pgrst, 'reload schema';
