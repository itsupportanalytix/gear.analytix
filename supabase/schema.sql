create extension if not exists "pgcrypto";
create table if not exists public.asset_types(id text primary key,name text not null,prefix text not null,description text not null default '');
create table if not exists public.profiles(id uuid primary key references auth.users(id) on delete cascade,name text not null,username text not null unique,email text not null unique,department text not null default '',role text not null check(role in('admin','hr','employee')),status text not null default 'active' check(status in('pending','active','inactive')),joined date not null default current_date);
create table if not exists public.assets(id text primary key,tag text not null unique,type_id text not null references public.asset_types(id),model text not null,serial text not null unique,specs text not null default '',condition text not null,status text not null,assigned_to uuid references public.profiles(id),location text not null default '');
create table if not exists public.requests(id text primary key,type text not null,asset_type_id text references public.asset_types(id),asset_id text references public.assets(id),requested_by uuid not null references public.profiles(id),target_user_id uuid references public.profiles(id),urgency text not null,reason text not null,status text not null,admin_notes text not null default '',allocated_asset_tag text not null default '',created_at timestamptz not null default now());
create table if not exists public.logs(id uuid primary key default gen_random_uuid(),timestamp timestamptz not null default now(),actor text not null,action text not null,details text not null);

create or replace function public.handle_new_auth_user() returns trigger language plpgsql security definer set search_path=public as $$ begin
insert into public.profiles(id,name,username,email,department,role,status,joined) values(new.id,coalesce(new.raw_user_meta_data->>'name','New User'),coalesce(new.raw_user_meta_data->>'username',split_part(new.email,'@',1)),coalesce(new.email,''),coalesce(new.raw_user_meta_data->>'department',''),coalesce(new.raw_user_meta_data->>'role','employee'),case when coalesce(new.raw_user_meta_data->>'signup_request','false')='true' then 'pending' else 'active' end,current_date);
return new; end; $$;
drop trigger if exists on_auth_user_created on auth.users;
create trigger on_auth_user_created after insert on auth.users for each row execute function public.handle_new_auth_user();

alter table public.asset_types enable row level security;
alter table public.profiles enable row level security;
alter table public.assets enable row level security;
alter table public.requests enable row level security;
alter table public.logs enable row level security;
create or replace function public.is_admin()
returns boolean language sql stable security definer set search_path=public,auth as $$
  select exists(select 1 from public.profiles where id=auth.uid() and role='admin' and status='active');
$$;
revoke execute on function public.is_admin() from public;
grant execute on function public.is_admin() to authenticated;
grant select on public.asset_types,public.profiles,public.assets to authenticated;
grant select,insert,update on public.requests to authenticated;
grant select,insert on public.logs to authenticated;
grant insert,update,delete on public.asset_types,public.profiles,public.assets to authenticated;
grant delete on public.requests to authenticated;
create policy "authenticated read types" on public.asset_types for select to authenticated using(true);
create policy "admin write types" on public.asset_types for all to authenticated using(public.is_admin()) with check(public.is_admin());
create policy "authenticated read profiles" on public.profiles for select to authenticated using(true);
create policy "admin write profiles" on public.profiles for all to authenticated using(public.is_admin()) with check(public.is_admin());
create policy "authenticated read assets" on public.assets for select to authenticated using(true);
create policy "admin write assets" on public.assets for all to authenticated using(public.is_admin()) with check(public.is_admin());
create policy "read own requests" on public.requests for select to authenticated using(requested_by=auth.uid() or target_user_id=auth.uid() or public.is_admin());
create policy "create own request" on public.requests for insert to authenticated with check(requested_by=auth.uid());
create policy "admin update requests" on public.requests for update to authenticated using(public.is_admin()) with check(public.is_admin());
create policy "read admin logs" on public.logs for select to authenticated using(public.is_admin());
create policy "authenticated insert logs" on public.logs for insert to authenticated with check(true);
