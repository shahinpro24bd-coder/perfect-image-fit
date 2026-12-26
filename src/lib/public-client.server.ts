import { createClient } from "@supabase/supabase-js";
import type { Database } from "@/integrations/supabase/types";
import { createSupabaseFetch, requireEnv } from "@/integrations/supabase/api-key-fetch";

/** Server client that acts as an anonymous visitor (RLS applies). */
export function publicClient() {
  const env = requireEnv({
    SUPABASE_URL: process.env["SUPABASE_URL"] || import.meta.env["VITE_SUPABASE_URL"],
    SUPABASE_PUBLISHABLE_KEY:
      process.env["SUPABASE_PUBLISHABLE_KEY"] || import.meta.env["VITE_SUPABASE_PUBLISHABLE_KEY"],
  });
  return createClient<Database>(env.SUPABASE_URL, env.SUPABASE_PUBLISHABLE_KEY, {
    auth: { storage: undefined, persistSession: false, autoRefreshToken: false },
    global: { fetch: createSupabaseFetch(env.SUPABASE_PUBLISHABLE_KEY) },
  });
}
