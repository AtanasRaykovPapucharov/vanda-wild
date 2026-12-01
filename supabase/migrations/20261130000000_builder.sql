-- =====================================================================
-- Game Book Builder – книгите-игри, създадени в хъба (засега само за админ)
--
-- data = цялата книга-игра като JSON (формат в src/builder/format.js).
-- Когато Builder-ът се отвори за всички, сменя се само политиката отдолу.
-- =====================================================================

create table if not exists public.stories (
  id         uuid primary key default gen_random_uuid(),
  owner_id   uuid not null default auth.uid() references auth.users (id) on delete cascade,
  title      text not null default '' check (char_length(title) <= 120),
  subtitle   text not null default '' check (char_length(subtitle) <= 160),
  data       jsonb not null default '{}'::jsonb check (pg_column_size(data) <= 600000),
  visibility text not null default 'private' check (visibility in ('private', 'family', 'link', 'public')),
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);

create index if not exists stories_owner_idx on public.stories (owner_id, updated_at desc);

alter table public.stories enable row level security;

revoke all on public.stories from anon, authenticated;
grant select, delete on public.stories to authenticated;
grant insert (title, subtitle, data) on public.stories to authenticated;
grant update (title, subtitle, data, visibility) on public.stories to authenticated;
grant all on public.stories to service_role;

-- Засега: само админ, и само своите книги-игри
drop policy if exists "stories: admin own" on public.stories;
create policy "stories: admin own" on public.stories for all to authenticated
  using (owner_id = (select auth.uid()) and (select public.is_admin()))
  with check (owner_id = (select auth.uid()) and (select public.is_admin()));

create or replace function public.stories_touch()
returns trigger
language plpgsql
set search_path = ''
as $$
begin
  new.updated_at := now();
  return new;
end;
$$;

drop trigger if exists stories_touch on public.stories;
create trigger stories_touch
  before update on public.stories
  for each row execute function public.stories_touch();

-- до 50 книги-игри на автор (защита от случайно пълнене на базата)
create or replace function public.stories_limit()
returns trigger
language plpgsql
security definer
set search_path = ''
as $$
begin
  if (select count(*) from public.stories where owner_id = new.owner_id) >= 50 then
    raise exception using message = 'story_limit', errcode = 'P0001';
  end if;
  return new;
end;
$$;
revoke execute on function public.stories_limit() from public, anon, authenticated;

drop trigger if exists stories_limit on public.stories;
create trigger stories_limit
  before insert on public.stories
  for each row execute function public.stories_limit();
