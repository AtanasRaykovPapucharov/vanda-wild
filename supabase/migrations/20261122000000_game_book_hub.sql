-- =====================================================================
-- Game Book Hub – схема
--   * profiles       – 1 ред на потребител; тук е краят на пробния период
--   * subscriptions  – огледало на Stripe абонаментите (пише САМО webhook-ът)
--   * books          – каталог с книгите-игри (публично четене)
--   * access_for_user / get_my_access – единственото място с логиката "има ли достъп"
-- =====================================================================

-- ---------- profiles ----------
create table if not exists public.profiles (
  id                 uuid primary key references auth.users (id) on delete cascade,
  email              text,
  full_name          text,
  trial_ends_at      timestamptz not null default (now() + interval '7 days'),
  stripe_customer_id text unique,
  created_at         timestamptz not null default now(),
  updated_at         timestamptz not null default now()
);

alter table public.profiles enable row level security;

drop policy if exists "profiles: read own" on public.profiles;
create policy "profiles: read own" on public.profiles
  for select to authenticated
  using ((select auth.uid()) = id);

drop policy if exists "profiles: update own" on public.profiles;
create policy "profiles: update own" on public.profiles
  for update to authenticated
  using ((select auth.uid()) = id)
  with check ((select auth.uid()) = id);

-- Потребителят може да променя САМО името си (не trial_ends_at / stripe_customer_id)
revoke insert, update, delete on public.profiles from anon, authenticated;
grant select on public.profiles to authenticated;
grant update (full_name) on public.profiles to authenticated;

-- Автоматичен профил + 7 дни пробен период при регистрация
create or replace function public.handle_new_user()
returns trigger
language plpgsql
security definer
set search_path = ''
as $$
begin
  insert into public.profiles (id, email, full_name, trial_ends_at)
  values (
    new.id,
    new.email,
    coalesce(new.raw_user_meta_data ->> 'full_name', new.raw_user_meta_data ->> 'name'),
    now() + interval '7 days'
  )
  on conflict (id) do nothing;
  return new;
end;
$$;

drop trigger if exists on_auth_user_created on auth.users;
create trigger on_auth_user_created
  after insert on auth.users
  for each row execute function public.handle_new_user();

-- ---------- subscriptions ----------
create table if not exists public.subscriptions (
  id                   text primary key,              -- Stripe subscription id (sub_...)
  user_id              uuid not null references auth.users (id) on delete cascade,
  stripe_customer_id   text not null,
  status               text not null,                 -- active | trialing | past_due | canceled | unpaid | incomplete | ...
  price_id             text,
  current_period_end   timestamptz,
  trial_end            timestamptz,
  cancel_at_period_end boolean not null default false,
  canceled_at          timestamptz,
  created_at           timestamptz not null default now(),
  updated_at           timestamptz not null default now()
);

create index if not exists subscriptions_user_id_idx on public.subscriptions (user_id);

alter table public.subscriptions enable row level security;

drop policy if exists "subscriptions: read own" on public.subscriptions;
create policy "subscriptions: read own" on public.subscriptions
  for select to authenticated
  using ((select auth.uid()) = user_id);

revoke insert, update, delete on public.subscriptions from anon, authenticated;
grant select on public.subscriptions to authenticated;

-- ---------- books ----------
create table if not exists public.books (
  slug         text primary key check (slug ~ '^[a-z0-9-]+$'),
  title        text not null,
  subtitle     text,
  description  text,
  url          text not null,                 -- базов URL на книгата във Vercel (без / накрая)
  cover_url    text,                          -- по желание; иначе се генерира корица
  accent_color text not null default '#5b6cff',
  tags         text[] not null default '{}',
  age_label    text,
  sort_order   int not null default 0,
  is_published boolean not null default true,
  created_at   timestamptz not null default now()
);

alter table public.books enable row level security;

drop policy if exists "books: public read" on public.books;
create policy "books: public read" on public.books
  for select to anon, authenticated
  using (is_published);

