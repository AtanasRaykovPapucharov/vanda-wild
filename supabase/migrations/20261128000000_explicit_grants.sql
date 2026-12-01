-- =====================================================================
-- Изрични права за Data API
--
-- Новите Supabase проекти (от 30.05.2026) НЕ дават автоматично права на
-- anon / authenticated / service_role за нови таблици („Grant API access to new
-- tables automatically“ е изключено). Тази миграция дава точно нужните права,
-- затова проектът работи и с включена, и с изключена настройка.
-- =====================================================================

grant usage on schema public to anon, authenticated, service_role;

-- ---------- браузърът (RLS решава кои редове) ----------
grant select on public.books to anon, authenticated;
grant select on public.profiles, public.subscriptions, public.entitlements to authenticated;
grant update (full_name) on public.profiles to authenticated;

grant execute on function public.get_my_access() to authenticated;
grant execute on function public.claim_free_book(text) to authenticated;

-- ---------- сървърът (Edge Functions със service role) ----------
grant select, insert, update, delete
  on public.profiles, public.subscriptions, public.entitlements, public.books
  to service_role;

grant execute on function public.access_for_user(uuid) to service_role;
grant execute on function public.book_access_for_user(uuid, text) to service_role;
