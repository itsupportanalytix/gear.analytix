-- Phase 1 follow-up:
-- Allow IT Asset Admin to manage accounts and roles.
-- Allow account-management audit inserts.

BEGIN;

INSERT INTO public.role_permissions (role_id, permission_code)
SELECT r.id, 'roles.manage'
FROM public.roles r
WHERE r.code = 'it_asset_admin'
ON CONFLICT DO NOTHING;

DROP POLICY IF EXISTS "audit_events manage" ON public.audit_events;

CREATE POLICY "audit_events manage"
ON public.audit_events
FOR INSERT
TO authenticated
WITH CHECK (public.has_permission('roles.manage'));

COMMIT;
