import { redirect } from "next/navigation";
import { createClient } from "@/lib/supabase/server";
import { loadCards } from "@/lib/game/loadCards";
import { Game } from "@/components/game/Game";

export default async function PlayPage() {
  const supabase = await createClient();
  const {
    data: { user },
  } = await supabase.auth.getUser();

  if (!user) redirect("/");

  const [{ data: progress }, { archetypes }] = await Promise.all([
    supabase.from("game_progress").select("discovered, best_runs").eq("user_id", user.id).maybeSingle(),
    loadCards(supabase),
  ]);

  return (
    <Game
      userId={user.id}
      isAnonymous={!!user.is_anonymous}
      archetypes={archetypes}
      initialDiscovered={(progress?.discovered as Record<string, boolean>) ?? {}}
      initialBestRuns={progress?.best_runs ?? 0}
    />
  );
}
