import { Menu, Radio } from "lucide-react";
import { Badge } from "../ui/badge";
import { Button } from "../ui/button";
export function Header({ title, onOpenMobile }) {
    return (<header className="sticky top-0 z-30 flex h-16 items-center border-b border-border bg-background/95 px-4 backdrop-blur lg:px-6">
      <Button variant="ghost" size="icon" className="mr-3 lg:hidden" onClick={onOpenMobile} aria-label="Open navigation">
        <Menu className="h-5 w-5"/>
      </Button>
      <div className="min-w-0">
        <p className="text-[11px] font-medium uppercase tracking-[0.12em] text-muted-foreground">
          IT Asset & Infrastructure
        </p>
        <h1 className="truncate text-lg font-semibold tracking-tight text-foreground">
          {title}
        </h1>
      </div>
      <div className="ml-auto hidden sm:block">
        <Badge variant="outline" className="gap-1.5">
          <Radio className="h-3 w-3 text-emerald-600" aria-hidden="true"/>
          Live workspace
        </Badge>
      </div>
    </header>);
}
