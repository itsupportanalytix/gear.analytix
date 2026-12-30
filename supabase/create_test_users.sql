-- Run this once in Supabase SQL Editor after supabase/schema.sql.
-- These are test accounts only. Change passwords after first login.
-- Auth passwords are encrypted with bcrypt by crypt().

create extension if not exists "pgcrypto";

do $$
declare
  v_id uuid;
  v_identity_id text;
  v_email text := 'main.admin@assetpulse.local';
begin
  select id into v_id from auth.users where email=v_email;
  if v_id is null then
    insert into auth.users(aud,role,email,encrypted_password,email_confirmed_at,raw_app_meta_data,raw_user_meta_data,created_at,updated_at)
    values('authenticated','authenticated',v_email,crypt('Admin@12345',gen_salt('bf')),now(),
      '{"provider":"email","providers":["email"]}'::jsonb,
      '{"name":"Main Admin","username":"main.admin","department":"IT Administration","role":"admin"}'::jsonb,
      now(),now())
    returning id into v_id;
  else
    update auth.users set encrypted_password=crypt('Admin@12345',gen_salt('bf')),email_confirmed_at=now(),
      raw_app_meta_data='{"provider":"email","providers":["email"]}'::jsonb,
      raw_user_meta_data='{"name":"Main Admin","username":"main.admin","department":"IT Administration","role":"admin"}'::jsonb,
      updated_at=now() where id=v_id;
  end if;

  select id into v_identity_id from auth.identities where provider='email' and provider_id=v_id::text;
  if v_identity_id is null then
    insert into auth.identities(id,user_id,identity_data,provider,provider_id,last_sign_in_at,created_at,updated_at)
    values(gen_random_uuid()::text,v_id,jsonb_build_object('sub',v_id::text,'email',v_email,'email_verified',true,'phone_verified',false),
      'email',v_id::text,now(),now(),now());
  else
    update auth.identities set user_id=v_id,
      identity_data=jsonb_build_object('sub',v_id::text,'email',v_email,'email_verified',true,'phone_verified',false),
      last_sign_in_at=now(),updated_at=now() where id=v_identity_id;
  end if;

  insert into public.profiles(id,name,username,email,department,role,status,joined)
  values(v_id,'Main Admin','main.admin',v_email,'IT Administration','admin','active',current_date)
  on conflict(id) do update set
    name=excluded.name, username=excluded.username, email=excluded.email,
    department=excluded.department, role=excluded.role, status='active', joined=current_date;
end $$;

do $$
declare
  v_id uuid;
  v_identity_id text;
  v_email text := 'test.hr@assetpulse.local';
begin
  select id into v_id from auth.users where email=v_email;
  if v_id is null then
    insert into auth.users(aud,role,email,encrypted_password,email_confirmed_at,raw_app_meta_data,raw_user_meta_data,created_at,updated_at)
    values('authenticated','authenticated',v_email,crypt('Hr@12345',gen_salt('bf')),now(),
      '{"provider":"email","providers":["email"]}'::jsonb,
      '{"name":"Test HR","username":"test.hr","department":"Human Resources","role":"hr"}'::jsonb,
      now(),now())
    returning id into v_id;
  else
    update auth.users set encrypted_password=crypt('Hr@12345',gen_salt('bf')),email_confirmed_at=now(),
      raw_app_meta_data='{"provider":"email","providers":["email"]}'::jsonb,
      raw_user_meta_data='{"name":"Test HR","username":"test.hr","department":"Human Resources","role":"hr"}'::jsonb,
      updated_at=now() where id=v_id;
  end if;

  select id into v_identity_id from auth.identities where provider='email' and provider_id=v_id::text;
  if v_identity_id is null then
    insert into auth.identities(id,user_id,identity_data,provider,provider_id,last_sign_in_at,created_at,updated_at)
    values(gen_random_uuid()::text,v_id,jsonb_build_object('sub',v_id::text,'email',v_email,'email_verified',true,'phone_verified',false),
      'email',v_id::text,now(),now(),now());
  else
    update auth.identities set user_id=v_id,
      identity_data=jsonb_build_object('sub',v_id::text,'email',v_email,'email_verified',true,'phone_verified',false),
      last_sign_in_at=now(),updated_at=now() where id=v_identity_id;
  end if;

  insert into public.profiles(id,name,username,email,department,role,status,joined)
  values(v_id,'Test HR','test.hr',v_email,'Human Resources','hr','active',current_date)
  on conflict(id) do update set
    name=excluded.name,username=excluded.username,email=excluded.email,
    department=excluded.department,role=excluded.role,status='active',joined=current_date;
end $$;

do $$
declare
  v_id uuid;
  v_identity_id text;
  v_email text := 'test.employee@assetpulse.local';
begin
  select id into v_id from auth.users where email=v_email;
  if v_id is null then
    insert into auth.users(aud,role,email,encrypted_password,email_confirmed_at,raw_app_meta_data,raw_user_meta_data,created_at,updated_at)
    values('authenticated','authenticated',v_email,crypt('Employee@12345',gen_salt('bf')),now(),
      '{"provider":"email","providers":["email"]}'::jsonb,
      '{"name":"Test Employee","username":"test.employee","department":"Operations","role":"employee"}'::jsonb,
      now(),now())
    returning id into v_id;
  else
    update auth.users set encrypted_password=crypt('Employee@12345',gen_salt('bf')),email_confirmed_at=now(),
      raw_app_meta_data='{"provider":"email","providers":["email"]}'::jsonb,
      raw_user_meta_data='{"name":"Test Employee","username":"test.employee","department":"Operations","role":"employee"}'::jsonb,
      updated_at=now() where id=v_id;
  end if;

  select id into v_identity_id from auth.identities where provider='email' and provider_id=v_id::text;
  if v_identity_id is null then
    insert into auth.identities(id,user_id,identity_data,provider,provider_id,last_sign_in_at,created_at,updated_at)
    values(gen_random_uuid()::text,v_id,jsonb_build_object('sub',v_id::text,'email',v_email,'email_verified',true,'phone_verified',false),
      'email',v_id::text,now(),now(),now());
  else
    update auth.identities set user_id=v_id,
      identity_data=jsonb_build_object('sub',v_id::text,'email',v_email,'email_verified',true,'phone_verified',false),
      last_sign_in_at=now(),updated_at=now() where id=v_identity_id;
  end if;

  insert into public.profiles(id,name,username,email,department,role,status,joined)
  values(v_id,'Test Employee','test.employee',v_email,'Operations','employee','active',current_date)
  on conflict(id) do update set
    name=excluded.name,username=excluded.username,email=excluded.email,
    department=excluded.department,role=excluded.role,status='active',joined=current_date;
end $$;
