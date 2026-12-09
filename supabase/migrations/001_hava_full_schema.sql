-- HAVA Uzbekistan Travel Discovery Platform
-- Complete Production PostgreSQL Schema + Row Level Security (RLS) + Storage Buckets
-- Run this entire script inside Supabase Dashboard -> SQL Editor

create extension if not exists "uuid-ossp";

-- 1. PROFILES
create table if not exists public.profiles (
  id uuid primary key references auth.users(id) on delete cascade,
  username text unique not null,
  full_name text not null,
  avatar_url text default '',
  bio text default '',
  home_city text default 'Toshkent',
  travel_note text default '',
  followers_count int default 0,
  created_at timestamptz default now()
);

-- 2. ADMIN ROLES (DB-level RBAC)
create table if not exists public.admin_roles (
  user_id uuid primary key references public.profiles(id) on delete cascade,
  role text not null check (role in ('super_admin', 'moderator')),
  granted_at timestamptz default now()
);

create or replace function public.is_admin()
returns boolean
language sql
security definer
stable
as $$
  select exists (
    select 1 from public.admin_roles where user_id = auth.uid()
  );
$$;

-- 3. DESTINATIONS
create table if not exists public.destinations (
  id uuid primary key default uuid_generate_v4(),
  slug text unique not null,
  name jsonb not null,
  region jsonb not null,
  region_key text not null,
  category text not null,
  description jsonb not null,
  directions jsonb not null,
  best_season text not null default 'winter',
  travel_tips jsonb not null,
  lat double precision not null,
  lng double precision not null,
  altitude_meters int default 500,
  winter_temp_c int default 0,
  cover_image text not null,
  gallery jsonb default '[]'::jsonb,
  rating numeric(2,1) default 4.8,
  views_count int default 0,
  is_trending boolean default false,
  is_winter_pick boolean default true,
  is_tashkent_top boolean default false,
  created_at timestamptz default now()
);

-- 4. POSTS (Real User Photo Uploads)
create table if not exists public.posts (
  id uuid primary key default uuid_generate_v4(),
  author_id uuid not null references public.profiles(id) on delete cascade,
  destination_slug text not null,
  image_url text not null,
  caption text not null,
  likes_count int default 0,
  comments_count int default 0,
  saves_count int default 0,
  status text default 'active' check (status in ('active', 'hidden')),
  created_at timestamptz default now()
);

-- 5. REELS (Real User 9:16 Video Uploads)
create table if not exists public.reels (
  id uuid primary key default uuid_generate_v4(),
  author_id uuid not null references public.profiles(id) on delete cascade,
  destination_slug text not null,
  video_url text not null,
  thumbnail_url text default '',
  caption text not null,
  likes_count int default 0,
  comments_count int default 0,
  views_count int default 0,
  status text default 'active' check (status in ('active', 'hidden')),
  created_at timestamptz default now()
);

-- 6. GROUP TOURS & ADVERTISING (Sayohatlar: Amirsoy 400 ming, Zomin, etc.)
create table if not exists public.tours (
  id uuid primary key default uuid_generate_v4(),
  organizer_id uuid not null references public.profiles(id) on delete cascade,
  destination_slug text not null,
  title text not null,
  description text not null,
  price_uzs int not null check (price_uzs >= 0),
  departure_city text not null default 'Toshkent',
  departure_date text not null,
  duration_label text not null default '1 kun',
  seats_total int not null default 18,
  seats_left int not null default 10,
  includes text default 'Transport, Gid, Choy/Nonushta',
  organizer_phone text not null,
  cover_image text not null,
  is_promoted boolean default false,
  promoted_label text default 'Reklama',
  status text default 'active' check (status in ('active', 'closed', 'hidden')),
  created_at timestamptz default now()
);

-- 7. TOUR BOOKINGS
create table if not exists public.tour_bookings (
  id uuid primary key default uuid_generate_v4(),
  tour_id uuid not null references public.tours(id) on delete cascade,
  user_id uuid not null references public.profiles(id) on delete cascade,
  seats int not null default 1 check (seats > 0),
  phone text not null,
  note text default '',
  created_at timestamptz default now(),
  unique (tour_id, user_id)
);

