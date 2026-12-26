/**
 * Fetch wrapper for Supabase API keys.
 * Ensures the `apikey` header carries the project key. The Authorization
 * header supabase-js sets (Bearer <key>, or a signed-in user's JWT) must be
 * kept: PostgREST decides the database role from it, so removing it makes
 * even the secret key run as anon and admin queries fail.
 */
export function createSupabaseFetch(supabaseKey: string): typeof fetch {
  return (input, init) => {
    const headers = new Headers(
      typeof Request !== "undefined" && input instanceof Request ? input.headers : undefined,
    );
    if (init?.headers) {
      new Headers(init.headers).forEach((value, key) => headers.set(key, value));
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
