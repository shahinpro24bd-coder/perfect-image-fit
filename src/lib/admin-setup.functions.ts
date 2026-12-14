import { createServerFn } from "@tanstack/react-start";
import { z } from "zod";
import { ADMIN_EMAIL, USERNAME_RULE } from "./admin-email";

async function adminExists() {
  const { supabaseAdmin } = await import("@/integrations/supabase/client.server");
  const { count, error } = await supabaseAdmin.from("user_roles").select("id", { count: "exact", head: true }).eq("role", "admin");
  if (error) throw new Error("Could not check admin");
  return (count ?? 0) > 0;
}

/** True only while the site has no admin yet (first visit after setup). */
export const adminSetupNeeded = createServerFn({ method: "GET" }).handler(async () => ({ needed: !(await adminExists()) }));

/** Creates the single admin account once. Refuses when an admin already exists. */
export const createFirstAdmin = createServerFn({ method: "POST" })
  .inputValidator((d) => z.object({ username: z.string().trim().regex(USERNAME_RULE), password: z.string().min(8).max(72) }).parse(d))
  .handler(async ({ data }) => {
    if (await adminExists()) return { ok: false, error: "An admin account already exists." };
    const { supabaseAdmin } = await import("@/integrations/supabase/client.server");
    const created = await supabaseAdmin.auth.admin.createUser({ email: ADMIN_EMAIL, password: data.password, email_confirm: true });
    if (created.error || !created.data.user) return { ok: false, error: "Could not create the account." };
    const role = await supabaseAdmin.from("user_roles").insert({ user_id: created.data.user.id, role: "admin" });
    if (role.error) return { ok: false, error: "Could not create the account." };
    await supabaseAdmin.from("admin_account").update({ username: data.username }).eq("id", true);
    return { ok: true, error: "" };
  });
