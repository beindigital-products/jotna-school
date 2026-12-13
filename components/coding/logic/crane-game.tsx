"use client";

/**
 * « LA GRUE DU PORT » : le port de Dakar, des piles de caisses, une grue que
 * l'enfant programme avec des cartes (⬅ ➡ ⬇), des fonctions F1 à F3, des
 * drapeaux de couleur et, en CM2, une fonction qui s'appelle elle-même.
 *
 * - Toucher une carte de la palette : elle va dans la ligne active. Toucher
 *   une carte posée : elle s'en va. Toucher une ligne : elle devient active.
 * - Un drapeau armé (palette des drapeaux) se pose sur la prochaine carte
 *   ajoutée, ou sur une carte posée qu'on touche.
 * - ▶ joue le programme pas à pas, à une vitesse confortable ; le bouton
 *   bleu avance d'une carte ; ↺ remet le port au départ.
 * - L'image du but reste toujours visible.
 *
 * La logique (simuler, vérifier) vit dans `lib/coding/logic/crane.ts`.
 */

import { ArrowDown, ArrowLeft, ArrowRight, Flag, Play, RotateCcw, StepForward, Target } from "lucide-react";
import { useCallback, useEffect, useMemo, useRef, useState } from "react";
import type { PioConsigneKey } from "@/lib/coding/consignes";
import {
  CRANE_MAX_HEIGHT,
  cardAllowed,
  cardCount,
  changedColumns,
  craneLines,
  cranePalette,
  initialState,
  referencePrefix,
  runCrane,
  type CraneCard,
  type CraneChallenge,
  type CraneColor,
  type CraneFlag,
  type CraneFn,
  type CraneFrame,
  type CraneLineName,
  type CraneOp,
  type CraneProgram,
  type CraneRun,
  type CraneState,
} from "@/lib/coding/logic/crane";
import { buzz, playSfx } from "../audio";
import { ContinueButton, Frame, useLine, type GameProps } from "../mini-games";
import { CodeDock } from "../stage";

// ---------------------------------------------------------------------------
// Les couleurs et les cartes
// ---------------------------------------------------------------------------

const CRATE: Record<CraneColor, { face: string; edge: string; name: string }> = {
  r: { face: "#ef5350", edge: "#a32b28", name: "rouge" },
  b: { face: "#3f8fe8", edge: "#1f5aa6", name: "bleue" },
  y: { face: "#f7c531", edge: "#b8860b", name: "jaune" },
  g: { face: "#35b267", edge: "#1d7a42", name: "verte" },
};

const FLAG_FILL: Record<CraneFlag, string> = {
  r: CRATE.r.face,
  b: CRATE.b.face,
  y: CRATE.y.face,
  g: CRATE.g.face,
  empty: "#ffffff",
};

const FLAG_LABEL: Record<CraneFlag, string> = {
  r: "Drapeau rouge",
  b: "Drapeau bleu",
  y: "Drapeau jaune",
  g: "Drapeau vert",
  empty: "Drapeau blanc, pince vide",
};

const FN_TONE: Record<CraneFn, { bg: string; ring: string; text: string }> = {
  f1: { bg: "from-violet-400 to-violet-600", ring: "ring-violet-400", text: "text-violet-800" },
  f2: { bg: "from-teal-400 to-teal-600", ring: "ring-teal-400", text: "text-teal-800" },
  f3: { bg: "from-pink-400 to-pink-600", ring: "ring-pink-400", text: "text-pink-800" },
};

const OP_LABEL: Record<CraneOp, string> = {
  left: "Carte à gauche",
  right: "Carte à droite",
  down: "Carte descendre",
  f1: "Carte F1",
  f2: "Carte F2",
  f3: "Carte F3",
};

const LINE_LABEL: Record<CraneLineName, string> = {
  main: "Ligne principale",
  f1: "Ligne F1",
  f2: "Ligne F2",
  f3: "Ligne F3",
};

const isFn = (op: CraneOp): op is CraneFn => op === "f1" || op === "f2" || op === "f3";

/** La durée d'un pas, en ms, selon ce qu'il fait : on suit la grue des yeux. */
const STEP_MS = { move: 430, grab: 820, skip: 280, call: 300, stop: 600 } as const;

