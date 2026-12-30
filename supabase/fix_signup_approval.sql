-- Run after schema.sql to enable public signup approval.
alter table public.profiles drop constraint if exists profiles_status_check;
alter table public.profiles add constraint profiles_status_check
check(status in ('pending','active','inactive'));

create or replace function public.handle_new_auth_user()
returns trigger language plpgsql security definer set search_path=public as $$ begin
insert into public.profiles(id,name,username,email,department,role,status,joined)
values(
  new.id,
  coalesce(new.raw_user_meta_data->>'name','New User'),
  coalesce(new.raw_user_meta_data->>'username',split_part(new.email,'@',1)),
  coalesce(new.email,''),
  coalesce(new.raw_user_meta_data->>'department',''),
  coalesce(new.raw_user_meta_data->>'role','employee'),
  case when coalesce(new.raw_user_meta_data->>'signup_request','false')='true' then 'pending' else 'active' end,
  current_date
);
return new; end; $$;
