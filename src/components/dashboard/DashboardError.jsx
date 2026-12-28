import { AlertTriangle, RefreshCw } from "lucide-react";
import { Button } from "../ui/button";
import { Card, CardContent } from "../ui/card";
export function DashboardError({ error, onRetry }) {
    return (<Card className="border-red-200">
      <CardContent className="flex flex-col items-center px-6 py-12 text-center">
        <div className="flex h-12 w-12 items-center justify-center rounded-xl bg-red-50 text-red-600">
          <AlertTriangle className="h-6 w-6" aria-hidden="true"/>
        </div>
        <h2 className="mt-4 text-lg font-semibold text-foreground">
          Dashboard data unavailable
        </h2>
        <p className="mt-1 max-w-md text-sm text-muted-foreground">
          {error.message}
        </p>
        <Button className="mt-5" onClick={onRetry}>
          <RefreshCw className="h-4 w-4" aria-hidden="true"/>
          Retry
        </Button>
      </CardContent>
    </Card>);
}
