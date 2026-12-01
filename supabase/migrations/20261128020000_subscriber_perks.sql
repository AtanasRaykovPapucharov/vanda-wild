-- =====================================================================
-- Game Book Hub – бонуси за абонатите
--
--   Книги         : тайни книги (tier='subscriber'), ранен достъп (early_access_until),
--                   сертификат (has_certificate)
--   Профили       : до 5 читателски профила при абонамент (ти + до 4 деца), 1 без абонамент
--   Прогрес       : book_progress – запис в облака (пише само gbh-api)
--   Колекция      : book_endings (каталог) + found_endings, book_completions (сертификати)
--   Отчет         : play_events (минути, задачи, глави) → get_profile_report()
--   Общност       : polls / poll_options / poll_votes, name_suggestions, beta_drafts / beta_feedback
--   Благодарности : profiles.credits_opt_in / credits_name → get_credits()
--   Доживотен     : reward_shipments (адрес за стикер/отметка), значка „Основател“
--
-- Браузърът чете само своите данни; записите, които дават предимство (гласуване,
-- предложения, бета), минават през функции, които проверяват абонамента.
-- =====================================================================

-- ---------------------------------------------------------------------
-- 0. Помощни функции
-- ---------------------------------------------------------------------
create or replace function public.has_all_access(p_user uuid)
returns boolean
language sql
stable
security definer
set search_path = ''
as $$
  select coalesce((public.access_for_user(p_user) ->> 'all_access')::boolean, false);
$$;

create or replace function public.plan_of(p_user uuid)
returns text
language sql
stable
security definer
set search_path = ''
as $$
  -- 'lifetime' | 'yearly' | 'monthly' | null
  select case
    when a ->> 'all_access_source' = 'lifetime' then 'lifetime'
    when (a ->> 'all_access')::boolean then coalesce(a ->> 'plan', 'monthly')
  end
  from (select public.access_for_user(p_user) as a) x;
$$;

create or replace function public.is_my_lifetime()
returns boolean
language sql
stable
security definer
set search_path = ''
as $$
  select public.plan_of((select auth.uid())) = 'lifetime';
$$;

revoke execute on function public.has_all_access(uuid) from public, anon, authenticated;
revoke execute on function public.plan_of(uuid) from public, anon, authenticated;
grant execute on function public.has_all_access(uuid), public.plan_of(uuid) to service_role;
revoke execute on function public.is_my_lifetime() from public, anon;
grant execute on function public.is_my_lifetime() to authenticated;

-- ---------------------------------------------------------------------
-- 1. Книги: тайни, ранен достъп, сертификат
-- ---------------------------------------------------------------------
alter table public.books
  add column if not exists tier text not null default 'public' check (tier in ('public', 'subscriber')),
  add column if not exists early_access_until timestamptz,
  add column if not exists has_certificate boolean not null default false;

update public.books set has_certificate = true where slug = 'scischool';

-- Адресът на тайните книги и книгите в ранен достъп не трябва да стига до браузъра:
-- браузърът чете каталога през изгледа books_catalog (адресът е null за тях).
revoke select on public.books from anon, authenticated;

create or replace view public.books_catalog as
select
  b.slug, b.art, b.title, b.title_en, b.subtitle, b.subtitle_en, b.description, b.description_en,
  b.cover_url, b.accent_color, b.tags, b.tags_en, b.age_label, b.sort_order,
  b.tier, b.early_access_until, b.has_certificate,
  (b.tier = 'subscriber' or coalesce(b.early_access_until > now(), false)) as exclusive,
  case when b.tier = 'public' and coalesce(b.early_access_until <= now(), true) then b.url end as url
from public.books b
where b.is_published;

grant select on public.books_catalog to anon, authenticated, service_role;

-- Достъп до книга (заменя версията с 2 параметъра)
drop function if exists public.book_access_for_user(uuid, text);

