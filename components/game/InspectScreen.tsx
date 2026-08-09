"use client";

import type { Engine } from "@/lib/game/engine";
import { parseStyle } from "@/lib/game/parseStyle";
import { QUESTION_BANK } from "@/lib/game/data";
import { Corners } from "./Corners";

export function InspectScreen({ engine }: { engine: Engine }) {
  const { state, cr, budgetSlots, canNote, groupColorNow, actions, phoneQuestionChoices, round } = engine;

  const phoneOverlayStyle = state.phoneVisible
    ? "position:absolute;left:14px;right:14px;bottom:-8px;transform:translateY(0);opacity:1;transition:all .25s ease;pointer-events:auto;z-index:20"
    : "position:absolute;left:14px;right:14px;bottom:-8px;transform:translateY(24px);opacity:0;transition:all .25s ease;pointer-events:none;z-index:20";
  const facultyChipStyle = "background:" + groupColorNow + ";color:var(--color-bg)";
  const noteButtonStyle = canNote
    ? "background:var(--color-bg);color:var(--color-text);border:1px solid var(--color-divider)"
    : "background:var(--color-neutral-200);color:var(--color-neutral-500);border:1px solid var(--color-divider);cursor:not-allowed";

  return (
    <>
      <div style={{ display: "flex", alignItems: "flex-start", justifyContent: "space-between", gap: 8 }}>
        <div>
          <div style={{ fontFamily: "var(--font-heading)", fontSize: 19, lineHeight: 1 }}>To Publish or Not to Publish</div>
          <div style={{ fontSize: 11, color: "var(--color-neutral-600)" }}>Round {state.round} of 5</div>
        </div>
        <div style={{ display: "flex", gap: 6, alignItems: "center" }}>
          <button
            onClick={actions.peekBoss}
            style={{
              position: "relative",
              display: "flex",
              alignItems: "center",
              gap: 5,
              background: "var(--color-neutral-800)",
              color: "var(--color-bg)",
              border: "none",
              borderRadius: 2,
              padding: "5px 9px",
              cursor: "pointer",
              fontSize: 11,
              fontWeight: 700,
            }}
          >
            <svg width="12" height="12" viewBox="0 0 24 24">
              <rect x="6" y="2" width="12" height="20" rx="3" fill="currentColor" />
            </svg>
            {state.bossApproval}%
            {state.bossUnread > 0 && (
              <span
                style={{
                  position: "absolute",
                  top: -5,
                  right: -5,
                  background: "var(--color-accent-700)",
                  color: "#fff",
                  borderRadius: 999,
                  minWidth: 15,
                  height: 15,
                  fontSize: 9,
                  display: "flex",
                  alignItems: "center",
                  justifyContent: "center",
                  padding: "0 3px",
                  border: "2px solid var(--color-bg)",
                }}
              >
                {state.bossUnread}
              </span>
            )}
          </button>
          <button
            onClick={actions.peekFaculty}
            style={{ ...parseStyle(facultyChipStyle), position: "relative", display: "flex", alignItems: "center", gap: 5, border: "none", borderRadius: 2, padding: "5px 9px", cursor: "pointer", fontSize: 11, fontWeight: 700 }}
          >
            <svg width="12" height="12" viewBox="0 0 24 24">
              <circle cx="8" cy="9" r="3.4" fill="currentColor" />
              <circle cx="16" cy="9" r="3.4" fill="currentColor" />
              <path d="M3 19c0-3 2.2-5 5-5s5 2 5 5M11 19c0-3 2.2-5 5-5s5 2 5 5" fill="currentColor" />
            </svg>
            {state.groupToxicity}%
            {state.facultyUnread > 0 && (
              <span
                style={{
                  position: "absolute",
                  top: -5,
                  right: -5,
                  background: "var(--color-accent-700)",
                  color: "#fff",
                  borderRadius: 999,
                  minWidth: 15,
                  height: 15,
                  fontSize: 9,
                  display: "flex",
                  alignItems: "center",
                  justifyContent: "center",
                  padding: "0 3px",
                  border: "2px solid var(--color-bg)",
                }}
              >
                {state.facultyUnread}
              </span>
            )}
          </button>
          <button onClick={actions.openGuide} className="btn btn-icon btn-secondary" title="Field Guide" style={{ width: 36, height: 36 }}>
            <svg width="17" height="17" viewBox="0 0 24 24">
              <path d="M4 4h7a3 3 0 013 3v13a3 3 0 00-3-3H4V4zM20 4h-7a3 3 0 00-3 3v13a3 3 0 013-3h7V4z" fill="currentColor" />
            </svg>
          </button>
        </div>
      </div>

      <div className="card blueprint elev-lg" style={{ padding: 0, overflow: "visible", position: "relative", display: "flex", flexDirection: "column" }}>
        <Corners />

        <div style={{ display: "flex", flexDirection: "column", gap: 12, padding: "16px 18px" }}>
          <div style={{ display: "flex", alignItems: "center", gap: 10 }}>
            <div
              style={{
                width: 38,
                height: 38,
                borderRadius: "50%",
                background: "var(--color-neutral-300)",
                color: "var(--color-neutral-600)",
                display: "flex",
                alignItems: "center",
                justifyContent: "center",
                fontWeight: 700,
                flex: "none",
              }}
            >
              ?
            </div>
            <div style={{ flex: 1 }}>
              <div style={{ fontWeight: 700, fontSize: 13.5 }}>{cr.handle}</div>
              <div style={{ fontSize: 10.5, color: "var(--color-neutral-600)" }}>unverified source · just now</div>
            </div>
            <div style={{ display: "flex", gap: 4 }} title="Flag budget">
              {budgetSlots.map((slot, i) =>
                slot.filled ? (
                  <div key={i} style={{ width: 15, height: 15, background: "var(--color-accent-700)" }} />
                ) : (
                  <div key={i} style={{ width: 15, height: 15, border: "2px solid var(--color-neutral-400)" }} />
                )
              )}
            </div>
          </div>

          <h4 style={{ fontSize: 18, lineHeight: 1.35, margin: 0, fontWeight: 500 }}>
            {cr.pre}
            <span onClick={() => actions.toggleZone("word")} style={parseStyle(cr.word.style)}>
              {cr.word.label}
            </span>
            {cr.post}
          </h4>

          {cr.zone2.show && (
            <div onClick={() => actions.toggleZone("zone2")} style={parseStyle(cr.zone2.style)}>
              <svg width="13" height="13" viewBox="0 0 24 24">
                <path d="M6 12a2 2 0 002 2h2m6-4a2 2 0 00-2-2h-2M9 15l6-6" stroke="currentColor" strokeWidth={2} fill="none" strokeLinecap="round" />
              </svg>
              <div style={{ display: "flex", flexDirection: "column", gap: 1, overflow: "hidden" }}>
                <span style={{ fontSize: 9.5, textTransform: "uppercase", letterSpacing: ".05em", opacity: 0.7 }}>{cr.zone2.kindLabel}</span>
                <span style={{ fontSize: 12, fontWeight: 600, whiteSpace: "nowrap", overflow: "hidden", textOverflow: "ellipsis" }}>{cr.zone2.label}</span>
              </div>
            </div>
          )}
        </div>

        <div
          onClick={() => actions.toggleZone("image")}
          style={{ ...parseStyle(cr.image.style), position: "relative", minHeight: 170, display: "flex", flexDirection: "column", alignItems: "center", justifyContent: "center", gap: 6, overflow: "hidden" }}
        >
          {cr.image.imageUrl ? (
            <>
              {/* eslint-disable-next-line @next/next/no-img-element -- content images come from arbitrary Supabase Storage / external URLs set per-card */}
              <img
                src={cr.image.imageUrl}
                alt={cr.image.label}
                style={{ position: "absolute", inset: 0, width: "100%", height: "100%", objectFit: "cover" }}
              />
              <div
                style={{
                  position: "absolute",
                  left: 0,
                  right: 0,
                  bottom: 0,
                  padding: "16px 10px 6px",
                  background: "linear-gradient(to top, rgba(0,0,0,.55), transparent)",
                  fontSize: 11,
                  color: "#fff",
                }}
              >
                {cr.image.label}
              </div>
            </>
          ) : (
            <>
              <svg width="30" height="30" viewBox="0 0 24 24">
                <rect x="3" y="4" width="18" height="16" rx="2" fill="none" stroke="currentColor" strokeWidth={2} />
                <circle cx="8.5" cy="9.5" r="1.8" fill="currentColor" />
                <path d="M4 17l5-5 3 3 4-5 4 5" stroke="currentColor" strokeWidth={2} fill="none" />
              </svg>
              <div style={{ fontSize: 11, color: "var(--color-neutral-600)" }}>{cr.image.label}</div>
            </>
          )}
          {cr.image.flagged && (
            <div style={{ position: "absolute", top: 8, right: 8, width: 26, height: 26, background: "var(--color-accent-700)", color: "var(--color-bg)", display: "flex", alignItems: "center", justifyContent: "center" }}>
              <svg width="13" height="13" viewBox="0 0 24 24">
                <path d="M6 3v18M6 4h12l-3 4 3 4H6" fill="currentColor" />
              </svg>
            </div>
          )}
        </div>

        <div style={{ padding: "12px 18px 16px", display: "flex", flexDirection: "column", gap: 12 }}>
          <div style={{ display: "flex", alignItems: "center", justifyContent: "space-between" }}>
            <div style={{ display: "flex", gap: 18, alignItems: "center" }}>
              <svg width="19" height="19" viewBox="0 0 24 24" stroke="var(--color-neutral-500)" fill="none" strokeWidth={1.6}>
                <path d="M20.8 4.6a5.5 5.5 0 00-7.8 0L12 5.6l-1-1a5.5 5.5 0 10-7.8 7.8L12 21l8.8-8.6a5.5 5.5 0 000-7.8z" />
              </svg>
              <svg width="19" height="19" viewBox="0 0 24 24" stroke="var(--color-neutral-500)" fill="none" strokeWidth={1.6}>
                <path d="M21 11.5a8.4 8.4 0 01-.9 3.8 8.5 8.5 0 01-7.6 4.7 8.4 8.4 0 01-3.8-.9L3 21l1.9-5.7a8.4 8.4 0 01-.9-3.8 8.5 8.5 0 014.7-7.6 8.4 8.4 0 013.8-.9h.5a8.48 8.48 0 018 8v.5z" />
              </svg>
              <svg width="19" height="19" viewBox="0 0 24 24" stroke="var(--color-neutral-500)" fill="none" strokeWidth={1.6}>
                <path d="M4 12v7a1 1 0 001 1h14a1 1 0 001-1v-7M16 6l-4-4-4 4M12 2v14" />
              </svg>
            </div>
            <div onClick={() => actions.toggleZone("decoy")} style={parseStyle(cr.decoy.style)}>
              <svg width="12" height="12" viewBox="0 0 24 24">
                <circle cx="12" cy="8" r="1.6" fill="currentColor" />
                <rect x="11" y="11" width="2" height="7" fill="currentColor" />
              </svg>
              {cr.decoy.kindLabel}: {cr.decoy.label}
            </div>
          </div>

          <div style={{ fontSize: 10.5, color: "var(--color-neutral-600)", textAlign: "center" }}>tap anything that looks off — you only get 3 flags</div>

          <div style={{ display: "flex", gap: 8 }}>
            <button className="btn btn-secondary btn-block" onClick={() => actions.decide("reject")} style={{ height: 48, fontSize: 13.5, borderRadius: 2 }}>
              Ignore
            </button>
            <button
              className="btn btn-primary btn-block"
              onClick={() => actions.decide("publish")}
              style={{ height: 48, fontSize: 13.5, borderRadius: 2, animation: "stagePulse 2.4s ease-in-out infinite" }}
            >
              Share
            </button>
          </div>
          <button className="btn btn-block" onClick={() => actions.decide("publishNote")} style={{ ...parseStyle(noteButtonStyle), height: 40, fontSize: 12.5, borderRadius: 2 }}>
            <svg width="13" height="13" viewBox="0 0 24 24" style={{ marginRight: 5 }}>
              <path d="M5 3h11l3 3v15H5V3z" fill="none" stroke="currentColor" strokeWidth={2} />
              <path d="M8 9h8M8 13h5" stroke="currentColor" strokeWidth={2} />
            </svg>
            Share with a note <span style={{ opacity: 0.7 }}>(uses a flag)</span>
          </button>
          <div style={{ fontSize: 10, color: "var(--color-neutral-600)", textAlign: "center", lineHeight: 1.4 }}>
            Not sure? A note halves the outcome either way — right or wrong.
          </div>
        </div>

        {state.tooltipVisible && !state.phoneVisible && (
          <div
            style={{
              position: "absolute",
              bottom: 34,
              right: 4,
              background: "var(--color-neutral-900)",
              color: "var(--color-bg)",
              padding: "7px 11px",
              fontSize: 11.5,
              whiteSpace: "nowrap",
              boxShadow: "var(--shadow-md)",
              zIndex: 15,
              borderRadius: 2,
            }}
          >
            Stuck? Ask your manager
          </div>
        )}
        <button
          onClick={actions.openPhone}
          style={{
            position: "absolute",
            bottom: -18,
            right: 14,
            width: 44,
            height: 44,
            borderRadius: "50%",
            display: "flex",
            alignItems: "center",
            justifyContent: "center",
            border: "none",
            cursor: "pointer",
            background: "var(--color-neutral-800)",
            color: "var(--color-bg)",
            boxShadow: "var(--shadow-md)",
            animation: "phoneShake 6s ease-in-out infinite",
          }}
        >
          <svg width="20" height="20" viewBox="0 0 24 24">
            <rect x="6" y="2" width="12" height="20" rx="3" fill="currentColor" />
            <rect x="9" y="17" width="6" height="1.5" rx="0.75" fill="var(--color-bg)" />
          </svg>
        </button>

        <div style={parseStyle(phoneOverlayStyle)}>
          <div className="card blueprint elev-lg" style={{ padding: 0, overflow: "hidden", maxHeight: 320, display: "flex", flexDirection: "column", position: "relative" }}>
            <Corners />
            <div
              style={{
                display: "flex",
                alignItems: "center",
                justifyContent: "space-between",
                padding: "10px 12px",
                borderBottom: "1px solid var(--color-divider)",
                background: "var(--color-neutral-100)",
              }}
            >
              <div style={{ fontSize: 10, letterSpacing: ".06em", color: "var(--color-neutral-600)", fontWeight: 700 }}>YOUR MANAGER · -4% for pinging</div>
              <button onClick={actions.closePhone} style={{ background: "none", border: "none", color: "var(--color-neutral-600)", cursor: "pointer", padding: 2 }}>
                <svg width="14" height="14" viewBox="0 0 24 24">
                  <path d="M7 7l10 10M17 7L7 17" stroke="currentColor" strokeWidth={2.5} strokeLinecap="round" />
                </svg>
              </button>
            </div>
            <div style={{ background: "var(--color-neutral-100)", padding: 12, display: "flex", flexDirection: "column", gap: 8, overflow: "auto" }}>
              <div
                style={{
                  alignSelf: "flex-start",
                  background: "var(--color-bg)",
                  border: "1px solid var(--color-divider)",
                  borderRadius: "2px 10px 10px 10px",
                  padding: "9px 12px",
                  fontSize: 13,
                  lineHeight: 1.4,
                  maxWidth: "88%",
                }}
              >
                {round.boss}
              </div>
              <div style={{ fontSize: 10.5, color: "var(--color-neutral-600)", paddingLeft: 2 }}>What do you want to ask?</div>
              {state.phoneAnswered == null ? (
                <div style={{ display: "flex", flexDirection: "column", gap: 6, alignItems: "flex-end" }}>
                  {phoneQuestionChoices.map((choice) => (
                    <button
                      key={choice.idx}
                      onClick={() => actions.answerPhone(choice.idx)}
                      style={{
                        maxWidth: "88%",
                        textAlign: "left",
                        border: "1px solid var(--color-accent-700)",
                        color: "var(--color-accent-700)",
                        background: "var(--color-bg)",
                        borderRadius: "10px 2px 10px 10px",
                        padding: "8px 12px",
                        fontSize: 12.5,
                        fontWeight: 600,
                        cursor: "pointer",
                      }}
                    >
                      {choice.text}
                    </button>
                  ))}
                </div>
              ) : (
                <>
                  <div
                    style={{
                      alignSelf: "flex-end",
                      background: "var(--color-accent-700)",
                      color: "var(--color-bg)",
                      borderRadius: "10px 2px 10px 10px",
                      padding: "9px 12px",
                      fontSize: 13,
                      lineHeight: 1.4,
                      maxWidth: "80%",
                    }}
                  >
                    {phoneQuestionChoices.find((c) => c.idx === state.phoneAnswered)?.text}
                  </div>
                  <div
                    style={{
                      alignSelf: "flex-start",
                      background: "var(--color-bg)",
                      border: "1px solid var(--color-divider)",
                      borderRadius: "2px 10px 10px 10px",
                      padding: "9px 12px",
                      fontSize: 13,
                      lineHeight: 1.4,
                      maxWidth: "88%",
                    }}
                  >
                    {questionAnswer(state.phoneAnswered)}
                  </div>
                </>
              )}
            </div>
          </div>
        </div>
      </div>
    </>
  );
}

function questionAnswer(idx: number) {
  return QUESTION_BANK[idx]?.a ?? "";
}
