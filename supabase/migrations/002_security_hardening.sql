-- SAYR Phase Security Hardening Migration (Idempotent)
-- Adds strict database-level content length & script-injection guards and media bucket MIME limits.

-- 1. Enforce strict bucket MIME types (no SVG/HTML/executables) and 50MB file limit
update storage.buckets
set
  file_size_limit = 52428800,
  allowed_mime_types = array['image/jpeg', 'image/png', 'image/webp', 'video/mp4', 'video/webm']
where id = 'hava-media';

-- 2. Database-level length & anti-XSS CHECK constraints (idempotent)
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
