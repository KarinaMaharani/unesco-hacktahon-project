"use client";

import Link from "next/link";
import type { Engine } from "@/lib/game/engine";
import { Corners } from "./Corners";

export function EndScreen({ engine, isAnonymous }: { engine: Engine; isAnonymous: boolean }) {
  const { state, end, actions, groupColorNow } = engine;
  if (!end) return null;

  return (
    <div className="card blueprint elev-lg" style={{ padding: "24px 20px", position: "relative", display: "flex", flexDirection: "column", gap: 14, alignItems: "center", textAlign: "center" }}>
      <Corners />
      <div style={{ fontSize: 10.5, fontWeight: 700, color: "var(--color-neutral-600)", letterSpacing: ".08em" }}>{end.kicker}</div>
      <div style={{ fontFamily: "var(--font-heading)", fontSize: 24, lineHeight: 1.25, color: end.titleColor }}>{end.title}</div>
      <p style={{ fontSize: 13, margin: 0, opacity: 0.85 }}>{end.flavor}</p>
      <div style={{ display: "flex", gap: 10, width: "100%" }}>
        <div style={{ flex: 1, display: "flex", flexDirection: "column", gap: 4 }}>
          <div style={{ fontSize: 10, color: "var(--color-neutral-600)" }}>Your Manager</div>
          <div style={{ height: 8, background: "var(--color-neutral-300)", borderRadius: 4, overflow: "hidden" }}>
            <div style={{ height: "100%", background: "var(--color-neutral-700)", width: state.bossApproval + "%" }} />
          </div>
          <div style={{ fontSize: 11, fontWeight: 700 }}>{state.bossApproval}%</div>
        </div>
        <div style={{ flex: 1, display: "flex", flexDirection: "column", gap: 4 }}>
          <div style={{ fontSize: 10, color: "var(--color-neutral-600)" }}>Team Chat</div>
          <div style={{ height: 8, background: "var(--color-neutral-300)", borderRadius: 4, overflow: "hidden" }}>
            <div style={{ height: "100%", background: groupColorNow, width: state.groupToxicity + "%" }} />
          </div>
          <div style={{ fontSize: 11, fontWeight: 700 }}>{state.groupToxicity}%</div>
        </div>
      </div>
      <span className="tag tag-neutral" style={{ fontSize: 11 }}>
        Full runs survived: {end.bestRuns}
      </span>
      <div style={{ display: "flex", flexDirection: "column", gap: 8, width: "100%", marginTop: 4 }}>
        <button className="btn btn-primary btn-block" onClick={actions.startNextRun} style={{ height: 50, fontSize: 15, borderRadius: 2 }}>
          Start next run
        </button>
        <button className="btn btn-ghost btn-block" onClick={actions.openGuide}>
          View field guide
        </button>
        {isAnonymous && (
          <Link href="/account/save" className="btn btn-secondary btn-block" style={{ height: 44 }}>
            Save your progress — create an account
          </Link>
        )}
        <Link href="/leaderboard" className="btn btn-ghost btn-block">
          View leaderboard
        </Link>
      </div>
    </div>
  );
}
