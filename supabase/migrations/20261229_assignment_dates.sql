ALTER TABLE public.assignments
ADD COLUMN IF NOT EXISTS assigned_from DATE,
ADD COLUMN IF NOT EXISTS assigned_to DATE;

UPDATE public.assignments
SET assigned_from = COALESCE(assigned_from, assigned_at::date),
    assigned_to = COALESCE(assigned_to, CASE
      WHEN returned_at IS NOT NULL THEN returned_at::date
      ELSE NULL
    END);

ALTER TABLE public.assignments
DROP CONSTRAINT IF EXISTS assignments_date_timing_check;

ALTER TABLE public.assignments
ADD CONSTRAINT assignments_date_timing_check CHECK (
  assigned_to IS NULL
  OR assigned_from IS NULL
  OR assigned_to >= assigned_from
);
