-- Phase 0 repair migration
-- Safe to run more than once.
-- Run this on an existing database after backing it up.

BEGIN;

DO $$
BEGIN
  IF NOT EXISTS (
    SELECT 1 FROM pg_type t
    JOIN pg_namespace n ON n.oid = t.typnamespace
    WHERE n.nspname = 'public' AND t.typname = 'account_status'
  ) THEN
    CREATE TYPE public.account_status AS ENUM ('active', 'inactive');
  END IF;

  IF NOT EXISTS (
    SELECT 1 FROM pg_type t
    JOIN pg_namespace n ON n.oid = t.typnamespace
    WHERE n.nspname = 'public' AND t.typname = 'request_type'
  ) THEN
    CREATE TYPE public.request_type AS ENUM ('new', 'repair', 'replace', 'return');
  END IF;

  IF NOT EXISTS (
    SELECT 1 FROM pg_type t
    JOIN pg_namespace n ON n.oid = t.typnamespace
    WHERE n.nspname = 'public' AND t.typname = 'request_status'
  ) THEN
    CREATE TYPE public.request_status AS ENUM (
      'pending_manager',
      'pending_hr',
      'pending_it',
      'approved',
      'fulfilled',
      'rejected',
      'cancelled'
    );
  END IF;

  IF NOT EXISTS (
    SELECT 1 FROM pg_type t
    JOIN pg_namespace n ON n.oid = t.typnamespace
    WHERE n.nspname = 'public' AND t.typname = 'request_urgency'
  ) THEN
    CREATE TYPE public.request_urgency AS ENUM (
      'standard',
      'urgent',
      'critical'
    );
  END IF;

  IF NOT EXISTS (
    SELECT 1 FROM pg_type t
    JOIN pg_namespace n ON n.oid = t.typnamespace
    WHERE n.nspname = 'public' AND t.typname = 'asset_condition'
  ) THEN
    CREATE TYPE public.asset_condition AS ENUM (
      'brand_new',
      'excellent',
      'good',
      'fair',
      'needs_maintenance'
    );
  END IF;
END;
$$;

CREATE TABLE IF NOT EXISTS public.roles (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  code TEXT NOT NULL UNIQUE,
  name TEXT NOT NULL,
  description TEXT,
  created_at TIMESTAMPTZ NOT NULL DEFAULT now()
);

CREATE TABLE IF NOT EXISTS public.permissions (
  code TEXT PRIMARY KEY,
  description TEXT NOT NULL
);

CREATE TABLE IF NOT EXISTS public.role_permissions (
  role_id UUID NOT NULL REFERENCES public.roles(id) ON DELETE CASCADE,
  permission_code TEXT NOT NULL REFERENCES public.permissions(code) ON DELETE CASCADE,
  PRIMARY KEY (role_id, permission_code)
);

CREATE TABLE IF NOT EXISTS public.app_users (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  auth_user_id UUID NOT NULL UNIQUE REFERENCES auth.users(id) ON DELETE CASCADE,
  employee_id UUID,
  username TEXT UNIQUE,
  account_status public.account_status NOT NULL DEFAULT 'active',
  created_at TIMESTAMPTZ NOT NULL DEFAULT now(),
  updated_at TIMESTAMPTZ NOT NULL DEFAULT now()
);

ALTER TABLE public.app_users
ADD COLUMN IF NOT EXISTS employee_id UUID;

DO $$
BEGIN
  IF NOT EXISTS (
    SELECT 1
    FROM pg_constraint
    WHERE conname = 'app_users_employee_id_fkey'
      AND conrelid = 'public.app_users'::regclass
  ) THEN
    ALTER TABLE public.app_users
    ADD CONSTRAINT app_users_employee_id_fkey
    FOREIGN KEY (employee_id)
    REFERENCES public.employees(id)
    ON DELETE SET NULL;
  END IF;
END;
$$;

