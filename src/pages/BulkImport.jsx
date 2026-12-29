import Papa from "papaparse";
import { AlertTriangle, FileSpreadsheet, Upload } from "lucide-react";
import { useMemo, useState } from "react";
import { toast } from "sonner";

import { requireSupabase } from "../lib/supabase";
import { Badge } from "../components/ui/badge";
import { Button } from "../components/ui/button";
import { Card, CardContent } from "../components/ui/card";

const targetFields = [
  { value: "", label: "Ignore column" },
  { value: "asset_no", label: "Asset No" },
  { value: "category", label: "Category" },
  { value: "machine", label: "Machine / Laptop column" },
  { value: "desktop", label: "Desktop column" },
  { value: "smartphone", label: "Smartphone column" },
  { value: "sim", label: "SIM column" },
  { value: "monitor", label: "Monitor column" },
  { value: "keyboard", label: "Keyboard column" },
  { value: "mouse", label: "Mouse column" },
  { value: "headphone", label: "Headphone column" },
  { value: "webcam", label: "Webcam column" },
  { value: "usb_hub", label: "USB Hub column" },
  { value: "feature_phone", label: "Feature Phone column" },
  { value: "voip_phone", label: "VoIP Phone column" },
  { value: "router", label: "Router column" },
  { value: "network_switch", label: "Network Switch column" },
  { value: "printer", label: "Printer column" },
  { value: "cctv", label: "CCTV column" },
  { value: "nas", label: "NAS column" },
  { value: "nvr_dvr", label: "NVR / DVR column" },
  { value: "ipbx", label: "IPBX column" },
  { value: "gsm_device", label: "GSM Device column" },
  { value: "server", label: "Server column" },
  { value: "firewall", label: "Firewall column" },
  { value: "employee_code", label: "Employee Code" },
  { value: "previous_user_code", label: "Previous User Code" },
  { value: "full_name", label: "Name / Full Name" },
  { value: "email", label: "Email" },
  { value: "department", label: "Department" },
  { value: "floor", label: "Floor" },
  { value: "designation", label: "Designation" },
  { value: "reports_to_code", label: "Reports To Employee Code" },
  { value: "brand", label: "Brand" },
  { value: "model", label: "Model" },
  { value: "serial_number", label: "Serial Number" },
  { value: "mac_id", label: "MAC ID" },
  { value: "location_floor", label: "Location / Floor" },
  { value: "status", label: "Status" },
  { value: "purchase_date", label: "Purchase Date" },
  { value: "warranty_expiry", label: "Warranty Expiry" },
  { value: "notes", label: "Notes" },
  { value: "cpu", label: "CPU" },
  { value: "ram", label: "RAM" },
  { value: "ssd", label: "SSD" },
  { value: "os", label: "OS" },
  { value: "ip_address", label: "IP Address" },
  { value: "ports", label: "Ports" },
  { value: "firmware", label: "Firmware" },
  { value: "imei", label: "IMEI" },
  { value: "storage", label: "Storage" },
  { value: "phone_number", label: "Phone Number" },
  { value: "carrier", label: "Carrier" },
  { value: "iccid", label: "ICCID" },
];

