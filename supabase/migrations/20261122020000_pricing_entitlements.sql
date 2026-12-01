-- =====================================================================
-- Game Book Hub – нов ценови модел
--   * първата книга по избор – безплатно за 1 месец (по една на профил)
--   * отделна книга – 4,99 € еднократно, доживотен достъп до нея
--   * всички книги – месечен / годишен абонамент или доживотен достъп (еднократно)
--
-- entitlements = "права" за достъп. Пише ги САМО сървърът (webhook / claim_free_book).
-- Пробният период от 7 дни (profiles.trial_ends_at) вече не дава достъп.
-- =====================================================================

create table if not exists public.entitlements (
  id                         uuid primary key default gen_random_uuid(),
  user_id                    uuid not null references auth.users (id) on delete cascade,
  scope                      text not null check (scope in ('book', 'all')),
  book_slug                  text references public.books (slug) on update cascade,
  source                     text not null check (source in ('free', 'purchase', 'lifetime', 'gift')),
  expires_at                 timestamptz,               -- null = завинаги
  stripe_checkout_session_id text unique,
  stripe_payment_intent_id   text,
  amount_total               integer,                   -- в центове
  currency                   text,
  revoked_at                 timestamptz,               -- при възстановено плащане
  created_at                 timestamptz not null default now(),
  constraint entitlements_scope_book check ((scope = 'book') = (book_slug is not null))
);

create index if not exists entitlements_user_idx on public.entitlements (user_id);
create index if not exists entitlements_pi_idx on public.entitlements (stripe_payment_intent_id);
-- само една безплатна книга на профил (пази и от двойно натискане)
create unique index if not exists entitlements_one_free_per_user
  on public.entitlements (user_id) where source = 'free';

alter table public.entitlements enable row level security;

drop policy if exists "entitlements: read own" on public.entitlements;
create policy "entitlements: read own" on public.entitlements
  for select to authenticated
  using ((select auth.uid()) = user_id);

revoke insert, update, delete on public.entitlements from anon, authenticated;
grant select on public.entitlements to authenticated;

-- monthly | yearly (по Price ID-то, записва го webhook-ът)
alter table public.subscriptions add column if not exists plan text;

-- ---------- достъп ----------
create or replace function public.access_for_user(p_user uuid)
returns jsonb
language plpgsql
stable
security definer
set search_path = ''
as $$
declare
  v_profile    public.profiles;
  v_sub        public.subscriptions;
  v_life       public.entitlements;
  v_now        timestamptz := now();
  v_sub_active boolean;
  v_books      jsonb;
  v_free_used  boolean;
  v_all        boolean;
begin
  select * into v_profile from public.profiles where id = p_user;
  if not found then
    return jsonb_build_object('all_access', false, 'has_access', false, 'books', '[]'::jsonb, 'free_available', false);
  end if;

  -- абонамент (месечен / годишен)
  select * into v_sub
  from public.subscriptions
  where user_id = p_user
  order by (status in ('active', 'trialing', 'past_due')) desc,
           current_period_end desc nulls last
  limit 1;

  v_sub_active := v_sub.id is not null
    and v_sub.status in ('active', 'trialing', 'past_due')
    and (v_sub.current_period_end is null or v_sub.current_period_end > v_now);

  -- доживотен достъп до всички
  select * into v_life
  from public.entitlements
  where user_id = p_user and scope = 'all' and revoked_at is null
    and (expires_at is null or expires_at > v_now)
  order by expires_at desc nulls first
  limit 1;

  -- отделни книги (за всяка – най-доброто право: завинаги > с по-късен срок)
  select coalesce(jsonb_agg(jsonb_build_object('slug', t.book_slug, 'source', t.source, 'expires_at', t.expires_at)
                            order by t.book_slug), '[]'::jsonb)
  into v_books
  from (
    select distinct on (book_slug) book_slug, source, expires_at
    from public.entitlements
    where user_id = p_user and scope = 'book' and revoked_at is null
      and (expires_at is null or expires_at > v_now)
    order by book_slug, expires_at desc nulls first
  ) t;

  v_free_used := exists (select 1 from public.entitlements where user_id = p_user and source = 'free');
  v_all := v_life.id is not null or v_sub_active;

  return jsonb_build_object(
    'all_access',           v_all,
    'all_access_source',    case when v_life.id is not null then 'lifetime'
                                 when v_sub_active then 'subscription' end,
    'all_access_until',     case when v_life.id is not null then null
                                 when v_sub_active then v_sub.current_period_end end,
    'has_access',           v_all or jsonb_array_length(v_books) > 0,
    'books',                v_books,
    'free_available',       not v_free_used and not v_all,
    'plan',                 v_sub.plan,
    'subscription_status',  v_sub.status,
    'current_period_end',   v_sub.current_period_end,
    'cancel_at_period_end', coalesce(v_sub.cancel_at_period_end, false),
    'has_customer',         v_profile.stripe_customer_id is not null
  );