CREATE UNIQUE INDEX IF NOT EXISTS app_users_employee_id_uidx
ON public.app_users(employee_id)
WHERE employee_id IS NOT NULL;

CREATE TABLE IF NOT EXISTS public.user_roles (
  app_user_id UUID NOT NULL REFERENCES public.app_users(id) ON DELETE CASCADE,
  role_id UUID NOT NULL REFERENCES public.roles(id) ON DELETE CASCADE,
  assigned_at TIMESTAMPTZ NOT NULL DEFAULT now(),
  PRIMARY KEY (app_user_id, role_id)
);

CREATE TABLE IF NOT EXISTS public.asset_categories (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  name TEXT NOT NULL UNIQUE,
  prefix TEXT NOT NULL UNIQUE,
  asset_class public.asset_class NOT NULL,
  description TEXT,
  active BOOLEAN NOT NULL DEFAULT true,
  created_at TIMESTAMPTZ NOT NULL DEFAULT now()
);

ALTER TABLE public.asset_categories
ADD COLUMN IF NOT EXISTS asset_class public.asset_class;

UPDATE public.asset_categories
SET asset_class = 'employee_asset'
WHERE asset_class IS NULL;

ALTER TABLE public.asset_categories
ALTER COLUMN asset_class SET NOT NULL;

ALTER TABLE public.assets
ADD COLUMN IF NOT EXISTS category_id UUID REFERENCES public.asset_categories(id) ON DELETE SET NULL,
ADD COLUMN IF NOT EXISTS storage_location TEXT,
ADD COLUMN IF NOT EXISTS condition public.asset_condition;

ALTER TABLE public.assets
DROP CONSTRAINT IF EXISTS assets_category_for_class_check;

ALTER TABLE public.assets
ADD CONSTRAINT assets_category_for_class_check CHECK (
  category_id IS NOT NULL
  OR
  (
    asset_class = 'employee_asset'
    AND category IN (
      'Laptop','Desktop','Smartphone','SIM','Monitor','Keyboard','Mouse',
      'Headphone','Webcam','USB Hub','Feature Phone','VoIP Phone'
    )
  )
  OR
  (
    asset_class = 'infrastructure'
    AND category IN (
      'Router','Network Switch','Printer','CCTV','NAS','NVR/DVR','IPBX',
      'GSM Device','Server','Firewall'
    )
  )
);

CREATE TABLE IF NOT EXISTS public.lifecycle_requests (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  request_no TEXT NOT NULL UNIQUE,
  requester_user_id UUID NOT NULL REFERENCES public.app_users(id) ON DELETE RESTRICT,
  target_employee_id UUID NOT NULL REFERENCES public.employees(id) ON DELETE RESTRICT,
  request_type public.request_type NOT NULL,
  requested_category_id UUID REFERENCES public.asset_categories(id) ON DELETE SET NULL,
  requested_asset_id UUID REFERENCES public.assets(id) ON DELETE SET NULL,
  allocated_asset_id UUID REFERENCES public.assets(id) ON DELETE SET NULL,
  urgency public.request_urgency NOT NULL DEFAULT 'standard',
  business_need TEXT NOT NULL,
  status public.request_status NOT NULL DEFAULT 'pending_manager',
  requester_notes TEXT,
  manager_notes TEXT,
  hr_notes TEXT,
  it_notes TEXT,
  manager_approver_id UUID REFERENCES public.app_users(id) ON DELETE SET NULL,
  hr_approver_id UUID REFERENCES public.app_users(id) ON DELETE SET NULL,
  it_approver_id UUID REFERENCES public.app_users(id) ON DELETE SET NULL,
  manager_decision_at TIMESTAMPTZ,
  hr_decision_at TIMESTAMPTZ,
  it_decision_at TIMESTAMPTZ,
  created_at TIMESTAMPTZ NOT NULL DEFAULT now(),
  updated_at TIMESTAMPTZ NOT NULL DEFAULT now()
);

