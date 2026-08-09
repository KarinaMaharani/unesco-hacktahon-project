"use client";

import Link from "next/link";
import { useCallback, useRef, useState } from "react";
import { createClient } from "@/lib/supabase/client";
import { useGameEngine, type EndType } from "@/lib/game/engine";
import type { Archetype } from "@/lib/game/data";
import { TutorialScreen } from "./TutorialScreen";
import { InspectScreen } from "./InspectScreen";
import { AftermathScreen } from "./AftermathScreen";
import { HomeScreen } from "./HomeScreen";
import { GuideScreen } from "./GuideScreen";
import { EndScreen } from "./EndScreen";

interface Props {
  userId: string;
  isAnonymous: boolean;
  archetypes: Archetype[];
  initialDiscovered: Record<string, boolean>;
  initialBestRuns: number;
}

export function Game({ userId, isAnonymous, archetypes, initialDiscovered, initialBestRuns }: Props) {
  const supabase = useRef(createClient()).current;
  const [saveError, setSaveError] = useState<string | null>(null);

  const onPersistProgress = useCallback(
    (discovered: Record<string, boolean>, bestRuns: number) => {
      supabase
        .from("game_progress")
        .upsert(
          { user_id: userId, discovered, best_runs: bestRuns, updated_at: new Date().toISOString() },
          { onConflict: "user_id" }
        )
        .then(({ error }) => {
          if (error) setSaveError(error.message);
        });
    },
    [supabase, userId]
  );

  const onRunEnd = useCallback(
    (endType: EndType | "complete", bossApproval: number, groupToxicity: number, roundsCompleted: number) => {
      supabase
        .from("runs")
        .insert({
          user_id: userId,
          ending_type: endType,
          boss_approval: bossApproval,
          group_toxicity: groupToxicity,
          rounds_completed: roundsCompleted,
        })
        .then(({ error }) => {
          if (error) setSaveError(error.message);
        });
    },
    [supabase, userId]
  );

  const engine = useGameEngine(archetypes, initialDiscovered, initialBestRuns, { onPersistProgress, onRunEnd });
  const { state } = engine;

  return (
    <div style={{ fontFamily: "var(--font-body)", background: "var(--color-bg)", minHeight: "100vh", padding: "32px 16px", display: "flex", justifyContent: "center" }}>
      <div style={{ width: 420, display: "flex", flexDirection: "column", gap: 14, position: "relative" }}>
        <div style={{ display: "flex", justifyContent: "space-between", alignItems: "center" }}>
          <Link href="/" className="btn btn-ghost" style={{ fontSize: 12, padding: "2px 4px" }}>
            ← Home
          </Link>
          {saveError && (
            <span style={{ fontSize: 10, color: "var(--color-accent-700)" }} title={saveError}>
              sync issue — progress kept locally in this session
            </span>
          )}
        </div>

        {state.screen === "tutorial" && <TutorialScreen engine={engine} />}
        {state.screen === "inspect" && <InspectScreen engine={engine} />}
        {state.screen === "aftermath" && <AftermathScreen engine={engine} />}
        {state.screen === "home" && <HomeScreen engine={engine} />}
        {state.screen === "guide" && <GuideScreen engine={engine} />}
        {state.screen === "end" && <EndScreen engine={engine} isAnonymous={isAnonymous} />}
      </div>
    </div>
  );
}
