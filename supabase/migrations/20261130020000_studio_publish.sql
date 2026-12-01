-- =====================================================================
-- Game Book Studio – публикуване, четене от всички, прогрес и статистика
--
--   Видимост:  private – само авторът
--              link    – всеки влязъл с линка (без одобрение)
--              public  – и в Библиотеката (след одобрение от admin; admin се одобрява сам)
--   Читателите виждат ПУБЛИКУВАНОТО копие (published_data). Промените в редактора
--   стават видими чак след „Публикувай промените“.
--   Прогресът на читателите е в story_progress; авторът вижда само обобщена статистика.
-- =====================================================================

alter table public.stories add column if not exists published_data jsonb check (published_data is null or pg_column_size(published_data) <= 600000);
alter table public.stories add column if not exists published_at timestamptz;
alter table public.stories add column if not exists review_status text not null default 'none'
  check (review_status in ('none', 'pending', 'approved', 'rejected'));
alter table public.stories add column if not exists review_note text check (review_note is null or char_length(review_note) <= 500);

-- видимостта се сменя само през publish_story() (заради одобрението)
revoke update (visibility) on public.stories from authenticated;

create index if not exists stories_public_idx on public.stories (published_at desc) where visibility = 'public' and review_status = 'approved';

-- ---------- може ли текущият потребител да пише в Studio ----------
-- (засега само admin; когато Studio се отвори за всички – само тук)
create or replace function public.studio_access()
returns boolean
language sql
stable
security definer
set search_path = ''
as $$
  select public.is_admin()
$$;
grant execute on function public.studio_access() to authenticated;

-- ---------- публикуване ----------
create or replace function public.publish_story(p_id uuid, p_visibility text)
returns jsonb
language plpgsql
security definer
set search_path = ''
as $$
declare
  v_row public.stories;
begin
  if p_visibility not in ('private', 'link', 'public') then raise exception using message = 'bad_visibility', errcode = 'P0001'; end if;
  select * into v_row from public.stories where id = p_id and owner_id = auth.uid();
  if not found or not public.studio_access() then raise exception using message = 'forbidden', errcode = 'P0001'; end if;

  if p_visibility = 'private' then
    update public.stories
       set visibility = 'private', published_data = null, published_at = null, review_status = 'none', review_note = null
     where id = p_id
     returning * into v_row;
  else
    update public.stories
       set visibility = p_visibility,
           published_data = data,
           published_at = now(),
           review_status = case when p_visibility = 'public' then (case when public.is_admin() then 'approved' else 'pending' end) else 'none' end,
           review_note = null
     where id = p_id
     returning * into v_row;
  end if;

  return jsonb_build_object('visibility', v_row.visibility, 'review_status', v_row.review_status,
                            'published_at', v_row.published_at, 'updated_at', v_row.updated_at);
end;
$$;
revoke execute on function public.publish_story(uuid, text) from public, anon;
grant execute on function public.publish_story(uuid, text) to authenticated;

-- ---------- четене ----------
-- авторът (p_draft) вижда черновата; всички влезли – публикуваното копие (link / public)
create or replace function public.get_story_for_reading(p_id uuid, p_draft boolean default false)
returns jsonb
language plpgsql
stable
security definer
set search_path = ''
as $$
declare
  v_row   public.stories;
  v_owner boolean;
  v_draft boolean;
begin
  select * into v_row from public.stories where id = p_id;
  if not found then return null; end if;
  v_owner := v_row.owner_id = auth.uid();
  v_draft := v_owner and (p_draft or v_row.published_data is null);
  if not v_draft and not (v_row.visibility in ('link', 'public') and v_row.published_data is not null) then
    return null;
  end if;
  return jsonb_build_object(
    'id', v_row.id,
    'data', case when v_draft then v_row.data else v_row.published_data end,
    'draft', v_draft,
    'is_owner', v_owner,
    'visibility', v_row.visibility,
    'published_at', v_row.published_at,
    'author', coalesce((select nullif(trim(p.full_name), '') from public.profiles p where p.id = v_row.owner_id), '')
  );
