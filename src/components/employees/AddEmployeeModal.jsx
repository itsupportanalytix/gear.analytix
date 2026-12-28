import { Plus, X } from "lucide-react";
import { useEffect, useState } from "react";
import { toast } from "sonner";

import {
  useCreateEmployee,
  useUpdateEmployee,
} from "../../hooks/useEmployees";
import { Button } from "../ui/button";

const initialForm = {
  emp_code: "",
  full_name: "",
  email: "",
  department: "",
  floor: "",
  status: "active",
};

export function AddEmployeeModal({ open, onClose, employee = null }) {
  const [form, setForm] = useState(initialForm);
  const createEmployee = useCreateEmployee();
  const updateEmployee = useUpdateEmployee();
  const isEditing = Boolean(employee);
  const mutation = isEditing ? updateEmployee : createEmployee;

  useEffect(() => {
    if (!open) return;

    if (employee) {
      setForm({
        emp_code: employee.emp_code,
        full_name: employee.full_name,
        email: employee.email ?? "",
        department: employee.department ?? "",
        floor: employee.floor ?? "",
        status: employee.status,
      });
    } else {
      setForm(initialForm);
    }
  }, [open, employee]);

  useEffect(() => {
    if (!open) return undefined;

    function handleEscape(event) {
      if (event.key === "Escape" && !mutation.isPending) {
        onClose();
      }
    }

    window.addEventListener("keydown", handleEscape);
    return () => window.removeEventListener("keydown", handleEscape);
  }, [open, onClose, mutation.isPending]);

  function updateField(field, value) {
    setForm((current) => ({ ...current, [field]: value }));
  }

  async function handleSubmit(event) {
    event.preventDefault();

    try {
      const input = {
        emp_code: form.emp_code.trim(),
        full_name: form.full_name.trim(),
        email: form.email.trim() || null,
        department: form.department.trim() || null,
        floor: form.floor.trim() || null,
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
    } catch (error) {
      toast.error(
        error instanceof Error
          ? error.message
          : isEditing
            ? "Unable to update employee"
            : "Unable to add employee",
      );
    }
  }

  if (!open) return null;

  return (
    <div className="fixed inset-0 z-[60] flex items-center justify-center bg-slate-950/45 p-4">
      <div
        role="dialog"
        aria-modal="true"
        aria-labelledby="add-employee-title"
        className="w-full max-w-lg rounded-xl border border-border bg-card shadow-xl"
      >
        <div className="flex items-center justify-between border-b border-border px-6 py-4">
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
            onClick={onClose}
            disabled={mutation.isPending}
            aria-label="Close add employee dialog"
          >
            <X className="h-5 w-5" />
          </Button>
        </div>

        <form className="space-y-4 p-6" onSubmit={handleSubmit}>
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

          <div className="flex justify-end gap-3 border-t border-border pt-5">
            <Button
              type="button"
              variant="secondary"
              onClick={onClose}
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
