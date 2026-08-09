"use client";

import { useCallback, useEffect, useRef, useState } from "react";
import {
  CAT_COLORS,
  DECOY_LABELS,
  POOL_BAD,
  POOL_GOOD,
  QUESTION_BANK,
  TELL_LABEL,
  clamp,
  makeOrder,
  toxColor,
  type Archetype,
} from "./data";

export type Screen = "tutorial" | "inspect" | "aftermath" | "home" | "guide" | "end";
export type FlagKey = "word" | "zone2" | "image" | "decoy";
export type Decision = "publish" | "reject" | "publishNote";
export type EndType = "revolt" | "fired" | "complete";

interface ChatMsg {
  body: string;
}
interface FacultyMsg {
  name: string;
  body: string;
  bg: string;
  text: string;
}
interface TellRow {
  iconCheck: boolean;
  iconCircle: boolean;
  iconX: boolean;
  iconBg: string;
  iconColor: string;
}
interface Aftermath {
  isFaculty: boolean;
  catBg: string;
  catIconBg: string;
  catText: string;
  catLabel: string;
  tellRows: TellRow[];
  managerMessages: ChatMsg[];
  managerSubtitle: string;
  messages: FacultyMsg[];
  groupColor: string;
  groupSubtitle: string;
  archetypeInitial: string;
  archetypeName: string;
  archetypeRunsOn: string;
  archetypeTrack: string;
  archetypeTell: string;
  pendingEnd: EndType | null;
  continueLabel: string;
}

export interface EngineState {
  screen: Screen;
  round: number;
  runIndex: number;
  roundOrder: number[];
  flagged: Partial<Record<FlagKey, boolean>>;
  phoneOpened: Record<number, boolean>;
  phoneVisible: boolean;
  bossApproval: number;
  groupToxicity: number;
  bossLog: ChatMsg[];
  facultyLog: FacultyMsg[];
  history: { round: number; correct: boolean }[];
  discovered: Record<string, boolean>;
  bestRuns: number;
  bossUnread: number;
  facultyUnread: number;
  tooltipVisible: boolean;
  phoneAnswered: number | null;
  aft: Aftermath | null;
  homeMode: "hub" | "peek";
  homeExpandedBoss: boolean;
  homeExpandedFaculty: boolean;
  tutorialSending: boolean;
  continueSending: boolean;
  guideReturn: Screen | null;
  endType: EndType | "complete" | null;
}

function initialState(
  discovered: Record<string, boolean>,
  bestRuns: number,
  archetypeCount: number
): EngineState {
  return {
    screen: "tutorial",
    round: 1,
    runIndex: 0,
    roundOrder: makeOrder(0, archetypeCount),
    flagged: {},
    phoneOpened: {},
    phoneVisible: false,
    bossApproval: 70,
    groupToxicity: 20,
    bossLog: [],
    facultyLog: [],
    history: [],
    discovered,
    bestRuns,
    bossUnread: 0,
    facultyUnread: 0,
    tooltipVisible: false,
    phoneAnswered: null,
    aft: null,
    homeMode: "hub",
    homeExpandedBoss: false,
    homeExpandedFaculty: false,
    tutorialSending: false,
    continueSending: false,
    guideReturn: null,
    endType: null,
  };
}

export interface EngineCallbacks {
  onPersistProgress?: (discovered: Record<string, boolean>, bestRuns: number) => void;
  onRunEnd?: (endType: EndType | "complete", bossApproval: number, groupToxicity: number, roundsCompleted: number) => void;
}

