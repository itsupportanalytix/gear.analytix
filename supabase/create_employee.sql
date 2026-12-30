-- Run after schema.sql and after creating this email in Authentication -> Users.
-- This updates the existing Auth user's confirmation/profile; it does not update the password.

do $$
declare
  v_id uuid;
  v_email text := 'test.employee@assetpulse.local';
begin
  select id into v_id from auth.users where email=v_email;
  if v_id is null then
    raise exception 'Auth user not found for %. Create it in Authentication -> Users first.',v_email;
  end if;

  update auth.users set email_confirmed_at=now(),
    raw_app_meta_data='{"provider":"email","providers":["email"]}'::jsonb,
    raw_user_meta_data='{"name":"Test Employee","username":"test.employee","department":"Operations","role":"employee"}'::jsonb,
    updated_at=now() where id=v_id;

  insert into public.profiles(id,name,username,email,department,role,status,joined)
  values(v_id,'Test Employee','test.employee',v_email,'Operations','employee','active',current_date)
  on conflict(id) do update set
    name=excluded.name,username=excluded.username,email=excluded.email,
    department=excluded.department,role='employee',status='active',joined=current_date;
end $$;
