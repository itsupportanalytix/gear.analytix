-- Run this in Supabase SQL Editor to fix infinite recursion in profiles policies.
-- Run after schema.sql.

create or replace function public.is_admin()
returns boolean
language sql
stable
security definer
set search_path = public, auth
as $$
  select exists(
    select 1
    from public.profiles
    where id = auth.uid()
      and role = 'admin'
      and status = 'active'
  );
$$;

revoke execute on function public.is_admin() from public;
grant execute on function public.is_admin() to authenticated;

-- PostgREST/API roles need table-level privileges in addition to RLS policies.
grant select on public.asset_types to authenticated;
grant select on public.profiles to authenticated;
grant select on public.assets to authenticated;
grant select, insert, update on public.requests to authenticated;
grant select, insert on public.logs to authenticated;

-- Admin writes are restricted by the is_admin() RLS policies.
grant insert, update, delete on public.asset_types to authenticated;
grant insert, update, delete on public.profiles to authenticated;
grant insert, update, delete on public.assets to authenticated;
grant delete on public.requests to authenticated;

drop policy if exists "authenticated read types" on public.asset_types;
drop policy if exists "admin write types" on public.asset_types;
drop policy if exists "authenticated read profiles" on public.profiles;
drop policy if exists "admin write profiles" on public.profiles;
drop policy if exists "authenticated read assets" on public.assets;
drop policy if exists "admin write assets" on public.assets;
drop policy if exists "read own requests" on public.requests;
drop policy if exists "create own request" on public.requests;
drop policy if exists "admin update requests" on public.requests;
drop policy if exists "read admin logs" on public.logs;
drop policy if exists "authenticated insert logs" on public.logs;

create policy "authenticated read types" on public.asset_types
for select to authenticated using(true);
create policy "admin write types" on public.asset_types
for all to authenticated using(public.is_admin()) with check(public.is_admin());

create policy "authenticated read profiles" on public.profiles
for select to authenticated using(true);
create policy "admin write profiles" on public.profiles
for all to authenticated using(public.is_admin()) with check(public.is_admin());

create policy "authenticated read assets" on public.assets
for select to authenticated using(true);
create policy "admin write assets" on public.assets
for all to authenticated using(public.is_admin()) with check(public.is_admin());

create policy "read own requests" on public.requests
for select to authenticated
using(requested_by=auth.uid() or target_user_id=auth.uid() or public.is_admin());
create policy "create own request" on public.requests
for insert to authenticated with check(requested_by=auth.uid());
create policy "admin update requests" on public.requests
for update to authenticated using(public.is_admin()) with check(public.is_admin());

create policy "read admin logs" on public.logs
for select to authenticated using(public.is_admin());
create policy "authenticated insert logs" on public.logs
for insert to authenticated with check(true);
