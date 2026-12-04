"use client";

/**
 * UN DÉFI : LA GRILLE, LES CARTES, ET PIO QUI PARLE.
 *
 * DEUX FAÇONS DE JOUER (`Challenge.mode`) :
 * - `direct` : chaque flèche touchée fait avancer Bitou tout de suite. C'est la
 *   toute première rencontre avec le robot (leçons 1 et 2).
 * - `program` : l'enfant pose ses cartes, PUIS lance. Bitou les exécute une à
 *   une, la carte en cours s'allume. C'est l'idée centrale du niveau 1.
 *
 * LE VERDICT VIENT DU MOTEUR (`lib/coding/engine.ts`), jamais de l'écran :
 * l'écran ne fait qu'animer les pas que le moteur a calculés.
 *
 * TOUT CE QUE PIO DIT EST DIT À VOIX HAUTE (`useSpoken`) : l'énoncé à
 * l'arrivée, puis chaque retour. Aucune phrase ne dit « faux » : Bitou se
 * cogne, et on change une flèche.
 *
 * L'AIDE MONTE D'UN CRAN à chaque demande : Pio montre la pile, puis pose la
 * première carte, puis joue toute la solution avant de rendre la main.
 */

import { motion } from "framer-motion";
import { Reward } from "@/components/student/game-kit/reward";
import { useCallback, useEffect, useMemo, useRef, useState } from "react";
import {
  BOLT_SRC,
  PILE_SRC,
  STONE_SRC,
  type BitouPose,
  type BitouStage,
} from "@/lib/coding/assets";
import { bravoKey, type PioConsigneKey } from "@/lib/coding/consignes";
import type { Challenge, Tool } from "@/lib/coding/curriculum";
import {
  boltsOf,
  goalOf,
  runProgram,
  startOf,
  stonesOf,
  type Block,
  type Cell,
  type RunResult,
} from "@/lib/coding/engine";
import { buzz, playSfx, useSpoken } from "./audio";
import { Bitou, BulbIcon, CloseIcon, Coach, RoundButton, Segments } from "./parts";

export interface ChallengeRun {
  /** Le nombre de lancers (ou de chocs, en contrôle direct). */
  attempts: number;
  /** Le nombre d'aides demandées. */
  hints: number;
}

const TOOLS: Record<Tool, { label: string; bg: string; depth: string; turn: number }> = {
  up: { label: "Flèche vers le haut", bg: "#0369a1", depth: "#0c4a6e", turn: 0 },
  right: { label: "Flèche vers la droite", bg: "#15803d", depth: "#14532d", turn: 90 },
  down: { label: "Flèche vers le bas", bg: "#be185d", depth: "#831843", turn: 180 },
  left: { label: "Flèche vers la gauche", bg: "#b45309", depth: "#78350f", turn: 270 },
  pick: { label: "Carte ramasse", bg: "#7e22ce", depth: "#581c87", turn: 0 },
};

const toBlock = (tool: Tool): Block =>
  tool === "pick" ? { kind: "pick" } : { kind: "move", dir: tool };

const toTool = (block: Block): Tool =>
  block.kind === "move" ? block.dir : "pick";

const cellKey = (cell: Cell) => `${cell.row},${cell.col}`;

/** En contrôle direct, Bitou peut se promener : on ne compte pas ses pas. */
const DIRECT_MOVES_MAX = 60;

function ToolGlyph({ tool, className = "size-7" }: { tool: Tool; className?: string }) {
  if (tool === "pick") {
    return (
      <svg viewBox="0 0 24 24" className={className} fill="none" stroke="#fff" strokeWidth={3} strokeLinecap="round" strokeLinejoin="round" aria-hidden>
        <path d="M12 4v11M7 10l5 5 5-5M5 20h14" />
      </svg>
    );
  }
  return (
    <svg viewBox="0 0 24 24" className={className} aria-hidden style={{ transform: `rotate(${TOOLS[tool].turn}deg)` }}>
      <path d="M12 19V5M5 12l7-7 7 7" fill="none" stroke="#fff" strokeWidth={3.5} strokeLinecap="round" strokeLinejoin="round" />
    </svg>
  );
}

type Phase = "edit" | "running" | "stepping" | "won";

interface View {
  pos: Cell;
  picked: readonly string[];
}

