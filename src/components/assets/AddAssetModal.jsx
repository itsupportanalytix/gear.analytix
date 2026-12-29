import { Plus, X } from "lucide-react";
import { useEffect, useState } from "react";
import { toast } from "sonner";

import {
  useAssetAssignment,
  useCreateAsset,
  useUpdateAsset,
} from "../../hooks/useAssets";
import { useEmployees } from "../../hooks/useEmployees";
import { Button } from "../ui/button";

const employeeCategoryGroups = [
  {
    label: "Computing",
    categories: ["Laptop", "Desktop"],
  },
  {
    label: "Mobile",
    categories: ["Smartphone", "Feature Phone", "SIM"],
  },
  {
    label: "Peripherals",
    categories: [
      "Monitor",
      "Keyboard",
      "Mouse",
      "Headphone",
      "Webcam",
      "USB Hub",
    ],
  },
  {
    label: "Communication",
    categories: ["VoIP Phone"],
  },
];

const infrastructureCategoryGroups = [
  {
    label: "Network",
    categories: ["Router", "Network Switch", "Firewall"],
  },
  {
    label: "Office Equipment",
    categories: ["Printer", "IPBX", "GSM Device"],
  },
  {
    label: "Security & Recording",
    categories: ["CCTV", "NVR/DVR"],
  },
  {
    label: "Storage & Compute",
    categories: ["NAS", "Server"],
  },
];

const initialForm = {
  asset_no: "",
  asset_class: "employee_asset",
  category: "Laptop",
  brand: "",
  model: "",
  serial_number: "",
  mac_id: "",
  location_floor: "",
  status: "in_stock",
  employee_id: "",
  assigned_from: new Date().toISOString().slice(0, 10),
  assigned_to: "",
  purchase_date: "",
  warranty_expiry: "",
  notes: "",
};