revoke insert, update, delete on public.books from anon, authenticated;
grant select on public.books to anon, authenticated;

-- ---------- updated_at ----------
create or replace function public.touch_updated_at()
returns trigger
language plpgsql
set search_path = ''
as $$
begin
  new.updated_at = now();
  return new;
end;
$$;

drop trigger if exists profiles_touch on public.profiles;
create trigger profiles_touch before update on public.profiles
  for each row execute function public.touch_updated_at();

drop trigger if exists subscriptions_touch on public.subscriptions;
create trigger subscriptions_touch before update on public.subscriptions
  for each row execute function public.touch_updated_at();

-- ---------- достъп ----------
-- Правило:
--   1) абонамент със статус active / trialing / past_due (Stripe още опитва да таксува)
--      и current_period_end в бъдещето  → reason = 'subscription'
--   2) иначе, ако trial_ends_at е в бъдещето → reason = 'trial'
--   3) иначе → няма достъп
create or replace function public.access_for_user(p_user uuid)
returns jsonb
language plpgsql
stable
security definer
set search_path = ''
as $$
declare
  v_profile public.profiles;
  v_sub     public.subscriptions;
  v_now     timestamptz := now();
  v_base    jsonb;
begin
  select * into v_profile from public.profiles where id = p_user;
  if not found then
    return jsonb_build_object('has_access', false, 'reason', 'none');
  end if;

  select * into v_sub
  from public.subscriptions
  where user_id = p_user
  order by (status in ('active', 'trialing', 'past_due')) desc,
           current_period_end desc nulls last
  limit 1;

  v_base := jsonb_build_object(
    'trial_ends_at',        v_profile.trial_ends_at,
    'has_customer',         v_profile.stripe_customer_id is not null,
    'subscription_status',  v_sub.status,
    'current_period_end',   v_sub.current_period_end,
    'cancel_at_period_end', coalesce(v_sub.cancel_at_period_end, false)
  );

  if v_sub.id is not null
     and v_sub.status in ('active', 'trialing', 'past_due')
     and (v_sub.current_period_end is null or v_sub.current_period_end > v_now) then
    return v_base || jsonb_build_object(
      'has_access', true,
      'reason', 'subscription',
      'access_until', v_sub.current_period_end
    );
  end if;

  if v_profile.trial_ends_at > v_now then
    return v_base || jsonb_build_object(
      'has_access', true,
      'reason', 'trial',
      'access_until', v_profile.trial_ends_at
    );
  end if;

  return v_base || jsonb_build_object('has_access', false, 'reason', 'none', 'access_until', null);
end;
$$;

-- Само сървърът (service_role) може да пита за произволен потребител
revoke execute on function public.access_for_user(uuid) from public, anon, authenticated;
grant execute on function public.access_for_user(uuid) to service_role;

-- Браузърът пита само за себе си
create or replace function public.get_my_access()
returns jsonb
language sql
stable
security definer
set search_path = ''
as $$
  select public.access_for_user((select auth.uid()));
$$;

revoke execute on function public.get_my_access() from public, anon;
grant execute on function public.get_my_access() to authenticated;

-- Тригерните функции не трябва да се викат през API
revoke execute on function public.handle_new_user() from public, anon, authenticated;

-- ---------- каталог ----------
insert into public.books (slug, title, subtitle, description, url, accent_color, tags, age_label, sort_order)
values (
  'scischool',
  'Атласът на Знанието',
  'Научна книга-игра',
  'Интерактивно приключение през математика, физика, химия, астрономия и информатика.',
  'https://scischool.vercel.app',
  '#5b6cff',
  array['наука'],
  null,
  1
)
on conflict (slug) do update
  set title = excluded.title,
      url = excluded.url;

-- Добави останалите книги по същия начин, напр.:
-- insert into public.books (slug, title, subtitle, description, url, accent_color, tags, sort_order)
-- values ('kniga-2', 'Заглавие', 'Подзаглавие', 'Кратко описание', 'https://kniga-2.vercel.app', '#e8a33c', array['приключение'], 2);
