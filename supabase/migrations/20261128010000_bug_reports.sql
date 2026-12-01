-- =====================================================================
-- Доклади за бъгове
--   * всеки (и без профил) може да ИЗПРАТИ доклад
--   * никой от браузъра не може да ги ЧЕТЕ – виждаш ги в Supabase → Table Editor
--   * status / notes са за теб: new → seen → in_progress → fixed / wontfix
-- =====================================================================

create table if not exists public.bug_reports (
  id          uuid primary key default gen_random_uuid(),
  created_at  timestamptz not null default now(),
  area        text not null check (char_length(area) between 1 and 60),        -- hub | slug на книга | other
  description text not null check (char_length(description) between 10 and 4000),
  expected    text check (expected is null or char_length(expected) <= 2000),
  email       text check (email is null or (char_length(email) <= 254 and email ~* '^[^@[:space:]]+@[^@[:space:]]+\.[^@[:space:]]+$')),
  page_url    text check (page_url is null or char_length(page_url) <= 500),
  user_agent  text check (user_agent is null or char_length(user_agent) <= 500),
  viewport    text check (viewport is null or char_length(viewport) <= 40),
  locale      text check (locale is null or char_length(locale) <= 10),
  theme       text check (theme is null or char_length(theme) <= 10),
  user_id     uuid references auth.users (id) on delete set null,
  status      text not null default 'new'
              check (status in ('new', 'seen', 'in_progress', 'fixed', 'wontfix')),
  notes       text
);

create index if not exists bug_reports_created_idx on public.bug_reports (created_at desc);
create index if not exists bug_reports_status_idx on public.bug_reports (status);

alter table public.bug_reports enable row level security;

drop policy if exists "bug_reports: anyone can submit" on public.bug_reports;
create policy "bug_reports: anyone can submit" on public.bug_reports
  for insert to anon, authenticated
  with check (user_id is null or user_id = (select auth.uid()));

-- Браузърът може само да добавя, и то само тези колони (не status / notes)
revoke all on public.bug_reports from anon, authenticated;
grant insert (area, description, expected, email, page_url, user_agent, viewport, locale, theme, user_id)
  on public.bug_reports to anon, authenticated;
grant select, insert, update, delete on public.bug_reports to service_role;

-- Защита от спам: най-много 30 доклада за 10 минути общо
create or replace function public.bug_reports_rate_limit()
returns trigger
language plpgsql
security definer
set search_path = ''
as $$
begin
  if (select count(*) from public.bug_reports where created_at > now() - interval '10 minutes') >= 30 then
    raise exception using message = 'rate_limited', errcode = 'P0001';
  end if;
  return new;
end;
$$;

revoke execute on function public.bug_reports_rate_limit() from public, anon, authenticated;

drop trigger if exists bug_reports_rate_limit on public.bug_reports;
create trigger bug_reports_rate_limit
  before insert on public.bug_reports
  for each row execute function public.bug_reports_rate_limit();