CREATE TABLE IF NOT EXISTS public.lifecycle_request_events (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  request_id UUID NOT NULL REFERENCES public.lifecycle_requests(id) ON DELETE CASCADE,
  actor_user_id UUID REFERENCES public.app_users(id) ON DELETE SET NULL,
  event_type TEXT NOT NULL,
  from_status public.request_status,
  to_status public.request_status,
  notes TEXT,
  created_at TIMESTAMPTZ NOT NULL DEFAULT now()
);

CREATE TABLE IF NOT EXISTS public.audit_events (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  actor_user_id UUID REFERENCES public.app_users(id) ON DELETE SET NULL,
  action TEXT NOT NULL,
  entity_type TEXT NOT NULL,
  entity_id UUID,
  details JSONB NOT NULL DEFAULT '{}'::jsonb,
  created_at TIMESTAMPTZ NOT NULL DEFAULT now()
);

ALTER TABLE public.employees
ADD COLUMN IF NOT EXISTS designation TEXT,
ADD COLUMN IF NOT EXISTS reports_to_employee_id UUID;

DO $$
BEGIN
  IF NOT EXISTS (
    SELECT 1
    FROM pg_constraint
    WHERE conname = 'employees_reports_to_employee_id_fkey'
      AND conrelid = 'public.employees'::regclass
  ) THEN
    ALTER TABLE public.employees
    ADD CONSTRAINT employees_reports_to_employee_id_fkey
    FOREIGN KEY (reports_to_employee_id)
    REFERENCES public.employees(id)
    ON DELETE SET NULL;
  END IF;
END;
$$;

ALTER TABLE public.employees
DROP CONSTRAINT IF EXISTS employees_reports_to_self_check;

ALTER TABLE public.employees
ADD CONSTRAINT employees_reports_to_self_check CHECK (
  reports_to_employee_id IS NULL OR reports_to_employee_id <> id
);

CREATE INDEX IF NOT EXISTS employees_reports_to_employee_id_idx
ON public.employees(reports_to_employee_id);

INSERT INTO public.roles (code, name, description) VALUES
  ('super_admin', 'Super Admin', 'Full system administration'),
  ('it_asset_admin', 'IT Asset Admin', 'Full asset and assignment administration'),
  ('it_support', 'IT Support', 'Asset fulfillment and support operations'),
  ('hr_onboarding', 'HR Onboarding', 'New joiner onboarding requests'),
  ('department_manager', 'Department Manager', 'Approves requests for department employees'),
  ('employee', 'Employee', 'Self-service employee portal'),
  ('viewer', 'Viewer', 'Read-only reporting access')
ON CONFLICT (code) DO UPDATE SET
  name = EXCLUDED.name,
  description = EXCLUDED.description;

INSERT INTO public.permissions (code, description) VALUES
  ('assets.read', 'Read assets'),
  ('assets.manage', 'Create, update, and delete assets'),
  ('employees.read', 'Read employees'),
  ('employees.manage', 'Create and update employees'),
  ('assignments.read', 'Read assignments'),
  ('assignments.manage', 'Create and update assignments'),
  ('requests.read', 'Read lifecycle requests'),
  ('requests.manage', 'Manage lifecycle requests'),
  ('requests.submit', 'Submit lifecycle requests'),
  ('requests.approve_manager', 'Approve requests as department manager'),
  ('requests.approve_hr', 'Approve or initiate HR onboarding requests'),
  ('requests.approve_it', 'Approve IT-stage requests'),
  ('requests.fulfill', 'Allocate and fulfill requests'),
  ('categories.manage', 'Manage dynamic asset categories'),
  ('roles.manage', 'Manage roles and role assignments'),
  ('audit.read', 'Read audit events'),
  ('bulk_import.run', 'Run bulk import')
ON CONFLICT (code) DO UPDATE SET description = EXCLUDED.description;

