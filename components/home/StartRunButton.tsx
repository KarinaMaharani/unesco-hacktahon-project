"use client";

import { useState } from "react";
import { useRouter } from "next/navigation";
import { createClient } from "@/lib/supabase/client";

export function StartRunButton() {
  const router = useRouter();
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);

  async function handleClick() {
    setLoading(true);
    setError(null);
    const supabase = createClient();

    const {
      data: { session },
    } = await supabase.auth.getSession();

    if (!session) {
      const { error: signInError } = await supabase.auth.signInAnonymously();
      if (signInError) {
        setError("Couldn't start a session: " + signInError.message);
        setLoading(false);
        return;
      }
    }

    router.push("/play");
  }

  return (
    <div style={{ display: "flex", flexDirection: "column", gap: 6, width: "100%" }}>
      <button className="btn btn-primary btn-block" onClick={handleClick} disabled={loading} style={{ height: 50, fontSize: 16, marginTop: 0 }}>
        {loading ? "Starting…" : "Start your run"}
      </button>
      {error && <span style={{ fontSize: 11, color: "var(--color-accent-700)" }}>{error}</span>}
    </div>
  );
}
