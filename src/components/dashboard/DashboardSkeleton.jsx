import { Card, CardContent, CardHeader } from "../ui/card";
import { Skeleton } from "../ui/skeleton";
export function DashboardSkeleton() {
    return (<div className="space-y-6">
      <div>
        <Skeleton className="h-7 w-44"/>
        <Skeleton className="mt-2 h-4 w-72"/>
      </div>
      <div className="grid gap-4 sm:grid-cols-2 xl:grid-cols-3">
        {Array.from({ length: 6 }, (_, index) => (<Card key={index}>
            <CardContent className="p-5">
              <Skeleton className="h-3 w-24"/>
              <Skeleton className="mt-3 h-8 w-16"/>
              <Skeleton className="mt-2 h-3 w-36"/>
            </CardContent>
          </Card>))}
      </div>
      <div className="grid gap-4 lg:grid-cols-2">
        {Array.from({ length: 2 }, (_, index) => (<Card key={index}>
            <CardHeader>
              <Skeleton className="h-4 w-36"/>
              <Skeleton className="h-3 w-56"/>
            </CardHeader>
            <CardContent>
              <Skeleton className="h-56 w-full"/>
            </CardContent>
          </Card>))}
      </div>
    </div>);
}
