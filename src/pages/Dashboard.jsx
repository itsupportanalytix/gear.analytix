import { Boxes, PackageCheck, UserRoundCheck, Users, Wifi, Wrench, } from "lucide-react";
import { lazy, Suspense } from "react";
import { ActivityFeed } from "../components/dashboard/ActivityFeed";
import { DashboardError } from "../components/dashboard/DashboardError";
import { DashboardSkeleton } from "../components/dashboard/DashboardSkeleton";
import { KpiCard } from "../components/dashboard/KpiCard";
import { Card, CardContent, CardHeader } from "../components/ui/card";
import { Skeleton } from "../components/ui/skeleton";
import { useDashboardBreakdowns, useDashboardSummary, useRecentActivity, } from "../hooks/useDashboard";
const BreakdownChart = lazy(async () => {
    const module = await import("../components/dashboard/BreakdownChart");
    return { default: module.BreakdownChart };
});
function ChartFallback() {
    return (<Card>
      <CardHeader>
        <Skeleton className="h-4 w-36"/>
        <Skeleton className="h-3 w-56"/>
      </CardHeader>
      <CardContent>
        <Skeleton className="h-56 w-full"/>
      </CardContent>
    </Card>);
}
export function DashboardPage() {
    const summaryQuery = useDashboardSummary();
    const breakdownsQuery = useDashboardBreakdowns();
    const activityQuery = useRecentActivity();
    const error = summaryQuery.error ??
        breakdownsQuery.error ??
        activityQuery.error;
    if (summaryQuery.isLoading ||
        breakdownsQuery.isLoading ||
        activityQuery.isLoading) {
        return <DashboardSkeleton />;
    }
    if (error) {
        return (<DashboardError error={error} onRetry={() => {
                void Promise.all([
                    summaryQuery.refetch(),
                    breakdownsQuery.refetch(),
                    activityQuery.refetch(),
                ]);
            }}/>);
    }
    if (!summaryQuery.data ||
        !breakdownsQuery.data ||
        !activityQuery.data) {
        return null;
    }
    const summary = summaryQuery.data;
    const breakdowns = breakdownsQuery.data;
    return (<div className="space-y-6">
      <div>
        <h2 className="text-xl font-semibold tracking-tight text-foreground">
          IT operations overview
        </h2>
        <p className="mt-1 text-sm text-muted-foreground">
          Current inventory, assignment health, and infrastructure status.
        </p>
      </div>

      <section className="grid gap-4 sm:grid-cols-2 xl:grid-cols-3" aria-label="Asset and employee KPIs">
        <KpiCard label="Total assets" value={summary.totalAssets} description="All managed inventory" icon={Boxes} accent="slate"/>
        <KpiCard label="Assigned" value={summary.assigned} description="Employee assets in use" icon={UserRoundCheck} accent="blue"/>
        <KpiCard label="In stock" value={summary.inStock} description="Available for deployment" icon={PackageCheck} accent="emerald"/>
        <KpiCard label="In repair" value={summary.inRepair} description="Awaiting resolution" icon={Wrench} accent="amber"/>
        <KpiCard label="Infrastructure online" value={summary.infrastructureOnline} description="Active network equipment" icon={Wifi} accent="violet"/>
        <KpiCard label="Active employees" value={summary.activeEmployees} description="Eligible for assignment" icon={Users} accent="emerald"/>
      </section>

      <section className="grid gap-4 lg:grid-cols-2">
        <Suspense fallback={<ChartFallback />}>
          <BreakdownChart title="Assets by category" description="Inventory distribution across asset types" data={breakdowns.category} variant="bar"/>
        </Suspense>
        <Suspense fallback={<ChartFallback />}>
          <BreakdownChart title="Assets by floor" description="Infrastructure locations and assigned employee floors" data={breakdowns.floor} variant="pie"/>
        </Suspense>
      </section>

      <section className="grid gap-4 lg:grid-cols-2">
        <Suspense fallback={<ChartFallback />}>
          <BreakdownChart title="Assignments by department" description="Current employee asset allocation" data={breakdowns.department} variant="bar"/>
        </Suspense>
        <ActivityFeed activity={activityQuery.data}/>
      </section>
    </div>);
}