create or replace function public.book_access_for_user(p_user uuid, p_slug text, p_free_tier boolean default false)
returns jsonb
language plpgsql
stable
security definer
set search_path = ''
as $$
declare
  v_access    jsonb := public.access_for_user(p_user);
  v_book      jsonb;
  v_exclusive boolean;
begin
  select (b.tier = 'subscriber' or coalesce(b.early_access_until > now(), false))
    into v_exclusive
  from public.books b where b.slug = p_slug and b.is_published;
  if v_exclusive is null then
    return jsonb_build_object('has_access', false, 'reason', 'not_found');
  end if;

  if (v_access ->> 'all_access')::boolean then
    return jsonb_build_object('has_access', true,
                              'until', v_access -> 'all_access_until',
                              'source', v_access ->> 'all_access_source',
                              'subscriber', true);
  end if;

  select b into v_book from jsonb_array_elements(v_access -> 'books') b where b ->> 'slug' = p_slug limit 1;
  if v_book is not null then
    return jsonb_build_object('has_access', true, 'until', v_book -> 'expires_at',
                              'source', v_book ->> 'source', 'subscriber', false);
  end if;

  if v_exclusive then
    return jsonb_build_object('has_access', false, 'reason', 'subscription_required');
  end if;

  if p_free_tier then
    return jsonb_build_object('has_access', true, 'until', null, 'source', 'freeTier', 'subscriber', false);
  end if;

  return jsonb_build_object('has_access', false, 'reason', 'no_access',
                            'free_available', (v_access ->> 'free_available')::boolean);
end;
$$;

revoke execute on function public.book_access_for_user(uuid, text, boolean) from public, anon, authenticated;
grant execute on function public.book_access_for_user(uuid, text, boolean) to service_role;

-- ---------------------------------------------------------------------
-- 2. Читателски профили (семейни профили)
-- ---------------------------------------------------------------------
create table if not exists public.reader_profiles (
  id         uuid primary key default gen_random_uuid(),
  owner_id   uuid not null references auth.users (id) on delete cascade,
  name       text not null check (char_length(name) between 1 and 40),
  avatar     text not null default 'sym_r_face' check (char_length(avatar) <= 40),
  color      text not null default '#8c9cff' check (color ~ '^#[0-9a-fA-F]{6}$'),
  is_owner   boolean not null default false,
  created_at timestamptz not null default now()
);

create index if not exists reader_profiles_owner_idx on public.reader_profiles (owner_id);
create unique index if not exists reader_profiles_one_owner on public.reader_profiles (owner_id) where is_owner;

alter table public.reader_profiles enable row level security;

drop policy if exists "reader_profiles: own" on public.reader_profiles;
create policy "reader_profiles: own" on public.reader_profiles
  for select to authenticated using (owner_id = (select auth.uid()));
drop policy if exists "reader_profiles: add own" on public.reader_profiles;
create policy "reader_profiles: add own" on public.reader_profiles
  for insert to authenticated with check (owner_id = (select auth.uid()) and not is_owner);
drop policy if exists "reader_profiles: edit own" on public.reader_profiles;
create policy "reader_profiles: edit own" on public.reader_profiles
  for update to authenticated using (owner_id = (select auth.uid())) with check (owner_id = (select auth.uid()));
drop policy if exists "reader_profiles: delete kids" on public.reader_profiles;
create policy "reader_profiles: delete kids" on public.reader_profiles
  for delete to authenticated using (owner_id = (select auth.uid()) and not is_owner);

revoke all on public.reader_profiles from anon, authenticated;
grant select, delete on public.reader_profiles to authenticated;
grant insert (owner_id, name, avatar, color) on public.reader_profiles to authenticated;
grant update (name, avatar, color) on public.reader_profiles to authenticated;
grant select, insert, update, delete on public.reader_profiles to service_role;

-- Най-много 5 профила с абонамент (ти + 4 деца), 1 без
create or replace function public.reader_profiles_limit()
returns trigger
language plpgsql
security definer
set search_path = ''
as $$
declare
  v_max int := case when public.has_all_access(new.owner_id) then 5 else 1 end;
