-- =====================================================================
-- Game Book Hub – админ, настройки, „Общност“ за всички, родителско
-- съгласие, „Продължи оттам, където спря“ и статистика
--
-- След миграцията направи себе си админ (SQL Editor):
--   update public.profiles set is_admin = true
--   where id = (select id from auth.users where email = 'твоят@имейл.bg');
-- =====================================================================

-- ---------------------------------------------------------------------
-- 1. Настройки на сайта (сменят се от админ страницата)
-- ---------------------------------------------------------------------
create table if not exists public.app_settings (
  key        text primary key check (char_length(key) between 1 and 60),
  value      jsonb not null,
  updated_at timestamptz not null default now()
);
alter table public.app_settings enable row level security;
revoke all on public.app_settings from anon, authenticated;
grant select, insert, update, delete on public.app_settings to service_role;

-- „Общност“ е отворена за всички с профил, докато плащанията са изключени
insert into public.app_settings (key, value) values ('community_for_all', 'true'::jsonb)
on conflict (key) do nothing;

create or replace function public.setting_on(p_key text)
returns boolean
language sql
stable
security definer
set search_path = ''
as $$
  select coalesce((select value = 'true'::jsonb from public.app_settings where key = p_key), false);
$$;
revoke execute on function public.setting_on(text) from public, anon, authenticated;

-- Флаговете, които браузърът трябва да знае
create or replace function public.get_app_flags()
returns jsonb
language sql
stable
security definer
set search_path = ''
as $$
  select jsonb_build_object('community_for_all', public.setting_on('community_for_all'));
$$;
revoke execute on function public.get_app_flags() from public;
grant execute on function public.get_app_flags() to anon, authenticated;

-- ---------------------------------------------------------------------
-- 2. Админ
-- ---------------------------------------------------------------------
alter table public.profiles add column if not exists is_admin boolean not null default false;
-- браузърът НЕ може да променя is_admin (update е разрешен само за отделни колони)

create or replace function public.is_admin()
returns boolean
language sql
stable
security definer
set search_path = ''
as $$
  select coalesce((select p.is_admin from public.profiles p where p.id = (select auth.uid())), false);
$$;
revoke execute on function public.is_admin() from public, anon;
grant execute on function public.is_admin() to authenticated;

-- Настройки: админът ги чете и сменя
drop policy if exists "app_settings: admin" on public.app_settings;
create policy "app_settings: admin" on public.app_settings for all to authenticated
  using ((select public.is_admin())) with check ((select public.is_admin()));
grant select, insert, update on public.app_settings to authenticated;

-- Гласувания
drop policy if exists "polls: admin" on public.polls;
create policy "polls: admin" on public.polls for all to authenticated
  using ((select public.is_admin())) with check ((select public.is_admin()));
drop policy if exists "poll_options: admin" on public.poll_options;
create policy "poll_options: admin" on public.poll_options for all to authenticated
  using ((select public.is_admin())) with check ((select public.is_admin()));
grant insert, update, delete on public.polls, public.poll_options to authenticated;

-- Бета-чернови и отзиви
drop policy if exists "beta_drafts: admin" on public.beta_drafts;
create policy "beta_drafts: admin" on public.beta_drafts for all to authenticated
  using ((select public.is_admin())) with check ((select public.is_admin()));
grant select, insert, update, delete on public.beta_drafts to authenticated;
drop policy if exists "beta_feedback: admin" on public.beta_feedback;
create policy "beta_feedback: admin" on public.beta_feedback for select to authenticated
  using ((select public.is_admin()));
grant select on public.beta_feedback to authenticated;

-- Предложения за имена: админът вижда всички и сменя статуса
drop policy if exists "name_suggestions: admin read" on public.name_suggestions;
create policy "name_suggestions: admin read" on public.name_suggestions for select to authenticated
  using ((select public.is_admin()));
