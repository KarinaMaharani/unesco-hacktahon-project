import Link from "next/link";
import { createClient } from "@/lib/supabase/server";
import { ensureProfile } from "@/lib/supabase/ensureProfile";
import { FALLBACK_ARCHETYPES } from "@/lib/game/data";
import { StartRunButton } from "@/components/home/StartRunButton";

export default async function HomePage() {
  const supabase = await createClient();
  const {
    data: { user },
  } = await supabase.auth.getUser();

  let stats: { discoveredCount: number; bestRuns: number } | null = null;
  let displayName: string | null = null;
  let isAdmin = false;

  const { count: activeCardCount } = await supabase.from("cards").select("id", { count: "exact", head: true }).eq("is_active", true);
  const cardTotal = activeCardCount || FALLBACK_ARCHETYPES.length;

  if (user && !user.is_anonymous) {
    const [{ data: progress }, profile] = await Promise.all([
      supabase.from("game_progress").select("discovered, best_runs").eq("user_id", user.id).maybeSingle(),
      ensureProfile(supabase, user.id, user.email),
    ]);
    displayName = profile?.username ?? user.email ?? null;
    isAdmin = !!profile?.is_admin;
    stats = {
      discoveredCount: progress ? Object.keys(progress.discovered || {}).length : 0,
      bestRuns: progress?.best_runs ?? 0,
    };
  }

  return (
    <div style={{ minHeight: "100vh", display: "flex", flexDirection: "column", alignItems: "center", justifyContent: "center", padding: "48px 20px", gap: 28 }}>
      <div style={{ width: "100%", maxWidth: 460, display: "flex", flexDirection: "column", gap: 20, alignItems: "center", textAlign: "center" }}>
        <span className="tag tag-outline">UNESCO Media &amp; Information Literacy</span>
        <h1 style={{ fontSize: 38, margin: 0 }}>To Publish or Not to Publish</h1>
        <p style={{ fontSize: 14.5, opacity: 0.85, margin: 0 }}>
          You run your workplace&apos;s info channel. Five rounds, three flags each — inspect what lands on your desk, then
          decide: publish, reject, or publish with a note. Keep your Manager and your Team Chat both happy, or don&apos;t.
        </p>

        {displayName && stats && (
          <div className="card blueprint elev-sm" style={{ width: "100%", padding: 14, position: "relative", textAlign: "left" }}>
            <div style={{ fontSize: 11, color: "var(--color-neutral-600)" }}>Signed in as</div>
            <div style={{ fontFamily: "var(--font-heading)", fontSize: 16, marginBottom: 6 }}>{displayName}</div>
            <div style={{ display: "flex", gap: 16, fontSize: 12 }}>
              <span>
                Field Guide: <strong>{stats.discoveredCount} / {cardTotal}</strong>
              </span>
              <span>
                Full runs survived: <strong>{stats.bestRuns}</strong>
              </span>
            </div>
          </div>
        )}

        <div style={{ display: "flex", flexDirection: "column", gap: 8, width: "100%", maxWidth: 320 }}>
          <StartRunButton />
          {!displayName && (
            <Link href="/login" style={{ fontSize: 12.5, color: "var(--color-neutral-600)" }}>
              or continue your old runs
            </Link>
          )}
          {displayName && (
            <Link href="/play" className="btn btn-secondary btn-block" style={{ height: 44 }}>
              Continue as {displayName}
            </Link>
          )}
        </div>

        <div style={{ display: "flex", gap: 12 }}>
          <Link href="/leaderboard" className="btn btn-ghost">
            View leaderboard
          </Link>
          {isAdmin && (
            <Link href="/admin/cards" className="btn btn-ghost">
              Manage content
            </Link>
          )}
        </div>
      </div>
    </div>
  );
}