end;
$$;
revoke execute on function public.get_story_for_reading(uuid, boolean) from public, anon;
grant execute on function public.get_story_for_reading(uuid, boolean) to authenticated;

-- ---------- Библиотеката: одобрените публични книги-игри (виждат се и от гости) ----------
create or replace function public.list_public_stories()
returns jsonb
language sql
stable
security definer
set search_path = ''
as $$
  select coalesce(jsonb_agg(jsonb_build_object(
           'id', s.id,
           'title', s.published_data -> 'title',
           'subtitle', s.published_data -> 'subtitle',
           'description', s.published_data -> 'description',
           'cover', s.published_data -> 'cover',
           'langs', s.published_data -> 'langs',
           'chapters', jsonb_array_length(coalesce(s.published_data -> 'chapters', '[]'::jsonb)),
           'parts', (select count(*) from jsonb_object_keys(coalesce(s.published_data -> 'parts', '{}'::jsonb))),
           'author', coalesce((select nullif(trim(p.full_name), '') from public.profiles p where p.id = s.owner_id), ''),
           'published_at', s.published_at
         ) order by s.published_at desc), '[]'::jsonb)
  from public.stories s
  where s.visibility = 'public' and s.review_status = 'approved' and s.published_data is not null
$$;
grant execute on function public.list_public_stories() to anon, authenticated;

-- ---------- прогрес на читателите ----------
create table if not exists public.story_progress (
  user_id     uuid not null references auth.users (id) on delete cascade,
  story_id    uuid not null references public.stories (id) on delete cascade,
  state       jsonb not null default '{}'::jsonb check (pg_column_size(state) <= 65536),
  endings     text[] not null default '{}',
  finished_at timestamptz,
  updated_at  timestamptz not null default now(),
  primary key (user_id, story_id)
);
create index if not exists story_progress_story_idx on public.story_progress (story_id);

alter table public.story_progress enable row level security;
revoke all on public.story_progress from anon, authenticated;
grant select on public.story_progress to authenticated;
grant all on public.story_progress to service_role;
drop policy if exists "story_progress: own" on public.story_progress;
create policy "story_progress: own" on public.story_progress for select to authenticated using (user_id = (select auth.uid()));

create or replace function public.save_story_progress(p_story uuid, p_state jsonb, p_ending text default null)
returns jsonb
language plpgsql
security definer
set search_path = ''
as $$
declare
  v_uid uuid := auth.uid();
  v_row public.story_progress;
begin
  if v_uid is null then raise exception using message = 'not_authenticated', errcode = 'P0001'; end if;
  if public.get_story_for_reading(p_story, false) is null then raise exception using message = 'not_found', errcode = 'P0001'; end if;
  if p_ending is not null and char_length(p_ending) > 80 then raise exception using message = 'bad_ending', errcode = 'P0001'; end if;

  insert into public.story_progress as sp (user_id, story_id, state, endings, finished_at)
  values (v_uid, p_story, coalesce(p_state, '{}'::jsonb),
          case when p_ending is null then '{}' else array[p_ending] end,
          case when p_ending is null then null else now() end)
  on conflict (user_id, story_id) do update
     set state = coalesce(excluded.state, sp.state),
         endings = case when p_ending is null or p_ending = any (sp.endings) then sp.endings
                        else (sp.endings || p_ending)[greatest(1, cardinality(sp.endings) - 98):] end,
         finished_at = coalesce(sp.finished_at, excluded.finished_at),
         updated_at = now()
  returning * into v_row;
  return jsonb_build_object('endings', to_jsonb(v_row.endings));
end;
$$;
revoke execute on function public.save_story_progress(uuid, jsonb, text) from public, anon;
grant execute on function public.save_story_progress(uuid, jsonb, text) to authenticated;

