import { useMutation, useQuery, useQueryClient } from "@tanstack/react-query";

import { requireSupabase } from "../lib/supabase";

export const employeeQueryKeys = {
  all: ["employees"],
  assignments: (employeeId) => ["employees", employeeId, "assignments"],
};

async function fetchEmployees() {
  const supabase = requireSupabase();
  const result = await supabase
    .from("employees")
    .select("*")
    .order("full_name", { ascending: true });

  if (result.error) {
    throw new Error(result.error.message);
  }

  return result.data ?? [];
}

async function createEmployee(input) {
  const supabase = requireSupabase();
  const result = await supabase
    .from("employees")
    .insert(input)
    .select("*")
    .single();

  if (result.error) {
    throw new Error(result.error.message);
  }

  return result.data;
}

async function updateEmployee({ employeeId, employee }) {
  const supabase = requireSupabase();
  const result = await supabase
    .from("employees")
    .update(employee)
    .eq("id", employeeId)
    .select("*")
    .single();

  if (result.error) {
    throw new Error(result.error.message);
  }

  return result.data;
}

async function fetchEmployeeAssignments(employeeId) {
  const supabase = requireSupabase();
  const assignmentsResult = await supabase
    .from("assignments")
    .select(
      "id, asset_id, assigned_at, assigned_from, assigned_to, returned_at, condition_on_return, notes",
    )
    .eq("employee_id", employeeId)
    .order("assigned_at", { ascending: false });

  if (assignmentsResult.error) {
    throw new Error(assignmentsResult.error.message);
  }

  const assignments = assignmentsResult.data ?? [];
  const assetIds = [
    ...new Set(assignments.map((assignment) => assignment.asset_id)),
  ];

  let assets = [];
  if (assetIds.length > 0) {
    const assetsResult = await supabase
      .from("assets")
      .select("id, asset_no, category, brand, model, status")
      .in("id", assetIds);

    if (assetsResult.error) {
      throw new Error(assetsResult.error.message);
    }

    assets = assetsResult.data ?? [];
  }

  const assetMap = new Map(assets.map((asset) => [asset.id, asset]));

  return assignments.map((assignment) => ({
    ...assignment,
    assets: assetMap.get(assignment.asset_id) ?? null,
  }));
}

export function useEmployees() {
  return useQuery({
    queryKey: employeeQueryKeys.all,
    queryFn: fetchEmployees,
  });
}

export function useEmployeeAssignments(employeeId) {
  return useQuery({
    queryKey: employeeQueryKeys.assignments(employeeId),
    queryFn: () => fetchEmployeeAssignments(employeeId),
    enabled: Boolean(employeeId),
  });
}

export function useCreateEmployee() {
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: createEmployee,
    onSuccess: async () => {
      await queryClient.invalidateQueries({ queryKey: employeeQueryKeys.all });
      await queryClient.invalidateQueries({ queryKey: ["dashboard"] });
    },
  });
}

export function useUpdateEmployee() {
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: updateEmployee,
    onSuccess: async () => {
      await Promise.all([
        queryClient.invalidateQueries({ queryKey: employeeQueryKeys.all }),
        queryClient.invalidateQueries({ queryKey: ["dashboard"] }),
      ]);
    },
  });
}
