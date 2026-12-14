import { createFileRoute, Link, useNavigate, useRouter } from "@tanstack/react-router";
import { useEffect, useState } from "react";
import { useServerFn } from "@tanstack/react-start";
import { adminSetupNeeded, createFirstAdmin } from "@/lib/admin-setup.functions";
import { adminLogin } from "@/lib/admin-auth";

export const Route = createFileRoute("/auth")({
  head: () => ({
    meta: [
      { title: "Admin Sign In | Dristy Unnayan Sangstha (DUS) Dhaka" },
      { name: "description", content: "Sign in to manage the DUS website content." },
      { name: "robots", content: "noindex" },
      { property: "og:title", content: "Admin Sign In | DUS" },
      { property: "og:description", content: "DUS website admin panel sign in." },
      { property: "og:type", content: "website" },
      { name: "twitter:card", content: "summary" },
    ],
  }),
  component: AuthPage,
});

function AuthPage() {
  const nav = useNavigate();
  const router = useRouter();
  const [username, setUsername] = useState("");
  const [password, setPassword] = useState("");
  const [show, setShow] = useState(false);
  const [busy, setBusy] = useState(false);
  const [err, setErr] = useState("");
  const [setup, setSetup] = useState(false);
  const checkSetup = useServerFn(adminSetupNeeded);
  const create = useServerFn(createFirstAdmin);
  useEffect(() => { checkSetup().then((r) => setSetup(r.needed)).catch(() => {}); }, [checkSetup]);

  const submit = async (e: React.FormEvent) => {
    e.preventDefault();
    setBusy(true); setErr("");
    try {
      if (setup) {
        if (password.length < 8) { setErr("Password must be 8+ characters."); return; }
        const r = await create({ data: { username, password } });
        if (!r.ok) { setErr(r.error); return; }
        setSetup(false);
      }
      const ok = await adminLogin(username, password);
      if (!ok) { setErr("Wrong username or password."); return; }
      await router.invalidate();
      void nav({ to: "/admin", replace: true });
    } catch { setErr("Could not sign in. Please try again."); }
    finally { setBusy(false); }
  };

  return (
    <div className="d-flex align-items-center justify-content-center" style={{ minHeight: "100vh", padding: 16, background: "#f8f7f4" }}>
      <form onSubmit={submit} className="bg-white shadow p-5" style={{ width: "100%", maxWidth: 420, borderTop: "4px solid var(--primary)" }}>
        <h1 className="mb-2" style={{ fontWeight: 800, fontSize: "2.2rem" }}>DUS Admin</h1>
        <p className="text-muted mb-4">{setup ? "First time setup: choose the admin username and password you will use from now on." : "Sign in to edit your website and manage organisation records."}</p>
        {err && <p className="text-danger" role="alert">{err}</p>}
        <label className="form-label" htmlFor="adm-user">Username</label>
        <input id="adm-user" className="form-control mb-3" style={{ height: 50 }} value={username} onChange={(e) => setUsername(e.target.value)} autoComplete="username" required />
        <label className="form-label" htmlFor="adm-pass">Password</label>
        <div className="d-flex mb-4">
          <input id="adm-pass" type={show ? "text" : "password"} className="form-control" style={{ height: 50 }} value={password} onChange={(e) => setPassword(e.target.value)} autoComplete={setup ? "new-password" : "current-password"} required />
          <button type="button" className="btn btn-outline-dark ms-0" style={{ width: 50 }} aria-label={show ? "Hide password" : "Show password"} onClick={() => setShow(!show)}>
            <i className={`fa ${show ? "fa-eye-slash" : "fa-eye"}`}></i>
          </button>
        </div>
        <button type="submit" className="btn btn-primary w-100 py-3" disabled={busy}>{busy ? "Please wait…" : setup ? "Create admin account" : "Sign In"}</button>
        <Link to="/" className="d-block text-center mt-4">← Back to website</Link>
      </form>
    </div>
  );
}
