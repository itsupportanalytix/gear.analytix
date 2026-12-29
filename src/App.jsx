import { AlertTriangle, Settings } from "lucide-react";
import { AuthGate } from "./components/auth/AuthGate";
import { AppShell } from "./components/layout/AppShell";
import { Button } from "./components/ui/button";
import { Card, CardContent } from "./components/ui/card";
import { supabaseConfigError } from "./lib/supabase";
export default function App() {
    if (supabaseConfigError) {
        return (<main className="flex min-h-screen items-center justify-center bg-background px-4">
        <Card className="w-full max-w-lg">
          <CardContent className="p-5 text-center sm:p-8">
            <div className="mx-auto flex h-12 w-12 items-center justify-center rounded-xl bg-amber-50 text-amber-700">
              <AlertTriangle className="h-6 w-6" aria-hidden="true"/>
            </div>
            <h1 className="mt-5 text-xl font-semibold tracking-tight text-foreground">
              Supabase configuration required
            </h1>
            <p className="mt-2 text-sm leading-6 text-muted-foreground">
              The application is running, but its database connection has not
              been configured.
            </p>
            <div className="mt-5 rounded-lg border border-border bg-muted/50 px-4 py-3 text-left text-xs text-muted-foreground">
              {supabaseConfigError}
            </div>
            <div className="mt-5 rounded-lg border border-border p-4 text-left">
              <div className="flex items-center gap-2 text-sm font-medium text-foreground">
                <Settings className="h-4 w-4" aria-hidden="true"/>
                Add these values to <code>.env</code>
              </div>
              <pre className="mt-3 overflow-x-auto text-xs leading-5 text-muted-foreground">
                {`VITE_SUPABASE_URL=https://<project-ref>.supabase.co\nVITE_SUPABASE_ANON_KEY=<your-anon-key>`}
              </pre>
            </div>
            <Button className="mt-5" onClick={() => window.location.reload()}>
              Reload after configuration
            </Button>
          </CardContent>
        </Card>
      </main>);
    }
    return (
        <AuthGate>
          {({ role, roles }) => (
            <AppShell role={role} roles={roles} />
          )}
        </AuthGate>
    );
}