function CardFace({ op, flag, small = false }: { op: CraneOp; flag?: CraneFlag; small?: boolean }) {
  const icon = small ? "h-4 w-4" : "h-6 w-6";
  const fn = isFn(op) ? FN_TONE[op] : null;
  return (
    <span
      className={`relative flex size-full items-center justify-center overflow-hidden rounded-xl border-2 border-white font-display font-extrabold text-white shadow-[0_3px_0_#b8862f] ${
        fn ? `bg-gradient-to-b ${fn.bg}` : "bg-gradient-to-b from-amber-400 to-orange-500"
      } ${small ? "text-xs" : "text-base"}`}
    >
      {op === "left" && <ArrowLeft className={icon} strokeWidth={3.2} aria-hidden />}
      {op === "right" && <ArrowRight className={icon} strokeWidth={3.2} aria-hidden />}
      {op === "down" && <ArrowDown className={icon} strokeWidth={3.2} aria-hidden />}
      {fn && <span aria-hidden>{op.toUpperCase()}</span>}
      {flag && (
        <span
          data-flag={flag}
          aria-hidden
          className="absolute inset-x-0 bottom-0 flex h-[30%] items-center justify-center border-t-2 border-white/80"
          style={{ background: FLAG_FILL[flag] }}
        >
          <Flag className="h-2.5 w-2.5 text-slate-800" strokeWidth={3} />
        </span>
      )}
    </span>
  );
}

// ---------------------------------------------------------------------------
// Le port
// ---------------------------------------------------------------------------

function Crate({ color, size, className = "" }: { color: CraneColor; size: number; className?: string }) {
  const c = CRATE[color];
  return (
    <span
      data-crate={color}
      className={`block rounded-[5px] border-2 ${className}`}
      style={{
        width: size,
        height: size,
        borderColor: c.edge,
        background: `linear-gradient(135deg, transparent 46%, ${c.edge}66 47%, ${c.edge}66 53%, transparent 54%), linear-gradient(45deg, transparent 46%, ${c.edge}66 47%, ${c.edge}66 53%, transparent 54%), ${c.face}`,
        boxShadow: `inset 0 3px 0 rgba(255,255,255,0.35), inset 0 -3px 0 ${c.edge}55`,
      }}
    />
  );
}

interface View {
  state: CraneState;
  /** La pince est descendue (attraper ou poser). */
  down: boolean;
  /** La carte qui joue. */
  at: CraneFrame["at"] | null;
  /** La carte a été sautée (son drapeau ne tient pas). */
  skipped: boolean;
  /** La grue cogne (bord du port, pile trop haute). */
  bump: number;
  /** La colonne où une caisse vient d'être posée (elle rebondit). */
  landed: { col: number; nonce: number } | null;
}

