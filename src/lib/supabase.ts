import { createClient, type SupabaseClient } from "@supabase/supabase-js";

import type { Database } from "../types/database";

const env = (
  import.meta as ImportMeta & {
    env: Record<string, string | undefined>;
  }
).env;

const supabaseUrl = env.VITE_SUPABASE_URL;
const supabaseAnonKey = env.VITE_SUPABASE_ANON_KEY;

function getConfigurationError(): string | null {
  if (!supabaseUrl || !supabaseAnonKey) {
    return "Missing Supabase configuration. Set VITE_SUPABASE_URL and VITE_SUPABASE_ANON_KEY.";
  }

  try {
    const url = new URL(supabaseUrl);
    if (url.protocol !== "http:" && url.protocol !== "https:") {
      return "VITE_SUPABASE_URL must use http or https.";
    }
  } catch {
    return "VITE_SUPABASE_URL must be a valid absolute URL.";
  }

  if (
    supabaseUrl.includes("your-project-ref") ||
    supabaseAnonKey === "your-supabase-anon-key"
  ) {
    return "Replace the example Supabase values with your project credentials.";
  }

  return null;
}

export const supabaseConfigError = getConfigurationError();

export const supabase: SupabaseClient<Database> | null =
  supabaseConfigError === null
    ? createClient<Database>(supabaseUrl!, supabaseAnonKey!, {
        auth: {
          persistSession: true,
          autoRefreshToken: true,
          detectSessionInUrl: true,
        },
      })
    : null;

export function requireSupabase(): SupabaseClient<Database> {
  if (!supabase) {
    throw new Error(supabaseConfigError ?? "Supabase client unavailable.");
  }
  return supabase;
}