INSERT INTO public.role_permissions (role_id, permission_code)
SELECT r.id, p.code
FROM public.roles r
CROSS JOIN public.permissions p
WHERE
  r.code = 'super_admin'
  OR (r.code = 'it_asset_admin' AND p.code IN (
    'assets.read','assets.manage','employees.read','employees.manage',
    'assignments.read','assignments.manage','requests.read','requests.manage',
    'requests.approve_it','requests.fulfill','categories.manage',
    'roles.manage','audit.read','bulk_import.run'
  ))
  OR (r.code = 'it_support' AND p.code IN (
    'assets.read','assets.manage','employees.read','assignments.read',
    'assignments.manage','requests.read','requests.approve_it',
    'requests.fulfill','audit.read'
  ))
  OR (r.code = 'hr_onboarding' AND p.code IN (
    'assets.read','employees.read','employees.manage','requests.read',
    'requests.submit','requests.approve_hr','bulk_import.run'
  ))
  OR (r.code = 'department_manager' AND p.code IN (
    'assets.read','employees.read','requests.read','requests.submit',
    'requests.approve_manager'
  ))
  OR (r.code = 'employee' AND p.code IN (
    'assets.read','requests.read','requests.submit'
  ))
  OR (r.code = 'viewer' AND p.code IN (
    'assets.read','employees.read','assignments.read','requests.read','audit.read'
  ))
ON CONFLICT DO NOTHING;

CREATE OR REPLACE FUNCTION public.current_app_user_id()
RETURNS UUID
LANGUAGE sql
STABLE
SECURITY DEFINER
SET search_path = ''
AS $$
  SELECT id
  FROM public.app_users
  WHERE auth_user_id = auth.uid()
  LIMIT 1;
$$;

CREATE OR REPLACE FUNCTION public.has_role(role_code TEXT)
RETURNS BOOLEAN
LANGUAGE sql
STABLE
SECURITY DEFINER
SET search_path = ''
AS $$
  SELECT
    CASE
      WHEN auth.jwt() -> 'app_metadata' ->> 'role' = 'it_admin'
        AND role_code IN ('super_admin', 'it_asset_admin', 'it_support')
        THEN true
      WHEN auth.jwt() -> 'app_metadata' ->> 'role' = 'viewer'
        AND role_code = 'viewer'
        THEN true
      ELSE EXISTS (
        SELECT 1
        FROM public.user_roles ur
        JOIN public.roles r ON r.id = ur.role_id
        JOIN public.app_users au ON au.id = ur.app_user_id
        WHERE au.auth_user_id = auth.uid()
          AND au.account_status = 'active'
          AND r.code = role_code
      )
    END;
$$;

CREATE OR REPLACE FUNCTION public.has_permission(permission_code TEXT)
RETURNS BOOLEAN
LANGUAGE sql
STABLE
SECURITY DEFINER
SET search_path = ''
AS $$
  SELECT
    CASE
      WHEN auth.jwt() -> 'app_metadata' ->> 'role' = 'it_admin'
        THEN permission_code IN (
          'assets.read','assets.manage','employees.read','employees.manage',
          'assignments.read','assignments.manage','requests.read','requests.manage',
          'requests.approve_it','requests.fulfill','categories.manage',
          'audit.read','bulk_import.run'
        )
      WHEN auth.jwt() -> 'app_metadata' ->> 'role' = 'viewer'
        THEN permission_code IN (
          'assets.read','employees.read','assignments.read','requests.read','audit.read'
        )
      ELSE EXISTS (
        SELECT 1
        FROM public.user_roles ur
        JOIN public.roles r ON r.id = ur.role_id
        JOIN public.role_permissions rp ON rp.role_id = r.id
        JOIN public.app_users au ON au.id = ur.app_user_id
        WHERE au.auth_user_id = auth.uid()
          AND au.account_status = 'active'
          AND rp.permission_code = permission_code
      )
    END;
$$;

