"use client";

import { useState } from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { createClient } from "@/lib/supabase/client";

export default function LoginPage() {
  const router = useRouter();
  const [mode, setMode] = useState<"login" | "signup">("login");
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [username, setUsername] = useState("");
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [message, setMessage] = useState<string | null>(null);

  async function handleSubmit(e: React.FormEvent<HTMLFormElement>) {
    e.preventDefault();
    setLoading(true);
    setError(null);
    setMessage(null);

    // Read straight from the form instead of trusting React state: some
    // browsers' autofill sets the input's DOM value without firing onChange,
    // which would otherwise leave `email`/`password` stuck at "".
    const formData = new FormData(e.currentTarget);
    const submittedEmail = String(formData.get("email") ?? "").trim();
    const submittedPassword = String(formData.get("password") ?? "");
    const submittedUsername = String(formData.get("username") ?? "").trim();

    const supabase = createClient();

    if (mode === "login") {
      const { error: signInError } = await supabase.auth.signInWithPassword({ email: submittedEmail, password: submittedPassword });
      if (signInError) {
        setError(signInError.message);
        setLoading(false);
        return;
      }
      router.push("/play");
      router.refresh();
      return;
    }

    const { data, error: signUpError } = await supabase.auth.signUp({ email: submittedEmail, password: submittedPassword });
    if (signUpError) {
      setError(signUpError.message);
      setLoading(false);
      return;
    }
    if (data.user) {
      await supabase.from("profiles").upsert({ id: data.user.id, username: submittedUsername || submittedEmail.split("@")[0] });
    }
    if (!data.session) {
      setMessage("Check your email to confirm your account, then log in.");
      setLoading(false);
      return;
    }
    router.push("/play");
    router.refresh();
  }

  return (
    <div style={{ minHeight: "100vh", display: "flex", alignItems: "center", justifyContent: "center", padding: 20 }}>
      <div className="card blueprint elev-md" style={{ width: 360, padding: 24, position: "relative", display: "flex", flexDirection: "column", gap: 14 }}>
        <div>
          <h3 style={{ margin: "0 0 4px" }}>{mode === "login" ? "Continue your old runs" : "Create an account"}</h3>
          <p style={{ margin: 0, fontSize: 12.5, opacity: 0.75 }}>
            {mode === "login" ? "Log in to pick up your Field Guide and run history." : "Save your Field Guide and appear on the leaderboard."}
          </p>
        </div>

        <form onSubmit={handleSubmit} style={{ display: "flex", flexDirection: "column", gap: 12 }}>
          {mode === "signup" && (
            <div className="field">
              <label>Display name</label>
              <input className="input" name="username" value={username} onChange={(e) => setUsername(e.target.value)} placeholder="How you'll appear on the leaderboard" />
            </div>
          )}
          <div className="field">
            <label>Email</label>
            <input className="input" type="email" name="email" required value={email} onChange={(e) => setEmail(e.target.value)} />
          </div>
          <div className="field">
            <label>Password</label>
            <input className="input" type="password" name="password" required minLength={6} value={password} onChange={(e) => setPassword(e.target.value)} />
          </div>
          {error && <div style={{ fontSize: 12, color: "var(--color-accent-700)" }}>{error}</div>}
          {message && <div style={{ fontSize: 12, color: "var(--color-accent-2-700)" }}>{message}</div>}
          <button className="btn btn-primary btn-block" type="submit" disabled={loading} style={{ height: 44 }}>
            {loading ? "Please wait…" : mode === "login" ? "Log in" : "Create account"}
          </button>
        </form>

        <button
          className="btn btn-ghost"
          onClick={() => {
            setMode(mode === "login" ? "signup" : "login");
            setError(null);
            setMessage(null);
          }}
        >
          {mode === "login" ? "New here? Create an account" : "Already have an account? Log in"}
        </button>

        <Link href="/" style={{ fontSize: 12, textAlign: "center", color: "var(--color-neutral-600)" }}>
          ← Back home
        </Link>
      </div>
    </div>
  );
}
