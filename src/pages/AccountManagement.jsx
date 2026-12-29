import { AlertTriangle, Check, UserCog, X } from "lucide-react";
import { useMemo, useState } from "react";
import { toast } from "sonner";

import {
  useAccounts,
  useApprovePendingLink,
  usePendingLinks,
  useRejectPendingLink,
  useRoles,
  useUpdateAccount,
} from "../hooks/useAccounts";
import { useEmployees } from "../hooks/useEmployees";
import { Badge } from "../components/ui/badge";
import { Button } from "../components/ui/button";
import { Card, CardContent } from "../components/ui/card";
import { Skeleton } from "../components/ui/skeleton";

export function AccountManagementPage() {
  const pendingQuery = usePendingLinks();
  const accountsQuery = useAccounts();
  const rolesQuery = useRoles();
  const employeesQuery = useEmployees();
  const approve = useApprovePendingLink();
  const reject = useRejectPendingLink();
  const updateAccount = useUpdateAccount();
  const [selectedEmployee, setSelectedEmployee] = useState({});
  const [selectedRoles, setSelectedRoles] = useState({});
  const [notes, setNotes] = useState({});

  const employeeMap = useMemo(
    () =>
      new Map(
        (employeesQuery.data ?? []).map((employee) => [
          employee.id,
          employee,
        ]),
      ),
    [employeesQuery.data],
  );

  async function handleApprove(link) {
    const employeeId =
      selectedEmployee[link.id] ??
      link.suggested_employee_id ??
      "";
    if (!employeeId) {
      toast.error("Select an employee before approval");
      return;
    }

    const employeeRoleId = rolesQuery.data?.find(
      (role) => role.code === "employee",
    )?.id;
    const roleIds =
      selectedRoles[link.id] ??
      (employeeRoleId ? [employeeRoleId] : []);
    if (!roleIds.includes(
      employeeRoleId,
    )) {
      toast.error("Employee role is required");
      return;
    }

    try {
      await approve.mutateAsync({
        pendingId: link.id,
        appUserId: link.app_user_id,
        employeeId,
        roleIds,
      });
      toast.success("Account approved");
    } catch (error) {
      toast.error(
        error instanceof Error ? error.message : "Unable to approve account",
      );
    }
  }

  async function handleReject(link) {
    try {
      await reject.mutateAsync({
        pendingId: link.id,
        notes: notes[link.id],
      });
      toast.success("Signup rejected");
    } catch (error) {
      toast.error(
        error instanceof Error ? error.message : "Unable to reject account",
      );
    }
  }

  function toggleRole(linkId, roleId) {
    setSelectedRoles((current) => {
      const currentIds = current[linkId] ?? [];
      return {
        ...current,
        [linkId]: currentIds.includes(roleId)
          ? currentIds.filter((id) => id !== roleId)
          : [...currentIds, roleId],
      };
    });
  }

  return (
    <div className="space-y-6">
      <div>
        <h2 className="text-xl font-semibold tracking-tight text-foreground">
          Account & Role Management
        </h2>
        <p className="mt-1 text-sm text-muted-foreground">
          Approve employee signups, link employee records, and assign multiple roles.
        </p>
      </div>

      <section>
        <h3 className="text-sm font-semibold text-foreground">
          Pending employee signups
        </h3>
        <Card className="mt-3">
          <CardContent className="p-0">
            {pendingQuery.isLoading ? (
              <div className="space-y-3 p-5">
                <Skeleton className="h-20 w-full" />
                <Skeleton className="h-20 w-full" />
              </div>
            ) : pendingQuery.error ? (
              <div className="flex gap-2 px-5 py-10 text-sm text-red-700">
                <AlertTriangle className="h-5 w-5" />
                {pendingQuery.error.message}
              </div>
            ) : pendingQuery.data?.length === 0 ? (
              <p className="px-5 py-10 text-sm text-muted-foreground">
                No pending signups.
              </p>
            ) : (
              <div className="divide-y divide-border">
                {pendingQuery.data?.map((link) => {
                  const suggested = employeeMap.get(
                    selectedEmployee[link.id] ??
                      link.suggested_employee_id,
                  );
                  return (
                    <div key={link.id} className="p-4 sm:p-5">
                      <div className="flex flex-wrap items-start justify-between gap-3">
                        <div>
                          <p className="text-sm font-medium text-foreground">
                            {link.corporate_email}
                          </p>
                          <p className="mt-1 text-xs text-muted-foreground">
                            Suggested employee:{" "}
                            {suggested
                              ? `${suggested.full_name} (${suggested.emp_code})`
                              : "No match"}
                          </p>
                        </div>
                        <Badge variant="warning">Pending</Badge>
                      </div>

                      <div className="mt-4 grid gap-3 sm:grid-cols-2">
                        <label>
                          <span className="mb-1 block text-xs font-medium">
                            Link employee
                          </span>
                          <select
                            value={
                              selectedEmployee[link.id] ??
                              link.suggested_employee_id ??
                              ""
                            }
                            onChange={(event) =>
                              setSelectedEmployee((current) => ({
                                ...current,
                                [link.id]: event.target.value,
                              }))
                            }
                            className="form-input"
                          >
                            <option value="">Select employee</option>
                            {(employeesQuery.data ?? []).map((employee) => (
                              <option key={employee.id} value={employee.id}>
                                {employee.full_name} ({employee.emp_code})
                              </option>
                            ))}
                          </select>
                        </label>

                        <label>
                          <span className="mb-1 block text-xs font-medium">
                            Rejection notes
                          </span>
                          <input
                            value={notes[link.id] ?? ""}
                            onChange={(event) =>
                              setNotes((current) => ({
                                ...current,
                                [link.id]: event.target.value,
                              }))
                            }
                            className="form-input"
                          />
                        </label>
                      </div>

                      <div className="mt-4">
                        <p className="text-xs font-medium text-foreground">
                          Assign roles
                        </p>
                        <div className="mt-2 flex flex-wrap gap-2">
                          {(rolesQuery.data ?? []).map((role) => (
                            <label
                              key={role.id}
                              className="flex items-center gap-2 rounded-lg border border-border px-3 py-2 text-xs"
                            >
                              <input
                                type="checkbox"
                                checked={
                                  selectedRoles[link.id]?.includes(role.id) ??
                                  role.code === "employee"
                                }
                                onChange={() =>
                                  toggleRole(link.id, role.id)
                                }
                              />
                              {role.name}
                            </label>
                          ))}
                        </div>
                      </div>

                      <div className="mt-4 flex flex-wrap gap-2">
                        <Button
                          onClick={() => handleApprove(link)}
                          disabled={approve.isPending}
                        >
                          <Check className="h-4 w-4" />
                          Approve
                        </Button>
                        <Button
                          variant="secondary"
                          onClick={() => handleReject(link)}
                          disabled={reject.isPending}
                        >
                          <X className="h-4 w-4" />
                          Reject
                        </Button>
                      </div>
                    </div>
                  );
                })}
              </div>
            )}
          </CardContent>
        </Card>
      </section>

      <section>
        <h3 className="text-sm font-semibold text-foreground">Accounts</h3>
        <Card className="mt-3">
          <CardContent className="p-0">
            {accountsQuery.isLoading ? (
              <div className="p-5">
                <Skeleton className="h-16 w-full" />
              </div>
            ) : accountsQuery.error ? (
              <div className="flex gap-2 px-5 py-10 text-sm text-red-700">
                <AlertTriangle className="h-5 w-5" />
                {accountsQuery.error.message}
              </div>
            ) : (
              <div className="divide-y divide-border">
                {(accountsQuery.data ?? []).map((account) => {
                  const employee = employeeMap.get(account.employee_id);
                  const roleIds =
                    account.user_roles?.map((item) => item.role_id) ?? [];
                  return (
                    <div key={account.id} className="p-4 sm:p-5">
                      <div className="flex flex-wrap items-start justify-between gap-3">
                        <div>
                          <p className="text-sm font-medium text-foreground">
                            {employee?.full_name ?? account.username ?? "Unlinked account"}
                          </p>
                          <p className="mt-1 text-xs text-muted-foreground">
                            {employee?.emp_code ?? "No employee code"} ·{" "}
                            {account.account_status}
                          </p>
                        </div>
                        <UserCog className="h-5 w-5 text-muted-foreground" />
                      </div>
                      <div className="mt-3 flex flex-wrap gap-2">
                        {(rolesQuery.data ?? []).map((role) => (
                          <label
                            key={role.id}
                            className="flex items-center gap-2 rounded-lg border border-border px-3 py-2 text-xs"
                          >
                            <input
                              type="checkbox"
                              checked={roleIds.includes(role.id)}
                              onChange={async () => {
                                const nextIds = roleIds.includes(role.id)
                                  ? roleIds.filter((id) => id !== role.id)
                                  : [...roleIds, role.id];
                                try {
                                  await updateAccount.mutateAsync({
                                    appUserId: account.id,
                                    accountStatus: account.account_status,
                                    roleIds: nextIds,
                                  });
                                  toast.success("Roles updated");
                                } catch (error) {
                                  toast.error(
                                    error instanceof Error
                                      ? error.message
                                      : "Unable to update roles",
                                  );
                                }
                              }}
                            />
                            {role.name}
                          </label>
                        ))}
                      </div>
                      <Button
                        variant="secondary"
                        size="sm"
                        className="mt-3"
                        onClick={async () => {
                          try {
                            await updateAccount.mutateAsync({
                              appUserId: account.id,
                              accountStatus:
                                account.account_status === "active"
                                  ? "inactive"
                                  : "active",
                              roleIds,
                            });
                            toast.success("Account status updated");
                          } catch (error) {
                            toast.error(
                              error instanceof Error
                                ? error.message
                                : "Unable to update account",
                            );
                          }
                        }}
                      >
                        {account.account_status === "active"
                          ? "Deactivate"
                          : "Activate"}
                      </Button>
                    </div>
                  );
                })}
              </div>
            )}
          </CardContent>
        </Card>
      </section>
    </div>
  );
}
