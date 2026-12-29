import { AlertTriangle, LockKeyhole, LogOut, ShieldCheck } from "lucide-react";
import { useState } from "react";

import { useAuth } from "../../hooks/useAuth";
import { Button } from "../ui/button";
import { Card, CardContent } from "../ui/card";
import { Skeleton } from "../ui/skeleton";

const allowedRoles = new Set([
  "super_admin",
  "it_asset_admin",
  "it_support",
  "hr_onboarding",
  "department_manager",
  "employee",
  "viewer",
  "it_admin",
]);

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

function SignInScreen({ signIn, signUp }) {
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [error, setError] = useState("");
  const [submitting, setSubmitting] = useState(false);
  const [mode, setMode] = useState("signin");
  const [message, setMessage] = useState("");

  async function handleSubmit(event) {
    event.preventDefault();
    setError("");
    setSubmitting(true);

    try {
      if (mode === "signin") {
        await signIn(email.trim(), password);
      } else {
        await signUp(email.trim(), password);
        setMessage(
          "Signup received. Check your email if confirmation is required. An administrator will approve your employee link.",
        );
      }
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
            {mode === "signin"
              ? "Sign in to Gear Analytix"
              : "Create employee account"}
          </h1>
          <p className="mt-2 text-center text-sm leading-6 text-muted-foreground">
            {mode === "signin"
              ? "Use an approved Supabase account."
              : "Create a login. An administrator will link it to your employee record."}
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

            {message && (
              <div className="rounded-lg border border-emerald-200 bg-emerald-50 px-3 py-2 text-xs text-emerald-700">
                {message}
              </div>
            )}

            <Button
              type="submit"
              className="w-full"
              disabled={submitting}
            >
              <LockKeyhole className="h-4 w-4" aria-hidden="true" />
              {submitting
                ? mode === "signin"
                  ? "Signing in…"
                  : "Creating account…"
                : mode === "signin"
                  ? "Sign in"
                  : "Create account"}
            </Button>
            <Button
              type="button"
              variant="ghost"
              className="w-full"
              onClick={() =>
                setMode((current) =>
                  current === "signin" ? "signup" : "signin",
                )
              }
            >
              {mode === "signin"
                ? "New employee? Create account"
                : "Already have an account? Sign in"}
            </Button>
          </form>
        </CardContent>
      </Card>
    </main>
  );
}

function PendingApproval({ email, pendingLink, signOut }) {
  return (
    <main className="flex min-h-screen items-center justify-center bg-background px-4">
      <Card className="w-full max-w-lg">
        <CardContent className="p-5 text-center sm:p-8">
          <div className="mx-auto flex h-12 w-12 items-center justify-center rounded-xl bg-amber-50 text-amber-700">
            <AlertTriangle className="h-6 w-6" />
          </div>
          <h1 className="mt-5 text-xl font-semibold text-foreground">
            Account awaiting approval
          </h1>
          <p className="mt-2 text-sm leading-6 text-muted-foreground">
            Signed in as <strong>{email}</strong>. Your account is inactive
            until an administrator links it to your employee record and assigns roles.
          </p>
          <div className="mt-5 rounded-lg border border-border bg-muted/50 px-4 py-3 text-left text-xs text-muted-foreground">
            Pending status: <code>{pendingLink?.status ?? "pending"}</code>
          </div>
          <Button
            variant="secondary"
            className="mt-5"
            onClick={() => void signOut()}
          >
            <LogOut className="h-4 w-4" />
            Sign out
          </Button>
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
  const {
    session,
    loading,
    role,
    roles,
    accountStatus,
    pendingLink,
    signIn,
    signUp,
    signOut,
  } = useAuth();

  if (loading) {
    return <LoadingScreen />;
  }

  if (!session) {
    return <SignInScreen signIn={signIn} signUp={signUp} />;
  }

  if (accountStatus === "inactive") {
    return (
      <PendingApproval
        email={session.user.email ?? "unknown email"}
        pendingLink={pendingLink}
        signOut={signOut}
      />
    );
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

  return typeof children === "function"
    ? children({ role, roles })
    : children;
}
