import { createClient } from "@supabase/supabase-js";
import type { Database } from "./types";
import { createSupabaseFetch, requireEnv } from "./api-key-fetch";

function createSupabaseClient() {
  // Browser: Vite build-time VITE_* values. SSR: server env fallback.
  const env = requireEnv({
    VITE_SUPABASE_URL: import.meta.env["VITE_SUPABASE_URL"] || process.env["SUPABASE_URL"],
    VITE_SUPABASE_PUBLISHABLE_KEY:
      import.meta.env["VITE_SUPABASE_PUBLISHABLE_KEY"] || process.env["SUPABASE_PUBLISHABLE_KEY"],
  });
  return createClient<Database>(env.VITE_SUPABASE_URL, env.VITE_SUPABASE_PUBLISHABLE_KEY, {
    global: { fetch: createSupabaseFetch(env.VITE_SUPABASE_PUBLISHABLE_KEY) },
    auth: {
      // Normal browser session persistence (localStorage).
      persistSession: true,
      autoRefreshToken: true,
    },
  });
}

let _supabase: ReturnType<typeof createSupabaseClient> | undefined;

// Import the supabase client like this:
// import { supabase } from "@/integrations/supabase/client";
export const supabase = new Proxy({} as ReturnType<typeof createSupabaseClient>, {
  get(_, prop, receiver) {
    if (!_supabase) _supabase = createSupabaseClient();
    return Reflect.get(_supabase, prop, receiver);
  },
});
