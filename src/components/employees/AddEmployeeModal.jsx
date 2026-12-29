import { Plus, X } from "lucide-react";
import { useEffect, useState } from "react";
import { toast } from "sonner";

import {
  useCreateEmployee,
  useEmployees,
  useUpdateEmployee,
} from "../../hooks/useEmployees";
import { Button } from "../ui/button";

const initialForm = {
  emp_code: "",
  full_name: "",
  email: "",
  department: "",
  floor: "",
  designation: "",
  reports_to_employee_id: "",
  status: "active",
};

export function AddEmployeeModal({ open, onClose, employee = null }) {
  const [form, setForm] = useState(initialForm);
  const [originalForm, setOriginalForm] = useState(null);
  const [confirmClose, setConfirmClose] = useState(false);
  const createEmployee = useCreateEmployee();
  const updateEmployee = useUpdateEmployee();
  const employeesQuery = useEmployees();
  const isEditing = Boolean(employee);
  const mutation = isEditing ? updateEmployee : createEmployee;

  useEffect(() => {
    if (!open) return;

    if (employee) {
      const nextForm = {
        emp_code: employee.emp_code,
        full_name: employee.full_name,
        email: employee.email ?? "",
        department: employee.department ?? "",
        floor: employee.floor ?? "",
        designation: employee.designation ?? "",
        reports_to_employee_id:
          employee.reports_to_employee_id ?? "",
        status: employee.status,
      };
      setForm(nextForm);
      setOriginalForm(nextForm);
    } else {
      setForm(initialForm);
    }
  }, [open, employee]);

  useEffect(() => {
    if (!open) return undefined;

    function handleEscape(event) {
      if (event.key === "Escape" && !mutation.isPending) {
        requestClose();
      }
    }

    window.addEventListener("keydown", handleEscape);
    return () => window.removeEventListener("keydown", handleEscape);
  }, [open, onClose, mutation.isPending, form, originalForm]);

  function updateField(field, value) {
    setForm((current) => ({ ...current, [field]: value }));
  }

  const isDirty =
    isEditing &&
    originalForm !== null &&
    JSON.stringify(form) !== JSON.stringify(originalForm);

  function requestClose() {
    if (isEditing && isDirty) {
      setConfirmClose(true);
      return;
    }
    onClose();
  }

  async function saveChanges() {
    try {
      const input = {
        emp_code: form.emp_code.trim(),
        full_name: form.full_name.trim(),
        email: form.email.trim() || null,
        department: form.department.trim() || null,
        floor: form.floor.trim() || null,
        designation: form.designation.trim() || null,
        reports_to_employee_id:
          form.reports_to_employee_id || null,
        status: form.status,
      };

      if (isEditing) {
        await updateEmployee.mutateAsync({
          employeeId: employee.id,
          employee: input,
        });
      } else {
        await createEmployee.mutateAsync(input);
      }

      toast.success(
        isEditing
          ? "Employee updated successfully"
          : "Employee added successfully",
      );
      setForm(initialForm);
      onClose();
      return true;
    } catch (error) {
      toast.error(
        error instanceof Error
          ? error.message
          : isEditing
            ? "Unable to update employee"
            : "Unable to add employee",
      );
      return false;
    }
  }

  async function handleSubmit(event) {
    event.preventDefault();
    await saveChanges();
  }

  if (!open) return null;

  const reportOptions = (employeesQuery.data ?? []).filter(
    (option) =>
      option.id !== employee?.id &&
      (option.status === "active" ||
        option.id === form.reports_to_employee_id),
  );

  return (
    <div className="fixed inset-0 z-[60] flex items-end justify-center bg-slate-950/45 p-0 sm:items-center sm:p-4">
      <div
        role="dialog"
        aria-modal="true"
        aria-labelledby="add-employee-title"
        className="max-h-[96vh] w-full max-w-lg overflow-y-auto rounded-t-xl border border-border bg-card shadow-xl sm:max-h-[92vh] sm:rounded-xl"
      >
        <div className="flex items-center justify-between border-b border-border px-4 py-4 sm:px-6">
          <div>
            <h2 id="add-employee-title" className="text-lg font-semibold text-foreground">
              {isEditing ? "Edit employee" : "Add employee"}
            </h2>
            <p className="mt-0.5 text-xs text-muted-foreground">
              Create a directory record.
            </p>
          </div>
          <Button
            variant="ghost"
            size="icon"
            onClick={requestClose}
            disabled={mutation.isPending}
            aria-label="Close add employee dialog"
          >
            <X className="h-5 w-5" />
          </Button>
        </div>

        <form className="space-y-4 p-4 sm:p-6" onSubmit={handleSubmit}>
          <Field label="Employee code" required>
            <input
              value={form.emp_code}
              onChange={(event) => updateField("emp_code", event.target.value)}
              required
              placeholder="EMP-104"
              className="form-input"
            />
          </Field>
          <Field label="Full name" required>
            <input
              value={form.full_name}
              onChange={(event) => updateField("full_name", event.target.value)}
              required
              className="form-input"
            />
          </Field>
          <Field label="Email">
            <input
              type="email"
              value={form.email}
              onChange={(event) => updateField("email", event.target.value)}
              className="form-input"
            />
          </Field>
          <div className="grid gap-4 sm:grid-cols-2">
            <Field label="Department">
              <input
                value={form.department}
                onChange={(event) =>
                  updateField("department", event.target.value)
                }
                className="form-input"
              />
            </Field>
            <Field label="Floor">
              <input
                value={form.floor}
                onChange={(event) => updateField("floor", event.target.value)}
                placeholder="Floor 2"
                className="form-input"
              />
            </Field>
          </div>
          <Field label="Designation (optional)">
            <input
              value={form.designation}
              onChange={(event) =>
                updateField("designation", event.target.value)
              }
              placeholder="Senior Software Engineer"
              className="form-input"
            />
          </Field>
          <Field label="Reports to (optional)">
            <select
              value={form.reports_to_employee_id}
              onChange={(event) =>
                updateField(
                  "reports_to_employee_id",
                  event.target.value,
                )
              }
              className="form-input"
              disabled={employeesQuery.isLoading}
            >
              <option value="">
                {employeesQuery.isLoading
                  ? "Loading employees..."
                  : "No reporting manager"}
              </option>
              {reportOptions.map((option) => (
                <option key={option.id} value={option.id}>
                  {option.full_name} ({option.emp_code})
                  {option.status === "offboarded" ? " · Offboarded" : ""}
                </option>
              ))}
            </select>
          </Field>
          <Field label="Status" required>
            <select
              value={form.status}
              onChange={(event) => updateField("status", event.target.value)}
              className="form-input"
            >
              <option value="active">Active</option>
              <option value="offboarded">Offboarded</option>
            </select>
          </Field>

          <div className="flex flex-col-reverse gap-3 border-t border-border pt-5 sm:flex-row sm:justify-end">
            <Button
              type="button"
              variant="secondary"
              onClick={requestClose}
              disabled={mutation.isPending}
            >
              Cancel
            </Button>
            <Button type="submit" disabled={mutation.isPending}>
              <Plus className="h-4 w-4" aria-hidden="true" />
              {mutation.isPending
                ? isEditing
                  ? "Saving…"
                  : "Adding…"
                : isEditing
                  ? "Save changes"
                  : "Add employee"}
            </Button>
          </div>
        </form>
        {confirmClose && (
          <div className="absolute inset-0 z-20 flex items-center justify-center bg-slate-950/45 p-4">
            <div
              role="alertdialog"
              aria-modal="true"
              aria-labelledby="employee-unsaved-title"
              className="w-full max-w-sm rounded-xl border border-border bg-card p-5 shadow-xl"
            >
              <h3 id="employee-unsaved-title" className="text-base font-semibold text-foreground">
                Unsaved employee changes
              </h3>
              <p className="mt-2 text-sm leading-6 text-muted-foreground">
                You changed this employee. Save the changes, discard them, or keep editing.
              </p>
              <div className="mt-5 flex flex-col gap-2 sm:flex-row sm:justify-end">
                <Button
                  variant="secondary"
                  onClick={() => setConfirmClose(false)}
                >
                  Keep editing
                </Button>
                <Button
                  variant="destructive"
                  onClick={() => {
                    setConfirmClose(false);
                    onClose();
                  }}
                >
                  Discard
                </Button>
                <Button
                  onClick={async () => {
                    const saved = await saveChanges();
                    if (!saved) setConfirmClose(false);
                  }}
                  disabled={mutation.isPending}
                >
                  Save changes
                </Button>
              </div>
            </div>
          </div>
        )}
      </div>
    </div>
  );
}

function Field({ label, required, children }) {
  return (
    <label className="block">
      <span className="mb-1.5 block text-xs font-medium text-foreground">
        {label}
        {required && <span className="text-red-600"> *</span>}
      </span>
      {children}
    </label>
  );
}
