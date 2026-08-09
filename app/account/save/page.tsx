"use client";

import { useEffect, useState } from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { createClient } from "@/lib/supabase/client";

export default function SaveAccountPage() {
  const router = useRouter();
  const [checking, setChecking] = useState(true);
  const [isAnonymous, setIsAnonymous] = useState(false);
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [username, setUsername] = useState("");
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [done, setDone] = useState(false);

  useEffect(() => {
    const supabase = createClient();
    supabase.auth.getUser().then(({ data: { user } }) => {
      if (!user) {
        router.replace("/");
        return;
      }
      setIsAnonymous(!!user.is_anonymous);
      setChecking(false);
    });
  }, [router]);

  async function handleSubmit(e: React.FormEvent<HTMLFormElement>) {
    e.preventDefault();
    setLoading(true);
    setError(null);

    // Read straight from the form instead of trusting React state: some
    // browsers' autofill sets the input's DOM value without firing onChange,
    // which would otherwise leave `email`/`password` stuck at "".
    const formData = new FormData(e.currentTarget);
    const submittedEmail = String(formData.get("email") ?? "").trim();
    const submittedPassword = String(formData.get("password") ?? "");
    const submittedUsername = String(formData.get("username") ?? "").trim();

    const supabase = createClient();

    const { data, error: updateError } = await supabase.auth.updateUser({ email: submittedEmail, password: submittedPassword });
    if (updateError) {
      setError(updateError.message);
      setLoading(false);
      return;
    }
    if (data.user) {
      await supabase.from("profiles").upsert({ id: data.user.id, username: submittedUsername || submittedEmail.split("@")[0] });
    }
    setDone(true);
    setLoading(false);
  }

  if (checking) return null;

  if (!isAnonymous) {
    return (
      <div style={{ minHeight: "100vh", display: "flex", alignItems: "center", justifyContent: "center", padding: 20 }}>
        <div className="card blueprint elev-md" style={{ width: 360, padding: 24, position: "relative", textAlign: "center" }}>
          <p style={{ fontSize: 13.5 }}>You&apos;re already signed in with an account — your progress is being saved automatically.</p>
          <Link href="/play" className="btn btn-primary btn-block" style={{ height: 44 }}>
            Back to game
          </Link>
        </div>
      </div>
    );
  }

  if (done) {
    return (
      <div style={{ minHeight: "100vh", display: "flex", alignItems: "center", justifyContent: "center", padding: 20 }}>
        <div className="card blueprint elev-md" style={{ width: 360, padding: 24, position: "relative", textAlign: "center", display: "flex", flexDirection: "column", gap: 12 }}>
          <h3 style={{ margin: 0 }}>Saved.</h3>
          <p style={{ fontSize: 13, margin: 0, opacity: 0.85 }}>
            Your Field Guide and run history are now tied to this account. If email confirmation is required for this project,
            check your inbox before logging in from another device.
          </p>
          <Link href="/play" className="btn btn-primary btn-block" style={{ height: 44 }}>
            Back to game
          </Link>
          <Link href="/leaderboard" className="btn btn-ghost">
            View leaderboard
          </Link>
        </div>
      </div>
    );
  }

  return (
    <div style={{ minHeight: "100vh", display: "flex", alignItems: "center", justifyContent: "center", padding: 20 }}>
      <div className="card blueprint elev-md" style={{ width: 360, padding: 24, position: "relative", display: "flex", flexDirection: "column", gap: 14 }}>
        <div>
          <h3 style={{ margin: "0 0 4px" }}>Save your progress</h3>
          <p style={{ margin: 0, fontSize: 12.5, opacity: 0.75 }}>
            Attach an email + password to this session so your Field Guide and runs survive a cleared cache, and you can log
            in from another device or show up on the leaderboard.
          </p>
        </div>
        <form onSubmit={handleSubmit} style={{ display: "flex", flexDirection: "column", gap: 12 }}>
          <div className="field">
            <label>Display name</label>
            <input className="input" name="username" value={username} onChange={(e) => setUsername(e.target.value)} placeholder="How you'll appear on the leaderboard" />
          </div>
          <div className="field">
            <label>Email</label>
            <input className="input" type="email" name="email" required value={email} onChange={(e) => setEmail(e.target.value)} />
          </div>
          <div className="field">
            <label>Password</label>
            <input className="input" type="password" name="password" required minLength={6} value={password} onChange={(e) => setPassword(e.target.value)} />
          </div>
          {error && <div style={{ fontSize: 12, color: "var(--color-accent-700)" }}>{error}</div>}
          <button className="btn btn-primary btn-block" type="submit" disabled={loading} style={{ height: 44 }}>
            {loading ? "Saving…" : "Save progress"}
          </button>
        </form>
        <Link href="/play" style={{ fontSize: 12, textAlign: "center", color: "var(--color-neutral-600)" }}>
          Not now, back to game
        </Link>
      </div>
    </div>
  );
}