begin
  if (select count(*) from public.reader_profiles where owner_id = new.owner_id) >= v_max then
    raise exception using message = 'profile_limit', errcode = 'P0001';
  end if;
  return new;
end;
$$;
revoke execute on function public.reader_profiles_limit() from public, anon, authenticated;

drop trigger if exists reader_profiles_limit on public.reader_profiles;
create trigger reader_profiles_limit before insert on public.reader_profiles
  for each row execute function public.reader_profiles_limit();

-- Основен профил за всеки (и за вече регистрираните)
insert into public.reader_profiles (owner_id, name, is_owner)
select u.id, coalesce(nullif(p.full_name, ''), split_part(u.email, '@', 1), 'Me'), true
from auth.users u
left join public.profiles p on p.id = u.id
where not exists (select 1 from public.reader_profiles r where r.owner_id = u.id and r.is_owner);

create or replace function public.handle_new_user()
returns trigger
language plpgsql
security definer
set search_path = ''
as $$
declare
  v_name text := coalesce(new.raw_user_meta_data ->> 'full_name', new.raw_user_meta_data ->> 'name');
begin
  insert into public.profiles (id, email, full_name)
  values (new.id, new.email, v_name)
  on conflict (id) do nothing;

  insert into public.reader_profiles (owner_id, name, is_owner)
  values (new.id, coalesce(nullif(v_name, ''), split_part(new.email, '@', 1), 'Me'), true)
  on conflict do nothing;
  return new;
end;
$$;
revoke execute on function public.handle_new_user() from public, anon, authenticated;

-- ---------------------------------------------------------------------
-- 3. Прогрес в облака
-- ---------------------------------------------------------------------
create table if not exists public.book_progress (
  profile_id        uuid not null references public.reader_profiles (id) on delete cascade,
  book_slug         text not null references public.books (slug) on update cascade on delete cascade,
  slot              text not null default 'main' check (char_length(slot) between 1 and 40),
  data              jsonb not null check (pg_column_size(data) <= 262144),
  client_updated_at timestamptz not null,
  updated_at        timestamptz not null default now(),
  primary key (profile_id, book_slug, slot)
);

alter table public.book_progress enable row level security;
drop policy if exists "book_progress: own" on public.book_progress;
create policy "book_progress: own" on public.book_progress
  for select to authenticated
  using (exists (select 1 from public.reader_profiles r where r.id = profile_id and r.owner_id = (select auth.uid())));
drop policy if exists "book_progress: reset own" on public.book_progress;
create policy "book_progress: reset own" on public.book_progress
  for delete to authenticated
  using (exists (select 1 from public.reader_profiles r where r.id = profile_id and r.owner_id = (select auth.uid())));

revoke all on public.book_progress from anon, authenticated;
grant select, delete on public.book_progress to authenticated;
grant select, insert, update, delete on public.book_progress to service_role;

-- ---------------------------------------------------------------------
-- 4. Колекция: краища, завършени книги (сертификати)
-- ---------------------------------------------------------------------
create table if not exists public.book_endings (
  book_slug  text not null references public.books (slug) on update cascade on delete cascade,
  ending_id  text not null check (char_length(ending_id) between 1 and 60),
  title      text,
  title_en   text,
  sort_order int not null default 0,
  primary key (book_slug, ending_id)
);

alter table public.book_endings enable row level security;
drop policy if exists "book_endings: public" on public.book_endings;
create policy "book_endings: public" on public.book_endings for select to anon, authenticated using (true);
revoke all on public.book_endings from anon, authenticated;
grant select on public.book_endings to anon, authenticated;
grant select, insert, update, delete on public.book_endings to service_role;

create table if not exists public.found_endings (
  profile_id uuid not null references public.reader_profiles (id) on delete cascade,
  book_slug  text not null,
  ending_id  text not null,
  found_at   timestamptz not null default now(),
  primary key (profile_id, book_slug, ending_id),
  foreign key (book_slug, ending_id) references public.book_endings (book_slug, ending_id)
    on update cascade on delete cascade
);

