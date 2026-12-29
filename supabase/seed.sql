-- Deterministic sample data for local development and demos.
-- Safe to rerun: rows use fixed UUIDs and conflict handling.

INSERT INTO public.roles (code, name, description) VALUES
  ('super_admin', 'Super Admin', 'Full system administration'),
  ('it_asset_admin', 'IT Asset Admin', 'Full asset and assignment administration'),
  ('it_support', 'IT Support', 'Asset fulfillment and support operations'),
  ('hr_onboarding', 'HR Onboarding', 'New joiner onboarding requests'),
  ('department_manager', 'Department Manager', 'Approves requests for department employees'),
  ('employee', 'Employee', 'Self-service employee portal'),
  ('viewer', 'Viewer', 'Read-only reporting access')
ON CONFLICT (code) DO UPDATE SET name = EXCLUDED.name, description = EXCLUDED.description;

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

INSERT INTO public.asset_categories (name, prefix, asset_class, description) VALUES
  ('Laptop', 'LAP', 'employee_asset', 'Portable workstation'),
  ('Desktop', 'DES', 'employee_asset', 'Desktop workstation'),
  ('Smartphone', 'PHN', 'employee_asset', 'Mobile smartphone'),
  ('SIM', 'SIM', 'employee_asset', 'Mobile SIM card'),
  ('Monitor', 'MON', 'employee_asset', 'External display'),
  ('Keyboard', 'KEY', 'employee_asset', 'Keyboard'),
  ('Mouse', 'MSE', 'employee_asset', 'Mouse'),
  ('Headphone', 'HDP', 'employee_asset', 'Headphone or headset'),
  ('Webcam', 'CAM', 'employee_asset', 'Web camera'),
  ('USB Hub', 'HUB', 'employee_asset', 'USB hub'),
  ('Feature Phone', 'FPH', 'employee_asset', 'Feature phone'),
  ('VoIP Phone', 'VOI', 'employee_asset', 'VoIP desk phone'),
  ('Router', 'RTR', 'infrastructure', 'Network router'),
  ('Network Switch', 'SWI', 'infrastructure', 'Network switch'),
  ('Printer', 'PRN', 'infrastructure', 'Network printer'),
  ('CCTV', 'CTV', 'infrastructure', 'Security camera'),
  ('NAS', 'NAS', 'infrastructure', 'Network attached storage'),
  ('NVR/DVR', 'NVR', 'infrastructure', 'Video recorder'),
  ('IPBX', 'IPX', 'infrastructure', 'IP telephone exchange'),
  ('GSM Device', 'GSM', 'infrastructure', 'GSM gateway'),
  ('Server', 'SRV', 'infrastructure', 'Server'),
  ('Firewall', 'FWL', 'infrastructure', 'Network firewall')
ON CONFLICT (name) DO UPDATE SET
  prefix = EXCLUDED.prefix,
  asset_class = EXCLUDED.asset_class,
  description = EXCLUDED.description;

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
    'audit.read','bulk_import.run'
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

INSERT INTO public.employees (
  id,
  emp_code,
  full_name,
  email,
  department,
  floor,
  designation,
  reports_to_employee_id,
  status
) VALUES
  ('10000000-0000-4000-8000-000000000001', 'EMP-104', 'Aisha Rahman', 'aisha.rahman@example.com', 'Engineering', 'Floor 2', 'Senior Software Engineer', NULL, 'active'),
  ('10000000-0000-4000-8000-000000000002', 'EMP-118', 'Daniel Kim', 'daniel.kim@example.com', 'Finance', 'Floor 1', 'Financial Analyst', NULL, 'active'),
  ('10000000-0000-4000-8000-000000000003', 'EMP-121', 'Maria Santos', 'maria.santos@example.com', 'Operations', 'Ground Floor', 'Operations Manager', NULL, 'active'),
  ('10000000-0000-4000-8000-000000000004', 'EMP-137', 'Noah Williams', 'noah.williams@example.com', 'Sales', 'Floor 2', 'Account Executive', '10000000-0000-4000-8000-000000000003', 'active'),
  ('10000000-0000-4000-8000-000000000005', 'EMP-142', 'Priya Nair', 'priya.nair@example.com', 'Human Resources', 'Floor 1', 'HR Business Partner', NULL, 'active'),
  ('10000000-0000-4000-8000-000000000006', 'EMP-156', 'Omar Haddad', 'omar.haddad@example.com', 'Support', 'Ground Floor', 'Support Specialist', '10000000-0000-4000-8000-000000000003', 'active'),
  ('10000000-0000-4000-8000-000000000007', 'EMP-163', 'Sofia Martinez', 'sofia.martinez@example.com', 'Marketing', 'Floor 2', 'Marketing Specialist', NULL, 'active'),
  ('10000000-0000-4000-8000-000000000008', 'EMP-171', 'Ethan Brown', 'ethan.brown@example.com', 'Engineering', 'Floor 2', 'Software Engineer', '10000000-0000-4000-8000-000000000001', 'offboarded')
