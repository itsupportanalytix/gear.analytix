import { Card, CardContent } from "../ui/card";
const accentClasses = {
    slate: "bg-slate-100 text-slate-700",
    blue: "bg-blue-50 text-blue-700",
    emerald: "bg-emerald-50 text-emerald-700",
    amber: "bg-amber-50 text-amber-700",
    violet: "bg-violet-50 text-violet-700",
};
export function KpiCard({ label, value, description, icon: Icon, accent = "slate", }) {
    return (<Card className="overflow-hidden">
      <CardContent className="flex items-start justify-between gap-4 p-5">
        <div className="min-w-0">
          <p className="text-xs font-medium uppercase tracking-[0.08em] text-muted-foreground">
            {label}
          </p>
          <p className="mt-2 text-3xl font-semibold tracking-tight text-foreground">
            {value.toLocaleString()}
          </p>
          <p className="mt-1 truncate text-xs text-muted-foreground">
            {description}
          </p>
        </div>
        <div className={`flex h-10 w-10 shrink-0 items-center justify-center rounded-lg ${accentClasses[accent]}`}>
          <Icon className="h-5 w-5" aria-hidden="true"/>
        </div>
      </CardContent>
    </Card>);
}
