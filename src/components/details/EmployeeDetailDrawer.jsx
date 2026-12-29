import { AlertTriangle, Clock3, Pencil, UserRound, X } from "lucide-react";
import { useEffect } from "react";

import {
  useEmployeeAssignments,
  useEmployees,
} from "../../hooks/useEmployees";
import { Badge } from "../ui/badge";
import { Button } from "../ui/button";
import { Skeleton } from "../ui/skeleton";

function formatDate(value) {
  if (!value) return "—";
  return new Date(value).toLocaleString(undefined, {
    year: "numeric",
    month: "short",
    day: "numeric",
    hour: "2-digit",
    minute: "2-digit",
  });
}

function formatDateOnly(value) {
  if (!value) return null;
  return new Date(`${value}T00:00:00`).toLocaleDateString(undefined, {
    year: "numeric",
    month: "short",
    day: "numeric",
  });
}

function Detail({ label, value }) {
  if (
    value === null ||
    value === undefined ||
    value === "" ||
    value === "—"
  ) {
    return null;
  }

  return (
    <div className="rounded-lg border border-border bg-muted/20 px-3 py-2.5">
      <p className="text-[10px] font-semibold uppercase tracking-wide text-muted-foreground">
        {label}
      </p>
      <p className="mt-1 break-words text-sm text-foreground">
        {value || "—"}
      </p>
    </div>
  );
}

export function EmployeeDetailDrawer({ employee, onClose, canEdit, onEdit }) {
  const assignmentsQuery = useEmployeeAssignments(employee?.id);
  const employeesQuery = useEmployees();

  useEffect(() => {
    if (!employee) return undefined;

    function handleEscape(event) {
      if (event.key === "Escape") {
        onClose();
      }
    }

    window.addEventListener("keydown", handleEscape);
    return () => window.removeEventListener("keydown", handleEscape);
  }, [employee, onClose]);

  if (!employee) return null;

  const reportsTo = (employeesQuery.data ?? []).find(
    (option) => option.id === employee.reports_to_employee_id,
  );

  return (
    <div className="fixed inset-0 z-[70]">
      <button
        type="button"
        className="absolute inset-0 bg-slate-950/40"
        onClick={onClose}
        aria-label="Close employee details"
      />
      <aside
        role="dialog"
        aria-modal="true"
        aria-labelledby="employee-detail-title"
        className="absolute inset-y-0 right-0 flex w-full max-w-xl flex-col border-l border-border bg-card shadow-2xl"
      >
        <div className="flex flex-wrap items-start justify-between gap-3 border-b border-border px-4 py-4 sm:px-5">
          <div className="min-w-0">
            <div className="flex items-center gap-2">
              <UserRound className="h-5 w-5 text-primary" aria-hidden="true" />
              <h2
                id="employee-detail-title"
                className="truncate text-lg font-semibold text-foreground"
              >
                {employee.full_name}
              </h2>
            </div>
            <p className="mt-1 text-xs text-muted-foreground">
              {employee.emp_code} · {employee.status}
            </p>
          </div>
          <div className="ml-auto flex flex-wrap gap-1">
            {canEdit && (
              <Button variant="secondary" size="sm" onClick={onEdit}>
                <Pencil className="h-3.5 w-3.5" />
                Edit
              </Button>
            )}
            <Button variant="ghost" size="icon" onClick={onClose}>
              <X className="h-5 w-5" />
            </Button>
          </div>
        </div>

        <div className="flex-1 overflow-y-auto p-4 sm:p-5">
          <section>
            <h3 className="text-sm font-semibold text-foreground">
              Employee details
            </h3>
            <div className="mt-3 grid gap-3 sm:grid-cols-2">
              <Detail label="Employee code" value={employee.emp_code} />
              <Detail label="Full name" value={employee.full_name} />
              <Detail label="Email" value={employee.email} />
              <Detail label="Department" value={employee.department} />
              <Detail label="Floor" value={employee.floor} />
              <Detail label="Designation" value={employee.designation} />
              <Detail
                label="Reports to"
                value={
                  reportsTo
                    ? `${reportsTo.full_name} (${reportsTo.emp_code})`
                    : null
                }
              />
              <Detail label="Status" value={employee.status} />
              <Detail label="Created" value={formatDate(employee.created_at)} />
            </div>
          </section>

          <section className="mt-6">
            <div className="flex items-center gap-2">
              <Clock3 className="h-4 w-4 text-muted-foreground" aria-hidden="true" />
              <h3 className="text-sm font-semibold text-foreground">
                Assignment history
              </h3>
            </div>
            {assignmentsQuery.isLoading ? (
              <div className="mt-3 space-y-2">
                <Skeleton className="h-20 w-full" />
                <Skeleton className="h-20 w-full" />
              </div>
            ) : assignmentsQuery.error ? (
              <div className="mt-3 flex gap-2 rounded-lg border border-red-200 bg-red-50 px-3 py-2 text-xs text-red-700">
                <AlertTriangle className="h-4 w-4 shrink-0" />
                {assignmentsQuery.error.message}
              </div>
            ) : assignmentsQuery.data?.length === 0 ? (
              <p className="mt-3 text-sm text-muted-foreground">
                No assignment history.
              </p>
            ) : (
              <div className="mt-3 space-y-3">
                {assignmentsQuery.data?.map((item) => (
                  <div key={item.id} className="rounded-lg border border-border p-3">
                    <div className="flex items-start justify-between gap-3">
                      <div>
                        <p className="text-sm font-medium text-foreground">
                          {item.assets?.asset_no || "Deleted asset"}
                        </p>
                        <p className="mt-0.5 text-xs text-muted-foreground">
                          {item.assets?.category || "Unknown category"}
                          {item.assets?.brand
                            ? ` · ${item.assets.brand}`
                            : ""}
                          {item.assets?.model
                            ? ` · ${item.assets.model}`
                            : ""}
                        </p>
                      </div>
                      <Badge variant={item.returned_at ? "secondary" : "success"}>
                        {item.returned_at ? "Returned" : "Current"}
                      </Badge>
                    </div>
                    <div className="mt-3 grid gap-1 text-xs text-muted-foreground">
                      {item.assigned_from && (
                        <p>Assigned from: {formatDateOnly(item.assigned_from)}</p>
                      )}
                      {!item.assigned_from && item.assigned_at && (
                        <p>Assigned from: {formatDateOnly(item.assigned_at.slice(0, 10))}</p>
                      )}
                      {item.returned_at && item.assigned_to && (
                        <p>Assigned to: {formatDateOnly(item.assigned_to)}</p>
                      )}
                      {item.returned_at && (
                        <p>Returned: {formatDate(item.returned_at)}</p>
                      )}
                      {item.condition_on_return && (
                        <p>Condition: {item.condition_on_return}</p>
                      )}
                      {item.notes && <p>Notes: {item.notes}</p>}
                    </div>
                  </div>
                ))}
              </div>
            )}
          </section>
        </div>
      </aside>
    </div>
  );
}