ON CONFLICT (id) DO UPDATE SET
  emp_code = EXCLUDED.emp_code,
  full_name = EXCLUDED.full_name,
  email = EXCLUDED.email,
  department = EXCLUDED.department,
  floor = EXCLUDED.floor,
  designation = EXCLUDED.designation,
  reports_to_employee_id = EXCLUDED.reports_to_employee_id,
  status = EXCLUDED.status;

INSERT INTO public.assets (
  id,
  asset_no,
  asset_class,
  category,
  brand,
  model,
  serial_number,
  mac_id,
  location_floor,
  status,
  specs,
  purchase_date,
  warranty_expiry,
  notes
) VALUES
  ('20000000-0000-4000-8000-000000000001', 'AST-0001', 'employee_asset', 'Laptop', 'Dell', 'Latitude 7440', 'DL7440-001', 'D8-3A-DD-12-34-01', NULL, 'assigned',
   '{"cpu":"Intel Core i7-1365U","ram":"32 GB","ssd":"1 TB NVMe","os":"Windows 11 Pro","ip_address":"10.20.2.41"}', '2025-02-10', '2028-02-10', 'Primary engineering workstation'),
  ('20000000-0000-4000-8000-000000000002', 'AST-0002', 'employee_asset', 'Smartphone', 'Apple', 'iPhone 15', 'IPH15-002', 'A0-12-34-56-78-02', NULL, 'assigned',
   '{"imei":"352099001234567","storage":"256 GB","os":"iOS 18"}', '2025-03-15', '2026-03-15', 'Company mobile'),
  ('20000000-0000-4000-8000-000000000003', 'AST-0003', 'employee_asset', 'SIM', 'Vodafone', 'Business SIM', 'SIM-003', NULL, NULL, 'assigned',
   '{"phone_number":"+1 555 010 104","carrier":"Vodafone","iccid":"8944110012345678903"}', '2025-03-15', NULL, 'Corporate voice and data'),
  ('20000000-0000-4000-8000-000000000004', 'AST-0004', 'employee_asset', 'Monitor', 'Dell', 'UltraSharp U2723QE', 'DU2723-004', NULL, NULL, 'assigned',
   '{}', '2025-01-20', '2028-01-20', '27-inch 4K monitor'),
  ('20000000-0000-4000-8000-000000000005', 'AST-0005', 'employee_asset', 'Keyboard', 'Logitech', 'MX Keys S', 'LMXKS-005', NULL, NULL, 'in_stock',
   '{}', '2025-01-20', '2027-01-20', 'Wireless keyboard'),
  ('20000000-0000-4000-8000-000000000006', 'AST-0006', 'employee_asset', 'Mouse', 'Logitech', 'MX Master 3S', 'LMXM3-006', NULL, NULL, 'in_stock',
   '{}', '2025-01-20', '2027-01-20', 'Wireless mouse'),
  ('20000000-0000-4000-8000-000000000007', 'AST-0007', 'employee_asset', 'Headphone', 'Jabra', 'Evolve2 65', 'JE265-007', NULL, NULL, 'in_stock',
   '{}', '2025-04-03', '2027-04-03', 'UC headset'),
  ('20000000-0000-4000-8000-000000000008', 'AST-0008', 'employee_asset', 'Webcam', 'Logitech', 'Brio 4K', 'LBRIO-008', NULL, NULL, 'in_stock',
   '{}', '2025-04-03', '2027-04-03', '4K conference camera'),
  ('20000000-0000-4000-8000-000000000009', 'AST-0009', 'employee_asset', 'USB Hub', 'Anker', 'PowerExpand 8-in-1', 'APX81-009', NULL, NULL, 'in_stock',
   '{}', '2025-04-03', '2027-04-03', 'USB-C hub'),
  ('20000000-0000-4000-8000-000000000010', 'AST-0010', 'employee_asset', 'Feature Phone', 'Nokia', '110 4G', 'NK110-010', NULL, NULL, 'in_stock',
   '{"imei":"356712001234567","storage":"128 MB","os":"KaiOS"}', '2025-05-12', '2026-05-12', 'On-call backup phone'),
  ('20000000-0000-4000-8000-000000000011', 'AST-0011', 'employee_asset', 'VoIP Phone', 'Cisco', 'IP Phone 8851', 'C8851-011', '00-11-22-33-44-11', NULL, 'in_stock',
   '{"ip_address":"10.20.4.11","firmware":"14.3(1)"}', '2025-05-12', '2028-05-12', 'Desk phone'),
  ('20000000-0000-4000-8000-000000000012', 'AST-0012', 'employee_asset', 'Laptop', 'Lenovo', 'ThinkPad T14', 'LT14-012', 'D8-3A-DD-12-34-12', NULL, 'in_repair',
   '{"cpu":"AMD Ryzen 7 PRO 6850U","ram":"32 GB","ssd":"512 GB NVMe","os":"Windows 11 Pro","ip_address":"10.20.2.52"}', '2024-08-19', '2027-08-19', 'Keyboard replacement in progress'),
  ('20000000-0000-4000-8000-000000000013', 'AST-0013', 'employee_asset', 'Laptop', 'HP', 'EliteBook 840 G8', 'HE840-013', 'D8-3A-DD-12-34-13', NULL, 'retired',
   '{"cpu":"Intel Core i5-1145G7","ram":"16 GB","ssd":"512 GB NVMe","os":"Windows 10 Pro","ip_address":"10.20.2.63"}', '2021-07-10', '2024-07-10', 'Retired after end of lifecycle'),
  ('20000000-0000-4000-8000-000000000014', 'AST-0014', 'infrastructure', 'Router', 'Cisco', 'ISR 4331', 'ISR4331-014', '00-1A-2B-3C-4D-14', 'Floor 1 - MDF', 'active_infra',
   '{"ip_address":"10.20.0.1","ports":4,"firmware":"17.09.04a"}', '2024-09-01', '2029-09-01', 'Primary floor router'),
  ('20000000-0000-4000-8000-000000000015', 'AST-0015', 'infrastructure', 'Network Switch', 'Cisco', 'Catalyst 9300-48P', 'CS9300-015', '00-1A-2B-3C-4D-15', 'Floor 2 - Server Room', 'active_infra',
   '{"ip_address":"10.20.0.15","ports":48,"firmware":"17.09.04a"}', '2024-09-01', '2029-09-01', 'Core access switch'),
  ('20000000-0000-4000-8000-000000000016', 'AST-0016', 'infrastructure', 'Printer', 'HP', 'LaserJet Enterprise M507', 'HPM507-016', '00-1A-2B-3C-4D-16', 'Floor 1 - Print Area', 'active_infra',
   '{"ip_address":"10.20.6.16","ports":1,"firmware":"20241001"}', '2024-11-10', '2027-11-10', 'Shared floor printer'),
  ('20000000-0000-4000-8000-000000000017', 'AST-0017', 'infrastructure', 'CCTV', 'Hikvision', 'DS-2CD2T47G2-L', 'HK2CD-017', '00-1A-2B-3C-4D-17', 'Ground Floor - Lobby', 'active_infra',
   '{"ip_address":"10.20.8.17","ports":1,"firmware":"V5.7.20"}', '2024-06-18', '2027-06-18', 'Lobby camera'),
  ('20000000-0000-4000-8000-000000000018', 'AST-0018', 'infrastructure', 'NAS', 'Synology', 'DS923+', 'SYDS923-018', '00-1A-2B-3C-4D-18', 'Floor 2 - Server Room', 'active_infra',
   '{"ip_address":"10.20.0.18","ports":2,"firmware":"DSM 7.2"}', '2025-01-15', '2028-01-15', 'Department file storage'),
  ('20000000-0000-4000-8000-000000000019', 'AST-0019', 'infrastructure', 'NVR/DVR', 'Hikvision', 'DS-7616NXI-K2', 'HKNVR-019', '00-1A-2B-3C-4D-19', 'Floor 2 - Server Room', 'active_infra',
   '{"ip_address":"10.20.8.19","ports":16,"firmware":"V5.1.40"}', '2024-06-18', '2027-06-18', '16-channel NVR'),
  ('20000000-0000-4000-8000-000000000020', 'AST-0020', 'infrastructure', 'IPBX', 'Yeastar', 'P550', 'YS-P550-020', '00-1A-2B-3C-4D-20', 'Floor 2 - Server Room', 'active_infra',
   '{"ip_address":"10.20.4.20","ports":4,"firmware":"83.18.0.43"}', '2024-10-12', '2029-10-12', 'Office IP telephony'),
  ('20000000-0000-4000-8000-000000000021', 'AST-0021', 'infrastructure', 'GSM Device', 'Dinstar', 'DAG1000-8S', 'DG8S-021', '00-1A-2B-3C-4D-21', 'Floor 2 - Server Room', 'active_infra',
   '{"ip_address":"10.20.4.21","ports":8,"firmware":"1.5.8"}', '2024-10-12', '2029-10-12', 'GSM gateway'),
  ('20000000-0000-4000-8000-000000000022', 'AST-0022', 'infrastructure', 'Server', 'Dell', 'PowerEdge R740', 'DE-R740-022', '00-1A-2B-3C-4D-22', 'Floor 2 - Server Room', 'active_infra',
   '{"cpu":"Intel Xeon Silver 4314","ram":"128 GB","ssd":"4 TB NVMe","os":"Ubuntu Server 24.04","ip_address":"10.20.0.22"}', '2024-03-11', '2029-03-11', 'Virtualization host'),
  ('20000000-0000-4000-8000-000000000023', 'AST-0023', 'infrastructure', 'Firewall', 'Fortinet', 'FortiGate 100F', 'FG100F-023', '00-1A-2B-3C-4D-23', 'Floor 2 - Server Room', 'active_infra',
   '{"ip_address":"10.20.0.23","ports":10,"firmware":"v7.4.5"}', '2024-03-11', '2029-03-11', 'Perimeter firewall')
