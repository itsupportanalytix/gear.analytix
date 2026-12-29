-- Phase 1: employee self-signup, pending account links, and role management.
-- Safe to run more than once.

BEGIN;

DO $$
BEGIN
  IF NOT EXISTS (
    SELECT 1 FROM pg_type t
    JOIN pg_namespace n ON n.oid = t.typnamespace
    WHERE n.nspname = 'public'
      AND t.typname = 'pending_link_status'
  ) THEN
    CREATE TYPE public.pending_link_status AS ENUM (
      'pending',
      'approved',
      'rejected'
    );
  END IF;
END;
$$;

CREATE TABLE IF NOT EXISTS public.pending_employee_links (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  auth_user_id UUID NOT NULL UNIQUE REFERENCES auth.users(id) ON DELETE CASCADE,
  app_user_id UUID NOT NULL UNIQUE REFERENCES public.app_users(id) ON DELETE CASCADE,
  corporate_email TEXT NOT NULL,
  employee_code TEXT,
  suggested_employee_id UUID REFERENCES public.employees(id) ON DELETE SET NULL,
  status public.pending_link_status NOT NULL DEFAULT 'pending',
  reviewed_by UUID REFERENCES public.app_users(id) ON DELETE SET NULL,
  reviewed_at TIMESTAMPTZ,
  notes TEXT,
  created_at TIMESTAMPTZ NOT NULL DEFAULT now()
);

CREATE INDEX IF NOT EXISTS pending_employee_links_status_idx
ON public.pending_employee_links(status, created_at DESC);

CREATE OR REPLACE FUNCTION public.handle_new_auth_user()
RETURNS TRIGGER
LANGUAGE plpgsql
SECURITY DEFINER
SET search_path = ''
AS $$
DECLARE
  v_app_user_id UUID;
  v_suggested_employee_id UUID;
  v_username TEXT;
BEGIN
  v_username := NEW.raw_user_meta_data ->> 'username';

  INSERT INTO public.app_users (
    auth_user_id,
    username,
    account_status
  )
  VALUES (
    NEW.id,
    NULLIF(v_username, ''),
    'inactive'
  )
  ON CONFLICT (auth_user_id) DO NOTHING;

  SELECT id
  INTO v_app_user_id
  FROM public.app_users
  WHERE auth_user_id = NEW.id
  LIMIT 1;

  SELECT id
  INTO v_suggested_employee_id
  FROM public.employees
  WHERE lower(email) = lower(NEW.email)
  LIMIT 1;

  INSERT INTO public.pending_employee_links (
    auth_user_id,
    app_user_id,
    corporate_email,
    suggested_employee_id,
    status
  )
  VALUES (
    NEW.id,
    v_app_user_id,
    NEW.email,
    v_suggested_employee_id,
    'pending'
  )
  ON CONFLICT (auth_user_id) DO NOTHING;

  RETURN NEW;
END;
$$;

DROP TRIGGER IF EXISTS on_auth_user_created ON auth.users;

CREATE TRIGGER on_auth_user_created
AFTER INSERT ON auth.users
FOR EACH ROW
EXECUTE FUNCTION public.handle_new_auth_user();

ALTER TABLE public.pending_employee_links ENABLE ROW LEVEL SECURITY;

DROP POLICY IF EXISTS "pending links own read" ON public.pending_employee_links;
DROP POLICY IF EXISTS "pending links manage" ON public.pending_employee_links;
DROP POLICY IF EXISTS "app_users manage" ON public.app_users;
DROP POLICY IF EXISTS "user_roles manage" ON public.user_roles;

CREATE POLICY "pending links own read"
ON public.pending_employee_links
FOR SELECT
TO authenticated
USING (
  auth_user_id = auth.uid()
  OR public.has_permission('roles.manage')
);

CREATE POLICY "pending links manage"
ON public.pending_employee_links
FOR ALL
TO authenticated
USING (public.has_permission('roles.manage'))
WITH CHECK (public.has_permission('roles.manage'));

CREATE POLICY "app_users manage"
ON public.app_users
FOR ALL
TO authenticated
USING (public.has_permission('roles.manage'))
WITH CHECK (public.has_permission('roles.manage'));

CREATE POLICY "user_roles manage"
ON public.user_roles
FOR ALL
TO authenticated
USING (public.has_permission('roles.manage'))
WITH CHECK (public.has_permission('roles.manage'));

GRANT SELECT
ON public.pending_employee_links
TO authenticated;

GRANT INSERT, UPDATE, DELETE
ON public.pending_employee_links
TO authenticated;

COMMIT;