drop policy if exists "name_suggestions: admin update" on public.name_suggestions;
create policy "name_suggestions: admin update" on public.name_suggestions for update to authenticated
  using ((select public.is_admin())) with check ((select public.is_admin()));
grant update (status) on public.name_suggestions to authenticated;

-- Доклади за бъгове: админът ги чете и сменя статус/бележки
drop policy if exists "bug_reports: admin read" on public.bug_reports;
create policy "bug_reports: admin read" on public.bug_reports for select to authenticated
  using ((select public.is_admin()));
drop policy if exists "bug_reports: admin update" on public.bug_reports;
create policy "bug_reports: admin update" on public.bug_reports for update to authenticated
  using ((select public.is_admin())) with check ((select public.is_admin()));
grant select, update (status, notes) on public.bug_reports to authenticated;

-- ---------------------------------------------------------------------
-- 3. „Общност“: абонати – или всички с профил, ако е включено
-- ---------------------------------------------------------------------
create or replace function public.community_access(p_user uuid)
returns boolean
language sql
stable
security definer
set search_path = ''
as $$
  select p_user is not null and (public.setting_on('community_for_all') or public.has_all_access(p_user));
$$;
revoke execute on function public.community_access(uuid) from public, anon, authenticated;

create or replace function public.cast_vote(p_poll uuid, p_option uuid)
returns jsonb
language plpgsql
volatile
security definer
set search_path = ''
as $$
declare
  v_uid uuid := (select auth.uid());
begin
  if v_uid is null then raise exception using message = 'unauthorized', errcode = 'P0001'; end if;
  if not public.community_access(v_uid) then raise exception using message = 'subscription_required', errcode = 'P0001'; end if;
  if not exists (select 1 from public.polls where id = p_poll and opens_at <= now() and closes_at > now()) then
    raise exception using message = 'poll_closed', errcode = 'P0001';
  end if;
  if not exists (select 1 from public.poll_options where id = p_option and poll_id = p_poll) then
    raise exception using message = 'bad_request', errcode = 'P0001';
  end if;

  insert into public.poll_votes (poll_id, user_id, option_id) values (p_poll, v_uid, p_option)
  on conflict (poll_id, user_id) do update set option_id = excluded.option_id, created_at = now();

  return public.get_poll_results(p_poll);
end;
$$;

-- Админът вижда резултатите винаги (и преди да е гласувал)
create or replace function public.get_poll_results(p_poll uuid)
returns jsonb
language plpgsql
stable
security definer
set search_path = ''
as $$
declare
  v_uid    uuid := (select auth.uid());
  v_closed boolean;
  v_mine   uuid;
  v_admin  boolean := public.is_admin();
begin
  select closes_at <= now() into v_closed from public.polls where id = p_poll and (opens_at <= now() or v_admin);
  if v_closed is null then raise exception using message = 'not_found', errcode = 'P0001'; end if;
  select option_id into v_mine from public.poll_votes where poll_id = p_poll and user_id = v_uid;
  if v_mine is null and not v_closed and not v_admin then
    return jsonb_build_object('visible', false, 'my_option', null);
  end if;
  return jsonb_build_object(
    'visible', true,
    'my_option', v_mine,
    'total', (select count(*) from public.poll_votes where poll_id = p_poll),
    'options', (select coalesce(jsonb_agg(jsonb_build_object('id', o.id,
                 'votes', (select count(*) from public.poll_votes v where v.option_id = o.id)) order by o.sort_order), '[]'::jsonb)
                from public.poll_options o where o.poll_id = p_poll)
  );
end;
$$;

create or replace function public.suggest_name(p_book text, p_kind text, p_name text, p_note text default null)
returns jsonb
language plpgsql
volatile
security definer
set search_path = ''
as $$
declare
  v_uid  uuid := (select auth.uid());
  v_plan text;
  v_guar boolean := false;
  v_row  public.name_suggestions;
