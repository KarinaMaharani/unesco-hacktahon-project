"use client";

import type { Engine } from "@/lib/game/engine";
import { Corners } from "./Corners";

export function GuideScreen({ engine }: { engine: Engine }) {
  const { state, guide, guideTotal, actions } = engine;
  const guideCount = Object.keys(state.discovered).length;

  return (
    <div className="card blueprint elev-lg" style={{ padding: 20, position: "relative", display: "flex", flexDirection: "column", gap: 14 }}>
      <Corners />
      <div style={{ display: "flex", alignItems: "baseline", justifyContent: "space-between" }}>
        <div>
          <h3 style={{ margin: "0 0 2px", fontFamily: "var(--font-heading)", fontSize: 20 }}>Field Guide</h3>
          <div style={{ fontSize: 11.5, color: "var(--color-neutral-600)" }}>{guideCount} of {guideTotal} sources identified</div>
        </div>
        <button className="btn btn-ghost" onClick={actions.closeGuide}>
          Back
        </button>
      </div>
      <div style={{ display: "grid", gridTemplateColumns: "1fr 1fr", gap: 10 }}>
        {guide.map((entry, i) => (
          <div key={i} style={{ background: entry.bg, border: "1px solid var(--color-divider)", borderRadius: 2, padding: 12, display: "flex", flexDirection: "column", gap: 6, position: "relative" }}>
            {entry.unknown && (
              <div style={{ position: "absolute", top: 8, right: 8, color: "var(--color-neutral-500)" }}>
                <svg width="14" height="14" viewBox="0 0 24 24">
                  <rect x="5" y="11" width="14" height="9" rx="2" fill="currentColor" />
                  <path d="M8 11V8a4 4 0 018 0v3" stroke="currentColor" strokeWidth={2.2} fill="none" />
                </svg>
              </div>
            )}
            <div
              style={{
                width: 34,
                height: 34,
                borderRadius: "50%",
                background: entry.iconBg,
                color: "var(--color-bg)",
                display: "flex",
                alignItems: "center",
                justifyContent: "center",
                fontFamily: "var(--font-heading)",
                fontSize: 14,
              }}
            >
              {entry.initial}
            </div>
            <div style={{ fontSize: 12, fontWeight: 700 }}>{entry.name}</div>
            <div style={{ fontSize: 10.5, color: "var(--color-neutral-600)", lineHeight: 1.35 }}>{entry.sub}</div>
          </div>
        ))}
      </div>
    </div>
  );
}