function Yard({
  view,
  width,
  maxStack,
  glow,
}: {
  view: View;
  width: number;
  maxStack: number;
  glow: readonly number[];
}) {
  // Une haute pile rapetisse les caisses : le port tient sur un écran de téléphone.
  const size = Math.min(width <= 3 ? 44 : width === 4 ? 40 : 34, Math.floor(184 / Math.max(1, maxStack)));
  const rail = 20;
  const clawH = 12;
  const ground = 18;
  const height = rail + clawH + size + 14 + maxStack * size + ground;
  const groundTop = height - ground;
  const { state } = view;
  const h = state.stacks[state.pos].length;
  const clawBottom = view.down ? groundTop - (h + (state.held ? 1 : 0)) * size : rail + clawH + 4;
  const colPct = 100 / width;
  const x = `${(state.pos + 0.5) * colPct}%`;
  return (
    <div
      role="img"
      aria-label="Le port : les piles de caisses et la grue"
      data-yard
      data-pos={state.pos}
      data-held={state.held ?? ""}
      className="relative w-full overflow-hidden rounded-2xl border-[3px] border-white shadow-[0_3px_0_#b8862f]"
      style={{
        height,
        background: "linear-gradient(180deg, #bfe6ff 0%, #e8f6ff 55%, #fff4d6 100%)",
      }}
    >
      {/* La mer au fond, un bateau, le soleil */}
      <span aria-hidden className="absolute right-3 top-6 size-7 rounded-full bg-amber-300/90 shadow-[0_0_18px_#fcd34d]" />
      <span
        aria-hidden
        className="absolute inset-x-0 h-6"
        style={{ top: groundTop - 22, background: "linear-gradient(180deg,#5ab3e6,#2f86c4)", opacity: 0.55 }}
      />
      <span aria-hidden className="gk-motion absolute left-2 animate-[gk-bob_3s_ease-in-out_infinite] text-xl" style={{ top: groundTop - 36 }}>
        ⛵
      </span>

      {/* Le quai et ses emplacements */}
      <span aria-hidden className="absolute inset-x-0 bottom-0 bg-gradient-to-b from-stone-400 to-stone-600" style={{ height: ground }} />
      {state.stacks.map((stack, col) => (
        <div
          key={col}
          data-col={col}
          data-stack={stack.join("")}
          data-glow={glow.includes(col) || undefined}
          className={`absolute flex flex-col-reverse items-center ${glow.includes(col) ? "rounded-lg bg-amber-200/60 ring-4 ring-amber-400" : ""}`}
          style={{ left: `${col * colPct}%`, width: `${colPct}%`, bottom: ground, top: rail + clawH + 6 }}
        >
          <span aria-hidden className="absolute -bottom-1.5 h-1.5 w-[70%] rounded-full bg-stone-700/40" />
          {stack.map((color, i) => (
            <Crate
              key={`${i}-${color}-${view.landed?.col === col && i === stack.length - 1 ? view.landed.nonce : 0}`}
              color={color}
              size={size}
              className={view.landed?.col === col && i === stack.length - 1 ? "gk-motion animate-[crane-land_0.35s_ease-out]" : ""}
            />
          ))}
        </div>
      ))}

      {/* Le rail de la grue */}
      <span
        aria-hidden
        className="absolute inset-x-0 top-0"
        style={{
          height: rail - 6,
          background: "repeating-linear-gradient(135deg,#f5b700 0 10px,#2b2b2b 10px 20px)",
          borderBottom: "3px solid #7a5a00",
        }}
      />
      {/* Le chariot, le câble, la pince et sa caisse */}
      <div
        data-crane
        className={`absolute top-0 transition-[left] duration-300 ease-in-out ${view.bump ? "gk-motion animate-[gk-shake-soft_0.45s_ease-in-out]" : ""}`}
        key={`crane-${view.bump}`}
        style={{ left: x, width: 0, height: "100%" }}
      >
        <span aria-hidden className="absolute -left-5 top-0 h-[18px] w-10 rounded-md border-2 border-amber-900 bg-amber-500 shadow-[0_2px_0_#7a5a00]" />
        <span
          aria-hidden
          className="absolute -left-[1.5px] w-[3px] bg-slate-700 transition-[height] duration-300 ease-in-out"
          style={{ top: 16, height: clawBottom - clawH - 16 }}
        />
        <div
          className="absolute transition-[top] duration-300 ease-in-out"
          style={{ top: clawBottom - clawH, left: -size / 2 - 4, width: size + 8 }}
        >
          <span aria-hidden className="mx-auto block h-[6px] w-[70%] rounded-sm bg-slate-700" />
          <span aria-hidden className="flex justify-between px-0.5">
            <span className={`block h-[6px] w-[4px] rounded-b bg-slate-700 transition-transform ${state.held ? "" : "-rotate-12"}`} />
            <span className={`block h-[6px] w-[4px] rounded-b bg-slate-700 transition-transform ${state.held ? "" : "rotate-12"}`} />
          </span>
          {state.held && (
            <span className="-mt-[4px] flex justify-center" data-claw-crate={state.held}>
              <Crate color={state.held} size={size} />
            </span>
          )}
        </div>
      </div>
      <style>{`@keyframes crane-land{0%{transform:translateY(-6px) scale(1.04,0.96)}60%{transform:translateY(1px) scale(0.97,1.04)}100%{transform:translateY(0) scale(1)}}`}</style>
    </div>
  );
}

/** L'image du but : les mêmes piles, en petit. */
function GoalPicture({ goal, glow }: { goal: CraneChallenge["goal"]; glow: boolean }) {
  const max = Math.max(1, ...goal.map((s) => s.length));
  return (
    <div
      role="img"
      aria-label="L'image du but"
      data-goal
      className={`flex shrink-0 flex-col items-center gap-1 rounded-xl border-2 border-white bg-white/85 px-2 py-1.5 shadow-[0_2px_0_#b8862f] ${
        glow ? "ring-4 ring-amber-400 gk-motion animate-[gk-bob_1.2s_ease-in-out_infinite]" : ""
      }`}
    >
      <Target className="h-4 w-4 text-rose-500" strokeWidth={3} aria-hidden />
      <div className="flex items-end gap-1" style={{ height: max * 11 + 4 }}>
        {goal.map((stack, col) => (
          <div key={col} className="flex w-3 flex-col-reverse items-center border-b-2 border-stone-500">
            {stack.map((color, i) => (
              <Crate key={i} color={color} size={11} className="!rounded-[2px] !border" />
            ))}
          </div>
        ))}
      </div>
    </div>
  );
}

