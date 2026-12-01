-- Докладите за бъгове – само от влезли потребители (формата за гости показва „Изисква регистрация“)
revoke insert on public.bug_reports from anon;

drop policy if exists "bug_reports: anyone can submit" on public.bug_reports;
drop policy if exists "bug_reports: members can submit" on public.bug_reports;
create policy "bug_reports: members can submit" on public.bug_reports
  for insert to authenticated
  with check (user_id = (select auth.uid()));
