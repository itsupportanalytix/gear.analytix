import { useMutation, useQuery, useQueryClient } from "@tanstack/react-query";

import { requireSupabase } from "../lib/supabase";

export const assetQueryKeys = {
  all: ["assets"],
  assignment: (assetId) => ["assets", assetId, "assignment"],
};

async function fetchAssets() {
  const supabase = requireSupabase();
  const result = await supabase
    .from("assets")
    .select("*")
    .order("created_at", { ascending: false });

  if (result.error) {
    throw new Error(result.error.message);
  }

  return result.data ?? [];
}

async function createAsset({ asset, employee_id }) {
  const supabase = requireSupabase();
  const result = await supabase
    .from("assets")
    .insert(asset)
    .select("*")
    .single();

  if (result.error) {
    throw new Error(result.error.message);
  }

  if (!employee_id) {
    return result.data;
  }

  const assignmentResult = await supabase
    .from("assignments")
    .insert({
      asset_id: result.data.id,
      employee_id,
    });

  if (assignmentResult.error) {
    const cleanupResult = await supabase
      .from("assets")
      .delete()
      .eq("id", result.data.id);

    if (cleanupResult.error) {
      throw new Error(
        `Assignment failed: ${assignmentResult.error.message}. Asset cleanup failed: ${cleanupResult.error.message}`,
      );
    }

    throw new Error(
      `Assignment failed: ${assignmentResult.error.message}. The asset was not created.`,
    );
  }

  return result.data;
}

async function fetchActiveAssignment(assetId) {
  const supabase = requireSupabase();
  const result = await supabase
    .from("assignments")
    .select("id, employee_id")
    .eq("asset_id", assetId)
    .is("returned_at", null)
    .maybeSingle();

  if (result.error) {
    throw new Error(result.error.message);
  }

  return result.data;
}

async function updateAsset({ assetId, asset, employee_id }) {
  const supabase = requireSupabase();
  const result = await supabase
    .from("assets")
    .update(asset)
    .eq("id", assetId)
    .select("*")
    .single();

  if (result.error) {
    throw new Error(result.error.message);
  }

  const assignment = await fetchActiveAssignment(assetId);

  if (asset.status === "assigned" && employee_id) {
    if (assignment) {
      const updateResult = await supabase
        .from("assignments")
        .update({ employee_id })
        .eq("id", assignment.id);

      if (updateResult.error) {
        throw new Error(updateResult.error.message);
      }
    } else {
      const insertResult = await supabase.from("assignments").insert({
        asset_id: assetId,
        employee_id,
      });

      if (insertResult.error) {
        throw new Error(insertResult.error.message);
      }
    }
  } else if (asset.status !== "assigned" && assignment) {
    const returnResult = await supabase
      .from("assignments")
      .update({ returned_at: new Date().toISOString() })
      .eq("id", assignment.id);

    if (returnResult.error) {
      throw new Error(returnResult.error.message);
    }
  }

  return result.data;
}

export function useAssets() {
  return useQuery({
    queryKey: assetQueryKeys.all,
    queryFn: fetchAssets,
  });
}

export function useAssetAssignment(assetId) {
  return useQuery({
    queryKey: assetQueryKeys.assignment(assetId),
    queryFn: () => fetchActiveAssignment(assetId),
    enabled: Boolean(assetId),
  });
}

export function useCreateAsset() {
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: createAsset,
    onSuccess: async () => {
      await queryClient.invalidateQueries({ queryKey: assetQueryKeys.all });
      await queryClient.invalidateQueries({ queryKey: ["dashboard"] });
    },
  });
}

export function useUpdateAsset() {
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: updateAsset,
    onSuccess: async (_data, variables) => {
      await Promise.all([
        queryClient.invalidateQueries({ queryKey: assetQueryKeys.all }),
        queryClient.invalidateQueries({
          queryKey: assetQueryKeys.assignment(variables.assetId),
        }),
        queryClient.invalidateQueries({ queryKey: ["dashboard"] }),
      ]);
    },
  });
}
