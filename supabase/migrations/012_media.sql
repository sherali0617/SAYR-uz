begin;
alter table public.posts add column if not exists gallery_urls text[] not null default '{}'
  check (cardinality(gallery_urls) <= 5);

-- Public posts keep using hava-media. Private posts and stories never use public URLs.
insert into storage.buckets(id, name, public, file_size_limit, allowed_mime_types)
values ('sayr-restricted','sayr-restricted',false,52428800,
  array['image/jpeg','image/png','image/webp','video/mp4','video/webm'])
on conflict (id) do nothing;
do $$ begin
  if exists(select 1 from storage.buckets where id='sayr-restricted' and public) then
    raise exception 'Restricted media requires a private bucket';
  end if;
end $$;

create table public.sayr_media (
  id uuid primary key default gen_random_uuid(),
  author_id uuid not null default auth.uid() references public.profiles(id) on delete cascade,
  kind text not null check (kind in ('story','private')),
  object_path text not null unique,
  caption text not null check (char_length(caption) between 1 and 600),
  created_at timestamptz not null default now(),
  check (split_part(object_path,'/',1)=author_id::text)
);
create index sayr_media_recent on public.sayr_media(kind,created_at desc);
alter table public.sayr_media enable row level security;
revoke all on public.sayr_media from public, anon, authenticated;
grant select,delete on public.sayr_media to authenticated;
grant insert(kind,object_path,caption) on public.sayr_media to authenticated;
create policy media_view on public.sayr_media for select to authenticated using
  ((kind='private' and author_id=auth.uid()) or
   (kind='story' and created_at > now()-interval '24 hours'));
create policy media_create on public.sayr_media for insert to authenticated with check
  (author_id=auth.uid() and exists(select 1 from storage.objects o
    where o.bucket_id='sayr-restricted' and o.name=object_path));
create policy media_delete on public.sayr_media for delete to authenticated using (author_id=auth.uid());
create policy restricted_upload on storage.objects for insert to authenticated with check
  (bucket_id='sayr-restricted' and (storage.foldername(name))[1]=auth.uid()::text);
create policy restricted_read on storage.objects for select to authenticated using
  (bucket_id='sayr-restricted' and ((storage.foldername(name))[1]=auth.uid()::text or
    exists(select 1 from public.sayr_media m where m.object_path=name and m.kind='story'
      and m.created_at > now()-interval '24 hours')));
create policy restricted_remove on storage.objects for delete to authenticated using
  (bucket_id='sayr-restricted' and (storage.foldername(name))[1]=auth.uid()::text);
commit;
