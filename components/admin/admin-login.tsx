"use client";

import Image from "next/image";
import { useRouter } from "next/navigation";
import { useState } from "react";

type ResponseBody = {
  ok?: boolean;
  error?: string;
};

export function AdminLogin({ next, notice = "" }: { next: string; notice?: string }) {
  const router = useRouter();
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [error, setError] = useState("");
  const [busy, setBusy] = useState(false);

  async function signIn(event: React.FormEvent<HTMLFormElement>) {
    event.preventDefault();
    setBusy(true);
    setError("");

    try {
      const response = await fetch("/api/admin/login", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ email, password }),
      });
      const body = (await response.json()) as ResponseBody;
      if (!response.ok) {
        setError(body.error ?? "Could not sign in.");
        return;
      }
      router.replace(next);
      router.refresh();
    } catch {
      setError("Could not reach the server.");
    } finally {
      setBusy(false);
    }
  }

  return (
    <div className="wrap page privacy-page admin-login-page">
      <section className="access-shell">
        <div className="access-card">
          <div className="access-credential admin-login">
            <div className="access-strip">
              <span className="access-indicator" aria-hidden="true" />
              <span className="access-strip-label">RESTRICTED ACCESS</span>
              <span className="access-strip-number" aria-hidden="true">01</span>
            </div>

            <header className="document-head access-head">
              <h1>Login</h1>
              <p className="lede">This page is restricted only.</p>
            </header>

            <form className="panel access-panel" onSubmit={signIn}>
              <div className="panel-body admin-login-fields">
                <div className="field-group">
                  <label className="field-label" htmlFor="login-email">Email</label>
                  <input
                    id="login-email"
                    className="field"
                    type="email"
                    value={email}
                    onChange={(event) => setEmail(event.target.value)}
                    autoComplete="username"
                    required
                  />
                </div>
                <div className="field-group">
                  <label className="field-label" htmlFor="login-password">Password</label>
                  <input
                    id="login-password"
                    className="field"
                    type="password"
                    value={password}
                    onChange={(event) => setPassword(event.target.value)}
                    autoComplete="current-password"
                    required
                  />
                </div>
                {notice && <p className="form-error" role="alert">{notice}</p>}
                {error && <p className="form-error" role="alert">{error}</p>}
                <button type="submit" className="btn btn-accent btn-lg btn-block access-submit" disabled={busy}>
                  {busy ? "Signing in" : "Sign in"}
                </button>
              </div>
            </form>
          </div>

          <aside className="access-visual" aria-hidden="true">
            <Image
              src="/images/hero-tyre-stack.jpg"
              alt=""
              fill
              priority
              sizes="(max-width: 900px) 100vw, 45vw"
            />
            <span className="access-visual-scrim" />
            <span className="access-visual-index">01</span>
          </aside>
        </div>
      </section>
    </div>
  );
}
