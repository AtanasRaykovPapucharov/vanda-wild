-- =====================================================================
-- Admin: таблици „Потребители“ (акаунти) и „Профили“ (читателски профили)
-- Само за четене; само за администратори (public.is_admin()).
-- Търсене, сортиране и страници – на сървъра, за да работи и с хиляди потребители.
-- =====================================================================

-- ---------- потребители ----------
create or replace function public.admin_users(
  p_search text default null,
  p_sort   text default 'created_at',
  p_desc   boolean default true,
  p_limit  int default 25,
  p_offset int default 0
)
returns jsonb
language plpgsql
stable
security definer
set search_path = ''
as $$
declare
  v_q      text := nullif(trim(coalesce(p_search, '')), '');
  v_limit  int := least(greatest(coalesce(p_limit, 25), 1), 200);
  v_offset int := greatest(coalesce(p_offset, 0), 0);
  v_sort   text := case when p_sort in ('created_at', 'last_sign_in_at', 'email', 'name', 'readers', 'minutes', 'last_played', 'stories')
                        then p_sort else 'created_at' end;
  v_total  int;
  v_rows   jsonb;
begin
  if not public.is_admin() then raise exception using message = 'forbidden', errcode = 'P0001'; end if;

  with base as (
    select
      u.id,
      coalesce(p.email, u.email)                    as email,
      p.full_name                                   as name,
      u.created_at,
      u.last_sign_in_at,
      u.email_confirmed_at is not null              as confirmed,
      coalesce(p.is_admin, false)                   as is_admin,
      (select count(*) from public.reader_profiles r where r.owner_id = u.id)::int as readers,
      (select count(*) from public.stories s where s.owner_id = u.id)::int         as stories,
      (select count(*) from public.play_events e join public.reader_profiles r on r.id = e.profile_id
        where r.owner_id = u.id and e.kind = 'heartbeat')::int                    as minutes,
      (select max(e.created_at) from public.play_events e join public.reader_profiles r on r.id = e.profile_id
        where r.owner_id = u.id)                                                  as last_played
    from auth.users u
    left join public.profiles p on p.id = u.id
    where v_q is null
       or coalesce(p.email, u.email) ilike '%' || v_q || '%'
       or coalesce(p.full_name, '') ilike '%' || v_q || '%'
  )
  select
    (select count(*) from base),
    coalesce(jsonb_agg(to_jsonb(t) - 'ord' order by t.ord), '[]'::jsonb)
  into v_total, v_rows
  from (
    select b.*,
           -- достъп: доживотен / абонамент / книги / безплатно
           (select case
                     when (a ->> 'all_access_source') = 'lifetime' then 'lifetime'
                     when (a ->> 'all_access_source') = 'subscription' then coalesce(a ->> 'plan', 'subscription')
                     when jsonb_array_length(a -> 'books') > 0 then 'books'
                     else 'free' end
              from public.access_for_user(b.id) a) as access,
           row_number() over (order by
             case when not p_desc then case v_sort
               when 'email' then lower(b.email) when 'name' then lower(coalesce(b.name, '')) end end asc nulls last,
             case when p_desc then case v_sort
               when 'email' then lower(b.email) when 'name' then lower(coalesce(b.name, '')) end end desc nulls last,
             case when not p_desc then case v_sort
               when 'created_at' then b.created_at when 'last_sign_in_at' then b.last_sign_in_at when 'last_played' then b.last_played end end asc nulls last,
             case when p_desc then case v_sort
               when 'created_at' then b.created_at when 'last_sign_in_at' then b.last_sign_in_at when 'last_played' then b.last_played end end desc nulls last,
             case when not p_desc then case v_sort
               when 'readers' then b.readers when 'minutes' then b.minutes when 'stories' then b.stories end end asc nulls last,
             case when p_desc then case v_sort
               when 'readers' then b.readers when 'minutes' then b.minutes when 'stories' then b.stories end end desc nulls last,
             b.created_at desc) as ord
    from base b
    order by ord
    limit v_limit offset v_offset
  ) t;

  return jsonb_build_object('total', v_total, 'rows', v_rows);
end;
$$;

revoke execute on function public.admin_users(text, text, boolean, int, int) from public, anon;
grant execute on function public.admin_users(text, text, boolean, int, int) to authenticated;

-- ---------- читателски профили ----------
create or replace function public.admin_reader_profiles(
  p_search text default null,
  p_sort   text default 'created_at',
  p_desc   boolean default true,
  p_limit  int default 25,
  p_offset int default 0
)
returns jsonb
language plpgsql
stable
security definer
set search_path = ''
as $$
declare
  v_q      text := nullif(trim(coalesce(p_search, '')), '');
  v_limit  int := least(greatest(coalesce(p_limit, 25), 1), 200);
  v_offset int := greatest(coalesce(p_offset, 0), 0);
  v_sort   text := case when p_sort in ('created_at', 'name', 'owner_email', 'books', 'completions', 'minutes', 'last_played')
                        then p_sort else 'created_at' end;
  v_total  int;
  v_rows   jsonb;
begin
  if not public.is_admin() then raise exception using message = 'forbidden', errcode = 'P0001'; end if;

  with base as (
    select
      r.id, r.name, r.avatar, r.color, r.face, r.is_owner, r.created_at, r.parent_consent_at,
      r.owner_id,
      coalesce(p.email, u.email) as owner_email,
      p.full_name                as owner_name,
      (select count(*) from public.book_progress bp where bp.profile_id = r.id)::int                       as books,
      (select count(*) from public.book_completions c where c.profile_id = r.id)::int                       as completions,
      (select count(*) from public.play_events e where e.profile_id = r.id and e.kind = 'heartbeat')::int   as minutes,
      (select max(e.created_at) from public.play_events e where e.profile_id = r.id)                        as last_played
    from public.reader_profiles r
    join auth.users u on u.id = r.owner_id
    left join public.profiles p on p.id = r.owner_id
    where v_q is null
       or r.name ilike '%' || v_q || '%'
       or coalesce(p.email, u.email) ilike '%' || v_q || '%'
       or coalesce(p.full_name, '') ilike '%' || v_q || '%'
  )
  select
    (select count(*) from base),
    coalesce(jsonb_agg(to_jsonb(t) - 'ord' order by t.ord), '[]'::jsonb)
  into v_total, v_rows
  from (
    select b.*,
           row_number() over (order by
             case when not p_desc then case v_sort
               when 'name' then lower(b.name) when 'owner_email' then lower(b.owner_email) end end asc nulls last,
             case when p_desc then case v_sort
               when 'name' then lower(b.name) when 'owner_email' then lower(b.owner_email) end end desc nulls last,
             case when not p_desc then case v_sort
               when 'created_at' then b.created_at when 'last_played' then b.last_played end end asc nulls last,
             case when p_desc then case v_sort
               when 'created_at' then b.created_at when 'last_played' then b.last_played end end desc nulls last,
             case when not p_desc then case v_sort
               when 'books' then b.books when 'completions' then b.completions when 'minutes' then b.minutes end end asc nulls last,
             case when p_desc then case v_sort
               when 'books' then b.books when 'completions' then b.completions when 'minutes' then b.minutes end end desc nulls last,
             b.created_at desc) as ord
    from base b
    order by ord
    limit v_limit offset v_offset
  ) t;

  return jsonb_build_object('total', v_total, 'rows', v_rows);
end;
$$;

revoke execute on function public.admin_reader_profiles(text, text, boolean, int, int) from public, anon;
grant execute on function public.admin_reader_profiles(text, text, boolean, int, int) to authenticated;
