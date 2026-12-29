import { AlertTriangle, Eye, Pencil, Plus, Search, Users } from "lucide-react";
import { useEffect, useMemo, useState } from "react";

import { AddEmployeeModal } from "../components/employees/AddEmployeeModal";
import { EmployeeDetailDrawer } from "../components/details/EmployeeDetailDrawer";
import { Badge } from "../components/ui/badge";
import { Button } from "../components/ui/button";
import { Card, CardContent } from "../components/ui/card";
import { Skeleton } from "../components/ui/skeleton";
import { useEmployees } from "../hooks/useEmployees";

export function EmployeesPage({ canEdit, initialViewEmployee = null }) {
  const [search, setSearch] = useState("");
  const [modalOpen, setModalOpen] = useState(false);
  const [selectedEmployee, setSelectedEmployee] = useState(null);
  const [viewEmployee, setViewEmployee] = useState(null);
  const query = useEmployees();

  useEffect(() => {
    if (initialViewEmployee) setViewEmployee(initialViewEmployee);
  }, [initialViewEmployee]);

  const filteredEmployees = useMemo(() => {
    const term = search.trim().toLowerCase();
    if (!term) return query.data ?? [];

    return (query.data ?? []).filter((employee) =>
      [
        employee.emp_code,
        employee.full_name,
        employee.email,
        employee.department,
        employee.floor,
      ].some((value) => value?.toLowerCase().includes(term)),
    );
  }, [query.data, search]);

  return (
    <div className="space-y-5">
      <div className="flex flex-col gap-4 sm:flex-row sm:items-end sm:justify-between">
        <div>
          <h2 className="text-xl font-semibold tracking-tight text-foreground">
            Employees
          </h2>
          <p className="mt-1 text-sm text-muted-foreground">
            Manage employee records and assignment eligibility.
          </p>
        </div>
        {canEdit && (
          <Button
            onClick={() => {
              setSelectedEmployee(null);
              setModalOpen(true);
            }}
          >
            <Plus className="h-4 w-4" aria-hidden="true" />
            Add employee
          </Button>
        )}
      </div>

      {!canEdit && (
        <div className="rounded-lg border border-amber-200 bg-amber-50 px-4 py-3 text-sm text-amber-800">
          Read-only access. Ask an <code>it_admin</code> to add employees.
        </div>
      )}

      <Card>
        <CardContent className="p-0">
          <div className="flex items-center border-b border-border px-4 py-3">
            <Search className="h-4 w-4 text-muted-foreground" aria-hidden="true" />
            <input
              value={search}
              onChange={(event) => setSearch(event.target.value)}
              placeholder="Search employee code, name, department..."
              className="ml-3 h-8 w-full bg-transparent text-sm outline-none"
            />
          </div>

          {query.isLoading ? (
            <div className="space-y-3 p-5">
              {Array.from({ length: 5 }, (_, index) => (
                <Skeleton key={index} className="h-12 w-full" />
              ))}
            </div>
          ) : query.error ? (
            <div className="flex items-center gap-3 px-5 py-12 text-sm text-red-700">
              <AlertTriangle className="h-5 w-5" aria-hidden="true" />
              {query.error.message}
            </div>
          ) : filteredEmployees.length === 0 ? (
            <div className="px-5 py-14 text-center">
              <Users className="mx-auto h-8 w-8 text-muted-foreground" aria-hidden="true" />
              <p className="mt-3 text-sm font-medium text-foreground">
                No employees found
              </p>
              <p className="mt-1 text-xs text-muted-foreground">
                {search ? "Try a different search." : "Add the first employee to begin."}
              </p>
            </div>
          ) : (
            <div className="hidden md:block overflow-x-auto">
              <table className="w-full text-left text-sm">
                <thead className="border-b border-border bg-muted/40 text-xs uppercase tracking-wide text-muted-foreground">
                  <tr>
                    <th className="px-5 py-3 font-medium">Employee</th>
                    <th className="px-5 py-3 font-medium">Email</th>
                    <th className="px-5 py-3 font-medium">Department</th>
                    <th className="px-5 py-3 font-medium">Floor</th>
                    <th className="px-5 py-3 font-medium">Status</th>
                    <th className="px-5 py-3 font-medium text-right">
                      Actions
                    </th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-border">
                  {filteredEmployees.map((employee) => (
                    <tr key={employee.id} className="hover:bg-muted/30">
                      <td className="px-5 py-3">
                        <p className="font-medium text-foreground">
                          {employee.full_name}
                        </p>
                        <p className="mt-0.5 text-xs text-muted-foreground">
                          {employee.emp_code}
                        </p>
                      </td>
                      <td className="px-5 py-3 text-muted-foreground">
                        {employee.email || "—"}
                      </td>
                      <td className="px-5 py-3 text-muted-foreground">
                        {employee.department || "—"}
                      </td>
                      <td className="px-5 py-3 text-muted-foreground">
                        {employee.floor || "—"}
                      </td>
                      <td className="px-5 py-3">
                        <Badge variant={employee.status === "active" ? "success" : "secondary"}>
                          {employee.status}
                        </Badge>
                      </td>
                      <td className="px-5 py-3 text-right">
                        <div className="flex justify-end gap-1">
                          <Button
                            variant="ghost"
                            size="sm"
                            onClick={() => setViewEmployee(employee)}
                          >
                            <Eye className="h-3.5 w-3.5" aria-hidden="true" />
                            View
                          </Button>
                          {canEdit && (
                            <Button
                              variant="ghost"
                              size="sm"
                              onClick={() => {
                                setSelectedEmployee(employee);
                                setModalOpen(true);
                              }}
                            >
                              <Pencil className="h-3.5 w-3.5" aria-hidden="true" />
                              Edit
                            </Button>
                          )}
                        </div>
                        <div className="divide-y divide-border md:hidden">
                          {filteredEmployees.map((employee) => (
                            <div key={employee.id} className="p-4">
                              <div className="flex items-start justify-between gap-3">
                                <div className="min-w-0">
                                  <p className="truncate font-medium text-foreground">
                                    {employee.full_name}
                                  </p>
                                  <p className="mt-1 text-xs text-muted-foreground">
                                    {employee.emp_code} · {employee.department || "No department"}
                                  </p>
                                </div>
                                <Badge
                                  variant={
                                    employee.status === "active" ? "success" : "secondary"
                                  }
                                >
                                  {employee.status}
                                </Badge>
                              </div>
                              <div className="mt-3 grid grid-cols-2 gap-2 text-xs">
                                <div>
                                  <p className="text-muted-foreground">Email</p>
                                  <p className="mt-0.5 break-all text-foreground">
                                    {employee.email || "—"}
                                  </p>
                                </div>
                                <div>
                                  <p className="text-muted-foreground">Floor</p>
                                  <p className="mt-0.5 break-words text-foreground">
                                    {employee.floor || "—"}
                                  </p>
                                </div>
                              </div>
                              <div className="mt-3 flex flex-wrap gap-1">
                                <Button
                                  variant="secondary"
                                  size="sm"
                                  onClick={() => setViewEmployee(employee)}
                                >
                                  <Eye className="h-3.5 w-3.5" aria-hidden="true" />
                                  View
                                </Button>
                                {canEdit && (
                                  <Button
                                    variant="secondary"
                                    size="sm"
                                    onClick={() => {
                                      setSelectedEmployee(employee);
                                      setModalOpen(true);
                                    }}
                                  >
                                    <Pencil className="h-3.5 w-3.5" aria-hidden="true" />
                                    Edit
                                  </Button>
                                )}
                              </div>
                            </div>
                          ))}
                        </div>
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          )}
        </CardContent>
      </Card>

      <AddEmployeeModal
        open={modalOpen}
        employee={selectedEmployee}
        onClose={() => {
          setModalOpen(false);
          setSelectedEmployee(null);
        }}
      />
      <EmployeeDetailDrawer
        employee={viewEmployee}
        onClose={() => setViewEmployee(null)}
        canEdit={canEdit}
        onEdit={() => {
          setSelectedEmployee(viewEmployee);
          setViewEmployee(null);
          setModalOpen(true);
        }}
      />
    </div>
  );
}
