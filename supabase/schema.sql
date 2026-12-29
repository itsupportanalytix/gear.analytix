-- IT Asset & Infrastructure Management
-- Run this file in a fresh Supabase/PostgreSQL database.

CREATE TYPE public.employee_status AS ENUM ('active', 'offboarded');

CREATE TYPE public.asset_class AS ENUM ('employee_asset', 'infrastructure');

CREATE TYPE public.asset_status AS ENUM (
  'in_stock',
  'assigned',
  'active_infra',
  'in_repair',
  'retired'
);

CREATE TYPE public.account_status AS ENUM ('active', 'inactive');

CREATE TYPE public.request_type AS ENUM (
  'new',
  'repair',
  'replace',
  'return'
);

CREATE TYPE public.request_status AS ENUM (
  'pending_manager',
  'pending_hr',
  'pending_it',
  'approved',
  'fulfilled',
  'rejected',
  'cancelled'
);

CREATE TYPE public.request_urgency AS ENUM (
  'standard',
  'urgent',
  'critical'
);

CREATE TYPE public.asset_condition AS ENUM (
  'brand_new',
  'excellent',
  'good',
  'fair',
  'needs_maintenance'
);

CREATE TABLE public.roles (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  code TEXT NOT NULL UNIQUE,
  name TEXT NOT NULL,
  description TEXT,
  created_at TIMESTAMPTZ NOT NULL DEFAULT now()
);

CREATE TABLE public.permissions (
  code TEXT PRIMARY KEY,
  description TEXT NOT NULL
);

CREATE TABLE public.role_permissions (
  role_id UUID NOT NULL REFERENCES public.roles(id) ON DELETE CASCADE,
  permission_code TEXT NOT NULL REFERENCES public.permissions(code) ON DELETE CASCADE,
  PRIMARY KEY (role_id, permission_code)
);

CREATE TABLE public.app_users (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  auth_user_id UUID NOT NULL UNIQUE REFERENCES auth.users(id) ON DELETE CASCADE,
  username TEXT UNIQUE,
  account_status public.account_status NOT NULL DEFAULT 'active',
  created_at TIMESTAMPTZ NOT NULL DEFAULT now(),
  updated_at TIMESTAMPTZ NOT NULL DEFAULT now()
);

CREATE TABLE public.user_roles (
  app_user_id UUID NOT NULL REFERENCES public.app_users(id) ON DELETE CASCADE,
  role_id UUID NOT NULL REFERENCES public.roles(id) ON DELETE CASCADE,
  assigned_at TIMESTAMPTZ NOT NULL DEFAULT now(),
  PRIMARY KEY (app_user_id, role_id)
);

CREATE TABLE public.employees (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  emp_code TEXT NOT NULL UNIQUE,
  full_name TEXT NOT NULL,
  email TEXT UNIQUE,
  department TEXT,
  floor TEXT,
  designation TEXT,
  reports_to_employee_id UUID REFERENCES public.employees(id) ON DELETE SET NULL,
  status public.employee_status NOT NULL DEFAULT 'active',
  created_at TIMESTAMPTZ NOT NULL DEFAULT now(),
  CONSTRAINT employees_reports_to_self_check CHECK (
    reports_to_employee_id IS NULL OR reports_to_employee_id <> id
  )
);

ALTER TABLE public.app_users
ADD COLUMN employee_id UUID UNIQUE REFERENCES public.employees(id) ON DELETE SET NULL;

CREATE TABLE public.asset_categories (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  name TEXT NOT NULL UNIQUE,
  prefix TEXT NOT NULL UNIQUE,
  asset_class public.asset_class NOT NULL,
  description TEXT,
  active BOOLEAN NOT NULL DEFAULT true,
  created_at TIMESTAMPTZ NOT NULL DEFAULT now()
);

CREATE TABLE public.assets (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  asset_no TEXT NOT NULL UNIQUE,
  asset_class public.asset_class NOT NULL,
  category TEXT NOT NULL,
  category_id UUID REFERENCES public.asset_categories(id) ON DELETE SET NULL,
  brand TEXT,
  model TEXT,
  serial_number TEXT UNIQUE,
  mac_id TEXT,
  location_floor TEXT,
  storage_location TEXT,
  condition public.asset_condition,
  status public.asset_status NOT NULL DEFAULT 'in_stock',
  specs JSONB NOT NULL DEFAULT '{}'::jsonb,
  purchase_date DATE,
  warranty_expiry DATE,
  notes TEXT,
  created_at TIMESTAMPTZ NOT NULL DEFAULT now(),
  updated_at TIMESTAMPTZ NOT NULL DEFAULT now(),
  CONSTRAINT assets_category_for_class_check CHECK (
    category_id IS NOT NULL
    OR
    (
      asset_class = 'employee_asset'
      AND category IN (
        'Laptop',
        'Desktop',
        'Smartphone',
        'SIM',
        'Monitor',
        'Keyboard',
        'Mouse',
        'Headphone',
        'Webcam',
        'USB Hub',
        'Feature Phone',
        'VoIP Phone'
      )
    )
    OR
    (
      asset_class = 'infrastructure'
      AND category IN (
        'Router',
        'Network Switch',
        'Printer',
        'CCTV',
        'NAS',
        'NVR/DVR',
        'IPBX',
        'GSM Device',
        'Server',
        'Firewall'
      )
    )
  ),
  CONSTRAINT assets_warranty_after_purchase_check CHECK (
    purchase_date IS NULL
    OR warranty_expiry IS NULL
    OR warranty_expiry >= purchase_date
  )
);

