-- =====================================================================
-- Лица на читателските профили (редакторът на аватари от Китариста)
--   face = { "kind": "built", "config": { skin, hair, … } }
--        | { "kind": "image", "src": "data:image/webp;base64,…" }   (≈256×256, до ~400 KB)
-- Браузърът проверява всяка стойност преди да я нарисува (src/components/avatar/avatar.js);
-- тук пазим само формата и размера.
-- =====================================================================

alter table public.reader_profiles
  add column if not exists face jsonb;

alter table public.reader_profiles drop constraint if exists reader_profiles_face_check;
alter table public.reader_profiles add constraint reader_profiles_face_check check (
  face is null or (
    jsonb_typeof(face) = 'object'
    and face ->> 'kind' in ('built', 'image')
    and octet_length(face::text) <= 420000
    and (face ->> 'kind' <> 'image' or face ->> 'src' ~ '^data:image/(png|jpeg|webp);base64,[A-Za-z0-9+/=]+$')
  )
);

grant insert (owner_id, name, avatar, color, face) on public.reader_profiles to authenticated;
grant update (name, avatar, color, face) on public.reader_profiles to authenticated;