export function ChallengePlayer({
  challenge,
  stage,
  index,
  total,
  onDone,
  onExit,
  stepMs = 480,
}: {
  challenge: Challenge;
  stage: BitouStage;
  index: number;
  total: number;
  onDone: (run: ChallengeRun) => void;
  onExit: () => void;
  stepMs?: number;
}) {
  const { level, mode } = challenge;
  const start = useMemo(() => startOf(level), [level]);
  const goal = useMemo(() => goalOf(level), [level]);
  const stones = useMemo(() => new Set(stonesOf(level).map(cellKey)), [level]);
  const bolts = useMemo(() => boltsOf(level).map(cellKey), [level]);
  const maxCards = mode === "direct" ? DIRECT_MOVES_MAX : level.maxBlocks;

  const [program, setProgram] = useState<readonly Block[]>(challenge.prefill ?? []);
  const [view, setView] = useState<View>({ pos: start, picked: [] });
  const [phase, setPhase] = useState<Phase>("edit");
  const [active, setActive] = useState<number | null>(null);
  const [line, setLine] = useState<{ key: PioConsigneKey; nonce: number }>({
    key: challenge.consigne,
    nonce: 0,
  });
  const [pose, setPose] = useState<BitouPose>("idle");
  const [bumping, setBumping] = useState(false);
  const [hints, setHints] = useState(0);
  const [hintTool, setHintTool] = useState<Tool | null>(null);
  // Une carte enlevée au milieu laisse un trou : la prochaine carte posée le
  // comble. C'est ce qui permet de CHANGER une carte fausse sans tout refaire.
  const [gap, setGap] = useState<number | null>(null);
  // Chaque réussite fait jaillir l'éclat du jeu (anneau, étoiles, pièces,
  // confettis), le même que pour une bonne réponse dans les exercices.
  const [celebration, setCelebration] = useState<number | null>(null);

  const attempts = useRef(0);
  const cursor = useRef<{ result: RunResult; next: number } | null>(null);
  const timers = useRef<ReturnType<typeof setTimeout>[]>([]);

  const spoken = useSpoken(line.key, line.nonce, phase === "won" ? "bouton.vert" : null);

  const later = useCallback((fn: () => void, ms: number) => {
    timers.current.push(setTimeout(fn, ms));
  }, []);

  useEffect(
    () => () => {
      timers.current.forEach(clearTimeout);
    },
    [],
  );

  const speak = useCallback((key: PioConsigneKey) => {
    setLine((current) => ({ key, nonce: current.nonce + 1 }));
  }, []);

  const resetView = useCallback(() => {
    setView({ pos: start, picked: [] });
    setActive(null);
    setBumping(false);
    cursor.current = null;
  }, [start]);

  const win = useCallback(() => {
    setPhase("won");
    setCelebration((count) => (count ?? 0) + 1);
    setActive(null);
    setPose("joie");
    playSfx("reussite");
    buzz([12, 40, 12]);
    speak(bravoKey(index));
  }, [index, speak]);

  /** Montre un pas du moteur : où est Bitou, ce qu'il a ramassé, le bruit. */
  const showStep = useCallback(
    (result: RunResult, rank: number) => {
      const step = result.steps[rank];
      const picked = result.steps
        .slice(0, rank + 1)
        .filter((done) => done.kind === "pick")
        .map((done) => cellKey(done.pos));
      setActive(step.index);
      setView({ pos: step.pos, picked });
      if (step.kind === "bump") {
        setBumping(true);
        setPose("curieux");
        buzz(40);
      } else {
        playSfx(step.kind === "pick" ? "ramasse" : "pas");
      }
    },
    [],
  );

  /** La fin d'un programme : gagné, ou on rend la main avec le bon mot. */
  const finish = useCallback(
    (result: RunResult, demo: boolean) => {
      cursor.current = null;
      if (result.outcome === "success" && !demo) {
        win();
        return;
      }
      if (!demo) {
        speak(
          result.outcome === "bump"
            ? "retour.choc"
            : result.bolts < result.boltsTotal
              ? "retour.boulons"
              : "retour.court",
        );
      }
      later(() => {
        resetView();
        setPose("idle");
        setPhase("edit");
        if (demo) setProgram(challenge.prefill ?? []);
      }, demo ? stepMs * 2 : Math.max(900, stepMs * 2));
    },
    [challenge.prefill, later, resetView, speak, stepMs, win],
  );

  const launch = useCallback(
    (cards: readonly Block[], demo = false) => {
      if (cards.length === 0) {
        speak(challenge.consigne);
        return;
      }
      const result = runProgram(level, cards);
      if (!demo) {
        attempts.current++;
        speak("retour.lance");
      }
      setPhase("running");
      setPose("idle");
      setHintTool(null);
      setGap(null);
      resetView();
      playSfx("lancer");
      result.steps.forEach((_, rank) => {
        later(() => showStep(result, rank), stepMs * (rank + 1));
      });
      later(() => finish(result, demo), stepMs * (result.steps.length + 1));
    },
    [challenge.consigne, finish, later, level, resetView, showStep, speak, stepMs],
  );

  /** « Pas à pas » : un appui, une carte. Pour chercher l'erreur d'un programme. */
  const stepOnce = useCallback(() => {
    if (program.length === 0) return;
    // Le dernier pas est joué : on attend le verdict, sans le doubler.
    if (cursor.current && cursor.current.next >= cursor.current.result.steps.length) return;
    if (!cursor.current) {
      attempts.current++;
      resetView();
      setGap(null);
      cursor.current = { result: runProgram(level, program), next: 0 };
      setPhase("stepping");
      setPose("idle");
    }
    const run = cursor.current;
    if (!run) return;
    if (run.next < run.result.steps.length) {
      showStep(run.result, run.next);
      run.next++;
    }
    if (run.next >= run.result.steps.length) {
      const result = run.result;
      later(() => finish(result, false), stepMs);
    }
  }, [finish, later, level, program, resetView, showStep, stepMs]);

  const press = useCallback(
    (tool: Tool) => {
      if (phase !== "edit") return;
      setHintTool(null);
      buzz(8);
      if (mode === "program") {
        if (program.length >= maxCards) {
          speak("retour.plein");
          return;
        }
        playSfx("carte");
        const at = gap ?? program.length;
        setProgram([...program.slice(0, at), toBlock(tool), ...program.slice(at)]);
        setGap(null);
        return;
      }
      // Contrôle direct : la flèche part tout de suite dans le moteur.
      if (program.length >= maxCards) {
        // Bitou s'est beaucoup promené : on repart du départ, sans gronder.
        setProgram([]);
        resetView();
        speak(challenge.consigne);
        return;
      }
      const next = [...program, toBlock(tool)];
      const result = runProgram(level, next);
      const rank = result.steps.length - 1;
      if (result.steps[rank].kind === "bump") {
        attempts.current++;
        showStep(result, rank);
        speak("retour.choc");
        later(() => {
          setBumping(false);
          // Une réussite arrivée entre-temps garde sa pose de joie.
          setPose((current) => (current === "curieux" ? "idle" : current));
          setActive(null);
        }, 500);
        return;
      }
      setProgram(next);
      showStep(result, rank);
      setActive(null);
      if (result.outcome === "success") {
        attempts.current++;
        win();
      }
    },
    [challenge.consigne, gap, later, level, maxCards, mode, phase, program, resetView, showStep, speak, win],
  );

  const removeCard = useCallback(
    (rank: number) => {
      if (phase !== "edit" || mode !== "program") return;
      playSfx("carte");
      setProgram(program.filter((_, at) => at !== rank));
      setGap(rank < program.length - 1 ? rank : null);
    },
    [mode, phase, program],
  );

  const hint = useCallback(() => {
    if (phase !== "edit") return;
    const level2 = hints + 1;
    setHints(level2);
    if (level2 === 1) {
      speak("aide.1");
      return;
    }
    resetView();
    setGap(null);
    if (level2 === 2) {
      speak("aide.2");
      if (mode === "program") setProgram([challenge.solution[0]]);
      else {
        setProgram([]);
        setHintTool(toTool(challenge.solution[0]));
      }
      return;
    }
    speak("aide.3");
    if (mode === "program") setProgram(challenge.solution);
    else setProgram([]);
    launch(challenge.solution, true);
  }, [challenge.solution, hints, launch, mode, phase, resetView, speak]);

  const cols = level.rows[0].length;
  const cells = level.rows.flatMap((_, row) =>
    Array.from({ length: cols }, (_, col) => ({ row, col })),
  );
  const editing = phase === "edit";
  const slotCols = Math.min(maxCards, maxCards > 8 ? 5 : maxCards);
  const slots: { block: Block | null; rank: number | null; hole: boolean }[] = [];
  program.forEach((block, rank) => {
    if (gap === rank) slots.push({ block: null, rank: null, hole: true });
    slots.push({ block, rank, hole: false });
  });
  while (slots.length < maxCards) slots.push({ block: null, rank: null, hole: false });

  return (
    <div className="flex min-h-dvh flex-col gap-3 p-4" data-challenge={level.id} data-phase={phase}>
      <div className="flex items-center gap-2.5">
        <RoundButton label="Quitter la leçon" onPress={onExit}>
          <CloseIcon />
        </RoundButton>
        <Segments total={total} current={index} />
        <RoundButton label="Demander de l'aide à Pio" onPress={hint} className="text-amber-700">
          <BulbIcon />
        </RoundButton>
      </div>

      <Coach
        line={line.key}
        status={spoken.status}
        onReplay={spoken.replay}
        pio={phase === "won" ? "cheer" : bumping ? "encourage" : "idle"}
      />

      <div
        role="group"
        aria-label={`Grille de ${level.rows.length} sur ${cols} cases`}
        className="relative mx-auto grid aspect-square w-[min(300px,100%)] gap-1.5 rounded-3xl border-4 border-white bg-savanna-sand-deep p-2 shadow-[0_10px_20px_-10px_rgba(0,0,0,0.5)]"
        style={{ gridTemplateColumns: `repeat(${cols}, minmax(0, 1fr))` }}
      >
        {cells.map((cell) => {
          const id = cellKey(cell);
          const here = view.pos.row === cell.row && view.pos.col === cell.col;
          const isGoal = goal.row === cell.row && goal.col === cell.col;
          return (
            <div
              key={id}
              data-cell={id}
              className="relative flex aspect-square items-center justify-center rounded-xl bg-[#fde9a8]"
            >
              {stones.has(id) && (
                // eslint-disable-next-line @next/next/no-img-element
                <img src={STONE_SRC} alt="La pierre" className="size-[78%] rounded-lg" />
              )}
              {bolts.includes(id) && !view.picked.includes(id) && (
                // eslint-disable-next-line @next/next/no-img-element
                <img src={BOLT_SRC} alt="Un boulon" className="size-[70%] rounded-lg" />
              )}
              {isGoal && !(here && phase === "won") && (
                // eslint-disable-next-line @next/next/no-img-element
                <img
                  src={PILE_SRC}
                  alt="La pile"
                  className={`size-[74%] rounded-lg ${hints > 0 && editing ? "gk-motion animate-[gk-pop_0.9s_ease-in-out_infinite]" : ""}`}
                />
              )}
              {here && (
                <motion.div
                  layoutId={`bitou-${level.id}`}
                  transition={{ type: "spring", stiffness: 420, damping: 30 }}
                  className={`absolute inset-0 z-10 flex items-end justify-center ${bumping ? "gk-motion animate-[gk-shake-soft_0.45s_ease-in-out]" : ""}`}
                  data-testid="bitou-cell"
                >
                  <Bitou stage={stage} pose={pose} className="h-[112%]" />
                </motion.div>
              )}
            </div>
          );
        })}
        <Reward fire={celebration} className="z-20" />
      </div>

      {phase === "won" ? (
        <div className="mt-auto flex flex-col gap-3 rounded-[1.75rem] border-4 border-lime-300 bg-gradient-to-b from-lime-100 to-green-200 p-4">
          <button
            type="button"
            onClick={() => onDone({ attempts: attempts.current, hints })}
            className="btn-chunky gk-focus flex h-14 items-center justify-center gap-2 rounded-2xl bg-gradient-to-b from-lime-400 to-green-600 font-display text-xl font-extrabold text-white"
            style={{ "--btn-depth": "#166534" } as React.CSSProperties}
          >
            Continuer
            <svg viewBox="0 0 24 24" className="size-6" fill="none" stroke="currentColor" strokeWidth={3} strokeLinecap="round" strokeLinejoin="round" aria-hidden>
              <path d="M5 12h14M13 6l6 6-6 6" />
            </svg>
          </button>
        </div>
      ) : (
        <div className="mt-auto flex flex-col gap-3">
          {mode === "program" && (
            <div
              role="group"
              aria-label="Mon programme"
              className="grid gap-1.5 rounded-[1.25rem] border-2 border-amber-200 bg-[#fff8e6] p-2.5"
              style={{ gridTemplateColumns: `repeat(${slotCols}, minmax(0, 1fr))` }}
            >
              {slots.map(({ block, rank, hole }, at) => {
                if (!block || rank === null) {
                  return (
                    <div
                      key={`slot-${at}`}
                      data-hole={hole}
                      className={`h-12 rounded-xl border-2 border-dashed ${hole ? "gk-motion animate-[gk-pop_0.9s_ease-in-out_infinite] border-savanna-sun bg-savanna-sun/25" : "border-[#d6a94a]"}`}
                    />
                  );
                }
                const tool = toTool(block);
                return (
                  <button
                    key={rank}
                    type="button"
                    disabled={!editing}
                    onClick={() => removeCard(rank)}
                    aria-label={`${TOOLS[tool].label}, carte ${rank + 1}. Toucher pour l'enlever`}
                    data-active={active === rank}
                    className={`gk-focus flex h-12 items-center justify-center rounded-xl transition-transform ${active === rank ? "scale-110 ring-4 ring-savanna-sun" : ""}`}
                    style={{ background: TOOLS[tool].bg }}
                  >
                    <ToolGlyph tool={tool} className="size-6" />
                  </button>
                );
              })}
            </div>
          )}

          <div
            className="grid gap-2"
            style={{ gridTemplateColumns: `repeat(${challenge.tools.length + (mode === "program" ? 1 : 0)}, minmax(0, 1fr))` }}
          >
            {challenge.tools.map((tool) => (
              <button
                key={tool}
                type="button"
                disabled={!editing}
                onClick={() => press(tool)}
                aria-label={TOOLS[tool].label}
                className={`btn-chunky gk-focus flex h-[60px] items-center justify-center rounded-2xl disabled:opacity-60 ${hintTool === tool ? "gk-motion animate-[gk-pop_0.9s_ease-in-out_infinite] ring-4 ring-savanna-sun" : ""}`}
                style={{ background: TOOLS[tool].bg, "--btn-depth": TOOLS[tool].depth } as React.CSSProperties}
              >
                <ToolGlyph tool={tool} className="size-8" />
              </button>
            ))}
            {mode === "program" && (
              <button
                type="button"
                disabled={!editing || program.length === 0}
                onClick={() => removeCard(program.length - 1)}
                aria-label="Enlever la dernière carte"
                className="btn-chunky gk-focus flex h-[60px] items-center justify-center rounded-2xl bg-white text-amber-900 disabled:opacity-60"
                style={{ "--btn-depth": "#d6c39a" } as React.CSSProperties}
              >
                <svg viewBox="0 0 24 24" className="size-7" fill="none" stroke="currentColor" strokeWidth={2.6} strokeLinecap="round" strokeLinejoin="round" aria-hidden>
                  <path d="M9 5H21v14H9l-6-7z" />
                  <path d="M12 9l5 6M17 9l-5 6" />
                </svg>
              </button>
            )}
          </div>

          {mode === "program" && (
            <div className="flex gap-2.5">
              {challenge.prefill && (
                <button
                  type="button"
                  disabled={phase === "running" || program.length === 0}
                  onClick={stepOnce}
                  className="btn-chunky gk-focus flex h-16 flex-1 items-center justify-center gap-2 rounded-[1.25rem] bg-white font-display text-base font-extrabold text-amber-900 disabled:opacity-60"
                  style={{ "--btn-depth": "#d6c39a" } as React.CSSProperties}
                >
                  <svg viewBox="0 0 24 24" className="size-5" fill="none" stroke="currentColor" strokeWidth={2.8} strokeLinecap="round" strokeLinejoin="round" aria-hidden>
                    <path d="M6 5v14l9-7zM19 5v14" />
                  </svg>
                  Pas à pas
                </button>
              )}
              <button
                type="button"
                disabled={!editing}
                onClick={() => launch(program)}
                aria-label="Lancer le programme"
                className="btn-chunky gk-focus flex h-16 flex-[2] items-center justify-center rounded-[1.25rem] bg-gradient-to-b from-lime-400 to-green-600 disabled:opacity-60"
                style={{ "--btn-depth": "#166534" } as React.CSSProperties}
              >
                <svg viewBox="0 0 24 24" className="size-9" aria-hidden>
                  <path d="M7 4.5v15l13-7.5z" fill="#fff" stroke="#fff" strokeWidth={2} strokeLinejoin="round" />
                </svg>
              </button>
            </div>
          )}
        </div>
      )}
    </div>
  );
}
