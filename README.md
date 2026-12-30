# Gear.Analaytix React + Vite IT CRM & Asset Management

Gear.Analaytix is a React 19 + Vite 7 browser application for hardware custody, lifecycle requests, onboarding, employee directory, imports/exports, and audit logging.

## Run locally

Install dependencies and start the Vite development server:

```powershell
cd C:\Users\F.Muhammad\Music\assetpulse
npm.cmd install
npm.cmd run dev
```

Open `http://localhost:5173`.

Production build and preview:

```powershell
npm.cmd run build
npm.cmd run preview
```

## Supabase setup

1. Create a Supabase project.
2. Run `supabase/schema.sql` in the SQL Editor.
3. Copy `.env.example` to `.env.local` and set `VITE_SUPABASE_URL` and `VITE_SUPABASE_ANON_KEY`.
4. Create test Auth users in Authentication → Users with their final passwords, then run `create_admin.sql`, `create_hr.sql`, or `create_employee.sql` after editing each script's `v_email`. These scripts do not update passwords.
5. Run `npm.cmd run dev`.

Authentication uses Supabase Auth email/password directly from the browser. The app uses direct PostgREST queries with RLS and does not use Edge Functions.

Test accounts created by `create_test_users.sql`:

- Admin: `main.admin@assetpulse.local` / `Admin@12345`
- HR: `test.hr@assetpulse.local` / `Hr@12345`
- Employee: `test.employee@assetpulse.local` / `Employee@12345`

Change these passwords after first login. The SQL script is for development/testing only.

## Strict architecture

- `src/App.jsx` is the App shell only.
- `src/features/*` contains role-specific UI portals.
- `src/features/admin/*` separates dashboard, inventory, categories, requests, users, audit, and modals.
- `src/features/employee/*` owns employee/HR self-service portal behavior.
- `src/features/auth/*` owns login presentation.
- `src/state/*` owns reactive state orchestration and action dispatch.
- `src/domain/*` separates auth, assets, categories, users, requests, imports, shared helpers, and barrel exports.
- `src/authorization/*` centralizes RBAC capabilities.
- `src/repositories/*` separates the Supabase client, repository contract, adapter implementation, and adapter selection.
- `src/shared/*` contains reusable UI primitives and pure utilities.
- `src/shared/primitives/*` contains one reusable primitive per file.
- `src/shared/utils/*` contains one pure utility per file.
- `css/*` separates base tokens, layout, auth, tabs, panels, forms, buttons, badges, tables, modals, toasts, and responsive rules.
- `@...` aliases enforce flat imports and one-way dependency direction.

Components never access browser storage or APIs. User actions call context methods; context dispatches domain services; domain services validate and audit; the repository adapter persists; context updates reactive UI.

The repository adapter contract is `load/save/reset`. A REST or GraphQL backend can replace the implementation in `src/repositories/index.js` without edits to feature components. Server-side authorization remains mandatory in production.

## Assumptions and extensions

- Supabase Auth stores credentials securely. RLS policies protect direct browser queries; review and tighten policies for your organization.
- `new`, `repair`, `replace`, and `return` requests are stored with target-user attribution. Repair moves the existing custody asset to `Under Repair`; return moves it back to `Available`; replacement allocates eligible available stock and retires the old custody asset.
- Warranty/vendor fields, SLA deadlines, repair ticket/vendor references, offboarding checklists, and approval chains are modeled as future backend extensions. Return/offboarding visibility is currently shown in the employee custody drilldown.
- Imports accept CSV, tab-delimited text, and JSON. Merge mode updates existing users by username and existing assets by tag; replace mode overwrites the selected dataset.
- JSON exports include complete user/asset records. CSV exports include operational fields.
- Audit entries are timestamped local records. A production backend should append immutable server-side audit events.

## Backend migration

1. Replace repository adapter methods with API calls and React Query/cache state.
2. Add database tables for users, roles, asset types, assets, requests, custody history, request decisions, audit events, and import jobs.
3. Move authorization to server middleware; never rely on browser role checks.
4. Use transactions for allocation, custody assignment, repair/return transitions, and replacement retirement.
5. Add unique constraints for username, email, asset tag, and serial/IMEI.
6. Add server-side CSV/JSON validation, duplicate handling, background import jobs, and audit persistence.
