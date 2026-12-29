import { useState } from "react";
import { cn } from "../../lib/utils";
import { DashboardPage } from "../../pages/Dashboard";
import { AssetsPage } from "../../pages/Assets";
import { EmployeesPage } from "../../pages/Employees";
import { Header } from "./Header";
import { Sidebar } from "./Sidebar";
const pageTitles = {
    overview: "Overview",
    assets: "Employee Assets",
    employees: "Employees",
};

export function AppShell({ role }) {
    const [collapsed, setCollapsed] = useState(false);
    const [mobileOpen, setMobileOpen] = useState(false);
    const [activePage, setActivePage] = useState("overview");
    const [globalAsset, setGlobalAsset] = useState(null);
    const [globalEmployee, setGlobalEmployee] = useState(null);
    const canEdit = role === "it_admin";
    return (<div className="min-h-screen bg-background">
      <Sidebar collapsed={collapsed} mobileOpen={mobileOpen} activePage={activePage} onNavigate={setActivePage} onCollapse={() => setCollapsed((value) => !value)} onClose={() => setMobileOpen(false)}/>

      {mobileOpen && (<button type="button" className="fixed inset-0 z-40 bg-slate-950/40 lg:hidden" onClick={() => setMobileOpen(false)} aria-label="Close navigation overlay"/>)}

      <div className={cn("min-h-screen transition-[padding] duration-200 lg:pl-64", collapsed && "lg:pl-20")}>
        <Header title={pageTitles[activePage]} onOpenMobile={() => setMobileOpen(true)} onSelectAsset={(asset) => {
            setGlobalAsset(asset);
            setActivePage("assets");
        }} onSelectEmployee={(employee) => {
            setGlobalEmployee(employee);
            setActivePage("employees");
        }}/>
        <main className="mx-auto w-full max-w-[1600px] px-3 py-4 sm:px-4 sm:py-6 lg:px-6 lg:py-8">
          {activePage === "overview" && <DashboardPage />}
          {activePage === "assets" && <AssetsPage canEdit={canEdit} initialViewAsset={globalAsset} />}
          {activePage === "employees" && <EmployeesPage canEdit={canEdit} initialViewEmployee={globalEmployee} />}
        </main>
      </div>
    </div>);
}
