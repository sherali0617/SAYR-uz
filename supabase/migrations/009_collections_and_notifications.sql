-- SAYR Step 2: Persistent Collections ("Sayohat rejalari") & Notifications Migration (Idempotent)

-- 1. User Trip Collections
create table if not exists public.collections (
  id uuid primary key default gen_random_uuid(),
  user_id uuid not null references public.profiles(id) on delete cascade,
  title text not null,
  destination_slugs text[] not null default '{}',
  created_at timestamptz default now()
);

do $$
begin
  if not exists (select 1 from pg_constraint where conname = 'chk_collections_title_safe') then
    alter table public.collections
      add constraint chk_collections_title_safe
      check (char_length(trim(title)) between 1 and 80 and title !~* '<\s*script|javascript:|onerror\s*=');
  end if;
end $$;

create index if not exists idx_collections_user on public.collections (user_id, created_at desc);

grant select, insert, update, delete on public.collections to authenticated;
alter table public.collections enable row level security;

drop policy if exists "Users manage own collections" on public.collections;
create policy "Users manage own collections" on public.collections
  for all using (auth.uid() = user_id)
  with check (auth.uid() = user_id);

-- 2. Persistent Social & Activity Notifications
create table if not exists public.notifications (
  id uuid primary key default gen_random_uuid(),
  recipient_username text not null,
  actor_username text not null,
  actor_avatar text default '',
  type text not null check (type in ('like', 'comment', 'follow', 'follow_request', 'follow_accepted', 'invite', 'tour', 'booking')),
  text text not null,
  href text not null default '/',
  read boolean not null default false,
  created_at timestamptz default now()
);

do $$
begin
  if not exists (select 1 from pg_constraint where conname = 'chk_notifications_text_safe') then
    alter table public.notifications
      add constraint chk_notifications_text_safe
      check (char_length(trim(text)) between 1 and 240 and text !~* '<\s*script|javascript:|onerror\s*=');
  end if;
end $$;

create index if not exists idx_notifications_recipient on public.notifications (lower(recipient_username), created_at desc);

grant select, insert, update, delete on public.notifications to authenticated;
alter table public.notifications enable row level security;

drop policy if exists "Users read own notifications" on public.notifications;
create policy "Users read own notifications" on public.notifications
  for select using (
    exists (
      select 1 from public.profiles p
      where p.id = auth.uid()
        and lower(p.username) = lower(recipient_username)
    )
  );

drop policy if exists "Auth users send notifications as themselves" on public.notifications;
create policy "Auth users send notifications as themselves" on public.notifications
  for insert with check (
    exists (
      select 1 from public.profiles p
      where p.id = auth.uid()
        and lower(p.username) = lower(actor_username)
    )
  );

drop policy if exists "Users update own notifications" on public.notifications;
create policy "Users update own notifications" on public.notifications
  for update using (
    exists (
      select 1 from public.profiles p
      where p.id = auth.uid()
        and lower(p.username) = lower(recipient_username)
    )
  );

drop policy if exists "Users delete own notifications" on public.notifications;
create policy "Users delete own notifications" on public.notifications
  for delete using (
    exists (
      select 1 from public.profiles p
      where p.id = auth.uid()
        and lower(p.username) = lower(recipient_username)
    )
  );

notify pgrst, 'reload schema';
