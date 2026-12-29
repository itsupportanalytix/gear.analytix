import { AlertTriangle, LockKeyhole, LogOut, ShieldCheck } from "lucide-react";
import { useState } from "react";

import { useAuth } from "../../hooks/useAuth";
import { Button } from "../ui/button";
import { Card, CardContent } from "../ui/card";
import { Skeleton } from "../ui/skeleton";

const allowedRoles = new Set(["it_admin", "viewer"]);

function LoadingScreen() {
  return (
    <main className="flex min-h-screen items-center justify-center bg-background px-4">
      <Card className="w-full max-w-lg">
        <CardContent className="p-5 sm:p-8">
          <Skeleton className="mx-auto h-12 w-12 rounded-xl" />
          <Skeleton className="mx-auto mt-5 h-6 w-56" />
          <Skeleton className="mx-auto mt-3 h-4 w-72" />
          <Skeleton className="mt-7 h-10 w-full" />
          <Skeleton className="mt-3 h-10 w-full" />
        </CardContent>
      </Card>
    </main>
  );
}

function SignInScreen({ signIn }) {
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [error, setError] = useState("");
  const [submitting, setSubmitting] = useState(false);

  async function handleSubmit(event) {
    event.preventDefault();
    setError("");
    setSubmitting(true);

    try {
      await signIn(email.trim(), password);
    } catch (signInError) {
      setError(
        signInError instanceof Error
          ? signInError.message
          : "Sign-in failed. Check your credentials.",
      );
    } finally {
      setSubmitting(false);
    }
  }

  return (
    <main className="flex min-h-screen items-center justify-center bg-background px-4">
      <Card className="w-full max-w-md">
        <CardContent className="p-5 sm:p-8">
          <div className="mx-auto flex h-12 w-12 items-center justify-center rounded-xl bg-primary/10 text-primary">
            <ShieldCheck className="h-6 w-6" aria-hidden="true" />
          </div>
          <h1 className="mt-5 text-center text-xl font-semibold tracking-tight text-foreground">
            Sign in to Gear Analytix
          </h1>
          <p className="mt-2 text-center text-sm leading-6 text-muted-foreground">
            Use an approved Supabase account with an{" "}
            <code>it_admin</code> or <code>viewer</code> role.
          </p>

          <form className="mt-7 space-y-4" onSubmit={handleSubmit}>
            <label className="block">
              <span className="mb-1.5 block text-xs font-medium text-foreground">
                Email
              </span>
              <input
                type="email"
                value={email}
                onChange={(event) => setEmail(event.target.value)}
                autoComplete="email"
                required
                className="h-10 w-full rounded-lg border border-input bg-background px-3 text-sm outline-none focus:ring-2 focus:ring-ring"
              />
            </label>
            <label className="block">
              <span className="mb-1.5 block text-xs font-medium text-foreground">
                Password
              </span>
              <input
                type="password"
                value={password}
                onChange={(event) => setPassword(event.target.value)}
                autoComplete="current-password"
                required
                className="h-10 w-full rounded-lg border border-input bg-background px-3 text-sm outline-none focus:ring-2 focus:ring-ring"
              />
            </label>

            {error && (
              <div
                role="alert"
                className="rounded-lg border border-red-200 bg-red-50 px-3 py-2 text-xs text-red-700"
              >
                {error}
              </div>
            )}

            <Button
              type="submit"
              className="w-full"
              disabled={submitting}
            >
              <LockKeyhole className="h-4 w-4" aria-hidden="true" />
              {submitting ? "Signing in…" : "Sign in"}
            </Button>
          </form>
        </CardContent>
      </Card>
    </main>
  );
}

function AccessDenied({ role, email, signOut }) {
  const [error, setError] = useState("");

  async function handleSignOut() {
    setError("");
    try {
      await signOut();
    } catch (signOutError) {
      setError(
        signOutError instanceof Error
          ? signOutError.message
          : "Unable to sign out.",
      );
    }
  }

  return (
    <main className="flex min-h-screen items-center justify-center bg-background px-4">
      <Card className="w-full max-w-lg">
        <CardContent className="p-5 text-center sm:p-8">
          <div className="mx-auto flex h-12 w-12 items-center justify-center rounded-xl bg-amber-50 text-amber-700">
            <AlertTriangle className="h-6 w-6" aria-hidden="true" />
          </div>
          <h1 className="mt-5 text-xl font-semibold tracking-tight text-foreground">
            Access role required
          </h1>
          <p className="mt-2 text-sm leading-6 text-muted-foreground">
            Signed in as <strong>{email}</strong>, but this account does not
            have an approved asset-management role.
          </p>
          <div className="mt-5 rounded-lg border border-border bg-muted/50 px-4 py-3 text-left text-xs text-muted-foreground">
            Current role: <code>{role ?? "not set"}</code>
          </div>
          <p className="mt-4 text-sm leading-6 text-muted-foreground">
            A Supabase administrator must set{" "}
            <code>app_metadata.role</code> to <code>it_admin</code> or{" "}
            <code>viewer</code>. This role is server-controlled and cannot be
            assigned by the browser.
          </p>
          {error && (
            <div
              role="alert"
              className="mt-4 rounded-lg border border-red-200 bg-red-50 px-3 py-2 text-xs text-red-700"
            >
              {error}
            </div>
          )}
          <Button
            variant="secondary"
            className="mt-5"
            onClick={handleSignOut}
          >
            <LogOut className="h-4 w-4" aria-hidden="true" />
            Sign out
          </Button>
        </CardContent>
      </Card>
    </main>
  );
}

export function AuthGate({ children }) {
  const { session, loading, role, signIn, signOut } = useAuth();

  if (loading) {
    return <LoadingScreen />;
  }

  if (!session) {
    return <SignInScreen signIn={signIn} />;
  }

  if (!allowedRoles.has(role)) {
    return (
      <AccessDenied
        role={role}
        email={session.user.email ?? "unknown email"}
        signOut={signOut}
      />
    );
  }

  return typeof children === "function" ? children(role) : children;
}