ALTER TABLE public.employees ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.assets ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.assignments ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.app_users ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.roles ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.permissions ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.role_permissions ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.user_roles ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.asset_categories ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.lifecycle_requests ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.lifecycle_request_events ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.audit_events ENABLE ROW LEVEL SECURITY;

DROP POLICY IF EXISTS "it_admin full access to employees" ON public.employees;
DROP POLICY IF EXISTS "viewer read access to employees" ON public.employees;
DROP POLICY IF EXISTS "it_admin full access to assets" ON public.assets;
DROP POLICY IF EXISTS "viewer read access to assets" ON public.assets;
DROP POLICY IF EXISTS "it_admin full access to assignments" ON public.assignments;
DROP POLICY IF EXISTS "viewer read access to assignments" ON public.assignments;
DROP POLICY IF EXISTS "employees manage" ON public.employees;
DROP POLICY IF EXISTS "employees read" ON public.employees;
DROP POLICY IF EXISTS "employees own read" ON public.employees;
DROP POLICY IF EXISTS "assets manage" ON public.assets;
DROP POLICY IF EXISTS "assets read" ON public.assets;
DROP POLICY IF EXISTS "assets own read" ON public.assets;
DROP POLICY IF EXISTS "assignments manage" ON public.assignments;
DROP POLICY IF EXISTS "assignments read" ON public.assignments;
DROP POLICY IF EXISTS "assignments own read" ON public.assignments;
DROP POLICY IF EXISTS "app_users own read" ON public.app_users;
DROP POLICY IF EXISTS "roles read" ON public.roles;
DROP POLICY IF EXISTS "permissions read" ON public.permissions;
DROP POLICY IF EXISTS "role_permissions read" ON public.role_permissions;
DROP POLICY IF EXISTS "user_roles own read" ON public.user_roles;
DROP POLICY IF EXISTS "asset_categories read" ON public.asset_categories;
DROP POLICY IF EXISTS "asset_categories manage" ON public.asset_categories;
DROP POLICY IF EXISTS "lifecycle_requests own read" ON public.lifecycle_requests;
DROP POLICY IF EXISTS "lifecycle_requests submit" ON public.lifecycle_requests;
DROP POLICY IF EXISTS "lifecycle_requests manage" ON public.lifecycle_requests;
DROP POLICY IF EXISTS "lifecycle_request_events read" ON public.lifecycle_request_events;
DROP POLICY IF EXISTS "lifecycle_request_events manage" ON public.lifecycle_request_events;
DROP POLICY IF EXISTS "audit_events read" ON public.audit_events;

CREATE POLICY "employees manage"
ON public.employees FOR ALL TO authenticated
USING (public.has_permission('employees.manage'))
WITH CHECK (public.has_permission('employees.manage'));

CREATE POLICY "employees read"
ON public.employees FOR SELECT TO authenticated
USING (public.has_permission('employees.read'));

CREATE POLICY "employees own read"
ON public.employees FOR SELECT TO authenticated
USING (
  EXISTS (
    SELECT 1 FROM public.app_users au
    WHERE au.auth_user_id = auth.uid()
      AND au.employee_id = employees.id
      AND au.account_status = 'active'
  )
);

CREATE POLICY "assets manage"
ON public.assets FOR ALL TO authenticated
USING (public.has_permission('assets.manage'))
WITH CHECK (public.has_permission('assets.manage'));

CREATE POLICY "assets read"
ON public.assets FOR SELECT TO authenticated
USING (public.has_permission('assets.read'));

CREATE POLICY "assets own read"
ON public.assets FOR SELECT TO authenticated
USING (
  EXISTS (
    SELECT 1
    FROM public.app_users au
    JOIN public.assignments a ON a.employee_id = au.employee_id
    WHERE au.auth_user_id = auth.uid()
      AND au.account_status = 'active'
      AND a.asset_id = assets.id
      AND a.returned_at IS NULL
  )
);

CREATE POLICY "assignments manage"
ON public.assignments FOR ALL TO authenticated
USING (public.has_permission('assignments.manage'))
WITH CHECK (public.has_permission('assignments.manage'));

