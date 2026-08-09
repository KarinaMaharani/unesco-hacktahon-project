"use client";

import type { Engine } from "@/lib/game/engine";
import { Corners } from "./Corners";

export function HomeScreen({ engine }: { engine: Engine }) {
  const { state, actions, groupColorNow } = engine;

  const bossPreview = state.bossLog.length ? state.bossLog[state.bossLog.length - 1].body : "No messages yet";
  const facultyPreview = state.facultyLog.length ? state.facultyLog[state.facultyLog.length - 1].body : "No messages yet";
  const homeAction = state.homeMode === "hub" ? actions.startRoundFromHome : actions.backToInspect;
  const homeActionLabel = state.homeMode === "hub" ? "Start Round " + (state.round + 1) : "Back to inspection";

  return (
    <div className="card blueprint elev-lg" style={{ padding: 20, position: "relative", display: "flex", flexDirection: "column", gap: 10 }}>
      <Corners />
      <h3 style={{ margin: "0 0 2px", fontFamily: "var(--font-heading)", fontSize: 20 }}>Messages</h3>

      <div
        onClick={actions.toggleBossExpand}
        style={{ background: "var(--color-neutral-100)", border: "1px solid var(--color-divider)", borderRadius: 2, padding: 12, display: "flex", alignItems: "center", gap: 10, cursor: "pointer" }}
      >
        <div
          style={{
            width: 40,
            height: 40,
            borderRadius: "50%",
            background: "var(--color-accent-700)",
            color: "var(--color-bg)",
            display: "flex",
            alignItems: "center",
            justifyContent: "center",
            fontFamily: "var(--font-heading)",
            fontSize: 13,
            flex: "none",
            position: "relative",
          }}
        >
          M
          {state.bossUnread > 0 && (
            <span
              style={{
                position: "absolute",
                top: -4,
                right: -4,
                background: "var(--color-accent-900)",
                color: "#fff",
                borderRadius: 999,
                minWidth: 15,
                height: 15,
                fontSize: 9,
                display: "flex",
                alignItems: "center",
                justifyContent: "center",
                padding: "0 3px",
                border: "2px solid var(--color-neutral-100)",
              }}
            >
              {state.bossUnread}
            </span>
          )}
        </div>
        <div style={{ flex: 1, minWidth: 0 }}>
          <div style={{ fontWeight: 700, fontSize: 13 }}>Your Manager</div>
          <div style={{ color: "var(--color-neutral-600)", fontSize: 11, whiteSpace: "nowrap", overflow: "hidden", textOverflow: "ellipsis" }}>{bossPreview}</div>
        </div>
        <div style={{ width: 40, flex: "none" }}>
          <div style={{ height: 5, background: "var(--color-neutral-300)", borderRadius: 3, overflow: "hidden" }}>
            <div style={{ height: "100%", background: "var(--color-neutral-700)", width: state.bossApproval + "%" }} />
          </div>
          <div style={{ color: "var(--color-neutral-600)", fontSize: 9, textAlign: "right", marginTop: 2 }}>{state.bossApproval}%</div>
        </div>
      </div>
      {state.homeExpandedBoss && (
        <div style={{ background: "var(--color-neutral-100)", border: "1px solid var(--color-divider)", borderRadius: 2, padding: 10, display: "flex", flexDirection: "column", gap: 8, maxHeight: 170, overflow: "auto" }}>
          {state.bossLog.map((m, i) => (
            <div
              key={i}
              style={{ alignSelf: "flex-start", maxWidth: "85%", background: "var(--color-bg)", border: "1px solid var(--color-divider)", borderRadius: "2px 10px 10px 10px", padding: "9px 12px", fontSize: 12.5 }}
            >
              {m.body}
            </div>
          ))}
        </div>
      )}

      <div
        onClick={actions.toggleFacultyExpand}
        style={{ background: "var(--color-neutral-100)", border: "1px solid var(--color-divider)", borderRadius: 2, padding: 12, display: "flex", alignItems: "center", gap: 10, cursor: "pointer" }}
      >
        <div style={{ width: 40, height: 40, borderRadius: "50%", background: groupColorNow, color: "var(--color-bg)", display: "flex", alignItems: "center", justifyContent: "center", flex: "none", position: "relative" }}>
          <svg width="18" height="18" viewBox="0 0 24 24">
            <circle cx="8" cy="9" r="3.4" fill="currentColor" />
            <circle cx="16" cy="9" r="3.4" fill="currentColor" />
            <path d="M3 19c0-3 2.2-5 5-5s5 2 5 5M11 19c0-3 2.2-5 5-5s5 2 5 5" fill="currentColor" />
          </svg>
          {state.facultyUnread > 0 && (
            <span
              style={{
                position: "absolute",
                top: -4,
                right: -4,
                background: "var(--color-accent-900)",
                color: "#fff",
                borderRadius: 999,
                minWidth: 15,
                height: 15,
                fontSize: 9,
                display: "flex",
                alignItems: "center",
                justifyContent: "center",
                padding: "0 3px",
                border: "2px solid var(--color-neutral-100)",
              }}
            >
              {state.facultyUnread}
            </span>
          )}
        </div>
        <div style={{ flex: 1, minWidth: 0 }}>
          <div style={{ fontWeight: 700, fontSize: 13 }}>Team Chat</div>
          <div style={{ color: "var(--color-neutral-600)", fontSize: 11, whiteSpace: "nowrap", overflow: "hidden", textOverflow: "ellipsis" }}>{facultyPreview}</div>
        </div>
        <div style={{ width: 40, flex: "none" }}>
          <div style={{ height: 5, background: "var(--color-neutral-300)", borderRadius: 3, overflow: "hidden" }}>
            <div style={{ height: "100%", background: groupColorNow, width: state.groupToxicity + "%" }} />
          </div>
          <div style={{ color: "var(--color-neutral-600)", fontSize: 9, textAlign: "right", marginTop: 2 }}>{state.groupToxicity}%</div>
        </div>
      </div>
      {state.homeExpandedFaculty && (
        <div style={{ background: "var(--color-neutral-100)", border: "1px solid var(--color-divider)", borderRadius: 2, padding: 10, display: "flex", flexDirection: "column", gap: 8, maxHeight: 170, overflow: "auto" }}>
          {state.facultyLog.map((m, i) => (
            <div key={i} style={{ alignSelf: "flex-start", maxWidth: "85%", display: "flex", flexDirection: "column", gap: 2 }}>
              <div style={{ fontSize: 10, color: "var(--color-neutral-600)", fontWeight: 700 }}>{m.name}</div>
              <div style={{ background: m.bg, color: m.text, borderRadius: "2px 10px 10px 10px", padding: "9px 12px", fontSize: 12.5 }}>{m.body}</div>
            </div>
          ))}
        </div>
      )}

      <button className="btn btn-primary btn-block" onClick={homeAction} style={{ height: 48, marginTop: 4, borderRadius: 2 }}>
        {homeActionLabel}
      </button>
    </div>
  );
}
