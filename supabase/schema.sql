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

CREATE TABLE public.assets (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  asset_no TEXT NOT NULL UNIQUE,
  asset_class public.asset_class NOT NULL,
  category TEXT NOT NULL,
  brand TEXT,
  model TEXT,
  serial_number TEXT UNIQUE,
  mac_id TEXT,
  location_floor TEXT,
  status public.asset_status NOT NULL DEFAULT 'in_stock',
  specs JSONB NOT NULL DEFAULT '{}'::jsonb,
  purchase_date DATE,
  warranty_expiry DATE,
  notes TEXT,
  created_at TIMESTAMPTZ NOT NULL DEFAULT now(),
  updated_at TIMESTAMPTZ NOT NULL DEFAULT now(),
  CONSTRAINT assets_category_for_class_check CHECK (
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

ALTER TABLE public.employees ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.assets ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.assignments ENABLE ROW LEVEL SECURITY;

CREATE POLICY "it_admin full access to employees"
ON public.employees
FOR ALL
TO authenticated
USING (public.is_it_admin())
WITH CHECK (public.is_it_admin());

CREATE POLICY "viewer read access to employees"
ON public.employees
FOR SELECT
TO authenticated
USING (public.is_viewer());

CREATE POLICY "it_admin full access to assets"
ON public.assets
FOR ALL
TO authenticated
USING (public.is_it_admin())
WITH CHECK (public.is_it_admin());

CREATE POLICY "viewer read access to assets"
ON public.assets
FOR SELECT
TO authenticated
USING (public.is_viewer());

CREATE POLICY "it_admin full access to assignments"
ON public.assignments
FOR ALL
TO authenticated
USING (public.is_it_admin())
WITH CHECK (public.is_it_admin());

CREATE POLICY "viewer read access to assignments"
ON public.assignments
FOR SELECT
TO authenticated
USING (public.is_viewer());

GRANT USAGE ON SCHEMA public TO authenticated;
GRANT SELECT, INSERT, UPDATE, DELETE
ON public.employees, public.assets, public.assignments
TO authenticated;

COMMENT ON FUNCTION public.current_user_role() IS
  'Reads the server-controlled app_metadata role from the Supabase JWT.';

COMMENT ON TRIGGER assignments_sync_asset_status ON public.assignments IS
  'Keeps the asset status synchronized with its current assignment.';
