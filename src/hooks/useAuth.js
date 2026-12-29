import { useEffect, useState } from "react";

import { requireSupabase } from "../lib/supabase";

export function useAuth() {
  const [session, setSession] = useState(null);
  const [loading, setLoading] = useState(true);
  const [roles, setRoles] = useState([]);
  const [accountStatus, setAccountStatus] = useState(null);
  const [pendingLink, setPendingLink] = useState(null);

  useEffect(() => {
    let active = true;
    const supabase = requireSupabase();

    supabase.auth.getSession().then(async ({ data }) => {
      if (active) {
        setSession(data.session);
        await loadRoles(data.session);
        setLoading(false);
      }
    });

    const {
      data: { subscription },
    } = supabase.auth.onAuthStateChange(async (_event, nextSession) => {
      if (active) {
        setSession(nextSession);
        await loadRoles(nextSession);
        setLoading(false);
      }
    });

    return () => {
      active = false;
      subscription.unsubscribe();
    };
  }, []);

  async function loadRoles(nextSession) {
    if (!nextSession) {
      setRoles([]);
      setAccountStatus(null);
      setPendingLink(null);
      return;
    }

    const supabase = requireSupabase();
    const result = await supabase
      .from("app_users")
      .select("id, employee_id, account_status, user_roles(roles(code,name))")
      .eq("auth_user_id", nextSession.user.id)
      .maybeSingle();

    if (result.error) {
      const missingTable =
        result.error.code === "PGRST205" ||
        result.error.message.includes("app_users");
      if (!missingTable) {
        throw result.error;
      }
      setRoles([]);
      setAccountStatus(null);
      return;
    }

    if (!result.data || result.data.account_status !== "active") {
      setRoles([]);
      setAccountStatus(result.data?.account_status ?? "inactive");
      const pendingResult = await supabase
        .from("pending_employee_links")
        .select("id, status, corporate_email, suggested_employee_id, notes")
        .eq("auth_user_id", nextSession.user.id)
        .maybeSingle();
      setPendingLink(pendingResult.data ?? null);
      return;
    }

    setRoles(
      (result.data.user_roles ?? [])
        .map((item) => item.roles?.code)
        .filter(Boolean),
    );
    setAccountStatus("active");
    setPendingLink(null);
  }

  async function signIn(email, password) {
    const supabase = requireSupabase();
    const { error } = await supabase.auth.signInWithPassword({
      email,
      password,
    });

    if (error) {
      throw error;
    }

    async function signUp(email, password) {
      const supabase = requireSupabase();
      const { error } = await supabase.auth.signUp({
        email,
        password,
      });

      if (error) {
        throw error;
      }
    }
  }

  async function signOut() {
    const supabase = requireSupabase();
    const { error } = await supabase.auth.signOut();

    if (error) {
      throw error;
    }
  }

  const metadataRole = session?.user?.app_metadata?.role ?? null;
  const fallbackRole =
    metadataRole === "it_admin"
      ? "it_asset_admin"
      : metadataRole;
  const effectiveRoles =
    roles.length > 0 ? roles : fallbackRole ? [fallbackRole] : [];
  const role = effectiveRoles[0] ?? null;

  return {
    session,
    loading,
    role,
    roles: effectiveRoles,
    accountStatus,
    pendingLink,
    signIn,
    signUp,
    signOut,
  };
}
