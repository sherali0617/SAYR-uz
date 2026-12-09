-- SAYR Social Follows ("Padpiska") Migration (Idempotent)
create table if not exists public.follows (
  follower_id uuid not null references public.profiles(id) on delete cascade,
  following_username text not null,
  created_at timestamptz default now(),
  primary key (follower_id, following_username)
);

grant select on public.follows to anon, authenticated;
grant insert, delete on public.follows to authenticated;

alter table public.follows enable row level security;

drop policy if exists "Public follows read" on public.follows;
create policy "Public follows read" on public.follows for select using (true);

drop policy if exists "Users manage own follows" on public.follows;
create policy "Users manage own follows" on public.follows
  for all using (auth.uid() = follower_id)
  with check (auth.uid() = follower_id);
