/**
 * Fetch wrapper for Supabase API keys.
 * New-style keys (sb_publishable_ / sb_secret_) are opaque strings, not JWTs:
 * they must travel in the `apikey` header only, never as a Bearer token.
 * A signed-in user's access token (a real JWT) is left untouched.
 */
export function createSupabaseFetch(supabaseKey: string): typeof fetch {
  const isNewApiKey =
    supabaseKey.startsWith("sb_publishable_") || supabaseKey.startsWith("sb_secret_");
  return (input, init) => {
    const headers = new Headers(
      typeof Request !== "undefined" && input instanceof Request ? input.headers : undefined,
    );
    if (init?.headers) {
      new Headers(init.headers).forEach((value, key) => headers.set(key, value));
    }
    if (isNewApiKey && headers.get("Authorization") === `Bearer ${supabaseKey}`) {
      headers.delete("Authorization");
    }
    headers.set("apikey", supabaseKey);
    return fetch(input, { ...init, headers });
  };
}

/** Throws a clear error naming the missing Supabase env vars. */
export function requireEnv<T extends Record<string, string | undefined>>(
  vars: T,
): { [K in keyof T]: string } {
  const missing = Object.entries(vars)
    .filter(([, value]) => !value)
    .map(([name]) => name);
  if (missing.length) {
    const message = `Missing Supabase environment variable(s): ${missing.join(", ")}. Set them in the hosting project's environment settings (see .env.example).`;
    console.error(`[Supabase] ${message}`);
    throw new Error(message);
  }
  return vars as { [K in keyof T]: string };
}