alter table public.found_endings enable row level security;
drop policy if exists "found_endings: own" on public.found_endings;
create policy "found_endings: own" on public.found_endings
  for select to authenticated
  using (exists (select 1 from public.reader_profiles r where r.id = profile_id and r.owner_id = (select auth.uid())));
revoke all on public.found_endings from anon, authenticated;
grant select on public.found_endings to authenticated;
grant select, insert, update, delete on public.found_endings to service_role;

create table if not exists public.book_completions (
  id           uuid primary key default gen_random_uuid(),
  profile_id   uuid not null references public.reader_profiles (id) on delete cascade,
  book_slug    text not null references public.books (slug) on update cascade on delete cascade,
  score        int check (score between 0 and 100),
  completed_at timestamptz not null default now(),
  unique (profile_id, book_slug)
);

alter table public.book_completions enable row level security;
drop policy if exists "book_completions: own" on public.book_completions;
create policy "book_completions: own" on public.book_completions
  for select to authenticated
  using (exists (select 1 from public.reader_profiles r where r.id = profile_id and r.owner_id = (select auth.uid())));
revoke all on public.book_completions from anon, authenticated;
grant select on public.book_completions to authenticated;
grant select, insert, update, delete on public.book_completions to service_role;

-- Сертификат по линк (id е случаен UUID) – може да се покаже на учител/родител
create or replace function public.get_certificate(p_id uuid)
returns jsonb
language sql
stable
security definer
set search_path = ''
as $$
  select jsonb_build_object(
    'id', c.id, 'name', r.name, 'book_slug', b.slug, 'title', b.title, 'title_en', b.title_en,
    'score', c.score, 'completed_at', c.completed_at, 'accent_color', b.accent_color, 'art', b.art
  )
  from public.book_completions c
  join public.reader_profiles r on r.id = c.profile_id
  join public.books b on b.slug = c.book_slug
  where c.id = p_id and b.has_certificate;
$$;
revoke execute on function public.get_certificate(uuid) from public;
grant execute on function public.get_certificate(uuid) to anon, authenticated;

-- Колекцията на всички мои профили: краища (открити/общо), завършени книги
create or replace function public.get_my_collection()
returns jsonb
language sql
stable
security definer
set search_path = ''
as $$
  select coalesce(jsonb_agg(jsonb_build_object(
    'profile_id', r.id,
    'books', (
      select coalesce(jsonb_agg(jsonb_build_object(
        'slug', b.slug,
        'total', (select count(*) from public.book_endings e where e.book_slug = b.slug),
        'found', (select coalesce(jsonb_agg(f.ending_id order by f.found_at), '[]'::jsonb)
                  from public.found_endings f where f.profile_id = r.id and f.book_slug = b.slug),
        'completion', (select jsonb_build_object('id', c.id, 'score', c.score, 'completed_at', c.completed_at)
                       from public.book_completions c where c.profile_id = r.id and c.book_slug = b.slug)
      ) order by b.sort_order), '[]'::jsonb)
      from public.books b where b.is_published
    )
  ) order by r.is_owner desc, r.created_at), '[]'::jsonb)
  from public.reader_profiles r
  where r.owner_id = (select auth.uid());
$$;
revoke execute on function public.get_my_collection() from public, anon;
grant execute on function public.get_my_collection() to authenticated;

-- ---------------------------------------------------------------------
-- 5. Отчет за родителя
-- ---------------------------------------------------------------------
create table if not exists public.play_events (
  id         bigint generated always as identity primary key,
  profile_id uuid not null references public.reader_profiles (id) on delete cascade,
  book_slug  text not null references public.books (slug) on update cascade on delete cascade,
  kind       text not null check (kind in ('heartbeat', 'chapter', 'task')),
  ref        text check (ref is null or char_length(ref) <= 80),
  correct    boolean,
  created_at timestamptz not null default now()
);
create index if not exists play_events_profile_idx on public.play_events (profile_id, created_at desc);