const aliases = {
  assetno: "asset_no",
  assetnumber: "asset_no",
  category: "category",
  machine: "machine",
  laptop: "machine",
  desktop: "desktop",
  employeecode: "employee_code",
  employeenumber: "employee_code",
  previoususer: "previous_user_code",
  previoususercode: "previous_user_code",
  name: "full_name",
  fullname: "full_name",
  email: "email",
  department: "department",
  departmentfloor: "floor",
  floor: "floor",
  designation: "designation",
  reportsto: "reports_to_code",
  reportstoemployeecode: "reports_to_code",
  brand: "brand",
  model: "model",
  serialnumber: "serial_number",
  macid: "mac_id",
  location: "location_floor",
  locationfloor: "location_floor",
  status: "status",
  purchasedate: "purchase_date",
  warrantyexpiry: "warranty_expiry",
  notes: "notes",
  cpu: "cpu",
  ram: "ram",
  ssd: "ssd",
  os: "os",
  ipaddress: "ip_address",
  ports: "ports",
  firmware: "firmware",
  imei: "imei",
  storage: "storage",
  phonenumber: "phone_number",
  carrier: "carrier",
  iccid: "iccid",
  smartphone: "smartphone",
  sim: "sim",
  monitor: "monitor",
  keyboard: "keyboard",
  mouse: "mouse",
  headphone: "headphone",
  webcam: "webcam",
  usbhub: "usb_hub",
  featurephone: "feature_phone",
  voipphone: "voip_phone",
  router: "router",
  networkswitch: "network_switch",
  switch: "network_switch",
  printer: "printer",
  cctv: "cctv",
  nas: "nas",
  nvrdvr: "nvr_dvr",
  ipbx: "ipbx",
  gsmdevice: "gsm_device",
  server: "server",
  firewall: "firewall",
};

function normalize(value) {
  return String(value ?? "")
    .toLowerCase()
    .replace(/[^a-z0-9]/g, "");
}

function autoMap(headers) {
  return Object.fromEntries(
    headers.map((header) => [
      header,
      aliases[normalize(header)] ?? "",
    ]),
  );
}

function clean(value) {
  const text = String(value ?? "").trim();
  return text || null;
}

function mappedHeader(mapping, target) {
  return Object.keys(mapping).find(
    (header) => mapping[header] === target,
  );
}

function getMapped(row, mapping, target) {
  const header = mappedHeader(mapping, target);
  return header ? clean(row[header]) : null;
}

function hasMapping(mapping, target) {
  return Boolean(mappedHeader(mapping, target));
}

function categoryFromRow(row, mapping) {
  const explicit = getMapped(row, mapping, "category");
  if (explicit) {
    const lower = explicit.toLowerCase();
    if (lower === "machine") return "Laptop";
    if (lower === "desktop") return "Desktop";
    return explicit;
  }

  const machine = getMapped(row, mapping, "machine");
  if (machine) {
    const lower = machine.toLowerCase();
    if (lower.includes("desktop")) return "Desktop";
    return "Laptop";
  }

  const deviceColumns = [
    ["desktop", "Desktop"],
    ["smartphone", "Smartphone"],
    ["sim", "SIM"],
    ["monitor", "Monitor"],
    ["keyboard", "Keyboard"],
    ["mouse", "Mouse"],
    ["headphone", "Headphone"],
    ["webcam", "Webcam"],
    ["usb_hub", "USB Hub"],
    ["feature_phone", "Feature Phone"],
    ["voip_phone", "VoIP Phone"],
    ["router", "Router"],
    ["network_switch", "Network Switch"],
    ["printer", "Printer"],
    ["cctv", "CCTV"],
    ["nas", "NAS"],
    ["nvr_dvr", "NVR/DVR"],
    ["ipbx", "IPBX"],
    ["gsm_device", "GSM Device"],
    ["server", "Server"],
    ["firewall", "Firewall"],
  ];

  for (const [target, category] of deviceColumns) {
    if (getMapped(row, mapping, target)) return category;
  }

  return null;
}

function assetClassFor(category) {
  const infrastructure = new Set([
    "Router",
    "Network Switch",
    "Printer",
    "CCTV",
    "NAS",
    "NVR/DVR",
    "IPBX",
    "GSM Device",
    "Server",
    "Firewall",
  ]);
  return infrastructure.has(category)
    ? "infrastructure"
    : "employee_asset";
}

function statusFor(category, status) {
  const normalized = clean(status)?.toLowerCase();
  if (normalized === "assigned") return "assigned";
  if (normalized === "in repair" || normalized === "in_repair") {
    return "in_repair";
  }
  if (normalized === "retired") return "retired";
  if (assetClassFor(category) === "infrastructure") {
    return "active_infra";
  }
  return "in_stock";
}

