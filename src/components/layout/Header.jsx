import { Radio } from "lucide-react";
import { Badge } from "../ui/badge";
import { GlobalSearch } from "./GlobalSearch";
export function Header({ title, onSelectAsset, onSelectEmployee }) {
    return (<header className="sticky top-0 z-30 flex min-h-16 flex-wrap items-center border-b border-border bg-background/95 px-4 py-2 backdrop-blur lg:px-6">
      <div className="min-w-0">
        <p className="text-[11px] font-medium uppercase tracking-[0.12em] text-muted-foreground">
          IT Asset & Infrastructure
        </p>
        <h1 className="truncate text-lg font-semibold tracking-tight text-foreground">
          {title}
        </h1>
      </div>
      <div className="mt-2 basis-full md:ml-6 md:mt-0 md:basis-auto md:flex-1">
        <GlobalSearch
          onSelectAsset={onSelectAsset}
          onSelectEmployee={onSelectEmployee}
        />
      </div>
      <div className="ml-auto hidden xl:block">
        <Badge variant="outline" className="gap-1.5">
          <Radio className="h-3 w-3 text-emerald-600" aria-hidden="true"/>
          Live workspace
        </Badge>
      </div>
    </header>);
}