alter table public.play_events enable row level security;
revoke all on public.play_events from anon, authenticated;
grant select, insert, delete on public.play_events to service_role;

create or replace function public.get_profile_report(p_profile uuid, p_days int default 30)
returns jsonb
language plpgsql
stable
security definer
set search_path = ''
as $$
declare
  v_since timestamptz := now() - make_interval(days => greatest(1, least(coalesce(p_days, 30), 365)));
begin
  if not exists (select 1 from public.reader_profiles where id = p_profile and owner_id = (select auth.uid())) then
    raise exception using message = 'not_found', errcode = 'P0001';
  end if;

  return jsonb_build_object(
    'days', greatest(1, least(coalesce(p_days, 30), 365)),
    'books', coalesce((
      select jsonb_agg(x order by x ->> 'last_played' desc) from (
        select jsonb_build_object(
          'slug', e.book_slug,
          'minutes', count(*) filter (where e.kind = 'heartbeat'),
          'tasks', count(*) filter (where e.kind = 'task'),
          'tasks_correct', count(*) filter (where e.kind = 'task' and e.correct),
          'chapters', count(distinct e.ref) filter (where e.kind = 'chapter'),
          'last_played', max(e.created_at)
        ) as x
        from public.play_events e
        where e.profile_id = p_profile and e.created_at >= v_since
        group by e.book_slug
      ) s
    ), '[]'::jsonb),
    'by_day', coalesce((
      select jsonb_agg(jsonb_build_object('day', d, 'minutes', m) order by d) from (
        select date_trunc('day', created_at)::date as d, count(*) as m
        from public.play_events
        where profile_id = p_profile and kind = 'heartbeat' and created_at >= v_since
        group by 1
      ) t
    ), '[]'::jsonb)
  );
end;
$$;
revoke execute on function public.get_profile_report(uuid, int) from public, anon;
grant execute on function public.get_profile_report(uuid, int) to authenticated;

-- ---------------------------------------------------------------------
-- 6. Общност: гласувания
-- ---------------------------------------------------------------------
create table if not exists public.polls (
  id             uuid primary key default gen_random_uuid(),
  book_slug      text references public.books (slug) on update cascade on delete set null,
  question       text not null check (char_length(question) between 3 and 300),
  question_en    text,
  description    text,
  description_en text,
  opens_at       timestamptz not null default now(),
  closes_at      timestamptz not null,
  created_at     timestamptz not null default now()
);

create table if not exists public.poll_options (
  id         uuid primary key default gen_random_uuid(),
  poll_id    uuid not null references public.polls (id) on delete cascade,
  label      text not null check (char_length(label) between 1 and 200),
  label_en   text,
  sort_order int not null default 0
);

create table if not exists public.poll_votes (
  poll_id    uuid not null references public.polls (id) on delete cascade,
  user_id    uuid not null references auth.users (id) on delete cascade,
  option_id  uuid not null references public.poll_options (id) on delete cascade,
  created_at timestamptz not null default now(),
  primary key (poll_id, user_id)
);

alter table public.polls enable row level security;
alter table public.poll_options enable row level security;
alter table public.poll_votes enable row level security;

drop policy if exists "polls: logged in" on public.polls;
create policy "polls: logged in" on public.polls for select to authenticated using (opens_at <= now());
drop policy if exists "poll_options: logged in" on public.poll_options;
create policy "poll_options: logged in" on public.poll_options for select to authenticated
  using (exists (select 1 from public.polls p where p.id = poll_id and p.opens_at <= now()));
drop policy if exists "poll_votes: own" on public.poll_votes;
create policy "poll_votes: own" on public.poll_votes for select to authenticated using (user_id = (select auth.uid()));

revoke all on public.polls, public.poll_options, public.poll_votes from anon, authenticated;
grant select on public.polls, public.poll_options, public.poll_votes to authenticated;
grant select, insert, update, delete on public.polls, public.poll_options, public.poll_votes to service_role;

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
  if not public.has_all_access(v_uid) then raise exception using message = 'subscription_required', errcode = 'P0001'; end if;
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

