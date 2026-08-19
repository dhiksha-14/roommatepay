-- Allow authenticated users to insert/update their own profile
grant usage on schema public to anon, authenticated;
grant all on public.profiles to anon, authenticated;
grant all on public.groups to anon, authenticated;
grant all on public.group_members to anon, authenticated;
grant all on public.expenses to anon, authenticated;
grant all on public.recurring_payments to anon, authenticated;
grant all on public.settlements to anon, authenticated;
