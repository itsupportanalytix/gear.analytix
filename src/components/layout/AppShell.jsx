import { useState } from "react";
import { Boxes, ClipboardList, LayoutDashboard, Network, UserCog, Users } from "lucide-react";
import { cn } from "../../lib/utils";
import { DashboardPage } from "../../pages/Dashboard";
import { AssetsPage } from "../../pages/Assets";
import { EmployeesPage } from "../../pages/Employees";
import { BulkImportPage } from "../../pages/BulkImport";
import { AccountManagementPage } from "../../pages/AccountManagement";
import { Header } from "./Header";
import { Sidebar } from "./Sidebar";
const pageTitles = {
    overview: "Overview",
    assets: "Employee Assets",
    employees: "Employees",
    import: "Bulk Import",
    accounts: "Accounts & Roles",
};

export function AppShell({ role, roles = [] }) {
    const [collapsed, setCollapsed] = useState(false);
    const [activePage, setActivePage] = useState("overview");
    const [globalAsset, setGlobalAsset] = useState(null);
    const [globalEmployee, setGlobalEmployee] = useState(null);
    const effectiveRoles =
        roles.length > 0 ? roles : role ? [role] : [];
    const canEdit =
        effectiveRoles.includes("super_admin") ||
        effectiveRoles.includes("it_asset_admin") ||
        effectiveRoles.includes("it_support") ||
        effectiveRoles.includes("it_admin");
    const canManageAccounts =
        effectiveRoles.includes("super_admin") ||
        effectiveRoles.includes("it_asset_admin") ||
        effectiveRoles.includes("it_admin");
    return (<div className="min-h-screen bg-background">
      <Sidebar collapsed={collapsed} activePage={activePage} onNavigate={setActivePage} onCollapse={() => setCollapsed((value) => !value)} onClose={() => undefined} canManageAccounts={canManageAccounts}/>

      <div className={cn("min-h-screen transition-[padding] duration-200 lg:pl-64", collapsed && "lg:pl-20")}>
        <Header title={pageTitles[activePage]} onSelectAsset={(asset) => {
            setGlobalAsset(asset);
            setActivePage("assets");
        }} onSelectEmployee={(employee) => {
            setGlobalEmployee(employee);
            setActivePage("employees");
        }}/>
        <main className="mx-auto w-full max-w-[1600px] px-3 pb-24 pt-4 sm:px-4 sm:py-6 lg:px-6 lg:py-8 lg:pb-8">
          {activePage === "overview" && <DashboardPage />}
          {activePage === "assets" && <AssetsPage canEdit={canEdit} initialViewAsset={globalAsset} />}
          {activePage === "employees" && <EmployeesPage canEdit={canEdit} initialViewEmployee={globalEmployee} />}
          {activePage === "import" && <BulkImportPage canEdit={canEdit} />}
          {activePage === "accounts" && canManageAccounts && <AccountManagementPage />}
        </main>
      </div>
      <nav className={cn("fixed inset-x-0 bottom-0 z-50 grid h-16 border-t border-border bg-card/95 px-1 pb-[env(safe-area-inset-bottom)] backdrop-blur lg:hidden", canManageAccounts ? "grid-cols-6" : "grid-cols-5")} aria-label="Mobile navigation">
        {[
          { label: "Overview", icon: LayoutDashboard, page: "overview" },
          { label: "Assets", icon: Boxes, page: "assets" },
          { label: "Infra", icon: Network, disabled: true },
          { label: "Employees", icon: Users, page: "employees" },
          { label: "Import", icon: ClipboardList, page: "import" },
          ...(canManageAccounts
            ? [{ label: "Accounts", icon: UserCog, page: "accounts" }]
            : []),
          ...(canManageAccounts
            ? [{ label: "Accounts", icon: UserCog, page: "accounts" }]
            : []),
        ].map((item) => {
          const Icon = item.icon;
          const active = item.page === activePage;
          return (
            <button
              key={item.label}
              type="button"
              disabled={item.disabled}
              onClick={() => item.page && setActivePage(item.page)}
              className={cn("flex flex-col items-center justify-center gap-1 text-[10px] font-medium", active ? "text-primary" : "text-muted-foreground", item.disabled && "opacity-40")}
            >
              <Icon className="h-5 w-5" />
              <span>{item.label}</span>
            </button>
          );
        })}
      </nav>
    </div>);
}