-- Резултати: след като си гласувал или когато гласуването е приключило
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
begin
  select closes_at <= now() into v_closed from public.polls where id = p_poll and opens_at <= now();
  if v_closed is null then raise exception using message = 'not_found', errcode = 'P0001'; end if;
  select option_id into v_mine from public.poll_votes where poll_id = p_poll and user_id = v_uid;
  if v_mine is null and not v_closed then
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

revoke execute on function public.cast_vote(uuid, uuid), public.get_poll_results(uuid) from public, anon;
grant execute on function public.cast_vote(uuid, uuid), public.get_poll_results(uuid) to authenticated;

-- ---------------------------------------------------------------------
-- 7. Общност: „Твоят герой в книгата“
-- ---------------------------------------------------------------------
create table if not exists public.name_suggestions (
  id         uuid primary key default gen_random_uuid(),
  user_id    uuid not null references auth.users (id) on delete cascade,
  book_slug  text references public.books (slug) on update cascade on delete set null,
  kind       text not null check (kind in ('character', 'place')),
  name       text not null check (char_length(name) between 2 and 40),
  note       text check (note is null or char_length(note) <= 500),
  guaranteed boolean not null default false,
  status     text not null default 'new' check (status in ('new', 'accepted', 'used', 'rejected')),
  created_at timestamptz not null default now()
);

alter table public.name_suggestions enable row level security;
drop policy if exists "name_suggestions: own" on public.name_suggestions;
create policy "name_suggestions: own" on public.name_suggestions for select to authenticated using (user_id = (select auth.uid()));
revoke all on public.name_suggestions from anon, authenticated;
grant select on public.name_suggestions to authenticated;
grant select, insert, update, delete on public.name_suggestions to service_role;

-- До 3 предложения за 30 дни. Годишен/доживотен план: 1 гарантирано предложение на година.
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
  v_plan := public.plan_of(v_uid);
  if v_plan is null then raise exception using message = 'subscription_required', errcode = 'P0001'; end if;
  if (select count(*) from public.name_suggestions where user_id = v_uid and created_at > now() - interval '30 days') >= 3 then
    raise exception using message = 'suggestion_limit', errcode = 'P0001';
  end if;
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
revoke execute on function public.suggest_name(text, text, text, text) from public, anon;
grant execute on function public.suggest_name(text, text, text, text) to authenticated;

-- ---------------------------------------------------------------------
-- 8. Общност: бета-четене
-- ---------------------------------------------------------------------
create table if not exists public.beta_drafts (
  id             uuid primary key default gen_random_uuid(),
  book_slug      text references public.books (slug) on update cascade on delete set null,
  title          text not null,
  title_en       text,
  description    text,
  description_en text,
  url            text not null,
  opens_at       timestamptz not null default now(),
  closes_at      timestamptz,
  created_at     timestamptz not null default now()
);

create table if not exists public.beta_feedback (
  id         uuid primary key default gen_random_uuid(),
  draft_id   uuid not null references public.beta_drafts (id) on delete cascade,
  user_id    uuid not null references auth.users (id) on delete cascade,
  rating     int not null check (rating between 1 and 5),
  text       text not null check (char_length(text) between 3 and 4000),
  created_at timestamptz not null default now(),
  unique (draft_id, user_id)
);

alter table public.beta_drafts enable row level security;
alter table public.beta_feedback enable row level security;
revoke all on public.beta_drafts, public.beta_feedback from anon, authenticated;
grant select, insert, update, delete on public.beta_drafts, public.beta_feedback to service_role;