export function useGameEngine(
  archetypes: Archetype[],
  initialDiscovered: Record<string, boolean>,
  initialBestRuns: number,
  callbacks: EngineCallbacks = {}
) {
  const [state, setState] = useState<EngineState>(() =>
    initialState(initialDiscovered, initialBestRuns, archetypes.length)
  );
  const cbRef = useRef(callbacks);
  useEffect(() => {
    cbRef.current = callbacks;
  }, [callbacks]);

  // keep discovered/bestRuns in sync if they load asynchronously after mount
  const hydrated = useRef(false);
  useEffect(() => {
    if (hydrated.current) return;
    hydrated.current = true;
    setState((s) => ({ ...s, discovered: initialDiscovered, bestRuns: initialBestRuns }));
  }, [initialDiscovered, initialBestRuns]);

  const currentArchetype = useCallback(
    (s: EngineState): Archetype => {
      return archetypes[s.roundOrder[s.round - 1]];
    },
    [archetypes]
  );

  const usedCount = useCallback((s: EngineState): number => {
    return Object.keys(s.flagged).filter((k) => s.flagged[k as FlagKey]).length;
  }, []);

  // tooltip scheduling ("stuck? ask your manager")
  useEffect(() => {
    let showTimer: ReturnType<typeof setTimeout>;
    let hideTimer: ReturnType<typeof setTimeout>;
    let cancelled = false;

    function schedule() {
      showTimer = setTimeout(() => {
        if (cancelled) return;
        setState((s) => (s.screen === "inspect" && !s.phoneVisible ? { ...s, tooltipVisible: true } : s));
        hideTimer = setTimeout(() => {
          if (cancelled) return;
          setState((s) => ({ ...s, tooltipVisible: false }));
          schedule();
        }, 4000);
      }, 8000);
    }
    schedule();
    return () => {
      cancelled = true;
      clearTimeout(showTimer);
      clearTimeout(hideTimer);
    };
  }, []);

  const persist = useCallback((discovered: Record<string, boolean>, bestRuns: number) => {
    cbRef.current.onPersistProgress?.(discovered, bestRuns);
  }, []);

  const startFirstRound = useCallback(() => {
    setState((s) => ({ ...s, tutorialSending: true }));
    setTimeout(() => {
      setState((s) => ({ ...s, screen: "inspect", phoneAnswered: null, tutorialSending: false }));
    }, 700);
  }, []);

  const toggleZone = useCallback(
    (key: FlagKey) => {
      setState((s) => {
        const flagged = { ...s.flagged };
        if (flagged[key]) {
          delete flagged[key];
          return { ...s, flagged };
        }
        if (usedCount(s) >= 3) return s;
        flagged[key] = true;
        return { ...s, flagged };
      });
    },
    [usedCount]
  );

  const openPhone = useCallback(() => {
    setState((s) => {
      if (s.phoneOpened[s.round]) return { ...s, phoneVisible: true };
      return {
        ...s,
        phoneVisible: true,
        phoneOpened: { ...s.phoneOpened, [s.round]: true },
        bossApproval: clamp(s.bossApproval - 4),
      };
    });
  }, []);

  const closePhone = useCallback(() => setState((s) => ({ ...s, phoneVisible: false })), []);

  const peekBoss = useCallback(() => {
    setState((s) => ({ ...s, screen: "home", homeMode: "peek", homeExpandedBoss: true, homeExpandedFaculty: false, bossUnread: 0 }));
  }, []);
  const peekFaculty = useCallback(() => {
    setState((s) => ({ ...s, screen: "home", homeMode: "peek", homeExpandedFaculty: true, homeExpandedBoss: false, facultyUnread: 0 }));
  }, []);
  const toggleBossExpand = useCallback(() => {
    setState((s) => ({ ...s, homeExpandedBoss: !s.homeExpandedBoss, bossUnread: !s.homeExpandedBoss ? 0 : s.bossUnread }));
  }, []);
  const toggleFacultyExpand = useCallback(() => {
    setState((s) => ({ ...s, homeExpandedFaculty: !s.homeExpandedFaculty, facultyUnread: !s.homeExpandedFaculty ? 0 : s.facultyUnread }));
  }, []);

  const answerPhone = useCallback((idx: number) => setState((s) => ({ ...s, phoneAnswered: idx })), []);

  const decide = useCallback(
    (decision: Decision) => {
      setState((s) => {
        const round = currentArchetype(s);
        const noteApplied = decision === "publishNote";
        if (noteApplied && usedCount(s) >= 3) return s;

        const flagged = s.flagged;
        const zoneKeys = (["word", "zone2", "image", "decoy"] as FlagKey[]).filter(
          (k) => k !== "zone2" || round.zone2.kind !== "none"
        );
        const rows = zoneKeys.map((k) => {
          const z = k === "word" ? round.word : k === "zone2" ? round.zone2 : k === "image" ? round.image : round.decoy;
          const isFlagged = !!flagged[k];
          let status: "ignored" | "caught" | "missed" | "falseAlarm" = "ignored";
          if (z.real && isFlagged) status = "caught";
          else if (z.real && !isFlagged) status = "missed";
          else if (!z.real && isFlagged) status = "falseAlarm";
          return { status, tellType: "tellType" in z ? z.tellType : undefined };
        });

        const discovered = { ...s.discovered, [round.name]: true };
        const bad = round.shouldReject;
        const realTells = rows.filter((r) => r.tellType).map((r) => TELL_LABEL[r.tellType!]);
        const missedLabels = rows.filter((r) => r.status === "missed" && r.tellType).map((r) => TELL_LABEL[r.tellType!]);
        let missedNote: string;
        if (bad) {
          missedNote = missedLabels.length
            ? "You missed " + missedLabels.join(" and ") + ". That’s what made this one worth rejecting."
            : "You caught everything real here — " + (realTells.length ? realTells.join(" and ") : "the issues") + ". That’s exactly why this one needed a closer look.";
        } else {
          missedNote = missedLabels.length
            ? "You missed " + missedLabels.join(" and ") + ", but this one was actually harmless."
            : "Nothing you flagged turned out to be a real problem here — this one was fine.";
        }

        const cat = CAT_COLORS[round.cat];
        const idx = s.round - 1;
        const caughtCount = rows.filter((r) => r.status === "caught").length;
        const falseAlarmCount = rows.filter((r) => r.status === "falseAlarm").length;
        const flagApprovalDelta = caughtCount * 4 - falseAlarmCount * 2;

        let bossDelta = flagApprovalDelta;
        let groupDelta = 0;
        let thread: "boss" | "faculty" = "faculty";
        let bossMessage = "";
        let messages: { name: string; text: string }[] = [];
        const isReject = decision === "reject";

        if (isReject) {
          thread = "boss";
          if (bad) {
            bossDelta += 8;
            bossMessage = "Good catch. Approved holding that one.";
          } else {
            bossDelta += -15;
            bossMessage = "The team’s asking why they didn’t hear about this. Let’s talk.";
          }
        } else {
          thread = "faculty";
          if (bad) {
            groupDelta = noteApplied ? 10 : 20;
            messages = [POOL_BAD[idx], POOL_BAD[(idx + 2) % 5]];
          } else {
            groupDelta = noteApplied ? -5 : -10;
            messages = [POOL_GOOD[idx], POOL_GOOD[(idx + 1) % 5]];
          }
        }

        let flagNote: ChatMsg | null = null;
        if (caughtCount || falseAlarmCount) {
          const parts: string[] = [];
          if (caughtCount) parts.push("+" + caughtCount * 4 + "% for " + caughtCount + " correct flag" + (caughtCount > 1 ? "s" : ""));
          if (falseAlarmCount) parts.push(falseAlarmCount * -2 + "% for " + falseAlarmCount + " false flag" + (falseAlarmCount > 1 ? "s" : ""));
          flagNote = { body: parts.join(", ") + " with your manager." };
        }

        const bossApproval = clamp(s.bossApproval + bossDelta);
        const groupToxicity = clamp(s.groupToxicity + groupDelta);
        let pendingEnd: EndType | null = null;
        if (groupToxicity >= 50) pendingEnd = "revolt";
        else if (bossApproval < 50) pendingEnd = "fired";

        const groupColor = toxColor(groupToxicity);
        const iconFor = (st: string): TellRow => ({
          iconCheck: st === "caught",
          iconCircle: st === "missed",
          iconX: st === "falseAlarm",
          iconBg: st === "caught" ? "var(--color-accent-2-100)" : st === "missed" ? "var(--color-accent-100)" : "var(--color-neutral-200)",
          iconColor: st === "caught" ? "var(--color-accent-2-700)" : st === "missed" ? "var(--color-accent-700)" : "var(--color-neutral-600)",
        });
        const tellRows = rows.map((r) => iconFor(r.status));
        const msgObjs: FacultyMsg[] = messages.map((m) => ({
          name: m.name,
          body: m.text,
          bg: bad ? groupColor : "var(--color-accent-2-100)",
          text: bad ? "var(--color-bg)" : "var(--color-accent-2-800)",
        }));

        const managerMessages: ChatMsg[] = [{ body: missedNote }];
        if (flagNote) managerMessages.push(flagNote);
        if (isReject) managerMessages.push({ body: bossMessage });

        const bossLog = [...s.bossLog, ...managerMessages];
        const facultyLog = thread === "faculty" ? [...s.facultyLog, ...msgObjs] : s.facultyLog;
        const bossUnread = s.bossUnread + managerMessages.length;
        const facultyUnread = thread === "faculty" ? s.facultyUnread + msgObjs.length : s.facultyUnread;

        persist(discovered, s.bestRuns);

        return {
          ...s,
          screen: "aftermath",
          bossApproval,
          groupToxicity,
          discovered,
          bossLog,
          facultyLog,
          bossUnread,
          facultyUnread,
          history: [...s.history, { round: s.round, correct: (isReject && bad) || (!isReject && !bad) }],
          aft: {
            isFaculty: thread === "faculty",
            catBg: cat.c100,
            catIconBg: cat.c500,
            catText: cat.c700,
            catLabel: cat.label,
            tellRows,
            managerMessages,
            managerSubtitle: bossDelta !== 0 ? "approval " + bossApproval + "% (" + (bossDelta >= 0 ? "+" + bossDelta : bossDelta) + ")" : "approval " + bossApproval + "%",
            messages: msgObjs,
            groupColor,
            groupSubtitle: "toxicity " + groupToxicity + "% (" + (groupDelta >= 0 ? "+" + groupDelta : groupDelta) + ")",
            archetypeInitial: round.name.charAt(0),
            archetypeName: round.name,
            archetypeRunsOn: round.runsOn,
            archetypeTrack: round.track,
            archetypeTell: round.tell,
            pendingEnd,
            continueLabel: pendingEnd ? "See what happened" : s.round >= 5 ? "See run results" : "Continue",
          },
        };
      });
    },
    [currentArchetype, usedCount, persist]
  );

  const doContinue = useCallback(() => {
    setState((s) => {
      const aft = s.aft!;
      const base = { ...s, continueSending: false };
      if (aft.pendingEnd) {
        cbRef.current.onRunEnd?.(aft.pendingEnd, s.bossApproval, s.groupToxicity, s.round);
        return { ...base, screen: "end" as Screen, endType: aft.pendingEnd };
      }
      if (s.round >= 5) {
        const bestRuns = s.bestRuns + 1;
        persist(s.discovered, bestRuns);
        cbRef.current.onRunEnd?.("complete", s.bossApproval, s.groupToxicity, 5);
        return { ...base, screen: "end" as Screen, endType: "complete" as const, bestRuns };
      }
      return { ...base, screen: "home" as Screen, homeMode: "hub" as const, homeExpandedBoss: false, homeExpandedFaculty: false };
    });
  }, [persist]);

  const continueAftermath = useCallback(() => {
    setState((s) => ({ ...s, continueSending: true }));
    setTimeout(() => doContinue(), 700);
  }, [doContinue]);

  const startRoundFromHome = useCallback(() => {
    setState((s) => ({ ...s, screen: "inspect", round: s.round + 1, flagged: {}, phoneVisible: false, phoneAnswered: null, aft: null }));
  }, []);
  const backToInspect = useCallback(() => setState((s) => ({ ...s, screen: "inspect" })), []);

  const startNextRun = useCallback(() => {
    setState((s) => {
      const runIndex = s.runIndex + 1;
      return {
        ...s,
        screen: "inspect",
        round: 1,
        runIndex,
        roundOrder: makeOrder(runIndex, archetypes.length),
        flagged: {},
        phoneOpened: {},
        phoneVisible: false,
        phoneAnswered: null,
        bossApproval: 70,
        groupToxicity: 20,
        bossLog: [],
        facultyLog: [],
        bossUnread: 0,
        facultyUnread: 0,
        history: [],
        aft: null,
      };
    });
  }, [archetypes.length]);

  const openGuide = useCallback(() => setState((s) => ({ ...s, guideReturn: s.screen, screen: "guide" })), []);
  const closeGuide = useCallback(() => setState((s) => ({ ...s, screen: s.guideReturn || "inspect" })), []);

  // ---- derived render values ----
  const round = currentArchetype(state);
  const used = usedCount(state);

  const wordStyle = (f: boolean) =>
    f
      ? "cursor:pointer;padding:1px 5px;border-radius:2px;background:var(--color-accent-200);border-bottom:3px dashed var(--color-accent-700);font-weight:700"
      : "cursor:pointer;padding:1px 5px;border-radius:2px;border-bottom:3px dashed var(--color-neutral-400)";
  const pillStyle = (f: boolean) =>
    f
      ? "cursor:pointer;display:inline-flex;align-items:center;gap:6px;padding:6px 10px;border-radius:2px;background:var(--color-accent-100);border:1.5px solid var(--color-accent-700);color:var(--color-accent-900);font-size:12px;width:fit-content"
      : "cursor:pointer;display:inline-flex;align-items:center;gap:6px;padding:6px 10px;border-radius:2px;background:var(--color-neutral-100);border:1.5px dashed var(--color-neutral-400);font-size:12px;color:var(--color-neutral-700);width:fit-content";
  const imageStyle = (f: boolean) =>
    f
      ? "cursor:pointer;border-top:1.5px solid var(--color-accent-700);border-bottom:1.5px solid var(--color-accent-700);background:var(--color-accent-100)"
      : "cursor:pointer;border-top:1px solid var(--color-divider);border-bottom:1px solid var(--color-divider);background:var(--color-neutral-100)";

  const cr = {
    handle: round.handle,
    pre: round.pre,
    post: round.post,
    word: { label: round.word.label, style: wordStyle(!!state.flagged.word) },
    zone2: {
      show: round.zone2.kind !== "none",
      kindLabel: round.zone2.kind === "link" ? "Link" : DECOY_LABELS[round.zone2.kind as keyof typeof DECOY_LABELS] || "Posted",
      label: round.zone2.label,
      style: pillStyle(!!state.flagged.zone2),
    },
    image: {
      label: round.image.label,
      imageUrl: round.image.imageUrl ?? null,
      style: imageStyle(!!state.flagged.image),
      flagged: !!state.flagged.image,
    },
    decoy: { kindLabel: DECOY_LABELS[round.decoy.kind], label: round.decoy.label, style: pillStyle(!!state.flagged.decoy) },
  };

  const budgetSlots = [0, 1, 2].map((i) => ({ filled: i < used, empty: i >= used }));
  const canNote = used < 3;
  const groupColorNow = toxColor(state.groupToxicity);

  const guide = archetypes.map((a) => {
    const known = !!state.discovered[a.name];
    return {
      name: known ? a.name : "???",
      sub: known ? "runs on " + a.runsOn + " · \"" + a.tell + "\"" : "Not yet identified.",
      unknown: !known,
      initial: known ? a.name.charAt(0) : "?",
      bg: known ? CAT_COLORS[a.cat].c100 : "var(--color-neutral-200)",
      iconBg: known ? CAT_COLORS[a.cat].c500 : "var(--color-neutral-400)",
    };
  });

  let end: null | { kicker: string; title: string; titleColor: string; flavor: string; bestRuns: number } = null;
  if (state.screen === "end") {
    if (state.endType === "revolt")
      end = { kicker: "WORKPLACE FALLOUT", title: "The Team Chat froze you out.", titleColor: "var(--color-accent-700)", flavor: "Trust cratered before the week even wrapped.", bestRuns: state.bestRuns };
    else if (state.endType === "fired")
      end = { kicker: "LET GO", title: "Your manager let you go.", titleColor: "var(--color-neutral-800)", flavor: "Too many questions, not enough answers.", bestRuns: state.bestRuns };
    else
      end = { kicker: "RUN COMPLETE", title: "You kept your job.", titleColor: "var(--color-accent-2-700)", flavor: "Five rounds down, and both relationships still standing. Not bad.", bestRuns: state.bestRuns };
  }

  const qIdx = [(state.round - 1) % 5, state.round % 5, (state.round + 1) % 5];
  const phoneQuestionChoices = qIdx.map((i) => ({ text: QUESTION_BANK[i].q, idx: i }));

  return {
    state,
    round,
    cr,
    budgetSlots,
    canNote,
    groupColorNow,
    guide,
    guideTotal: archetypes.length,
    end,
    phoneQuestionChoices,
    actions: {
      startFirstRound,
      toggleZone,
      openPhone,
      closePhone,
      peekBoss,
      peekFaculty,
      toggleBossExpand,
      toggleFacultyExpand,
      answerPhone,
      decide,
      continueAftermath,
      startRoundFromHome,
      backToInspect,
      startNextRun,
      openGuide,
      closeGuide,
    },
  };
}

export type Engine = ReturnType<typeof useGameEngine>;
