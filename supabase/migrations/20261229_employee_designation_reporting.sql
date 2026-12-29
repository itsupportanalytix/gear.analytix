ALTER TABLE public.employees
ADD COLUMN IF NOT EXISTS designation TEXT,
ADD COLUMN IF NOT EXISTS reports_to_employee_id UUID;

ALTER TABLE public.employees
DROP CONSTRAINT IF EXISTS employees_reports_to_employee_id_fkey;

ALTER TABLE public.employees
ADD CONSTRAINT employees_reports_to_employee_id_fkey
FOREIGN KEY (reports_to_employee_id)
REFERENCES public.employees(id)
ON DELETE SET NULL;

ALTER TABLE public.employees
DROP CONSTRAINT IF EXISTS employees_reports_to_self_check;

ALTER TABLE public.employees
ADD CONSTRAINT employees_reports_to_self_check CHECK (
  reports_to_employee_id IS NULL OR reports_to_employee_id <> id
);

CREATE INDEX IF NOT EXISTS employees_reports_to_employee_id_idx
ON public.employees(reports_to_employee_id);
