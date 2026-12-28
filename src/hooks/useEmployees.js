import { useMutation, useQuery, useQueryClient } from "@tanstack/react-query";

import { requireSupabase } from "../lib/supabase";

export const employeeQueryKeys = {
  all: ["employees"],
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

export function useEmployees() {
  return useQuery({
    queryKey: employeeQueryKeys.all,
    queryFn: fetchEmployees,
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
