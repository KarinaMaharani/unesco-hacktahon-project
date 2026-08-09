"use client";

import type { Engine } from "@/lib/game/engine";
import { Corners } from "./Corners";

export function AftermathScreen({ engine }: { engine: Engine }) {
  const { state, actions } = engine;
  const aft = state.aft!;

  return (
    <div className="card blueprint elev-lg" style={{ padding: 0, overflow: "hidden", position: "relative", display: "flex", flexDirection: "column" }}>
      <Corners />
      <div
        style={{
          display: "flex",
          alignItems: "center",
          gap: 10,
          padding: "12px 14px",
          borderBottom: "1px solid var(--color-divider)",
          background: "var(--color-neutral-100)",
        }}
      >
        <div
          style={{
            width: 38,
            height: 38,
            borderRadius: "50%",
            background: "var(--color-accent-700)",
            color: "var(--color-bg)",
            display: "flex",
            alignItems: "center",
            justifyContent: "center",
            fontFamily: "var(--font-heading)",
            fontSize: 14,
            flex: "none",
          }}
        >
          M
        </div>
        <div style={{ flex: 1, minWidth: 0 }}>
          <div style={{ fontFamily: "var(--font-heading)", fontWeight: 600, fontSize: 15 }}>Your Manager</div>
          <div style={{ fontSize: 10, color: "var(--color-neutral-600)" }}>{aft.managerSubtitle}</div>
        </div>
      </div>

      <div style={{ background: "var(--color-neutral-100)", padding: 14, display: "flex", flexDirection: "column", gap: 10 }}>
        <div style={{ display: "flex", gap: 6, flexWrap: "wrap", alignItems: "center" }}>
          {aft.tellRows.map((row, i) => (
            <div
              key={i}
              style={{ width: 22, height: 22, background: row.iconBg, color: row.iconColor, display: "flex", alignItems: "center", justifyContent: "center" }}
            >
              {row.iconCheck && (
                <svg width="12" height="12" viewBox="0 0 24 24">
                  <path d="M5 12.5l4.5 4.5L19 7" stroke="currentColor" strokeWidth={2.5} fill="none" strokeLinecap="round" strokeLinejoin="round" />
                </svg>
              )}
              {row.iconCircle && (
                <svg width="12" height="12" viewBox="0 0 24 24">
                  <circle cx="12" cy="12" r="8" fill="none" stroke="currentColor" strokeWidth={2.3} strokeDasharray="3.5 3" />
                </svg>
              )}
              {row.iconX && (
                <svg width="12" height="12" viewBox="0 0 24 24">
                  <path d="M7 7l10 10M17 7L7 17" stroke="currentColor" strokeWidth={2.5} strokeLinecap="round" />
                </svg>
              )}
            </div>
          ))}
          <span style={{ fontSize: 10.5, color: "var(--color-neutral-600)" }}>flags placed vs. what was actually there</span>
        </div>
        {aft.managerMessages.map((m, i) => (
          <div
            key={i}
            style={{
              alignSelf: "flex-start",
              maxWidth: "88%",
              background: "var(--color-bg)",
              border: "1px solid var(--color-divider)",
              borderRadius: "2px 10px 10px 10px",
              padding: "9px 12px",
              fontSize: 12.5,
              lineHeight: 1.4,
            }}
          >
            {m.body}
          </div>
        ))}
      </div>

      <div
        style={{
          margin: "14px 14px 0",
          background: aft.catBg,
          borderRadius: 2,
          padding: 14,
          display: "flex",
          gap: 10,
          alignItems: "center",
          border: "1px solid var(--color-divider)",
        }}
      >
        <div
          style={{
            width: 40,
            height: 40,
            flex: "none",
            borderRadius: "50%",
            background: aft.catIconBg,
            color: "var(--color-bg)",
            display: "flex",
            alignItems: "center",
            justifyContent: "center",
            fontFamily: "var(--font-heading)",
            fontSize: 16,
          }}
        >
          {aft.archetypeInitial}
        </div>
        <div style={{ flex: 1 }}>
          <div style={{ fontFamily: "var(--font-heading)", fontSize: 15 }}>{aft.archetypeName}</div>
          <div style={{ fontSize: 10.5, fontWeight: 700, color: aft.catText }}>
            {aft.catLabel} · runs on {aft.archetypeRunsOn}
          </div>
          <div style={{ fontSize: 11, marginTop: 2 }}>
            right about {aft.archetypeTrack} in 10 · tell: &quot;{aft.archetypeTell}&quot;
          </div>
        </div>
      </div>

      {aft.isFaculty && (
        <div style={{ margin: 14, background: "var(--color-neutral-100)", border: "1px solid var(--color-divider)", borderRadius: 2, overflow: "hidden" }}>
          <div
            style={{
              display: "flex",
              alignItems: "center",
              gap: 8,
              padding: "10px 12px",
              borderBottom: "1px solid var(--color-divider)",
              background: "var(--color-bg)",
            }}
          >
            <div
              style={{
                width: 32,
                height: 32,
                borderRadius: "50%",
                background: aft.groupColor,
                color: "var(--color-bg)",
                display: "flex",
                alignItems: "center",
                justifyContent: "center",
                flex: "none",
              }}
            >
              <svg width="15" height="15" viewBox="0 0 24 24">
                <circle cx="8" cy="9" r="3.4" fill="currentColor" />
                <circle cx="16" cy="9" r="3.4" fill="currentColor" />
                <path d="M3 19c0-3 2.2-5 5-5s5 2 5 5M11 19c0-3 2.2-5 5-5s5 2 5 5" fill="currentColor" />
              </svg>
            </div>
            <div style={{ flex: 1 }}>
              <div style={{ fontWeight: 700, fontSize: 12.5 }}>Team Chat</div>
              <div style={{ fontSize: 10, color: "var(--color-neutral-600)" }}>{aft.groupSubtitle}</div>
            </div>
          </div>
          <div style={{ padding: 12, display: "flex", flexDirection: "column", gap: 8 }}>
            {aft.messages.map((m, i) => (
              <div key={i} style={{ alignSelf: "flex-start", maxWidth: "88%", display: "flex", flexDirection: "column", gap: 2 }}>
                <div style={{ fontSize: 10, fontWeight: 700, color: "var(--color-neutral-600)" }}>{m.name}</div>
                <div style={{ background: m.bg, color: m.text, borderRadius: "2px 10px 10px 10px", padding: "9px 12px", fontSize: 12.5 }}>{m.body}</div>
              </div>
            ))}
          </div>
        </div>
      )}

      <div style={{ padding: "0 14px 14px", display: "flex", justifyContent: "flex-end" }}>
        {state.continueSending ? (
          <div
            style={{
              alignSelf: "flex-end",
              maxWidth: "84%",
              background: "var(--color-accent-700)",
              color: "var(--color-bg)",
              borderRadius: "10px 2px 10px 10px",
              padding: "8px 11px",
              fontSize: 13.5,
              fontWeight: 600,
              display: "flex",
              alignItems: "center",
              gap: 6,
            }}
          >
            {aft.continueLabel}
            <svg width="14" height="14" viewBox="0 0 24 24" style={{ flex: "none" }}>
              <path d="M2 12l4 4 4-4M9 12l4 4 9-11" stroke="var(--color-bg)" strokeWidth={2} fill="none" strokeLinecap="round" strokeLinejoin="round" />
            </svg>
          </div>
        ) : (
          <div style={{ display: "flex", alignItems: "center", gap: 8, width: "100%" }}>
            <svg width="18" height="18" viewBox="0 0 24 24" style={{ flex: "none" }} stroke="var(--color-neutral-500)" fill="none" strokeWidth={1.6}>
              <path d="M12 5v14M5 12h14" strokeLinecap="round" />
            </svg>
            <button
              onClick={actions.continueAftermath}
              style={{
                flex: 1,
                height: 40,
                border: "1px solid var(--color-divider)",
                borderRadius: 20,
                background: "var(--color-neutral-100)",
                color: "var(--color-neutral-600)",
                fontSize: 13,
                cursor: "pointer",
                textAlign: "left",
                padding: "0 14px",
              }}
            >
              {aft.continueLabel}
            </button>
            <button
              onClick={actions.continueAftermath}
              style={{
                width: 40,
                height: 40,
                borderRadius: "50%",
                flex: "none",
                border: "none",
                background: "var(--color-accent-700)",
                color: "var(--color-bg)",
                display: "flex",
                alignItems: "center",
                justifyContent: "center",
                cursor: "pointer",
              }}
            >
              <svg width="16" height="16" viewBox="0 0 24 24">
                <path d="M4 12l16-8-6 8 6 8-16-8z" fill="currentColor" />
              </svg>
            </button>
          </div>
        )}
      </div>
    </div>
  );
}
