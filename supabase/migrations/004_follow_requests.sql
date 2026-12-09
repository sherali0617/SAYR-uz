-- SAYR Follow Requests ("Obuna so'rovlari: pending -> accepted") Migration (Idempotent)
alter table public.follows
  add column if not exists status text not null default 'accepted';

do $$
begin
  if not exists (select 1 from pg_constraint where conname = 'chk_follows_status') then
    alter table public.follows
      add constraint chk_follows_status check (status in ('pending', 'accepted'));
  end if;
end $$;

grant update on public.follows to authenticated;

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
