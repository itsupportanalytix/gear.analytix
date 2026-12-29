import { Boxes, ChevronLeft, ChevronRight, ClipboardList, LayoutDashboard, Network, ShieldCheck, UserCog, Users, X, } from "lucide-react";
import { cn } from "../../lib/utils";
import { Button } from "../ui/button";
const navItems = [
    { label: "Overview", icon: LayoutDashboard, page: "overview" },
    { label: "Employee Assets", icon: Boxes, page: "assets" },
    { label: "Infrastructure", icon: Network, disabled: true },
    { label: "Employees", icon: Users, page: "employees" },
    { label: "Bulk Import", icon: ClipboardList, page: "import" },
];
export function Sidebar({ collapsed, mobileOpen, activePage, onNavigate, onCollapse, onClose, canManageAccounts = false, }) {
    const visibleNavItems = [
        ...navItems,
        ...(canManageAccounts
            ? [{ label: "Accounts & Roles", icon: UserCog, page: "accounts" }]
            : []),
    ];
    return (<aside className={cn("fixed inset-y-0 left-0 z-50 hidden w-64 flex-col border-r border-border bg-card shadow-sm transition-all duration-200 lg:flex", collapsed && "lg:w-20")}>
      <div className={cn("flex h-16 items-center border-b border-border px-5", collapsed && "lg:justify-center lg:px-0")}>
        <div className="flex min-w-0 items-center gap-3">
          <div className="flex h-9 w-9 shrink-0 items-center justify-center rounded-lg bg-primary text-primary-foreground">
            <ShieldCheck className="h-5 w-5" aria-hidden="true"/>
          </div>
          <div className={cn("min-w-0", collapsed && "lg:hidden")}>
            <p className="truncate text-sm font-semibold text-foreground">
              Gear Analytix
            </p>
            <p className="truncate text-[11px] text-muted-foreground">
              IT Operations
            </p>
          </div>
        </div>
        <Button variant="ghost" size="icon" className="ml-auto lg:hidden" onClick={onClose} aria-label="Close navigation">
          <X className="h-5 w-5"/>
        </Button>
      </div>

      <nav className={cn("flex-1 space-y-1 p-3", collapsed && "lg:px-2")} aria-label="Primary navigation">
        <p className={cn("px-3 pb-2 pt-2 text-[10px] font-semibold uppercase tracking-[0.12em] text-muted-foreground", collapsed && "lg:hidden")}>
          Workspace
        </p>
        {visibleNavItems.map((item) => {
            const Icon = item.icon;
            const active = item.page === activePage;
            return (<button key={item.label} type="button" disabled={item.disabled} aria-current={active ? "page" : undefined} title={collapsed ? item.label : undefined} onClick={() => {
                    if (item.page) {
                        onNavigate(item.page);
                        onClose();
                    }
                }} className={cn("flex h-10 w-full items-center gap-3 rounded-lg px-3 text-sm font-medium transition-colors", active
                    ? "bg-primary/10 text-primary"
                    : "text-muted-foreground hover:bg-muted hover:text-foreground", item.disabled &&
                    "cursor-not-allowed opacity-60 hover:bg-transparent hover:text-muted-foreground", collapsed && "lg:justify-center lg:px-0")}>
              <Icon className="h-4 w-4 shrink-0" aria-hidden="true"/>
              <span className={cn(collapsed && "lg:hidden")}>
                {item.label}
              </span>
            </button>);
        })}
      </nav>

      <div className={cn("border-t border-border p-3", collapsed && "lg:px-2")}>
        <Button variant="ghost" size={collapsed ? "icon" : "default"} className={cn("hidden w-full lg:flex", collapsed ? "mx-auto" : "justify-start")} onClick={onCollapse} aria-label={collapsed ? "Expand sidebar" : "Collapse sidebar"}>
          {collapsed ? (<ChevronRight className="h-4 w-4"/>) : (<>
              <ChevronLeft className="h-4 w-4"/>
              <span>Collapse</span>
            </>)}
        </Button>
      </div>
    </aside>);
}