function buildSpecs(row, mapping) {
  const specs = {};
  const specFields = [
    "cpu",
    "ram",
    "ssd",
    "os",
    "ip_address",
    "ports",
    "firmware",
    "imei",
    "storage",
    "phone_number",
    "carrier",
    "iccid",
  ];

  for (const field of specFields) {
    const value = getMapped(row, mapping, field);
    if (value) specs[field] = value;
  }

  return specs;
}

async function importRows(rows, mapping) {
  const supabase = requireSupabase();
  const errors = [];
  let employeesCreated = 0;
  let assetsCreated = 0;
  let assignmentsCreated = 0;

  const employeeRows = rows.filter(
    (row) =>
      getMapped(row, mapping, "employee_code") &&
      getMapped(row, mapping, "full_name"),
  );

  for (const row of employeeRows) {
    const input = {
      emp_code: getMapped(row, mapping, "employee_code"),
      full_name: getMapped(row, mapping, "full_name"),
      email: getMapped(row, mapping, "email"),
      department: getMapped(row, mapping, "department"),
      floor: getMapped(row, mapping, "floor"),
      designation: getMapped(row, mapping, "designation"),
      status: "active",
    };

    const result = await supabase
      .from("employees")
      .upsert(input, { onConflict: "emp_code" })
      .select("id");

    if (result.error) {
      errors.push(`${input.emp_code}: ${result.error.message}`);
    } else {
      employeesCreated += 1;
    }
  }

  const employeeResult = await supabase
    .from("employees")
    .select("id, emp_code");

  if (employeeResult.error) {
    throw new Error(employeeResult.error.message);
  }

  const employeeMap = new Map(
    (employeeResult.data ?? []).map((employee) => [
      employee.emp_code,
      employee.id,
    ]),
  );

  for (const row of employeeRows) {
    const code = getMapped(row, mapping, "employee_code");
    const reportsToCode = getMapped(row, mapping, "reports_to_code");
    if (!code || !reportsToCode) continue;

    const employeeId = employeeMap.get(code);
    const managerId = employeeMap.get(reportsToCode);
    if (!employeeId || !managerId || employeeId === managerId) continue;

    const result = await supabase
      .from("employees")
      .update({ reports_to_employee_id: managerId })
      .eq("id", employeeId);

    if (result.error) {
      errors.push(`${code} reporting manager: ${result.error.message}`);
    }
  }

  for (const row of rows) {
    const assetNo = getMapped(row, mapping, "asset_no");
    const category = categoryFromRow(row, mapping);
    if (!assetNo || !category) continue;

    const assetClass = assetClassFor(category);
    const input = {
      asset_no: assetNo,
      asset_class: assetClass,
      category,
      brand: getMapped(row, mapping, "brand"),
      model: getMapped(row, mapping, "model"),
      serial_number: getMapped(row, mapping, "serial_number"),
      mac_id: getMapped(row, mapping, "mac_id"),
      location_floor:
        assetClass === "infrastructure"
          ? getMapped(row, mapping, "location_floor")
          : null,
      status: statusFor(category, getMapped(row, mapping, "status")),
      specs: buildSpecs(row, mapping),
      purchase_date: getMapped(row, mapping, "purchase_date"),
      warranty_expiry: getMapped(row, mapping, "warranty_expiry"),
      notes: getMapped(row, mapping, "notes"),
    };

    const assetResult = await supabase
      .from("assets")
      .upsert(input, { onConflict: "asset_no" })
      .select("id");

    if (assetResult.error) {
      errors.push(`${assetNo}: ${assetResult.error.message}`);
      continue;
    }

    assetsCreated += 1;
    const assetId = assetResult.data?.[0]?.id;
    const assignmentCode = getMapped(row, mapping, "employee_code");
    const previousUserCode = getMapped(
      row,
      mapping,
      "previous_user_code",
    );

    if (!assetId) continue;

    if (previousUserCode) {
      const previousEmployeeId = employeeMap.get(previousUserCode);
      if (previousEmployeeId) {
        const previousResult = await supabase.from("assignments").insert({
          asset_id: assetId,
          employee_id: previousEmployeeId,
          assigned_from: new Date().toISOString().slice(0, 10),
          assigned_to: new Date().toISOString().slice(0, 10),
          returned_at: new Date().toISOString(),
        });
        if (previousResult.error) {
          errors.push(
            `${assetNo} previous user: ${previousResult.error.message}`,
          );
        }
      } else {
        errors.push(
          `${assetNo}: previous employee ${previousUserCode} was not found`,
        );
      }
    }

    if (!assignmentCode || input.status !== "assigned") continue;

    const employeeId = employeeMap.get(assignmentCode);
    if (!employeeId) {
      errors.push(`${assetNo}: employee ${assignmentCode} was not found`);
      continue;
    }

    const assignmentResult = await supabase.from("assignments").insert({
      asset_id: assetId,
      employee_id: employeeId,
      assigned_from: new Date().toISOString().slice(0, 10),
    });

    if (assignmentResult.error) {
      errors.push(`${assetNo} assignment: ${assignmentResult.error.message}`);
    } else {
      assignmentsCreated += 1;
    }
  }

  return {
    employeesCreated,
    assetsCreated,
    assignmentsCreated,
    errors,
  };
}