-- 8. LIKES, SAVES, VISITED, COMMENTS
create table if not exists public.likes (
  user_id uuid not null references public.profiles(id) on delete cascade,
  target_type text not null check (target_type in ('post', 'reel')),
  target_id uuid not null,
  created_at timestamptz default now(),
  primary key (user_id, target_type, target_id)
);

create table if not exists public.saved_destinations (
  user_id uuid not null references public.profiles(id) on delete cascade,
  destination_slug text not null,
  created_at timestamptz default now(),
  primary key (user_id, destination_slug)
);

create table if not exists public.visited_destinations (
  user_id uuid not null references public.profiles(id) on delete cascade,
  destination_slug text not null,
  created_at timestamptz default now(),
  primary key (user_id, destination_slug)
);

create table if not exists public.comments (
  id uuid primary key default uuid_generate_v4(),
  author_id uuid not null references public.profiles(id) on delete cascade,
  target_type text not null check (target_type in ('destination', 'reel', 'post', 'tour')),
  target_id text not null,
  body text not null,
  created_at timestamptz default now()
);

-- 9. COMMUNITY CHAT MESSAGES
create table if not exists public.chat_messages (
  id uuid primary key default uuid_generate_v4(),
  room_id text not null,
  author_id uuid not null references public.profiles(id) on delete cascade,
  body text not null,
  place_slug text,
  created_at timestamptz default now()
);

-- 10. REPORTS (Moderation)
create table if not exists public.reports (
  id uuid primary key default uuid_generate_v4(),
  reporter_id uuid references public.profiles(id) on delete set null,
  target_type text not null check (target_type in ('reel', 'post', 'comment', 'tour')),
  target_id text not null,
  target_preview text not null,
  reason text not null,
  status text default 'pending' check (status in ('pending', 'resolved', 'dismissed')),
  created_at timestamptz default now()
);

-- ENABLE RLS ON ALL TABLES
alter table public.profiles enable row level security;
alter table public.admin_roles enable row level security;
alter table public.destinations enable row level security;
alter table public.posts enable row level security;
alter table public.reels enable row level security;
alter table public.tours enable row level security;
alter table public.tour_bookings enable row level security;
alter table public.likes enable row level security;
alter table public.saved_destinations enable row level security;
alter table public.visited_destinations enable row level security;
alter table public.comments enable row level security;
alter table public.chat_messages enable row level security;
alter table public.reports enable row level security;

-- PUBLIC READ POLICIES
create policy "Public profiles read" on public.profiles for select using (true);
create policy "Users insert own profile" on public.profiles for insert with check (auth.uid() = id);
create policy "Users update own profile" on public.profiles for update using (auth.uid() = id);

create policy "Users read own admin role" on public.admin_roles for select using (auth.uid() = user_id);

create policy "Public destinations read" on public.destinations for select using (true);
create policy "Admins manage destinations" on public.destinations for all using (public.is_admin());

create policy "Public active posts read" on public.posts for select using (status = 'active' or auth.uid() = author_id or public.is_admin());
create policy "Auth users create posts" on public.posts for insert with check (auth.uid() = author_id);
create policy "Owners or admins edit posts" on public.posts for update using (auth.uid() = author_id or public.is_admin());
create policy "Owners or admins delete posts" on public.posts for delete using (auth.uid() = author_id or public.is_admin());

create policy "Public active reels read" on public.reels for select using (status = 'active' or auth.uid() = author_id or public.is_admin());
create policy "Auth users create reels" on public.reels for insert with check (auth.uid() = author_id);
create policy "Owners or admins delete reels" on public.reels for delete using (auth.uid() = author_id or public.is_admin());

create policy "Public active tours read" on public.tours for select using (status <> 'hidden' or auth.uid() = organizer_id or public.is_admin());
create policy "Auth users create tours" on public.tours for insert with check (auth.uid() = organizer_id);
create policy "Organizers or admins update tours" on public.tours for update using (auth.uid() = organizer_id or public.is_admin());
create policy "Organizers or admins delete tours" on public.tours for delete using (auth.uid() = organizer_id or public.is_admin());

create policy "Users see own bookings or organizers see tour bookings" on public.tour_bookings for select using (
  auth.uid() = user_id or exists (select 1 from public.tours t where t.id = tour_id and t.organizer_id = auth.uid())
);
create policy "Auth users book tours" on public.tour_bookings for insert with check (auth.uid() = user_id);

