import { useQuery } from "@tanstack/react-query";

import { requireSupabase } from "../lib/supabase";

function searchable(value) {
  return JSON.stringify(value ?? "")
    .toLowerCase()
    .replace(/[{}\[\]"(),]/g, " ");
}

async function fetchGlobalSearch(term) {
  const supabase = requireSupabase();
  const [assetsResult, employeesResult, assignmentsResult] =
    await Promise.all([
      supabase.from("assets").select("*"),
      supabase.from("employees").select("*"),
      supabase
        .from("assignments")
        .select(
          "id, asset_id, employee_id, assigned_at, assigned_from, assigned_to, returned_at, condition_on_return, notes",
        ),
    ]);

  if (assetsResult.error) throw new Error(assetsResult.error.message);
  if (employeesResult.error) throw new Error(employeesResult.error.message);
  if (assignmentsResult.error) {
    throw new Error(assignmentsResult.error.message);
  }

  const assets = assetsResult.data ?? [];
  const employees = employeesResult.data ?? [];
  const assignments = assignmentsResult.data ?? [];
  const normalized = term.trim().toLowerCase();
  const employeeMap = new Map(
    employees.map((employee) => [employee.id, employee]),
  );

  const assetResults = assets
    .filter((asset) => searchable(asset).includes(normalized))
    .slice(0, 8)
    .map((asset) => ({
      id: `asset-${asset.id}`,
      type: "asset",
      label: asset.asset_no,
      detail: `${asset.category} · ${asset.brand ?? ""} ${asset.model ?? ""}`.trim(),
      asset,
    }));

  const employeeResults = employees
    .filter((employee) =>
      searchable({
        ...employee,
        reports_to:
          employee.reports_to_employee_id
            ? employeeMap.get(employee.reports_to_employee_id)
            : null,
      }).includes(normalized),
    )
    .slice(0, 8)
    .map((employee) => ({
      id: `employee-${employee.id}`,
      type: "employee",
      label: employee.full_name,
      detail: `${employee.emp_code} · ${employee.department ?? ""} · ${employee.floor ?? ""}`.trim(),
      employee,
    }));

  const assetMap = new Map(assets.map((asset) => [asset.id, asset]));
  const assignmentResults = assignments
    .map((assignment) => ({
      assignment,
      asset: assetMap.get(assignment.asset_id) ?? null,
      employee: employeeMap.get(assignment.employee_id) ?? null,
    }))
    .filter(({ assignment, asset, employee }) =>
      searchable({ assignment, asset, employee }).includes(normalized),
    )
    .slice(0, 8)
    .map(({ assignment, asset, employee }) => ({
      id: `assignment-${assignment.id}`,
      type: "assignment",
      label: asset?.asset_no ?? "Asset assignment",
      detail: `${employee?.full_name ?? "Former employee"} · ${assignment.condition_on_return ?? assignment.notes ?? "Assignment record"}`,
      asset,
      employee,
    }));

  return {
    assets: assetResults,
    employees: employeeResults,
    assignments: assignmentResults,
  };
}

export function useGlobalSearch(term) {
  const normalized = term.trim();

  return useQuery({
    queryKey: ["global-search", normalized],
    queryFn: () => fetchGlobalSearch(normalized),
    enabled: normalized.length >= 2,
    staleTime: 30_000,
  });
}