begin
  if v_uid is null then raise exception using message = 'unauthorized', errcode = 'P0001'; end if;
  if not public.community_access(v_uid) then raise exception using message = 'subscription_required', errcode = 'P0001'; end if;
  v_plan := public.plan_of(v_uid);
  if (select count(*) from public.name_suggestions where user_id = v_uid and created_at > now() - interval '30 days') >= 3 then
    raise exception using message = 'suggestion_limit', errcode = 'P0001';
  end if;
  -- гарантирано предложение: само годишен/доживотен план
  if v_plan in ('yearly', 'lifetime') and not exists (
    select 1 from public.name_suggestions where user_id = v_uid and guaranteed and created_at > now() - interval '365 days'
  ) then
    v_guar := true;
  end if;

  insert into public.name_suggestions (user_id, book_slug, kind, name, note, guaranteed)
  values (v_uid, nullif(p_book, ''), p_kind, trim(p_name), nullif(trim(coalesce(p_note, '')), ''), v_guar)
  returning * into v_row;

  return jsonb_build_object('id', v_row.id, 'guaranteed', v_row.guaranteed);
end;
$$;

create or replace function public.get_beta_drafts()
returns jsonb
language sql
stable
security definer
set search_path = ''
as $$
  select coalesce(jsonb_agg(jsonb_build_object(
    'id', d.id, 'book_slug', d.book_slug, 'title', d.title, 'title_en', d.title_en,
    'description', d.description, 'description_en', d.description_en,
    'closes_at', d.closes_at,
    'url', case when public.community_access((select auth.uid())) then d.url end,
    'my_feedback', (select jsonb_build_object('rating', f.rating, 'text', f.text)
                    from public.beta_feedback f where f.draft_id = d.id and f.user_id = (select auth.uid()))
  ) order by d.opens_at desc), '[]'::jsonb)
  from public.beta_drafts d
  where d.opens_at <= now() and (d.closes_at is null or d.closes_at > now());
$$;

create or replace function public.send_beta_feedback(p_draft uuid, p_rating int, p_text text)
returns void
language plpgsql
volatile
security definer
set search_path = ''
as $$
declare
  v_uid uuid := (select auth.uid());
begin
  if v_uid is null then raise exception using message = 'unauthorized', errcode = 'P0001'; end if;
  if not public.community_access(v_uid) then raise exception using message = 'subscription_required', errcode = 'P0001'; end if;
  if not exists (select 1 from public.beta_drafts where id = p_draft and opens_at <= now()
                 and (closes_at is null or closes_at > now())) then
    raise exception using message = 'not_found', errcode = 'P0001';
  end if;
  insert into public.beta_feedback (draft_id, user_id, rating, text)
  values (p_draft, v_uid, p_rating, trim(p_text))
  on conflict (draft_id, user_id) do update set rating = excluded.rating, text = excluded.text, created_at = now();
end;
$$;

revoke execute on function public.cast_vote(uuid, uuid), public.get_poll_results(uuid),
  public.suggest_name(text, text, text, text), public.get_beta_drafts(), public.send_beta_feedback(uuid, int, text)
  from public, anon;
grant execute on function public.cast_vote(uuid, uuid), public.get_poll_results(uuid),
  public.suggest_name(text, text, text, text), public.get_beta_drafts(), public.send_beta_feedback(uuid, int, text)
  to authenticated;

-- ---------------------------------------------------------------------
-- 4. Родителско съгласие за детски профили
-- ---------------------------------------------------------------------
alter table public.reader_profiles add column if not exists parent_consent_at timestamptz;
grant insert (owner_id, name, avatar, color, face, parent_consent_at) on public.reader_profiles to authenticated;

-- Нов детски профил само със съгласие; времето го слага сървърът
create or replace function public.reader_profiles_consent()
returns trigger
language plpgsql
security definer
set search_path = ''
as $$
begin
  if new.is_owner then
    return new;
  end if;
  if new.parent_consent_at is null then
    raise exception using message = 'parent_consent_required', errcode = 'P0001';
  end if;
  new.parent_consent_at := now();
  return new;