ON CONFLICT (id) DO UPDATE SET
  asset_no = EXCLUDED.asset_no,
  asset_class = EXCLUDED.asset_class,
  category = EXCLUDED.category,
  brand = EXCLUDED.brand,
  model = EXCLUDED.model,
  serial_number = EXCLUDED.serial_number,
  mac_id = EXCLUDED.mac_id,
  location_floor = EXCLUDED.location_floor,
  status = EXCLUDED.status,
  specs = EXCLUDED.specs,
  purchase_date = EXCLUDED.purchase_date,
  warranty_expiry = EXCLUDED.warranty_expiry,
  notes = EXCLUDED.notes;

INSERT INTO public.assignments (
  id,
  asset_id,
  employee_id,
  assigned_at,
  assigned_from,
  assigned_to,
  returned_at,
  condition_on_return,
  notes
) VALUES
  ('30000000-0000-4000-8000-000000000001', '20000000-0000-4000-8000-000000000001', '10000000-0000-4000-8000-000000000001', '2025-02-12 09:15:00+00', '2025-02-12', NULL, NULL, NULL, 'Current primary workstation'),
  ('30000000-0000-4000-8000-000000000002', '20000000-0000-4000-8000-000000000002', '10000000-0000-4000-8000-000000000001', '2025-03-18 10:30:00+00', '2025-03-18', NULL, NULL, NULL, 'Current company mobile'),
  ('30000000-0000-4000-8000-000000000003', '20000000-0000-4000-8000-000000000003', '10000000-0000-4000-8000-000000000001', '2025-03-18 10:35:00+00', '2025-03-18', NULL, NULL, NULL, 'Current corporate SIM'),
  ('30000000-0000-4000-8000-000000000004', '20000000-0000-4000-8000-000000000004', '10000000-0000-4000-8000-000000000002', '2025-02-20 13:00:00+00', '2025-02-20', NULL, NULL, NULL, 'Current external monitor'),
  ('30000000-0000-4000-8000-000000000005', '20000000-0000-4000-8000-000000000001', '10000000-0000-4000-8000-000000000008', '2024-01-08 09:00:00+00', '2024-01-08', '2025-02-11', '2025-02-11 17:30:00+00', 'Good', 'Returned during offboarding'),
  ('30000000-0000-4000-8000-000000000006', '20000000-0000-4000-8000-000000000002', '10000000-0000-4000-8000-000000000003', '2024-05-07 11:20:00+00', '2024-05-07', '2025-03-17', '2025-03-17 16:45:00+00', 'Good', 'Reissued after device refresh'),
  ('30000000-0000-4000-8000-000000000007', '20000000-0000-4000-8000-000000000012', '10000000-0000-4000-8000-000000000006', '2024-09-02 08:40:00+00', '2024-09-02', '2025-07-14', '2025-07-14 15:10:00+00', 'Damaged', 'Keyboard and battery issue reported')
ON CONFLICT (id) DO UPDATE SET
  asset_id = EXCLUDED.asset_id,
  employee_id = EXCLUDED.employee_id,
  assigned_at = EXCLUDED.assigned_at,
  assigned_from = EXCLUDED.assigned_from,
  assigned_to = EXCLUDED.assigned_to,
  returned_at = EXCLUDED.returned_at,
  condition_on_return = EXCLUDED.condition_on_return,
  notes = EXCLUDED.notes;