create policy "Public likes read" on public.likes for select using (true);
create policy "Users manage own likes" on public.likes for all using (auth.uid() = user_id);

create policy "Users manage own saves" on public.saved_destinations for all using (auth.uid() = user_id);
create policy "Users manage own visited" on public.visited_destinations for all using (auth.uid() = user_id);

create policy "Public comments read" on public.comments for select using (true);
create policy "Auth users comment" on public.comments for insert with check (auth.uid() = author_id);
create policy "Owners or admins delete comments" on public.comments for delete using (auth.uid() = author_id or public.is_admin());

create policy "Public chat read" on public.chat_messages for select using (true);
create policy "Auth users send chat" on public.chat_messages for insert with check (auth.uid() = author_id);

create policy "Auth users create reports" on public.reports for insert with check (auth.uid() = reporter_id);
create policy "Admins manage reports" on public.reports for all using (public.is_admin());

-- STORAGE BUCKET FOR REAL PHOTOS & VIDEOS
insert into storage.buckets (id, name, public)
values ('hava-media', 'hava-media', true)
on conflict (id) do nothing;

create policy "Public media read" on storage.objects for select using (bucket_id = 'hava-media');
create policy "Auth users upload own folder media" on storage.objects for insert with check (
  bucket_id = 'hava-media' and auth.role() = 'authenticated' and auth.uid()::text = (storage.foldername(name))[1]
);
create policy "Users delete own media" on storage.objects for delete using (
  bucket_id = 'hava-media' and auth.uid()::text = (storage.foldername(name))[1]
);

-- ATOMIC TOUR SEAT DECREMENT ON BOOKING
create or replace function public.handle_tour_booking_seats()
returns trigger
language plpgsql
security definer
as $$
declare
  available int;
begin
  select seats_left into available from public.tours where id = new.tour_id for update;
  if available is null or available < new.seats then
    raise exception 'Not enough seats remaining';
  end if;
  update public.tours set seats_left = seats_left - new.seats where id = new.tour_id;
  return new;
end;
$$;

drop trigger if exists on_tour_booking_created on public.tour_bookings;
create trigger on_tour_booking_created
  before insert on public.tour_bookings
  for each row execute procedure public.handle_tour_booking_seats();

-- ATOMIC LIKES COUNTER TRIGGER
create or replace function public.handle_likes_count()
returns trigger
language plpgsql
security definer
as $$
begin
  if tg_op = 'INSERT' then
    if new.target_type = 'post' then
      update public.posts set likes_count = likes_count + 1 where id = new.target_id;
    elsif new.target_type = 'reel' then
      update public.reels set likes_count = likes_count + 1 where id = new.target_id;
    end if;
    return new;
  elsif tg_op = 'DELETE' then
    if old.target_type = 'post' then
      update public.posts set likes_count = greatest(0, likes_count - 1) where id = old.target_id;
    elsif old.target_type = 'reel' then
      update public.reels set likes_count = greatest(0, likes_count - 1) where id = old.target_id;
    end if;
    return old;
  end if;
  return null;
end;
$$;

drop trigger if exists on_like_added on public.likes;
create trigger on_like_added
  after insert on public.likes
  for each row execute procedure public.handle_likes_count();

drop trigger if exists on_like_removed on public.likes;
create trigger on_like_removed
  after delete on public.likes
  for each row execute procedure public.handle_likes_count();

-- AUTO-CREATE PROFILE ON SIGNUP TRIGGER
create or replace function public.handle_new_user()
returns trigger
language plpgsql
security definer
as $$
begin
  insert into public.profiles (id, username, full_name, avatar_url)
  values (
    new.id,
    coalesce(new.raw_user_meta_data->>'username', split_part(new.email, '@', 1) || '_' || substr(new.id::text, 1, 4)),
    coalesce(new.raw_user_meta_data->>'full_name', split_part(new.email, '@', 1)),
    upper(left(coalesce(new.raw_user_meta_data->>'full_name', new.email), 2))
  )
  on conflict (id) do nothing;
  return new;
end;
$$;

drop trigger if exists on_auth_user_created on auth.users;
create trigger on_auth_user_created
  after insert on auth.users
  for each row execute procedure public.handle_new_user();