-- ---------- статистика за автора (само обобщена, без имена) ----------
create or replace function public.story_stats(p_story uuid)
returns jsonb
language plpgsql
stable
security definer
set search_path = ''
as $$
begin
  if not exists (select 1 from public.stories where id = p_story and (owner_id = auth.uid() or public.is_admin())) then
    raise exception using message = 'forbidden', errcode = 'P0001';
  end if;
  return jsonb_build_object(
    'readers',   (select count(*) from public.story_progress where story_id = p_story and user_id <> auth.uid()),
    'finished',  (select count(*) from public.story_progress where story_id = p_story and user_id <> auth.uid() and finished_at is not null),
    'active7',   (select count(*) from public.story_progress where story_id = p_story and user_id <> auth.uid() and updated_at > now() - interval '7 days'),
    'endings',   coalesce((select jsonb_object_agg(e, n) from (
                   select e, count(*) as n from public.story_progress, unnest(endings) as e
                   where story_id = p_story and user_id <> auth.uid() group by e) t), '{}'::jsonb),
    'avg_parts', coalesce((select round(avg(jsonb_array_length(coalesce(state -> 'visited', '[]'::jsonb))), 1)
                   from public.story_progress where story_id = p_story and user_id <> auth.uid()), 0)
  );
end;
$$;
revoke execute on function public.story_stats(uuid) from public, anon;
grant execute on function public.story_stats(uuid) to authenticated;

-- ---------- одобрение от admin ----------
create or replace function public.admin_story_reviews()
returns jsonb
language plpgsql
stable
security definer
set search_path = ''
as $$
begin
  if not public.is_admin() then raise exception using message = 'forbidden', errcode = 'P0001'; end if;
  return coalesce((
    select jsonb_agg(jsonb_build_object(
             'id', s.id, 'title', s.title, 'subtitle', s.subtitle, 'cover', s.published_data -> 'cover',
             'visibility', s.visibility, 'review_status', s.review_status, 'review_note', s.review_note,
             'published_at', s.published_at,
             'parts', (select count(*) from jsonb_object_keys(coalesce(s.published_data -> 'parts', '{}'::jsonb))),
             'author', coalesce(nullif(trim(p.full_name), ''), p.email, ''),
             'readers', (select count(*) from public.story_progress sp where sp.story_id = s.id)
           ) order by (s.review_status = 'pending') desc, s.published_at desc)
    from public.stories s
    left join public.profiles p on p.id = s.owner_id
    where s.published_data is not null and s.visibility in ('link', 'public')
  ), '[]'::jsonb);
end;
$$;
revoke execute on function public.admin_story_reviews() from public, anon;
grant execute on function public.admin_story_reviews() to authenticated;

create or replace function public.admin_review_story(p_id uuid, p_status text, p_note text default null)
returns void
language plpgsql
security definer
set search_path = ''
as $$
begin
  if not public.is_admin() then raise exception using message = 'forbidden', errcode = 'P0001'; end if;
  if p_status not in ('approved', 'rejected', 'pending') then raise exception using message = 'bad_status', errcode = 'P0001'; end if;
  update public.stories
     set review_status = p_status,
         review_note = nullif(trim(coalesce(p_note, '')), ''),
         -- отказана публична книга остава достъпна само с линк
         visibility = case when p_status = 'rejected' then 'link' else visibility end
   where id = p_id and published_data is not null;
end;
$$;
revoke execute on function public.admin_review_story(uuid, text, text) from public, anon;
grant execute on function public.admin_review_story(uuid, text, text) to authenticated;

-- updated_at = последна промяна на СЪДЪРЖАНИЕТО (не на публикуването/одобрението),
-- за да се вижда кога има „непубликувани промени“ (updated_at > published_at)
create or replace function public.stories_touch()
returns trigger
language plpgsql
set search_path = ''
as $$
begin
  if new.data is distinct from old.data or new.title is distinct from old.title or new.subtitle is distinct from old.subtitle then
    new.updated_at := now();
  else
    new.updated_at := old.updated_at;
  end if;
  return new;
end;
$$;
