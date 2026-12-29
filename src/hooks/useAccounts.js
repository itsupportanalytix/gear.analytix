import { useMutation, useQuery, useQueryClient } from "@tanstack/react-query";

import { requireSupabase } from "../lib/supabase";

export const accountQueryKeys = {
  pending: ["accounts", "pending"],
  users: ["accounts", "users"],
  roles: ["accounts", "roles"],
};

async function fetchPendingLinks() {
  const supabase = requireSupabase();
  const result = await supabase
    .from("pending_employee_links")
    .select(
      "id, auth_user_id, app_user_id, corporate_email, employee_code, suggested_employee_id, status, notes, created_at",
    )
    .eq("status", "pending")
    .order("created_at", { ascending: false });

  if (result.error) throw new Error(result.error.message);
  return result.data ?? [];
}

async function fetchAccounts() {
  const supabase = requireSupabase();
  const result = await supabase
    .from("app_users")
    .select(
      "id, auth_user_id, employee_id, username, account_status, created_at, user_roles(role_id, roles(code,name))",
    )
    .order("created_at", { ascending: false });

  if (result.error) throw new Error(result.error.message);
  return result.data ?? [];
}

async function fetchRoles() {
  const supabase = requireSupabase();
  const result = await supabase
    .from("roles")
    .select("id, code, name, description")
    .order("name", { ascending: true });

  if (result.error) throw new Error(result.error.message);
  return result.data ?? [];
}

async function getReviewerId(supabase) {
  const userResult = await supabase.auth.getUser();
  if (userResult.error) {
    throw new Error(userResult.error.message);
  }

  const userId = userResult.data.user?.id;
  if (!userId) {
    throw new Error("Authenticated user is unavailable");
  }

  const reviewerResult = await supabase
    .from("app_users")
    .select("id")
    .eq("auth_user_id", userId)
    .maybeSingle();

  if (reviewerResult.error) {
    throw new Error(reviewerResult.error.message);
  }

  return reviewerResult.data?.id ?? null;
}

async function approvePendingLink({
  pendingId,
  appUserId,
  employeeId,
  roleIds,
}) {
  const supabase = requireSupabase();
  const reviewerId = await getReviewerId(supabase);

  const appUserResult = await supabase
    .from("app_users")
    .update({
      employee_id: employeeId,
      account_status: "active",
    })
    .eq("id", appUserId);

  if (appUserResult.error) {
    throw new Error(appUserResult.error.message);
  }

  const roleRows = roleIds.map((roleId) => ({
    app_user_id: appUserId,
    role_id: roleId,
  }));

  if (roleRows.length > 0) {
    const roleResult = await supabase
      .from("user_roles")
      .upsert(roleRows, { onConflict: "app_user_id,role_id" });

    if (roleResult.error) {
      throw new Error(roleResult.error.message);
    }
  }

  const pendingResult = await supabase
    .from("pending_employee_links")
    .update({
      status: "approved",
      reviewed_at: new Date().toISOString(),
      reviewed_by: reviewerId,
    })
    .eq("id", pendingId);

  if (pendingResult.error) {
    throw new Error(pendingResult.error.message);
  }

  const auditResult = await supabase.from("audit_events").insert({
    actor_user_id: reviewerId,
    action: "account_approved",
    entity_type: "app_user",
    entity_id: appUserId,
    details: {
      pending_id: pendingId,
      employee_id: employeeId,
      role_ids: roleIds,
    },
  });

  if (auditResult.error) {
    throw new Error(auditResult.error.message);
  }
}

async function rejectPendingLink({ pendingId, notes }) {
  const supabase = requireSupabase();
  const reviewerId = await getReviewerId(supabase);

  const result = await supabase
    .from("pending_employee_links")
    .update({
      status: "rejected",
      reviewed_at: new Date().toISOString(),
      reviewed_by: reviewerId,
      notes: notes || null,
    })
    .eq("id", pendingId);

  if (result.error) throw new Error(result.error.message);

  const auditResult = await supabase.from("audit_events").insert({
    actor_user_id: reviewerId,
    action: "account_rejected",
    entity_type: "pending_employee_link",
    entity_id: pendingId,
    details: { notes: notes || null },
  });

  if (auditResult.error) {
    throw new Error(auditResult.error.message);
  }
}

async function updateAccount({ appUserId, accountStatus, roleIds }) {
  const supabase = requireSupabase();
  const reviewerId = await getReviewerId(supabase);
  const accountResult = await supabase
    .from("app_users")
    .update({ account_status: accountStatus })
    .eq("id", appUserId);

  if (accountResult.error) {
    throw new Error(accountResult.error.message);
  }

  const existingResult = await supabase
    .from("user_roles")
    .select("role_id")
    .eq("app_user_id", appUserId);

  if (existingResult.error) {
    throw new Error(existingResult.error.message);
  }

  const existingIds = new Set(
    (existingResult.data ?? []).map((item) => item.role_id),
  );
  const selectedIds = new Set(roleIds);
  const removeIds = [...existingIds].filter((id) => !selectedIds.has(id));
  const addIds = [...selectedIds].filter((id) => !existingIds.has(id));

  if (removeIds.length > 0) {
    const removeResult = await supabase
      .from("user_roles")
      .delete()
      .eq("app_user_id", appUserId)
      .in("role_id", removeIds);

    if (removeResult.error) {
      throw new Error(removeResult.error.message);
    }
  }

  if (addIds.length > 0) {
    const addResult = await supabase
      .from("user_roles")
      .insert(
        addIds.map((roleId) => ({
          app_user_id: appUserId,
          role_id: roleId,
        })),
      );

    if (addResult.error) {
      throw new Error(addResult.error.message);
    }

    const auditResult = await supabase.from("audit_events").insert({
      actor_user_id: reviewerId,
      action: "account_updated",
      entity_type: "app_user",
      entity_id: appUserId,
      details: {
        account_status: accountStatus,
        role_ids: roleIds,
      },
    });

    if (auditResult.error) {
      throw new Error(auditResult.error.message);
    }
  }
}

export function usePendingLinks() {
  return useQuery({
    queryKey: accountQueryKeys.pending,
    queryFn: fetchPendingLinks,
  });
}

export function useAccounts() {
  return useQuery({
    queryKey: accountQueryKeys.users,
    queryFn: fetchAccounts,
  });
}

export function useRoles() {
  return useQuery({
    queryKey: accountQueryKeys.roles,
    queryFn: fetchRoles,
  });
}

function useInvalidateAccounts() {
  const queryClient = useQueryClient();
  return async () => {
    await Promise.all([
      queryClient.invalidateQueries({ queryKey: accountQueryKeys.pending }),
      queryClient.invalidateQueries({ queryKey: accountQueryKeys.users }),
    ]);
  };
}

export function useApprovePendingLink() {
  const invalidate = useInvalidateAccounts();
  return useMutation({
    mutationFn: approvePendingLink,
    onSuccess: invalidate,
  });
}

export function useRejectPendingLink() {
  const invalidate = useInvalidateAccounts();
  return useMutation({
    mutationFn: rejectPendingLink,
    onSuccess: invalidate,
  });
}

export function useUpdateAccount() {
  const invalidate = useInvalidateAccounts();
  return useMutation({
    mutationFn: updateAccount,
    onSuccess: invalidate,
  });
}