CREATE POLICY "assignments read"
ON public.assignments FOR SELECT TO authenticated
USING (public.has_permission('assignments.read'));

CREATE POLICY "assignments own read"
ON public.assignments FOR SELECT TO authenticated
USING (
  EXISTS (
    SELECT 1 FROM public.app_users au
    WHERE au.auth_user_id = auth.uid()
      AND au.employee_id = assignments.employee_id
      AND au.account_status = 'active'
  )
);

CREATE POLICY "app_users own read"
ON public.app_users FOR SELECT TO authenticated
USING (
  auth_user_id = auth.uid()
  OR public.has_permission('roles.manage')
);

CREATE POLICY "roles read"
ON public.roles FOR SELECT TO authenticated USING (true);

CREATE POLICY "permissions read"
ON public.permissions FOR SELECT TO authenticated USING (true);

CREATE POLICY "role_permissions read"
ON public.role_permissions FOR SELECT TO authenticated USING (true);

CREATE POLICY "user_roles own read"
ON public.user_roles FOR SELECT TO authenticated
USING (
  app_user_id = public.current_app_user_id()
  OR public.has_permission('roles.manage')
);

CREATE POLICY "asset_categories read"
ON public.asset_categories FOR SELECT TO authenticated USING (true);

CREATE POLICY "asset_categories manage"
ON public.asset_categories FOR ALL TO authenticated
USING (public.has_permission('categories.manage'))
WITH CHECK (public.has_permission('categories.manage'));

CREATE POLICY "lifecycle_requests own read"
ON public.lifecycle_requests FOR SELECT TO authenticated
USING (
  requester_user_id = public.current_app_user_id()
  OR public.has_permission('requests.read')
);

CREATE POLICY "lifecycle_requests submit"
ON public.lifecycle_requests FOR INSERT TO authenticated
WITH CHECK (
  requester_user_id = public.current_app_user_id()
  AND public.has_permission('requests.submit')
);

CREATE POLICY "lifecycle_requests manage"
ON public.lifecycle_requests FOR UPDATE TO authenticated
USING (
  public.has_permission('requests.manage')
  OR public.has_permission('requests.approve_manager')
  OR public.has_permission('requests.approve_hr')
  OR public.has_permission('requests.approve_it')
)
WITH CHECK (
  public.has_permission('requests.manage')
  OR public.has_permission('requests.approve_manager')
  OR public.has_permission('requests.approve_hr')
  OR public.has_permission('requests.approve_it')
);

CREATE POLICY "lifecycle_request_events read"
ON public.lifecycle_request_events FOR SELECT TO authenticated
USING (public.has_permission('requests.read'));

CREATE POLICY "lifecycle_request_events manage"
ON public.lifecycle_request_events FOR INSERT TO authenticated
WITH CHECK (
  public.has_permission('requests.manage')
  OR public.has_permission('requests.approve_manager')
  OR public.has_permission('requests.approve_hr')
  OR public.has_permission('requests.approve_it')
);

CREATE POLICY "audit_events read"
ON public.audit_events FOR SELECT TO authenticated
USING (public.has_permission('audit.read'));

GRANT USAGE ON SCHEMA public TO authenticated;
GRANT SELECT, INSERT, UPDATE, DELETE
ON public.employees, public.assets, public.assignments
TO authenticated;

GRANT SELECT
ON public.app_users, public.roles, public.permissions,
   public.role_permissions, public.user_roles, public.asset_categories,
   public.lifecycle_requests, public.lifecycle_request_events,
   public.audit_events
TO authenticated;

GRANT INSERT, UPDATE, DELETE
ON public.app_users, public.roles, public.permissions,
   public.role_permissions, public.user_roles, public.asset_categories,
   public.lifecycle_requests, public.lifecycle_request_events,
   public.audit_events
TO authenticated;

COMMIT;