end;
$$;

-- Достъп до конкретна книга: { has_access, until (null = без срок), source }
create or replace function public.book_access_for_user(p_user uuid, p_slug text)
returns jsonb
language plpgsql
stable
security definer
set search_path = ''
as $$
declare
  v_access jsonb := public.access_for_user(p_user);
  v_book   jsonb;
begin
  if (v_access ->> 'all_access')::boolean then
    return jsonb_build_object('has_access', true,
                              'until', v_access -> 'all_access_until',
                              'source', v_access ->> 'all_access_source');
  end if;

  select b into v_book from jsonb_array_elements(v_access -> 'books') b where b ->> 'slug' = p_slug limit 1;
  if v_book is not null then
    return jsonb_build_object('has_access', true, 'until', v_book -> 'expires_at', 'source', v_book ->> 'source');
  end if;

  return jsonb_build_object('has_access', false, 'free_available', (v_access ->> 'free_available')::boolean);
end;
$$;

revoke execute on function public.access_for_user(uuid) from public, anon, authenticated;
revoke execute on function public.book_access_for_user(uuid, text) from public, anon, authenticated;
grant execute on function public.access_for_user(uuid) to service_role;
grant execute on function public.book_access_for_user(uuid, text) to service_role;

-- get_my_access() остава същата (вика access_for_user)

-- ---------- безплатна книга ----------
-- Браузърът я вика директно: supabase.rpc('claim_free_book', { p_slug })
create or replace function public.claim_free_book(p_slug text)
returns jsonb
language plpgsql
volatile
security definer
set search_path = ''
as $$
declare
  v_uid    uuid := auth.uid();
  v_access jsonb;
  v_row    public.entitlements;
begin
  if v_uid is null then
    raise exception using message = 'unauthorized', errcode = 'P0001';
  end if;

  if not exists (select 1 from public.books where slug = p_slug and is_published) then
    raise exception using message = 'not_found', errcode = 'P0001';
  end if;

  v_access := public.access_for_user(v_uid);

  if (v_access ->> 'all_access')::boolean then
    raise exception using message = 'already_all_access', errcode = 'P0001';
  end if;
  if exists (select 1 from jsonb_array_elements(v_access -> 'books') b where b ->> 'slug' = p_slug) then
    raise exception using message = 'already_owned', errcode = 'P0001';
  end if;
  if exists (select 1 from public.entitlements where user_id = v_uid and source = 'free') then
    raise exception using message = 'free_already_used', errcode = 'P0001';
  end if;

  insert into public.entitlements (user_id, scope, book_slug, source, expires_at)
  values (v_uid, 'book', p_slug, 'free', now() + interval '1 month')
  returning * into v_row;

  return jsonb_build_object('slug', v_row.book_slug, 'expires_at', v_row.expires_at);
exception
  when unique_violation then
    raise exception using message = 'free_already_used', errcode = 'P0001';
end;
$$;

revoke execute on function public.claim_free_book(text) from public, anon;
grant execute on function public.claim_free_book(text) to authenticated;

-- Новите профили вече не получават 7-дневен пробен период
alter table public.profiles alter column trial_ends_at drop not null;
alter table public.profiles alter column trial_ends_at drop default;

create or replace function public.handle_new_user()
returns trigger
language plpgsql
security definer
set search_path = ''
as $$
begin
  insert into public.profiles (id, email, full_name)
  values (
    new.id,
    new.email,
    coalesce(new.raw_user_meta_data ->> 'full_name', new.raw_user_meta_data ->> 'name')
  )
  on conflict (id) do nothing;
  return new;
end;
$$;

revoke execute on function public.handle_new_user() from public, anon, authenticated;
