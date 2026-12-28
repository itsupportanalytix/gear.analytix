-- Replace the broad "Machine" category with separate Laptop/Desktop choices.

BEGIN;

UPDATE public.assets
SET category = 'Laptop'
WHERE asset_class = 'employee_asset'
  AND category = 'Machine';

ALTER TABLE public.assets
DROP CONSTRAINT IF EXISTS assets_category_for_class_check;

ALTER TABLE public.assets
ADD CONSTRAINT assets_category_for_class_check CHECK (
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
);

COMMIT;