// ---------------------------------------------------------------------------
// Le jeu
// ---------------------------------------------------------------------------

type Lines = Record<CraneLineName, CraneCard[]>;

const toLines = (program: CraneProgram): Lines => ({
  main: [...program.main],
  f1: [...(program.f1 ?? [])],
  f2: [...(program.f2 ?? [])],
  f3: [...(program.f3 ?? [])],
});

const emptyLines = (): Lines => ({ main: [], f1: [], f2: [], f3: [] });

const OUTCOME_LINE: Record<Exclude<CraneRun["outcome"], "win">, PioConsigneKey> = {
  end: "crane.fin",
  wall: "crane.mur",
  tooHigh: "crane.haut",
  loop: "crane.tourne",
};

export function CraneGame({
  challenge,
  stage,
  index,
  total,
  title = "Code avec Pio",
  label = "Leçon",
  onDone,
  onExit,
}: GameProps<CraneChallenge>) {
  const lines = useMemo(() => craneLines(challenge), [challenge]);
  const palette = useMemo(() => cranePalette(challenge), [challenge]);
  const start = useMemo(() => initialState(challenge), [challenge]);
  const maxStack = useMemo(
    () => Math.min(CRANE_MAX_HEIGHT, challenge.stacks.reduce((sum, s) => sum + s.length, 0)),
    [challenge.stacks],
  );
  const par = useMemo(() => cardCount(challenge.reference), [challenge.reference]);

  const { line, say, hush, status, replay } = useLine(challenge.consigne, ["crane.boutons"]);
  const [program, setProgram] = useState<Lines>(emptyLines);
  const [active, setActive] = useState<CraneLineName>("main");
  const [armed, setArmed] = useState<CraneFlag | "none" | null>(null);
  const [view, setView] = useState<View>({ state: start, down: false, at: null, skipped: false, bump: 0, landed: null });
  const [running, setRunning] = useState(false);
  const [won, setWon] = useState(false);
  const [missed, setMissed] = useState(false);
  const [hints, setHints] = useState(0);
  const [celebration, setCelebration] = useState<number | null>(null);
  const attempts = useRef(0);
  const trace = useRef<CraneRun | null>(null);
  const cursor = useRef(0);
  const timers = useRef<ReturnType<typeof setTimeout>[]>([]);
  const autoplay = useRef(false);

  const clearTimers = useCallback(() => {
    timers.current.forEach(clearTimeout);
    timers.current = [];
  }, []);
  useEffect(() => clearTimers, [clearTimers]);
  const later = (ms: number, fn: () => void) => {
    timers.current.push(setTimeout(fn, ms));
  };

  /** Remet le port au départ (après une modification du programme, ou ↺). */
  const resetYard = useCallback(() => {
    clearTimers();
    trace.current = null;
    cursor.current = 0;
    autoplay.current = false;
    setRunning(false);
    setMissed(false);
    setView({ state: start, down: false, at: null, skipped: false, bump: 0, landed: null });
  }, [clearTimers, start]);

  const asProgram = (lines: Lines): CraneProgram => ({ main: lines.main, f1: lines.f1, f2: lines.f2, f3: lines.f3 });

  const conclude = (run: CraneRun) => {
    autoplay.current = false;
    setRunning(false);
    if (run.outcome === "win") {
      playSfx("reussite");
      buzz([20, 40, 20]);
      setWon(true);
      setCelebration((count) => (count ?? 0) + 1);
      setView((v) => ({ ...v, at: null }));
      const short = cardCount(asProgram(program)) <= par;
      say("crane.bravo", { then: [short ? "crane.bravo.court" : "crane.bravo.long", "bouton.vert"] });
      return;
    }
    attempts.current++;
    buzz(40);
    setMissed(true);
    say(OUTCOME_LINE[run.outcome]);
  };

  /** Joue le pas n° `i` de la trace, puis enchaîne si la grue est lancée. */
  const playFrame = (run: CraneRun, i: number) => {
    const frame = run.frames[i];
    cursor.current = i + 1;
    const next = () => {
      if (cursor.current >= run.frames.length) {
        conclude(run);
        return;
      }
      if (autoplay.current) playFrame(run, cursor.current);
      else setRunning(false);
    };
    const { action } = frame;
    switch (action.kind) {
      case "move":
        playSfx("pas");
        setView((v) => ({ ...v, state: frame.state, at: frame.at, skipped: false, down: false }));
        later(STEP_MS.move, next);
        return;
      case "pick":
      case "drop":
      case "grabNothing": {
        // La pince descend, attrape ou pose, puis remonte avec ou sans caisse.
        setView((v) => ({ ...v, at: frame.at, skipped: false, down: true }));
        later(320, () => {
          if (action.kind === "pick") playSfx("ramasse");
          if (action.kind === "drop") {
            playSfx("carte");
            buzz(10);
          }
          setView((v) => ({
            ...v,
            state: frame.state,
            landed: action.kind === "drop" ? { col: action.col, nonce: i + 1 } : v.landed,
          }));
        });
        later(470, () => setView((v) => ({ ...v, down: false })));
        later(STEP_MS.grab, next);
        return;
      }
      case "skip":
        setView((v) => ({ ...v, at: frame.at, skipped: true }));
        later(STEP_MS.skip, next);
        return;
      case "call":
        playSfx("bip");
        setView((v) => ({ ...v, at: frame.at, skipped: false }));
        later(STEP_MS.call, next);
        return;
      case "wall":
      case "tooHigh":
        buzz(30);
        setView((v) => ({ ...v, at: frame.at, skipped: false, bump: v.bump + 1, down: action.kind === "tooHigh" }));
        later(STEP_MS.stop, () => {
          setView((v) => ({ ...v, down: false }));
          next();
        });
        return;
    }
  };

  const ensureTrace = (): CraneRun | null => {
    if (trace.current) return trace.current;
    if (program.main.length === 0) {
      say("crane.vide");
      setActive("main");
      return null;
    }
    trace.current = runCrane(challenge, asProgram(program));
    cursor.current = 0;
    return trace.current;
  };

  /** Lance la grue (`auto`) ou la fait avancer d'une carte. */
  const go = (auto: boolean) => {
    if (won || running) return;
    if (missed) resetYard();
    const run = ensureTrace();
    if (!run) return;
    hush();
    if (auto) playSfx("lancer");
    if (run.frames.length === 0) {
      conclude(run);
      return;
    }
    autoplay.current = auto;
    setRunning(true);
    playFrame(run, cursor.current);
  };

  const restart = () => {
    if (won) return;
    resetYard();
    say("crane.recommence");
  };

  const edit = (change: (lines: Lines) => Lines) => {
    resetYard();
    setProgram((current) => change(current));
  };

  const addCard = (op: CraneOp) => {
    if (won || running) return;
    const room = active === "main" ? challenge.slots.main : challenge.slots[active] ?? 0;
    if (program[active].length >= room) {
      buzz(30);
      say("crane.plein");
      return;
    }
    if (!cardAllowed(challenge, active, op)) {
      buzz(30);
      say("crane.interdit");
      return;
    }
    const card: CraneCard = armed && armed !== "none" ? { op, flag: armed } : { op };
    playSfx("carte");
    buzz(8);
    edit((current) => ({ ...current, [active]: [...current[active], card] }));
    say(`crane.carte.${op}` as PioConsigneKey);
  };

  const touchPlaced = (lineName: CraneLineName, at: number) => {
    if (won || running) return;
    setActive(lineName);
    if (armed) {
      playSfx("bip");
      edit((current) => ({
        ...current,
        [lineName]: current[lineName].map((card, i) => (i === at ? (armed === "none" ? { op: card.op } : { op: card.op, flag: armed }) : card)),
      }));
      return;
    }
    hush();
    buzz(8);
    edit((current) => ({ ...current, [lineName]: current[lineName].filter((_, i) => i !== at) }));
  };

  const chooseLine = (lineName: CraneLineName) => {
    if (won || running) return;
    setActive(lineName);
    say(`crane.ligne.${lineName}` as PioConsigneKey);
  };

  const chooseFlag = (flag: CraneFlag | "none") => {
    if (won || running) return;
    if (armed === flag) {
      setArmed(null);
      hush();
      return;
    }
    setArmed(flag);
    say(flag === "none" ? "crane.drapeau.aucun" : (`crane.drapeau.${flag}` as PioConsigneKey), { then: ["crane.drapeau.pose"] });
  };

  // L'aide monte d'un cran : le but dit autrement, puis ce qui brille, puis
  // Pio pose les cartes de sa solution, une de plus à chaque appui.
  const hint = () => {
    if (won) return;
    const level = hints + 1;
    setHints(level);
    if (level === 1) {
      say(challenge.help);
      return;
    }
    if (level === 2) {
      say("crane.aide.regarde");
      return;
    }
    const k = level - 2;
    const shown = toLines(referencePrefix(challenge.reference, k));
    resetYard();
    setProgram(shown);
    let filled: CraneLineName = "main";
    for (const name of lines) if (shown[name].length > 0) filled = name;
    setActive(filled);
    setArmed(null);
    say("crane.aide.carte");
  };

  const glowCols = useMemo(() => (hints >= 2 && !won ? changedColumns(challenge) : []), [challenge, hints, won]);
  const totalCards = cardCount(asProgram(program));

  return (
    <Frame
      id={challenge.id}
      kind="crane"
      title={title}
      label={label}
      index={index}
      total={total}
      line={line.shown}
      status={status}
      replay={replay}
      pio={won ? "cheer" : missed ? "encourage" : running ? "think" : "ask"}
      stage={stage}
      mood={won ? "joie" : missed ? "curieux" : "idle"}
      won={won}
      celebration={celebration}
      onExit={onExit}
      onHint={hint}
    >
      <div className="flex flex-col gap-2.5" data-crane-game data-outcome={won ? "win" : missed ? "miss" : running ? "running" : "edit"}>
        <div className="flex items-start gap-2">
          <div className="min-w-0 flex-1">
            <Yard view={view} width={challenge.stacks.length} maxStack={maxStack} glow={glowCols} />
          </div>
          <GoalPicture goal={challenge.goal} glow={hints >= 2 && !won} />
        </div>

        <div role="group" aria-label="Ton programme" className="flex flex-col gap-1.5">
          {lines.map((name) => {
            const room = name === "main" ? challenge.slots.main : challenge.slots[name as CraneFn] ?? 0;
            const cards = program[name];
            const isActive = active === name && !won;
            const tone = name === "main" ? null : FN_TONE[name as CraneFn];
            return (
              <div
                key={name}
                data-line={name}
                data-active={isActive || undefined}
                className={`flex items-center gap-1.5 rounded-2xl border-2 p-1 transition-colors ${
                  isActive ? "border-amber-400 bg-amber-100/90 shadow-[0_0_0_3px_rgba(251,191,36,0.35)]" : "border-white/70 bg-white/60"
                }`}
              >
                <button
                  type="button"
                  onClick={() => chooseLine(name)}
                  aria-label={LINE_LABEL[name]}
                  aria-pressed={isActive}
                  className={`gk-focus flex h-11 w-11 shrink-0 items-center justify-center rounded-xl border-2 border-white font-display text-sm font-extrabold text-white shadow-[0_3px_0_#b8862f] ${
                    tone ? `bg-gradient-to-b ${tone.bg}` : "bg-gradient-to-b from-emerald-400 to-emerald-600"
                  }`}
                >
                  {name === "main" ? <Play className="h-5 w-5 fill-white" aria-hidden /> : name.toUpperCase()}
                </button>
                <div className="flex min-w-0 flex-1 flex-wrap gap-1">
                  {Array.from({ length: room }, (_, i) => {
                    const card = cards[i];
                    const runningHere = view.at?.line === name && view.at.index === i;
                    if (!card) {
                      return (
                        <button
                          key={i}
                          type="button"
                          onClick={() => chooseLine(name)}
                          aria-label={`Case vide, ${LINE_LABEL[name]}`}
                          data-slot="empty"
                          className="gk-focus size-11 rounded-xl border-2 border-dashed border-amber-700/30 bg-white/50"
                        />
                      );
                    }
                    return (
                      <button
                        key={i}
                        type="button"
                        onClick={() => touchPlaced(name, i)}
                        aria-label={`${OP_LABEL[card.op]}${card.flag ? `, ${FLAG_LABEL[card.flag].toLowerCase()}` : ""}, posée`}
                        data-slot={card.op}
                        data-running={runningHere || undefined}
                        className={`gk-focus size-11 rounded-xl transition-transform ${
                          runningHere ? `-translate-y-1 scale-110 ring-4 ${view.skipped ? "opacity-40 ring-slate-300" : "ring-amber-400"}` : ""
                        }`}
                      >
                        <CardFace op={card.op} flag={card.flag} />
                      </button>
                    );
                  })}
                </div>
              </div>
            );
          })}
        </div>
      </div>

      {won ? (
        <ContinueButton onPress={() => onDone({ attempts: attempts.current, hints, blocks: totalCards, par, proof: asProgram(program) })} />
      ) : (
        <CodeDock>
          <div className="flex flex-col gap-2 rounded-2xl border-2 border-white bg-gradient-to-b from-[#fff8e6] to-[#ffeec2] p-2 shadow-[0_3px_0_#b8862f]">
            <div role="group" aria-label="Les cartes" className="flex flex-wrap justify-center gap-1.5">
              {palette.map((op) => (
                <button
                  key={op}
                  type="button"
                  onClick={() => addCard(op)}
                  disabled={running}
                  aria-label={OP_LABEL[op]}
                  data-palette={op}
                  className="gk-focus size-12 rounded-xl transition-transform active:translate-y-0.5 disabled:opacity-60"
                >
                  <CardFace op={op} flag={armed && armed !== "none" ? armed : undefined} />
                </button>
              ))}
            </div>
            {challenge.flags.length > 0 && (
              <div role="group" aria-label="Les drapeaux" className="flex flex-wrap items-center justify-center gap-1.5">
                {[...challenge.flags, "none" as const].map((flag) => (
                  <button
                    key={flag}
                    type="button"
                    onClick={() => chooseFlag(flag)}
                    disabled={running}
                    aria-label={flag === "none" ? "Sans drapeau" : FLAG_LABEL[flag]}
                    aria-pressed={armed === flag}
                    data-flag-chip={flag}
                    className={`gk-focus flex size-11 items-center justify-center rounded-full border-[3px] shadow-[0_3px_0_#b8862f] transition-transform ${
                      armed === flag ? "-translate-y-1 border-amber-500 ring-4 ring-amber-300" : "border-white"
                    }`}
                    style={{ background: flag === "none" ? "#f5f5f4" : FLAG_FILL[flag] }}
                  >
                    {flag === "none" ? (
                      <span aria-hidden className="relative block">
                        <Flag className="h-5 w-5 text-stone-400" strokeWidth={2.5} />
                        <span className="absolute left-1/2 top-1/2 h-[3px] w-7 -translate-x-1/2 -translate-y-1/2 -rotate-45 rounded bg-rose-500" />
                      </span>
                    ) : (
                      <Flag className="h-5 w-5 text-slate-800" strokeWidth={2.5} aria-hidden />
                    )}
                  </button>
                ))}
              </div>
            )}
            <div className="flex items-center justify-center gap-3">
              <button
                type="button"
                onClick={restart}
                aria-label="Recommencer"
                data-control="reset"
                className="gk-focus flex size-12 items-center justify-center rounded-full border-[3px] border-white bg-gradient-to-b from-orange-300 to-orange-500 text-white shadow-[0_3px_0_#b8862f]"
              >
                <RotateCcw className="h-6 w-6" strokeWidth={3} aria-hidden />
              </button>
              <button
                type="button"
                onClick={() => go(false)}
                disabled={running}
                aria-label="Pas à pas"
                data-control="step"
                className="gk-focus flex size-12 items-center justify-center rounded-full border-[3px] border-white bg-gradient-to-b from-sky-400 to-sky-600 text-white shadow-[0_3px_0_#b8862f] disabled:opacity-60"
              >
                <StepForward className="h-6 w-6" strokeWidth={3} aria-hidden />
              </button>
              <button
                type="button"
                onClick={() => go(true)}
                disabled={running}
                aria-label="Lancer la grue"
                data-control="play"
                className="gk-focus flex h-14 w-20 items-center justify-center rounded-full border-[3px] border-white bg-gradient-to-b from-emerald-400 to-emerald-600 text-white shadow-[0_4px_0_#1d7a42] disabled:opacity-60"
              >
                <Play className="h-8 w-8 fill-white" strokeWidth={2.5} aria-hidden />
              </button>
            </div>
          </div>
        </CodeDock>
      )}
    </Frame>
  );
}
