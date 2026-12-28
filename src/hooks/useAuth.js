import { useEffect, useState } from "react";

import { requireSupabase } from "../lib/supabase";

export function useAuth() {
  const [session, setSession] = useState(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    let active = true;
    const supabase = requireSupabase();

    supabase.auth.getSession().then(({ data }) => {
      if (active) {
        setSession(data.session);
        setLoading(false);
      }
    });

    const {
      data: { subscription },
    } = supabase.auth.onAuthStateChange((_event, nextSession) => {
      if (active) {
        setSession(nextSession);
        setLoading(false);
      }
    });

    return () => {
      active = false;
      subscription.unsubscribe();
    };
  }, []);

  async function signIn(email, password) {
    const supabase = requireSupabase();
    const { error } = await supabase.auth.signInWithPassword({
      email,
      password,
    });

    if (error) {
      throw error;
    }
  }

  async function signOut() {
    const supabase = requireSupabase();
    const { error } = await supabase.auth.signOut();

    if (error) {
      throw error;
    }
  }

  const role = session?.user?.app_metadata?.role ?? null;

  return {
    session,
    loading,
    role,
    signIn,
    signOut,
  };
}
