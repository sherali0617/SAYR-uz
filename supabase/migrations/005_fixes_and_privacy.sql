-- SAYR Unified Fixes & Privacy Migration (Idempotent)
-- Run in Supabase Dashboard -> SQL Editor

-- 1. Ensure follows table & status column exist (eliminates 404 PGRST205)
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

-- 2. Ensure public profiles are readable so all users see post/reel authors + account_type
alter table public.profiles
  add column if not exists account_type text default 'traveler';

drop policy if exists "Public profiles read" on public.profiles;
create policy "Public profiles read" on public.profiles for select using (true);

-- 3. Atomic comments_count trigger for posts & reels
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

-- 4. Lock down Private DMs (dm:u1:u2) while keeping public group rooms readable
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