export function BulkImportPage({ canEdit }) {
  const [headers, setHeaders] = useState([]);
  const [rows, setRows] = useState([]);
  const [mapping, setMapping] = useState({});
  const [importing, setImporting] = useState(false);
  const [result, setResult] = useState(null);

  const previewRows = useMemo(() => rows.slice(0, 10), [rows]);

  function handleFile(file) {
    if (!file) return;
    setResult(null);

    Papa.parse(file, {
      header: true,
      skipEmptyLines: "greedy",
      transformHeader: (header) => header.trim(),
      complete: (parseResult) => {
        if (parseResult.errors.length > 0) {
          toast.error(parseResult.errors[0].message);
          return;
        }

        const nextHeaders = parseResult.meta.fields ?? [];
        setHeaders(nextHeaders);
        setRows(parseResult.data);
        setMapping(autoMap(nextHeaders));
        toast.success(`${parseResult.data.length} CSV rows loaded`);
      },
      error: (error) => toast.error(error.message),
    });
  }

  async function handleImport() {
    if (rows.length === 0) {
      toast.error("Choose a CSV file first");
      return;
    }
    if (
      !hasMapping(mapping, "asset_no") &&
      !hasMapping(mapping, "employee_code")
    ) {
      toast.error("Map at least Asset No or Employee Code");
      return;
    }

    setImporting(true);
    setResult(null);
    try {
      const importResult = await importRows(rows, mapping);
      setResult(importResult);
      if (importResult.errors.length === 0) {
        toast.success("CSV import completed");
      } else {
        toast.error(`${importResult.errors.length} rows had errors`);
      }
    } catch (error) {
      toast.error(
        error instanceof Error ? error.message : "CSV import failed",
      );
    } finally {
      setImporting(false);
    }
  }

  return (
    <div className="space-y-5">
      <div>
        <h2 className="text-xl font-semibold tracking-tight text-foreground">
          Bulk Import
        </h2>
        <p className="mt-1 text-sm text-muted-foreground">
          Upload a CSV, map headings, preview rows, then import.
        </p>
      </div>

      {!canEdit && (
        <div className="rounded-lg border border-amber-200 bg-amber-50 px-4 py-3 text-sm text-amber-800">
          Read-only access. Ask an <code>it_admin</code> to import records.
        </div>
      )}

      <Card>
        <CardContent className="p-4 sm:p-5">
          <label className="flex min-h-32 cursor-pointer flex-col items-center justify-center rounded-xl border border-dashed border-border bg-muted/20 px-4 py-8 text-center">
            <FileSpreadsheet className="h-8 w-8 text-primary" />
            <span className="mt-3 text-sm font-medium text-foreground">
              Choose CSV file
            </span>
            <span className="mt-1 text-xs text-muted-foreground">
              .csv with a header row
            </span>
            <input
              type="file"
              accept=".csv,text/csv"
              className="hidden"
              disabled={!canEdit || importing}
              onChange={(event) => handleFile(event.target.files?.[0])}
            />
          </label>
        </CardContent>
      </Card>

      {headers.length > 0 && (
        <>
          <Card>
            <CardContent className="p-4 sm:p-5">
              <h3 className="text-sm font-semibold text-foreground">
                Column mapping
              </h3>
              <p className="mt-1 text-xs text-muted-foreground">
                Adjust mappings before import. The app auto-maps common headings.
              </p>
              <div className="mt-4 grid gap-3 sm:grid-cols-2 lg:grid-cols-3">
                {headers.map((header) => (
                  <label key={header} className="block">
                    <span className="mb-1 block truncate text-xs font-medium text-foreground">
                      {header}
                    </span>
                    <select
                      value={mapping[header] ?? ""}
                      onChange={(event) =>
                        setMapping((current) => ({
                          ...current,
                          [header]: event.target.value,
                        }))
                      }
                      className="form-input"
                    >
                      {targetFields.map((field) => (
                        <option key={field.value} value={field.value}>
                          {field.label}
                        </option>
                      ))}
                    </select>
                  </label>
                ))}
              </div>
            </CardContent>
          </Card>

          <Card>
            <CardContent className="p-0">
              <div className="border-b border-border px-4 py-3">
                <h3 className="text-sm font-semibold text-foreground">
                  Preview · first {previewRows.length} rows
                </h3>
              </div>
              <div className="overflow-x-auto">
                <table className="w-full text-left text-sm">
                  <thead className="border-b border-border bg-muted/40">
                    <tr>
                      {headers.map((header) => (
                        <th key={header} className="whitespace-nowrap px-4 py-3 text-xs font-medium text-muted-foreground">
                          {header}
                        </th>
                      ))}
                    </tr>
                  </thead>
                  <tbody className="divide-y divide-border">
                    {previewRows.map((row, index) => (
                      <tr key={index}>
                        {headers.map((header) => (
                          <td key={header} className="max-w-52 whitespace-nowrap px-4 py-3 text-muted-foreground">
                            {row[header] || "—"}
                          </td>
                        ))}
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
            </CardContent>
          </Card>

          <div className="flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
            <p className="text-xs text-muted-foreground">
              {rows.length} rows ready. Existing employee codes and asset numbers
              are updated.
            </p>
            <Button
              onClick={handleImport}
              disabled={!canEdit || importing}
            >
              <Upload className="h-4 w-4" />
              {importing ? "Importing…" : "Import CSV"}
            </Button>
          </div>
        </>
      )}

      {result && (
        <Card>
          <CardContent className="p-4 sm:p-5">
            <div className="flex flex-wrap gap-2">
              <Badge variant="success">
                {result.employeesCreated} employees processed
              </Badge>
              <Badge variant="success">
                {result.assetsCreated} assets processed
              </Badge>
              <Badge variant="success">
                {result.assignmentsCreated} assignments created
              </Badge>
            </div>
            {result.errors.length > 0 && (
              <div className="mt-4 rounded-lg border border-red-200 bg-red-50 p-3 text-xs text-red-700">
                <div className="flex gap-2 font-medium">
                  <AlertTriangle className="h-4 w-4 shrink-0" />
                  {result.errors.length} errors
                </div>
                <ul className="mt-2 max-h-40 overflow-y-auto space-y-1">
                  {result.errors.map((error, index) => (
                    <li key={index}>{error}</li>
                  ))}
                </ul>
              </div>
            )}
          </CardContent>
        </Card>
      )}
    </div>
  );
}