export function AddAssetModal({ open, onClose, asset = null }) {
  const [form, setForm] = useState(initialForm);
  const [specs, setSpecs] = useState({});
  const [originalForm, setOriginalForm] = useState(null);
  const [originalSpecs, setOriginalSpecs] = useState({});
  const [confirmClose, setConfirmClose] = useState(false);
  const createAsset = useCreateAsset();
  const updateAsset = useUpdateAsset();
  const employeesQuery = useEmployees();
  const assignmentQuery = useAssetAssignment(asset?.id);
  const isEditing = Boolean(asset);
  const mutation = isEditing ? updateAsset : createAsset;

  useEffect(() => {
    if (!open) return;

    if (asset) {
      setForm({
        asset_no: asset.asset_no,
        asset_class: asset.asset_class,
        category: asset.category,
        brand: asset.brand ?? "",
        model: asset.model ?? "",
        serial_number: asset.serial_number ?? "",
        mac_id: asset.mac_id ?? "",
        location_floor: asset.location_floor ?? "",
        status: asset.status,
        employee_id: "",
        assigned_from: new Date().toISOString().slice(0, 10),
        assigned_to: "",
        purchase_date: asset.purchase_date ?? "",
        warranty_expiry: asset.warranty_expiry ?? "",
        notes: asset.notes ?? "",
      });
      setSpecs(
        asset.specs && typeof asset.specs === "object"
          ? asset.specs
          : {},
      );
      setOriginalSpecs(
        asset.specs && typeof asset.specs === "object"
          ? asset.specs
          : {},
      );
    } else {
      setForm(initialForm);
      setSpecs({});
    }
  }, [open, asset]);

  useEffect(() => {
    if (!asset || !assignmentQuery.isSuccess) return;

    const employee_id = assignmentQuery.data?.employee_id ?? "";
    const assigned_from =
      assignmentQuery.data?.assigned_from ??
      new Date().toISOString().slice(0, 10);
    const assigned_to = assignmentQuery.data?.assigned_to ?? "";
    if (employee_id) {
      setForm((current) => ({
        ...current,
        employee_id,
        assigned_from,
        assigned_to,
      }));
    }
    setOriginalForm({
      asset_no: asset.asset_no,
      asset_class: asset.asset_class,
      category: asset.category,
      brand: asset.brand ?? "",
      model: asset.model ?? "",
      serial_number: asset.serial_number ?? "",
      mac_id: asset.mac_id ?? "",
      location_floor: asset.location_floor ?? "",
      status: asset.status,
      employee_id,
      assigned_from,
      assigned_to,
      purchase_date: asset.purchase_date ?? "",
      warranty_expiry: asset.warranty_expiry ?? "",
      notes: asset.notes ?? "",
    });
  }, [asset, assignmentQuery.data, assignmentQuery.isSuccess]);

  useEffect(() => {
    if (!open) return undefined;

    function handleEscape(event) {
      if (event.key === "Escape" && !mutation.isPending) {
        requestClose();
      }
    }

    window.addEventListener("keydown", handleEscape);
    return () => window.removeEventListener("keydown", handleEscape);
  }, [open, onClose, mutation.isPending, form, specs, originalForm, originalSpecs]);

  function updateField(field, value) {
    setForm((current) => ({
      ...current,
      [field]: value,
      ...(field === "status" && value !== "assigned"
        ? { employee_id: "" }
        : {}),
    }));
  }

  function updateAssetClass(value) {
    const category =
      value === "infrastructure"
        ? infrastructureCategoryGroups[0].categories[0]
        : employeeCategoryGroups[0].categories[0];
    setForm((current) => ({
      ...current,
      asset_class: value,
      category,
      status:
        value === "infrastructure" ? "active_infra" : "in_stock",
      employee_id: "",
      location_floor: value === "infrastructure" ? current.location_floor : "",
    }));
    setSpecs({});
  }

  function updateCategory(value) {
    setForm((current) => ({ ...current, category: value }));
    setSpecs({});
  }

  function updateSpec(field, value) {
    setSpecs((current) => ({
      ...current,
      [field]: value,
    }));
  }

  const isDirty =
    isEditing &&
    originalForm !== null &&
    (JSON.stringify(form) !== JSON.stringify(originalForm) ||
      JSON.stringify(specs) !== JSON.stringify(originalSpecs));

  function requestClose() {
    if (isEditing && isDirty) {
      setConfirmClose(true);
      return;
    }
    onClose();
  }

  async function saveChanges() {
    const input = {
      asset_no: form.asset_no.trim(),
      asset_class: form.asset_class,
      category: form.category,
      brand: form.brand.trim() || null,
      model: form.model.trim() || null,
      serial_number: form.serial_number.trim() || null,
      mac_id: form.mac_id.trim() || null,
      location_floor:
        form.asset_class === "infrastructure"
          ? form.location_floor.trim() || null
          : null,
      status: form.status,
      specs,
      purchase_date: form.purchase_date || null,
      warranty_expiry: form.warranty_expiry || null,
      notes: form.notes.trim() || null,
    };

    try {
      const employee_id =
        form.status === "assigned" && form.employee_id
          ? form.employee_id
          : null;
      const assigned_from =
        form.status === "assigned" ? form.assigned_from || null : null;
      const assigned_to =
        form.status === "assigned" ? form.assigned_to || null : null;

      if (isEditing) {
        await updateAsset.mutateAsync({
          assetId: asset.id,
          asset: input,
          employee_id,
          assigned_from,
          assigned_to,
        });
      } else {
        await createAsset.mutateAsync({
          asset: input,
          employee_id,
          assigned_from,
          assigned_to,
        });
      }

      toast.success(
        isEditing
          ? "Asset updated successfully"
          : "Asset added successfully",
      );
      setForm(initialForm);
      setSpecs({});
      onClose();
      return true;
    } catch (error) {
      toast.error(
        error instanceof Error
          ? error.message
          : isEditing
            ? "Unable to update asset"
            : "Unable to add asset",
      );
      return false;
    }
  }

  async function handleSubmit(event) {
    event.preventDefault();
    await saveChanges();
  }

  if (!open) return null;

  const categoryGroups =
    form.asset_class === "infrastructure"
      ? infrastructureCategoryGroups
      : employeeCategoryGroups;
  const machineSpec =
    form.category === "Laptop" ||
    form.category === "Desktop" ||
    form.category === "Server";
  const phoneSpec =
    form.category === "Smartphone" ||
    form.category === "Feature Phone";
  const simSpec = form.category === "SIM";
  const networkSpec =
    form.category === "Router" ||
    form.category === "Network Switch" ||
    form.category === "Printer" ||
    form.category === "CCTV" ||
    form.category === "NAS" ||
    form.category === "NVR/DVR" ||
    form.category === "IPBX" ||
    form.category === "GSM Device" ||
    form.category === "Firewall";
  const activeEmployees = (employeesQuery.data ?? []).filter(
    (employee) => employee.status === "active",
  );

  return (
    <div className="fixed inset-0 z-[60] flex items-end justify-center bg-slate-950/45 p-0 sm:items-center sm:p-4">
      <div
        role="dialog"
        aria-modal="true"
        aria-labelledby="add-asset-title"
        className="max-h-[96vh] w-full max-w-2xl overflow-y-auto rounded-t-xl border border-border bg-card shadow-xl sm:max-h-[92vh] sm:rounded-xl"
      >
        <div className="sticky top-0 z-10 flex items-center justify-between border-b border-border bg-card px-4 py-4 sm:px-6">
          <div>
            <h2 id="add-asset-title" className="text-lg font-semibold text-foreground">
              {isEditing ? "Edit asset" : "Add asset"}
            </h2>
            <p className="mt-0.5 text-xs text-muted-foreground">
              Create a new inventory record.
            </p>
          </div>
          <Button
            variant="ghost"
            size="icon"
            onClick={requestClose}
            disabled={mutation.isPending}
            aria-label="Close add asset dialog"
          >
            <X className="h-5 w-5" />
          </Button>
        </div>

        <form className="space-y-5 p-4 sm:p-6" onSubmit={handleSubmit}>
          <div className="grid gap-4 sm:grid-cols-2">
            <Field label="Asset number" required>
              <input
                value={form.asset_no}
                onChange={(event) => updateField("asset_no", event.target.value)}
                required
                placeholder="AST-0024"
                className="form-input"
              />
            </Field>
            <Field label="Asset class" required>
              <select
                value={form.asset_class}
                onChange={(event) => updateAssetClass(event.target.value)}
                className="form-input"
              >
                <option value="employee_asset">Employee Asset</option>
                <option value="infrastructure">Infrastructure</option>
              </select>
            </Field>
            <Field label="Category" required>
              <select
                value={form.category}
                onChange={(event) => updateCategory(event.target.value)}
                className="form-input"
              >
                {categoryGroups.map((group) => (
                  <optgroup key={group.label} label={group.label}>
                    {group.categories.map((category) => (
                      <option key={category} value={category}>
                        {category}
                      </option>
                    ))}
                  </optgroup>
                ))}
              </select>
            </Field>
            <Field label="Status" required>
              <select
                value={form.status}
                onChange={(event) => updateField("status", event.target.value)}
                className="form-input"
              >
                {form.asset_class === "infrastructure" ? (
                  <>
                    <option value="active_infra">Active Infrastructure</option>
                    <option value="in_repair">In Repair</option>
                    <option value="retired">Retired</option>
                  </>
                ) : (
                  <>
                    <option value="in_stock">In Stock</option>
                    <option value="assigned">Assigned</option>
                    <option value="in_repair">In Repair</option>
                    <option value="retired">Retired</option>
                  </>
                )}
              </select>
            </Field>
            {form.asset_class === "employee_asset" &&
              form.status === "assigned" && (
                <>
                  <Field label="Assigned employee (optional)">
                    <select
                      value={form.employee_id}
                      onChange={(event) =>
                        updateField("employee_id", event.target.value)
                      }
                      className="form-input"
                      disabled={employeesQuery.isLoading}
                    >
                      <option value="">
                        {employeesQuery.isLoading
                          ? "Loading employees..."
                          : "No employee selected"}
                      </option>
                      {activeEmployees.map((employee) => (
                        <option key={employee.id} value={employee.id}>
                          {employee.full_name} ({employee.emp_code})
                        </option>
                      ))}
                    </select>
                    {employeesQuery.error && (
                      <p className="mt-1 text-xs text-red-600">
                        {employeesQuery.error.message}
                      </p>
                    )}
                    {!employeesQuery.isLoading &&
                      !employeesQuery.error &&
                      activeEmployees.length === 0 && (
                        <p className="mt-1 text-xs text-muted-foreground">
                          No active employees available.
                        </p>
                      )}
                  </Field>
                  <Field label="Assigned from">
                    <input
                      type="date"
                      value={form.assigned_from}
                      onChange={(event) =>
                        updateField("assigned_from", event.target.value)
                      }
                      className="form-input"
                    />
                  </Field>
                  <Field label="Assigned to (optional)">
                    <input
                      type="date"
                      value={form.assigned_to}
                      onChange={(event) =>
                        updateField("assigned_to", event.target.value)
                      }
                      className="form-input"
                    />
                  </Field>
                </>
              )}
            <Field label="Brand">
              <input
                value={form.brand}
                onChange={(event) => updateField("brand", event.target.value)}
                className="form-input"
              />
            </Field>
            <Field label="Model">
              <input
                value={form.model}
                onChange={(event) => updateField("model", event.target.value)}
                className="form-input"
              />
            </Field>
            <Field label="Serial number">
              <input
                value={form.serial_number}
                onChange={(event) =>
                  updateField("serial_number", event.target.value)
                }
                className="form-input"
              />
            </Field>
            <Field label="MAC ID">
              <input
                value={form.mac_id}
                onChange={(event) => updateField("mac_id", event.target.value)}
                className="form-input"
              />
            </Field>
            {form.asset_class === "infrastructure" && (
              <Field label="Location / floor" required>
                <input
                  value={form.location_floor}
                  onChange={(event) =>
                    updateField("location_floor", event.target.value)
                  }
                  required
                  placeholder="Floor 2 - Server Room"
                  className="form-input"
                />
              </Field>
            )}
            <Field label="Purchase date">
              <input
                type="date"
                value={form.purchase_date}
                onChange={(event) =>
                  updateField("purchase_date", event.target.value)
                }
                className="form-input"
              />
            </Field>
            <Field label="Warranty expiry">
              <input
                type="date"
                value={form.warranty_expiry}
                onChange={(event) =>
                  updateField("warranty_expiry", event.target.value)
                }
                className="form-input"
              />
            </Field>
          </div>

          {(machineSpec || phoneSpec || simSpec || networkSpec) && (
            <div className="rounded-lg border border-border p-4">
              <p className="mb-3 text-sm font-medium text-foreground">
                Device specifications
              </p>
              <div className="grid gap-4 sm:grid-cols-2">
                {machineSpec && (
                  <>
                    <SpecField label="CPU" field="cpu" specs={specs} onChange={updateSpec} />
                    <SpecField label="RAM" field="ram" specs={specs} onChange={updateSpec} />
                    <SpecField label="SSD" field="ssd" specs={specs} onChange={updateSpec} />
                    <SpecField label="OS" field="os" specs={specs} onChange={updateSpec} />
                    <SpecField label="IP address" field="ip_address" specs={specs} onChange={updateSpec} />
                  </>
                )}
                {phoneSpec && (
                  <>
                    <SpecField label="IMEI" field="imei" specs={specs} onChange={updateSpec} />
                    <SpecField label="Storage" field="storage" specs={specs} onChange={updateSpec} />
                    <SpecField label="OS" field="os" specs={specs} onChange={updateSpec} />
                  </>
                )}
                {simSpec && (
                  <>
                    <SpecField label="Phone number" field="phone_number" specs={specs} onChange={updateSpec} />
                    <SpecField label="Carrier" field="carrier" specs={specs} onChange={updateSpec} />
                    <SpecField label="ICCID" field="iccid" specs={specs} onChange={updateSpec} />
                  </>
                )}
                {networkSpec && (
                  <>
                    <SpecField label="IP address" field="ip_address" specs={specs} onChange={updateSpec} />
                    <SpecField label="Ports" field="ports" specs={specs} onChange={updateSpec} />
                    <SpecField label="Firmware" field="firmware" specs={specs} onChange={updateSpec} />
                  </>
                )}
              </div>
            </div>
          )}

          <Field label="Notes">
            <textarea
              value={form.notes}
              onChange={(event) => updateField("notes", event.target.value)}
              rows={3}
              className="form-input resize-y"
            />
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
                  : "Add asset"}
            </Button>
          </div>
        </form>
        {confirmClose && (
          <div className="absolute inset-0 z-20 flex items-center justify-center bg-slate-950/45 p-4">
            <div
              role="alertdialog"
              aria-modal="true"
              aria-labelledby="asset-unsaved-title"
              className="w-full max-w-sm rounded-xl border border-border bg-card p-5 shadow-xl"
            >
              <h3 id="asset-unsaved-title" className="text-base font-semibold text-foreground">
                Unsaved asset changes
              </h3>
              <p className="mt-2 text-sm leading-6 text-muted-foreground">
                You changed this asset. Save the changes, discard them, or keep editing.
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

function SpecField({ label, field, specs, onChange }) {
  return (
    <Field label={label}>
      <input
        value={specs[field] ?? ""}
        onChange={(event) => onChange(field, event.target.value)}
        className="form-input"
      />
    </Field>
  );
}