-- Чернови: всички влезли виждат, че ги има; адресът – само абонатите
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
    'url', case when public.has_all_access((select auth.uid())) then d.url end,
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
  if not public.has_all_access(v_uid) then raise exception using message = 'subscription_required', errcode = 'P0001'; end if;
  if not exists (select 1 from public.beta_drafts where id = p_draft and opens_at <= now()
                 and (closes_at is null or closes_at > now())) then
    raise exception using message = 'not_found', errcode = 'P0001';
  end if;
  insert into public.beta_feedback (draft_id, user_id, rating, text)
  values (p_draft, v_uid, p_rating, trim(p_text))
  on conflict (draft_id, user_id) do update set rating = excluded.rating, text = excluded.text, created_at = now();
end;
$$;

revoke execute on function public.get_beta_drafts(), public.send_beta_feedback(uuid, int, text) from public, anon;
grant execute on function public.get_beta_drafts(), public.send_beta_feedback(uuid, int, text) to authenticated;

-- ---------------------------------------------------------------------
-- 9. Благодарности в книгите
-- ---------------------------------------------------------------------
alter table public.profiles
  add column if not exists credits_opt_in boolean not null default false,
  add column if not exists credits_name text check (credits_name is null or char_length(credits_name) between 2 and 60);

grant update (full_name, credits_opt_in, credits_name) on public.profiles to authenticated;

-- Списък за страницата с благодарности в книгите (само съгласилите се абонати)
create or replace function public.get_credits()
returns jsonb
language sql
stable
security definer
set search_path = ''
as $$
  select coalesce(jsonb_agg(jsonb_build_object('name', x.name, 'tier', x.tier)
                            order by x.tier = 'founder' desc, x.since), '[]'::jsonb)
  from (
    select coalesce(nullif(p.credits_name, ''), p.full_name) as name,
           case when public.plan_of(p.id) = 'lifetime' then 'founder' else 'supporter' end as tier,
           p.created_at as since
    from public.profiles p
    where p.credits_opt_in and public.has_all_access(p.id)
      and coalesce(nullif(p.credits_name, ''), p.full_name) is not null
  ) x;
$$;
revoke execute on function public.get_credits() from public;
grant execute on function public.get_credits() to anon, authenticated, service_role;

-- ---------------------------------------------------------------------
-- 10. Доживотен план: адрес за отметка/стикер
-- ---------------------------------------------------------------------
create table if not exists public.reward_shipments (
  user_id    uuid primary key references auth.users (id) on delete cascade,
  full_name  text not null check (char_length(full_name) between 2 and 100),
  address    text not null check (char_length(address) between 5 and 300),
  city       text not null check (char_length(city) between 1 and 100),
  postcode   text not null check (char_length(postcode) between 1 and 20),
  country    text not null default 'България' check (char_length(country) between 2 and 60),
  phone      text check (phone is null or char_length(phone) <= 30),
  status     text not null default 'new' check (status in ('new', 'sent', 'delivered')),
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);

alter table public.reward_shipments enable row level security;
drop policy if exists "reward_shipments: own" on public.reward_shipments;
create policy "reward_shipments: own" on public.reward_shipments
  for select to authenticated using (user_id = (select auth.uid()));
drop policy if exists "reward_shipments: lifetime add" on public.reward_shipments;
create policy "reward_shipments: lifetime add" on public.reward_shipments
  for insert to authenticated with check (user_id = (select auth.uid()) and public.is_my_lifetime());
drop policy if exists "reward_shipments: lifetime edit" on public.reward_shipments;
create policy "reward_shipments: lifetime edit" on public.reward_shipments
  for update to authenticated
  using (user_id = (select auth.uid()) and status = 'new')
  with check (user_id = (select auth.uid()) and public.is_my_lifetime());

revoke all on public.reward_shipments from anon, authenticated;
grant select on public.reward_shipments to authenticated;
grant insert (user_id, full_name, address, city, postcode, country, phone) on public.reward_shipments to authenticated;
grant update (full_name, address, city, postcode, country, phone) on public.reward_shipments to authenticated;
grant select, insert, update, delete on public.reward_shipments to service_role;

drop trigger if exists reward_shipments_touch on public.reward_shipments;
create trigger reward_shipments_touch before update on public.reward_shipments
  for each row execute function public.touch_updated_at();
