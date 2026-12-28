import { ArrowDownLeft, ArrowUpRight } from "lucide-react";
import { Badge } from "../ui/badge";
import { Card, CardContent, CardDescription, CardHeader, CardTitle, } from "../ui/card";
function formatActivityTime(timestamp) {
    const date = new Date(timestamp);
    const elapsed = Date.now() - date.getTime();
    const minutes = Math.floor(elapsed / 60_000);
    if (minutes < 1)
        return "Just now";
    if (minutes < 60)
        return `${minutes}m ago`;
    const hours = Math.floor(minutes / 60);
    if (hours < 24)
        return `${hours}h ago`;
    return date.toLocaleDateString(undefined, {
        month: "short",
        day: "numeric",
    });
}
export function ActivityFeed({ activity }) {
    return (<Card>
      <CardHeader>
        <CardTitle>Recent check-in / check-out</CardTitle>
        <CardDescription>Latest ownership activity across assets</CardDescription>
      </CardHeader>
      <CardContent className="p-0">
        {activity.length === 0 ? (<div className="px-5 py-10 text-center text-sm text-muted-foreground">
            No assignment activity yet
          </div>) : (<div className="divide-y divide-border">
            {activity.map((item) => {
                const isCheckIn = item.type === "check-in";
                const Icon = isCheckIn ? ArrowDownLeft : ArrowUpRight;
                return (<div key={item.id} className="flex items-center gap-3 px-5 py-3">
                  <div className={`flex h-8 w-8 shrink-0 items-center justify-center rounded-lg ${isCheckIn
                        ? "bg-emerald-50 text-emerald-700"
                        : "bg-blue-50 text-blue-700"}`}>
                    <Icon className="h-4 w-4" aria-hidden="true"/>
                  </div>
                  <div className="min-w-0 flex-1">
                    <div className="flex items-center gap-2">
                      <p className="truncate text-sm font-medium text-foreground">
                        {item.assetNo}
                      </p>
                      <Badge variant={isCheckIn ? "success" : "secondary"}>
                        {isCheckIn ? "Checked in" : "Checked out"}
                      </Badge>
                    </div>
                    <p className="mt-0.5 truncate text-xs text-muted-foreground">
                      {item.employeeName} · {item.employeeCode} ·{" "}
                      {item.assetCategory}
                    </p>
                  </div>
                  <time className="shrink-0 text-xs text-muted-foreground" dateTime={item.timestamp}>
                    {formatActivityTime(item.timestamp)}
                  </time>
                </div>);
            })}
          </div>)}
      </CardContent>
    </Card>);
}
