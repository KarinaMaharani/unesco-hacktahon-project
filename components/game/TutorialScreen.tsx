"use client";

import type { Engine } from "@/lib/game/engine";
import { TUTORIAL_LINES } from "@/lib/game/data";
import { Corners } from "./Corners";

export function TutorialScreen({ engine }: { engine: Engine }) {
  const { state, actions } = engine;

  return (
    <div className="card blueprint elev-lg" style={{ padding: 0, overflow: "hidden", position: "relative" }}>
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
          <div style={{ fontFamily: "var(--font-heading)", fontWeight: 600, fontSize: 15.5 }}>Your Manager</div>
          <div style={{ fontSize: 10.5, color: "var(--color-accent-700)" }}>online</div>
        </div>
        <svg width="17" height="17" viewBox="0 0 24 24" stroke="var(--color-neutral-600)" fill="none" strokeWidth={1.5}>
          <path d="M15 8l5-3v14l-5-3M3 6h11a1 1 0 011 1v10a1 1 0 01-1 1H3a1 1 0 01-1-1V7a1 1 0 011-1z" />
        </svg>
        <svg width="16" height="16" viewBox="0 0 24 24" stroke="var(--color-neutral-600)" fill="none" strokeWidth={1.5}>
          <path d="M22 16.9v3a2 2 0 01-2.2 2 19.8 19.8 0 01-8.6-3.1 19.5 19.5 0 01-6-6A19.8 19.8 0 012.1 4.2 2 2 0 014.1 2h3a2 2 0 012 1.7c.1.9.4 1.8.7 2.7a2 2 0 01-.5 2.1L8 9.9a16 16 0 006 6l1.4-1.4a2 2 0 012.1-.5c.9.3 1.8.5 2.7.7a2 2 0 011.8 2z" />
        </svg>
      </div>

      <div
        style={{
          background: "var(--color-neutral-100)",
          padding: 14,
          display: "flex",
          flexDirection: "column",
          gap: 8,
          minHeight: 230,
        }}
      >
        {TUTORIAL_LINES.map((line, i) => (
          <div
            key={i}
            style={{
              alignSelf: "flex-start",
              maxWidth: "84%",
              background: "var(--color-bg)",
              border: "1px solid var(--color-divider)",
              borderRadius: "2px 10px 10px 10px",
              padding: "8px 11px",
              fontSize: 13,
              lineHeight: 1.4,
            }}
          >
            {line}
          </div>
        ))}
        {state.tutorialSending && (
          <div
            style={{
              alignSelf: "flex-end",
              maxWidth: "84%",
              background: "var(--color-accent-700)",
              color: "var(--color-bg)",
              borderRadius: "10px 2px 10px 10px",
              padding: "8px 11px",
              fontSize: 13,
              fontWeight: 600,
              display: "flex",
              alignItems: "center",
              gap: 6,
            }}
          >
            Got it — start Round 1
            <svg width="14" height="14" viewBox="0 0 24 24" style={{ flex: "none" }}>
              <path d="M2 12l4 4 4-4M9 12l4 4 9-11" stroke="var(--color-bg)" strokeWidth={2} fill="none" strokeLinecap="round" strokeLinejoin="round" />
            </svg>
          </div>
        )}
      </div>

      {!state.tutorialSending && (
        <div
          style={{
            display: "flex",
            alignItems: "center",
            gap: 8,
            padding: "10px 12px",
            borderTop: "1px solid var(--color-divider)",
            background: "var(--color-bg)",
          }}
        >
          <svg width="18" height="18" viewBox="0 0 24 24" style={{ flex: "none" }} stroke="var(--color-neutral-500)" fill="none" strokeWidth={1.6}>
            <path d="M12 5v14M5 12h14" strokeLinecap="round" />
          </svg>
          <button
            onClick={actions.startFirstRound}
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
            Got it — start Round 1
          </button>
          <button
            onClick={actions.startFirstRound}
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
  );
}