end;
$$;
revoke execute on function public.reader_profiles_consent() from public, anon, authenticated;

drop trigger if exists reader_profiles_consent on public.reader_profiles;
create trigger reader_profiles_consent
  before insert on public.reader_profiles
  for each row execute function public.reader_profiles_consent();

-- ---------------------------------------------------------------------
-- 5. „Продължи оттам, където спря“
-- ---------------------------------------------------------------------
create or replace function public.get_continue()
returns jsonb
language sql
stable
security definer
set search_path = ''
as $$
  select coalesce(jsonb_agg(x order by x.updated_at desc), '[]'::jsonb)
  from (
    select distinct on (bp.profile_id, bp.book_slug)
      bp.profile_id, bp.book_slug, bp.updated_at,
      (select e.ref from public.play_events e
        where e.profile_id = bp.profile_id and e.book_slug = bp.book_slug and e.kind = 'chapter'
        order by e.created_at desc limit 1) as chapter
    from public.book_progress bp
    join public.reader_profiles r on r.id = bp.profile_id
    where r.owner_id = (select auth.uid())
    order by bp.profile_id, bp.book_slug, bp.updated_at desc
  ) x;
$$;
revoke execute on function public.get_continue() from public, anon;
grant execute on function public.get_continue() to authenticated;

-- ---------------------------------------------------------------------
-- 6. Статистика за админа
-- ---------------------------------------------------------------------
create or replace function public.admin_stats(p_days int default 30)
returns jsonb
language plpgsql
stable
security definer
set search_path = ''
as $$
declare
  v_days  int := least(greatest(coalesce(p_days, 30), 1), 365);
  v_since timestamptz := now() - make_interval(days => v_days);
begin
  if not public.is_admin() then raise exception using message = 'forbidden', errcode = 'P0001'; end if;

  return jsonb_build_object(
    'days', v_days,
    'users', (select count(*) from public.profiles),
    'new_users', (select count(*) from public.profiles where created_at >= v_since),
    'reader_profiles', (select count(*) from public.reader_profiles),
    'active_readers', (select count(distinct profile_id) from public.play_events where created_at >= v_since),
    'minutes', (select count(*) from public.play_events where kind = 'heartbeat' and created_at >= v_since),
    'completions', (select count(*) from public.book_completions where completed_at >= v_since),
    'open_bugs', (select count(*) from public.bug_reports where status in ('new', 'seen', 'in_progress')),
    'new_suggestions', (select count(*) from public.name_suggestions where status = 'new'),
    'books', coalesce((
      select jsonb_agg(jsonb_build_object('slug', b.slug, 'title', b.title,
        'readers', (select count(distinct e.profile_id) from public.play_events e where e.book_slug = b.slug and e.created_at >= v_since),
        'minutes', (select count(*) from public.play_events e where e.book_slug = b.slug and e.kind = 'heartbeat' and e.created_at >= v_since),
        'completions', (select count(*) from public.book_completions c where c.book_slug = b.slug and c.completed_at >= v_since)
      ) order by b.sort_order)
      from public.books b where b.is_published
    ), '[]'::jsonb),
    'by_day', coalesce((
      select jsonb_agg(jsonb_build_object('day', d, 'readers', r, 'minutes', m) order by d) from (
        select date_trunc('day', created_at)::date as d,
               count(distinct profile_id) as r,
               count(*) filter (where kind = 'heartbeat') as m
        from public.play_events
        where created_at >= v_since
        group by 1
      ) t
    ), '[]'::jsonb),
    'signups_by_day', coalesce((
      select jsonb_agg(jsonb_build_object('day', d, 'n', n) order by d) from (
        select date_trunc('day', created_at)::date as d, count(*) as n
        from public.profiles where created_at >= v_since group by 1
      ) t
    ), '[]'::jsonb)
  );
end;
$$;
revoke execute on function public.admin_stats(int) from public, anon;
grant execute on function public.admin_stats(int) to authenticated;
