import { useQuery } from "@tanstack/react-query";

import { requireSupabase } from "../lib/supabase";
import { dashboardQueryKeys } from "./queryKeys";

export type DashboardSummary = {
  totalAssets: number;
  assigned: number;
  inStock: number;
  inRepair: number;
  infrastructureOnline: number;
  activeEmployees: number;
};

export type ChartDatum = {
  name: string;
  value: number;
};

export type DashboardBreakdowns = {
  category: ChartDatum[];
  floor: ChartDatum[];
  department: ChartDatum[];
};

export type DashboardActivity = {
  id: string;
  type: "check-in" | "check-out";
  timestamp: string;
  assetNo: string;
  assetCategory: string;
  employeeName: string;
  employeeCode: string;
  condition: string | null;
};

function throwIfError(error: { message: string } | null) {
  if (error) {
    throw new Error(error.message);
  }
}

function countBy(
  values: Array<string | null>,
): ChartDatum[] {
  const counts = new Map<string, number>();

  for (const value of values) {
    if (!value) continue;
    counts.set(value, (counts.get(value) ?? 0) + 1);
  }

  return Array.from(counts, ([name, value]) => ({ name, value })).sort(
    (a, b) => b.value - a.value || a.name.localeCompare(b.name),
  );
}

async function fetchDashboardSummary(): Promise<DashboardSummary> {
  const supabase = requireSupabase();
  const [assetsResult, employeesResult] = await Promise.all([
    supabase.from("assets").select("status, asset_class"),
    supabase.from("employees").select("status"),
  ]);

  throwIfError(assetsResult.error);
  throwIfError(employeesResult.error);

  const assets = assetsResult.data ?? [];
  const employees = employeesResult.data ?? [];

  return {
    totalAssets: assets.length,
    assigned: assets.filter((asset) => asset.status === "assigned").length,
    inStock: assets.filter((asset) => asset.status === "in_stock").length,
    inRepair: assets.filter((asset) => asset.status === "in_repair").length,
    infrastructureOnline: assets.filter(
      (asset) =>
        asset.asset_class === "infrastructure" &&
        asset.status === "active_infra",
    ).length,
    activeEmployees: employees.filter(
      (employee) => employee.status === "active",
    ).length,
  };
}

async function fetchDashboardBreakdowns(): Promise<DashboardBreakdowns> {
  const supabase = requireSupabase();
  const [assetsResult, assignmentsResult] = await Promise.all([
    supabase
      .from("assets")
      .select("category, location_floor, asset_class"),
    supabase
      .from("assignments")
      .select("employees(department, floor)")
      .is("returned_at", null),
  ]);

  throwIfError(assetsResult.error);
  throwIfError(assignmentsResult.error);

  const assets = assetsResult.data ?? [];
  const assignments = assignmentsResult.data ?? [];

  const floorValues = assets
    .filter((asset) => asset.asset_class === "infrastructure")
    .map((asset) => asset.location_floor);

  const departmentValues: Array<string | null> = [];

  for (const assignment of assignments) {
    floorValues.push(assignment.employees?.floor ?? null);
    departmentValues.push(assignment.employees?.department ?? null);
  }

  return {
    category: countBy(assets.map((asset) => asset.category)),
    floor: countBy(floorValues),
    department: countBy(departmentValues),
  };
}

async function fetchRecentActivity(): Promise<DashboardActivity[]> {
  const supabase = requireSupabase();
  const result = await supabase
    .from("assignments")
    .select(
      "id, assigned_at, returned_at, condition_on_return, assets(asset_no, category), employees(full_name, emp_code)",
    )
    .order("assigned_at", { ascending: false })
    .limit(25);

  throwIfError(result.error);

  return (result.data ?? [])
    .map((assignment) => {
      const isCheckIn = assignment.returned_at !== null;
      return {
        id: assignment.id,
        type: isCheckIn ? ("check-in" as const) : ("check-out" as const),
        timestamp: assignment.returned_at ?? assignment.assigned_at,
        assetNo: assignment.assets?.asset_no ?? "Unknown asset",
        assetCategory: assignment.assets?.category ?? "Asset",
        employeeName:
          assignment.employees?.full_name ?? "Former employee",
        employeeCode: assignment.employees?.emp_code ?? "N/A",
        condition: assignment.condition_on_return,
      };
    })
    .sort(
      (a, b) =>
        new Date(b.timestamp).getTime() - new Date(a.timestamp).getTime(),
    )
    .slice(0, 8);
}

export function useDashboardSummary() {
  return useQuery({
    queryKey: dashboardQueryKeys.summary,
    queryFn: fetchDashboardSummary,
    staleTime: 60_000,
  });
}

export function useDashboardBreakdowns() {
  return useQuery({
    queryKey: dashboardQueryKeys.breakdowns,
    queryFn: fetchDashboardBreakdowns,
    staleTime: 60_000,
  });
}

export function useRecentActivity() {
  return useQuery({
    queryKey: dashboardQueryKeys.activity,
    queryFn: fetchRecentActivity,
    staleTime: 30_000,
  });
}