CREATE TABLE public.assignments (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  asset_id UUID NOT NULL REFERENCES public.assets(id) ON DELETE CASCADE,
  employee_id UUID REFERENCES public.employees(id) ON DELETE SET NULL,
  assigned_at TIMESTAMPTZ NOT NULL DEFAULT now(),
  assigned_from DATE,
  assigned_to DATE,
  returned_at TIMESTAMPTZ,
  condition_on_return TEXT,
  notes TEXT,
  CONSTRAINT assignments_return_timing_check CHECK (
    returned_at IS NULL OR returned_at >= assigned_at
  ),
  CONSTRAINT assignments_date_timing_check CHECK (
    assigned_to IS NULL
    OR assigned_from IS NULL
    OR assigned_to >= assigned_from
  )
);

CREATE TABLE public.lifecycle_requests (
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

CREATE TABLE public.lifecycle_request_events (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  request_id UUID NOT NULL REFERENCES public.lifecycle_requests(id) ON DELETE CASCADE,
  actor_user_id UUID REFERENCES public.app_users(id) ON DELETE SET NULL,
  event_type TEXT NOT NULL,
  from_status public.request_status,
  to_status public.request_status,
  notes TEXT,
  created_at TIMESTAMPTZ NOT NULL DEFAULT now()
);

CREATE TABLE public.audit_events (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  actor_user_id UUID REFERENCES public.app_users(id) ON DELETE SET NULL,
  action TEXT NOT NULL,
  entity_type TEXT NOT NULL,
  entity_id UUID,
  details JSONB NOT NULL DEFAULT '{}'::jsonb,
  created_at TIMESTAMPTZ NOT NULL DEFAULT now()
);

CREATE INDEX employees_department_idx ON public.employees(department);
CREATE INDEX employees_floor_idx ON public.employees(floor);
CREATE INDEX employees_status_idx ON public.employees(status);
CREATE INDEX employees_reports_to_employee_id_idx
  ON public.employees(reports_to_employee_id);

CREATE INDEX assets_asset_class_idx ON public.assets(asset_class);
CREATE INDEX assets_category_idx ON public.assets(category);
CREATE INDEX assets_status_idx ON public.assets(status);
CREATE INDEX assets_location_floor_idx ON public.assets(location_floor);
CREATE INDEX assets_class_status_idx ON public.assets(asset_class, status);
CREATE INDEX assets_specs_gin_idx ON public.assets USING gin(specs);

CREATE INDEX assignments_asset_id_idx ON public.assignments(asset_id);
CREATE INDEX assignments_employee_id_idx ON public.assignments(employee_id);
CREATE INDEX assignments_assigned_at_idx ON public.assignments(assigned_at DESC);
CREATE UNIQUE INDEX assignments_one_active_per_asset_idx
  ON public.assignments(asset_id)
  WHERE returned_at IS NULL;

CREATE OR REPLACE FUNCTION public.set_updated_at()
RETURNS TRIGGER
LANGUAGE plpgsql
AS $$
BEGIN
  NEW.updated_at = now();
  RETURN NEW;
END;
$$;

CREATE TRIGGER assets_set_updated_at
BEFORE UPDATE ON public.assets
FOR EACH ROW
EXECUTE FUNCTION public.set_updated_at();

CREATE OR REPLACE FUNCTION public.sync_asset_status_on_assignment()
RETURNS TRIGGER
LANGUAGE plpgsql
AS $$
BEGIN
  IF TG_OP = 'INSERT' THEN
    IF NEW.returned_at IS NULL THEN
      UPDATE public.assets
      SET status = 'assigned'
      WHERE id = NEW.asset_id;
    END IF;
  ELSE
    IF NEW.returned_at IS NULL AND OLD.returned_at IS NOT NULL THEN
      UPDATE public.assets
      SET status = 'assigned'
      WHERE id = NEW.asset_id;
    ELSIF NEW.returned_at IS NOT NULL AND OLD.returned_at IS NULL THEN
      UPDATE public.assets
      SET status = 'in_stock'
      WHERE id = NEW.asset_id
        AND status NOT IN ('in_repair', 'retired');
    END IF;
  END IF;

  RETURN NEW;
END;
$$;

CREATE TRIGGER assignments_sync_asset_status
AFTER INSERT OR UPDATE OF returned_at ON public.assignments
FOR EACH ROW
EXECUTE FUNCTION public.sync_asset_status_on_assignment();

CREATE OR REPLACE FUNCTION public.current_user_role()
RETURNS TEXT
LANGUAGE sql
STABLE
SECURITY DEFINER
SET search_path = ''
AS $$
  SELECT auth.jwt() -> 'app_metadata' ->> 'role';
$$;

CREATE OR REPLACE FUNCTION public.is_it_admin()
RETURNS BOOLEAN
LANGUAGE sql
STABLE
SECURITY DEFINER
SET search_path = ''
AS $$
  SELECT public.current_user_role() = 'it_admin';
$$;

CREATE OR REPLACE FUNCTION public.is_viewer()
RETURNS BOOLEAN
LANGUAGE sql
STABLE
SECURITY DEFINER
SET search_path = ''
AS $$
  SELECT public.current_user_role() = 'viewer';
$$;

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
          'roles.manage','audit.read','bulk_import.run'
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

CREATE POLICY "it_admin full access to employees"
ON public.employees
FOR ALL
TO authenticated
USING (public.has_permission('employees.manage'))
WITH CHECK (public.has_permission('employees.manage'));

CREATE POLICY "viewer read access to employees"
ON public.employees
FOR SELECT
TO authenticated
USING (public.has_permission('employees.read'));

CREATE POLICY "it_admin full access to assets"
ON public.assets
FOR ALL
TO authenticated
USING (public.has_permission('assets.manage'))
WITH CHECK (public.has_permission('assets.manage'));

CREATE POLICY "viewer read access to assets"
ON public.assets
FOR SELECT
TO authenticated
USING (public.has_permission('assets.read'));

CREATE POLICY "it_admin full access to assignments"
ON public.assignments
FOR ALL
TO authenticated
USING (public.has_permission('assignments.manage'))
WITH CHECK (public.has_permission('assignments.manage'));

CREATE POLICY "viewer read access to assignments"
ON public.assignments
FOR SELECT
TO authenticated
USING (public.has_permission('assignments.read'));

CREATE POLICY "employee own read access to employees"
ON public.employees
FOR SELECT
TO authenticated
USING (
  EXISTS (
    SELECT 1
    FROM public.app_users au
    WHERE au.auth_user_id = auth.uid()
      AND au.employee_id = employees.id
      AND au.account_status = 'active'
  )
);

CREATE POLICY "employee own read access to assets"
ON public.assets
FOR SELECT
TO authenticated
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

CREATE POLICY "employee own read access to assignments"
ON public.assignments
FOR SELECT
TO authenticated
USING (
  EXISTS (
    SELECT 1
    FROM public.app_users au
    WHERE au.auth_user_id = auth.uid()
      AND au.employee_id = assignments.employee_id
      AND au.account_status = 'active'
  )
);

CREATE POLICY "app_users own read"
ON public.app_users
FOR SELECT
TO authenticated
USING (
  auth_user_id = auth.uid()
  OR public.has_permission('roles.manage')
);

CREATE POLICY "roles read"
ON public.roles
FOR SELECT
TO authenticated
USING (true);

CREATE POLICY "permissions read"
ON public.permissions
FOR SELECT
TO authenticated
USING (true);

CREATE POLICY "role_permissions read"
ON public.role_permissions
FOR SELECT
TO authenticated
USING (true);

CREATE POLICY "user_roles own read"
ON public.user_roles
FOR SELECT
TO authenticated
USING (
  app_user_id = public.current_app_user_id()
  OR public.has_permission('roles.manage')
);

CREATE POLICY "asset_categories read"
ON public.asset_categories
FOR SELECT
TO authenticated
USING (true);

CREATE POLICY "asset_categories manage"
ON public.asset_categories
FOR ALL
TO authenticated
USING (public.has_permission('categories.manage'))
WITH CHECK (public.has_permission('categories.manage'));

CREATE POLICY "lifecycle_requests own read"
ON public.lifecycle_requests
FOR SELECT
TO authenticated
USING (
  requester_user_id = public.current_app_user_id()
  OR public.has_permission('requests.read')
);

CREATE POLICY "lifecycle_requests submit"
ON public.lifecycle_requests
FOR INSERT
TO authenticated
WITH CHECK (
  requester_user_id = public.current_app_user_id()
  AND public.has_permission('requests.submit')
);

CREATE POLICY "lifecycle_requests manage"
ON public.lifecycle_requests
FOR UPDATE
TO authenticated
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
ON public.lifecycle_request_events
FOR SELECT
TO authenticated
USING (public.has_permission('requests.read'));

CREATE POLICY "lifecycle_request_events manage"
ON public.lifecycle_request_events
FOR INSERT
TO authenticated
WITH CHECK (
  public.has_permission('requests.manage')
  OR public.has_permission('requests.approve_manager')
  OR public.has_permission('requests.approve_hr')
  OR public.has_permission('requests.approve_it')
);

CREATE POLICY "audit_events read"
ON public.audit_events
FOR SELECT
TO authenticated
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

COMMENT ON FUNCTION public.current_user_role() IS
  'Reads the server-controlled app_metadata role from the Supabase JWT.';

COMMENT ON TRIGGER assignments_sync_asset_status ON public.assignments IS
  'Keeps the asset status synchronized with its current assignment.';
