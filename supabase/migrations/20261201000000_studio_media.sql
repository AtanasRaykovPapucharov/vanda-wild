-- =====================================================================
-- Game Book Studio – картинки: корица и фон на книгата-игра
--
-- Bucket „studio-media“ (публично четене – читателите трябва да виждат корицата
-- и фона на публикуваните книги). Файлове: <owner_id>/<story_id>/<вид>-<време>.webp
-- Качва, сменя и трие само собственикът, и то ако има достъп до Studio.
-- Картинките се свиват в браузъра преди качване (webp, ≤ 2400 px).
-- =====================================================================

insert into storage.buckets (id, name, public, file_size_limit, allowed_mime_types)
values ('studio-media', 'studio-media', true, 3145728, array['image/webp', 'image/jpeg', 'image/png'])
on conflict (id) do update
  set public = excluded.public,
      file_size_limit = excluded.file_size_limit,
      allowed_mime_types = excluded.allowed_mime_types;

drop policy if exists "studio-media: own read" on storage.objects;
create policy "studio-media: own read" on storage.objects for select to authenticated
  using (bucket_id = 'studio-media' and (storage.foldername(name))[1] = (select auth.uid())::text);

drop policy if exists "studio-media: own insert" on storage.objects;
create policy "studio-media: own insert" on storage.objects for insert to authenticated
  with check (bucket_id = 'studio-media' and (storage.foldername(name))[1] = (select auth.uid())::text and public.studio_access());

drop policy if exists "studio-media: own update" on storage.objects;
create policy "studio-media: own update" on storage.objects for update to authenticated
  using (bucket_id = 'studio-media' and (storage.foldername(name))[1] = (select auth.uid())::text)
  with check (bucket_id = 'studio-media' and (storage.foldername(name))[1] = (select auth.uid())::text and public.studio_access());

drop policy if exists "studio-media: own delete" on storage.objects;
create policy "studio-media: own delete" on storage.objects for delete to authenticated
  using (bucket_id = 'studio-media' and (storage.foldername(name))[1] = (select auth.uid())::text);
