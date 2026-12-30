-- Run after schema.sql and after creating this email in Authentication -> Users.
-- This updates the existing Auth user's confirmation/profile; it does not update the password.

do $$
declare
  v_id uuid;
  v_email text := 'main.admin@assetpulse.local';
begin
  select id into v_id from auth.users where email=v_email;
  if v_id is null then
    raise exception 'Auth user not found for %. Create it in Authentication -> Users first.',v_email;
  end if;

  update auth.users set
    email_confirmed_at=now(),
    raw_app_meta_data='{"provider":"email","providers":["email"]}'::jsonb,
    raw_user_meta_data='{"name":"Main Admin","username":"main.admin","department":"IT Administration","role":"admin"}'::jsonb,
    updated_at=now()
  where id=v_id;

  insert into public.profiles(id,name,username,email,department,role,status,joined)
  values(v_id,'Main Admin','main.admin',v_email,'IT Administration','admin','active',current_date)
  on conflict(id) do update set
    name=excluded.name,username=excluded.username,email=excluded.email,
    department=excluded.department,role='admin',status='active',joined=current_date;
end $$;
