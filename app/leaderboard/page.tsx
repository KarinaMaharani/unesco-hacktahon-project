import Link from "next/link";
import { createClient } from "@/lib/supabase/server";

interface LeaderboardRow {
  user_id: string;
  username: string;
  best_runs: number;
  tells_discovered: number;
  total_runs: number;
}

export default async function LeaderboardPage() {
  const supabase = await createClient();
  const { data, error } = await supabase
    .from("leaderboard")
    .select("*")
    .order("best_runs", { ascending: false })
    .order("tells_discovered", { ascending: false })
    .limit(25);

  const rows = (data as LeaderboardRow[] | null) ?? [];

  return (
    <div style={{ minHeight: "100vh", display: "flex", justifyContent: "center", padding: "40px 16px" }}>
      <div style={{ width: "100%", maxWidth: 560, display: "flex", flexDirection: "column", gap: 16 }}>
        <div style={{ display: "flex", alignItems: "baseline", justifyContent: "space-between" }}>
          <h1 style={{ fontSize: 26, margin: 0 }}>Leaderboard</h1>
          <Link href="/" className="btn btn-ghost">
            ← Home
          </Link>
        </div>
        <p style={{ margin: 0, fontSize: 13, opacity: 0.75 }}>Registered players, ranked by full runs survived, then by Field Guide completion.</p>

        {error && <div style={{ fontSize: 13, color: "var(--color-accent-700)" }}>Couldn&apos;t load the leaderboard: {error.message}</div>}

        {!error && rows.length === 0 && (
          <div className="card blueprint elev-sm" style={{ padding: 20, position: "relative", textAlign: "center", fontSize: 13, opacity: 0.75 }}>
            Nobody&apos;s claimed a spot yet — finish a run and save your progress to be the first.
          </div>
        )}

        {rows.length > 0 && (
          <div style={{ overflowX: "auto" }}>
            <table className="table">
              <thead>
                <tr>
                  <th>#</th>
                  <th>Player</th>
                  <th>Full runs</th>
                  <th>Field Guide</th>
                  <th>Runs played</th>
                </tr>
              </thead>
              <tbody>
                {rows.map((row, i) => (
                  <tr key={row.user_id}>
                    <td>{i + 1}</td>
                    <td>{row.username}</td>
                    <td>{row.best_runs}</td>
                    <td>{row.tells_discovered} / 12</td>
                    <td>{row.total_runs}</td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        )}
      </div>
    </div>
  );
}
