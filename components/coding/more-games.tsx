"use client";

/**
 * LES DÉFIS DU FLEUVE (niveau 3) : PRÉDIRE ET RÉAGIR.
 *
 * - « Où va-t-il arriver ? » (`PredictGame`) : lire un programme, toucher la
 *   case d'arrivée, puis regarder Bitou le jouer. Lire du code avant d'en écrire.
 * - « Quand je touche… » (`EventGame`) : donner à chaque personnage sa
 *   réaction, puis le toucher pour la voir. Le premier événement. Sans but
 *   (`goal` absent), c'est la scène libre du projet.
 *
 * Même coque que les autres défis (`Frame` : la planche, le grand Pio, la
 * carte crème, le socle, Bitou dans la savane) et mêmes règles : tout est dit,
 * rien ne dit « faux ».
 */

import { ArrowBigUp, Check, Delete, Music, Play, RotateCw, Waves, type LucideIcon } from "lucide-react";
import { useEffect, useMemo, useRef, useState } from "react";
import { ActionButton3D, Tile3D } from "@/components/student/game-kit";
import { COUNTRY_OBSTACLE, type SfxName } from "@/lib/coding/assets";
import { consigneText, type PioConsigneKey } from "@/lib/coding/consignes";
import type { CatchChallenge, DuoChallenge, EventChallenge, PredictChallenge, Reaction } from "@/lib/coding/curriculum";
import { countBlocks, runProgram, startOf, type Block, type Cell, type Dir, type RunResult } from "@/lib/coding/engine";
import { duoLevel, predictRun } from "@/lib/coding/games";
import { toBlock, toolLabel, toolOf } from "@/lib/coding/tools";
import { buzz, playNote, playSfx } from "./audio";
import { ContinueButton, DOCK_TILE, Frame, useLine, type GameProps } from "./mini-games";
import { Bitou } from "./parts";
import { ToolGlyph, ToolKey } from "./program-editor";
import { CodeDock, useBoardFit } from "./stage";

const same = (a: Cell | null, b: Cell | null) => !!a && !!b && a.row === b.row && a.col === b.col;

// ---------------------------------------------------------------------------
// Où va-t-il arriver ?
// ---------------------------------------------------------------------------

export function PredictGame({
  challenge,
  stage,
  index,
  total,
  title = "Code avec Pio",
  label = "Leçon",
  onDone,
  onExit,
  country = 3,
  stepMs = 520,
}: GameProps<PredictChallenge> & { country?: number; stepMs?: number }) {
  const level = useMemo(() => ({ id: challenge.id, rows: challenge.rows, maxBlocks: 99 }), [challenge.id, challenge.rows]);
  const start = useMemo(() => startOf(level), [level]);
  const startHeading: Dir = challenge.heading ?? "right";
  const run = useMemo(
    () => predictRun(challenge.rows, challenge.program, challenge.heading),
    [challenge.heading, challenge.program, challenge.rows],
  );
  const obstacle = COUNTRY_OBSTACLE[country] ?? COUNTRY_OBSTACLE[1];
  const board = useRef<HTMLDivElement>(null);
  const fit = useBoardFit(board, challenge.id);
  const { line, say, status, replay } = useLine(challenge.consigne);
  const [phase, setPhase] = useState<"pick" | "run" | "won">("pick");
  const [guess, setGuess] = useState<Cell | null>(null);
  const [view, setView] = useState<{ pos: Cell; heading: Dir; active: number | null }>({
    pos: start,
    heading: startHeading,
    active: null,
  });
  const [wrong, setWrong] = useState(false);
  const [hints, setHints] = useState(0);
  const [celebration, setCelebration] = useState<number | null>(null);
  const attempts = useRef(0);
  const timers = useRef<ReturnType<typeof setTimeout>[]>([]);
  useEffect(() => () => timers.current.forEach(clearTimeout), []);
  const later = (fn: () => void, ms: number) => timers.current.push(setTimeout(fn, ms));

  /** Bitou joue le programme ; `then` vient quand il s'arrête. */
  const play = (then: () => void) => {
    setPhase("run");
    setView({ pos: start, heading: startHeading, active: null });
    playSfx("lancer");
    run.steps.forEach((step, rank) => {
      later(() => {
        setView({ pos: step.pos, heading: step.heading, active: step.index });
        // Un choc ne fait pas de bruit d'échec (décision D9) : une vibration seulement.
        if (step.kind === "bump") buzz(40);
        else playSfx(step.kind === "turn" ? "carte" : "pas");
      }, stepMs * (rank + 1));
    });
    later(then, stepMs * (run.steps.length + 1));
  };

  const pick = (cell: Cell) => {
    if (phase !== "pick") return;
    buzz(8);
    playSfx("carte");
    attempts.current++;
    setGuess(cell);
    setWrong(false);
    say("retour.predict.regarde");
    play(() => {
      if (same(cell, run.arrival)) {
        setPhase("won");
        setView((current) => ({ ...current, active: null }));
        setCelebration((count) => (count ?? 0) + 1);
        playSfx("reussite");
        buzz([12, 40, 12]);
        say("retour.bravo.predict", { then: ["bouton.vert"] });
        return;
      }
      setWrong(true);
      buzz(40);
      say("retour.predict.non");
      later(() => {
        setGuess(null);
        setWrong(false);
        setView({ pos: start, heading: startHeading, active: null });
        setPhase("pick");
      }, 1600);
    });
  };

  const hint = () => {
    if (phase !== "pick") return;
    const next = hints + 1;
    setHints(next);
    if (next === 1) {
      say("aide.predict");
      return;
    }
    // Deuxième aide : Bitou joue le programme devant l'enfant, puis revient.
    say("aide.3");
    play(() => {
      later(() => {
        setView({ pos: start, heading: startHeading, active: null });
        setPhase("pick");
      }, 900);
    });
  };

  const rows = challenge.rows.length;
  const cols = challenge.rows[0].length;
  const won = phase === "won";

  return (
    <Frame
      id={challenge.id}
      kind="predict"
      title={title}
      label={label}
      index={index}
      total={total}
      line={line.shown}
      status={status}
      replay={replay}
      pio={won ? "cheer" : wrong ? "encourage" : "ask"}
      stage={stage}
      mood={won ? "joie" : wrong ? "curieux" : "idle"}
      won={won}
      celebration={celebration}
      onExit={onExit}
      onHint={hint}
    >
      <div
        role="group"
        ref={board}
        aria-label={`Grille de ${rows} sur ${cols} cases : touche la case où Bitou va arriver`}
        className="relative mx-auto grid aspect-square w-[min(400px,100%,34svh)] gap-1.5 rounded-3xl border-2 border-white bg-savanna-sand-deep p-2 shadow-[0_5px_0_#b8862f,0_10px_16px_-10px_rgba(60,30,0,0.5)] [@media(max-height:700px)]:w-[min(280px,100%,30svh)]"
        style={{ gridTemplateColumns: `repeat(${cols}, minmax(0, 1fr))`, maxWidth: fit ? `${fit}px` : undefined }}
      >
        {/* Les refs (minuteurs, essais) ne sont lus que dans les gestionnaires de toucher, jamais au rendu. */}
        {/* eslint-disable-next-line react-hooks/refs */}
        {challenge.rows.flatMap((line2, row) =>
          [...line2].map((mark, col) => {
            const cell = { row, col };
            const closed = mark === "S";
            const guessed = same(guess, cell);
            const here = same(view.pos, cell);
            return (
              <button
                key={`${row},${col}`}
                type="button"
                data-cell={`${row},${col}`}
                data-guess={guessed || undefined}
                disabled={closed || phase !== "pick"}
                onClick={() => pick(cell)}
                aria-label={closed ? obstacle.alt : `Case ${row + 1}, ${col + 1}`}
                className={`relative flex aspect-square items-center justify-center rounded-xl shadow-[inset_0_-3px_0_rgba(184,134,47,0.35),inset_0_2px_0_rgba(255,255,255,0.6)] gk-focus ${
                  guessed
                    ? wrong
                      ? "bg-orange-200 ring-4 ring-orange-400"
                      : "bg-emerald-200 ring-4 ring-emerald-500"
                    : "bg-[#fde9a8]"
                }`}
              >
                {closed && (
                  // eslint-disable-next-line @next/next/no-img-element
                  <img src={obstacle.src} alt="" className="size-[78%] rounded-lg object-contain mix-blend-multiply" />
                )}
                {here && (
                  <span data-testid="bitou-cell" className="absolute inset-0 z-10 flex items-end justify-center">
                    <Bitou
                      stage={stage}
                      className={`h-[112%] transition-transform duration-200 ${view.heading === "left" ? "-scale-x-100" : ""}`}
                    />
                    <span
                      role="img"
                      aria-label={`Bitou regarde ${view.heading === "up" ? "en haut" : view.heading === "down" ? "en bas" : view.heading === "left" ? "à gauche" : "à droite"}`}
                      className="absolute -bottom-1 left-1/2 flex size-6 -translate-x-1/2 items-center justify-center rounded-full border-2 border-white bg-teal-600 text-white shadow"
                    >
                      <ToolGlyph tool={view.heading} className="size-4" />
                    </span>
                  </span>
                )}
              </button>
            );
          }),
        )}
      </div>

      {won ? (
        <ContinueButton onPress={() => onDone({ attempts: attempts.current, hints })} />
      ) : (
        <CodeDock>
          <ol
            aria-label="Le programme de Bitou"
            className="flex flex-wrap items-center justify-center gap-1.5 rounded-2xl border border-[#c98240]/70 bg-[#5b3516]/45 p-2 shadow-[inset_0_2px_4px_rgba(0,0,0,0.35)]"
          >
            {challenge.program.map((block, rank) => {
              const tool = toolOf(block);
              const lit = view.active === rank;
              return (
                <li
                  key={rank}
                  aria-label={toolLabel(tool)}
                  data-active={lit || undefined}
                  className={`flex size-12 items-center justify-center rounded-xl border-2 shadow-[0_3px_0_#b8862f] transition-transform ${
                    lit ? "scale-110 border-savanna-sun bg-savanna-sun text-amber-950" : "border-white bg-gradient-to-b from-white to-[#fff1cc] text-amber-900"
                  }`}
                >
                  <ToolGlyph tool={tool} className="size-6" />
                </li>
              );
            })}
          </ol>
        </CodeDock>
      )}
    </Frame>
  );
}

// ---------------------------------------------------------------------------
// Quand je touche…
// ---------------------------------------------------------------------------

const REACTIONS: Record<Reaction, { icon: LucideIcon; word: string; voice: PioConsigneKey; motion: string; sound: SfxName }> = {
  jump: { icon: ArrowBigUp, word: "saute", voice: "reaction.jump", motion: "animate-[gk-react-jump_0.7s_ease-in-out]", sound: "bip" },
  dive: { icon: Waves, word: "plonge", voice: "reaction.dive", motion: "animate-[gk-react-dive_0.9s_ease-in-out]", sound: "ramasse" },
  spin: { icon: RotateCw, word: "tourne", voice: "reaction.spin", motion: "animate-[gk-react-spin_0.7s_ease-in-out]", sound: "carte" },
  sing: { icon: Music, word: "chante", voice: "reaction.sing", motion: "animate-[gk-dance_0.5s_ease-in-out_2]", sound: "note-y" },
};

export function EventGame({
  challenge,
  stage,
  index,
  total,
  title = "Code avec Pio",
  label = "Leçon",
  onDone,
  onExit,
}: GameProps<EventChallenge>) {
  const free = !challenge.goal;
  const { line, say, status, replay } = useLine(challenge.consigne);
  const [rules, setRules] = useState<Partial<Record<string, Reaction>>>({});
  const [selected, setSelected] = useState<string>(challenge.actors[0].id);
  const [wrong, setWrong] = useState<ReadonlySet<string>>(new Set());
  const [won, setWon] = useState(false);
  const [ready, setReady] = useState(false);
  const [moving, setMoving] = useState<Record<string, number>>({});
  const [hints, setHints] = useState(0);
  const [celebration, setCelebration] = useState<number | null>(null);
  const attempts = useRef(0);

  const touch = (id: string) => {
    const reaction = rules[id];
    if (!reaction) {
      // Pas encore de carte : on la choisit pour lui.
      setSelected(id);
      say("event.choisis");
      return;
    }
    const spec = REACTIONS[reaction];
    buzz(12);
    if (reaction === "sing") {
      playNote("note-r");
      setTimeout(() => playNote("note-b"), 180);
      setTimeout(() => playNote("note-y"), 360);
    } else {
      playSfx(spec.sound);
    }
    setMoving((current) => ({ ...current, [id]: (current[id] ?? 0) + 1 }));
  };

  const assign = (reaction: Reaction) => {
    if (won) return;
    playSfx("carte");
    buzz(8);
    const next = { ...rules, [selected]: reaction };
    setRules(next);
    setWrong((current) => {
      const copy = new Set(current);
      copy.delete(selected);
      return copy;
    });
    const missing = challenge.actors.find((actor) => !next[actor.id]);
    if (missing) {
      setSelected(missing.id);
      say(REACTIONS[reaction].voice);
      return;
    }
    // Toutes les cartes sont posées.
    attempts.current++;
    if (free) {
      setReady(true);
      say("event.libre.fini", { then: [] });
      return;
    }
    const bad = challenge.actors.filter((actor) => challenge.goal?.[actor.id] !== next[actor.id]).map((actor) => actor.id);
    if (bad.length === 0) {
      setWon(true);
      setCelebration((count) => (count ?? 0) + 1);
      playSfx("reussite");
      buzz([12, 40, 12]);
      say("retour.bravo.event", { then: ["bouton.vert"] });
      return;
    }
    setWrong(new Set(bad));
    setSelected(bad[0]);
    buzz(40);
    say("retour.event.non");
  };

  const hint = () => {
    if (won || free) return;
    setHints((count) => count + 1);
    setSelected(challenge.actors.find((actor) => rules[actor.id] !== challenge.goal?.[actor.id])?.id ?? selected);
    say(challenge.consigne);
  };

  return (
    <Frame
      id={challenge.id}
      kind="event"
      title={title}
      label={label}
      index={index}
      total={total}
      line={line.shown}
      status={status}
      replay={replay}
      pio={won ? "cheer" : wrong.size > 0 ? "encourage" : "ask"}
      stage={stage}
      mood={won ? "joie" : wrong.size > 0 ? "curieux" : "idle"}
      won={won}
      celebration={celebration}
      onExit={onExit}
      onHint={hint}
    >
      <ul
        aria-label="La scène"
        className="grid gap-2 rounded-3xl border-2 border-white bg-[linear-gradient(180deg,#bfe9f7_0%,#7cc7e6_70%,#4fa3c9_100%)] p-2 shadow-[0_5px_0_#2f7fa3]"
        style={{ gridTemplateColumns: `repeat(${challenge.actors.length}, minmax(0, 1fr))` }}
      >
        {challenge.actors.map((actor) => {
          const reaction = rules[actor.id];
          const Icon = reaction ? REACTIONS[reaction].icon : null;
          const isBitou = actor.id === "bitou";
          return (
            <li key={actor.id} className="flex flex-col items-center gap-1.5" data-actor={actor.id} data-rule={reaction}>
              <button
                type="button"
                onClick={() => touch(actor.id)}
                aria-label={`Toucher ${actor.name}`}
                className="flex aspect-square w-full items-end justify-center rounded-2xl gk-focus"
              >
                <span
                  key={moving[actor.id] ?? 0}
                  data-moving={moving[actor.id] ? reaction : undefined}
                  className={`flex size-full origin-bottom items-end justify-center ${moving[actor.id] && reaction ? `gk-motion ${REACTIONS[reaction].motion}` : ""}`}
                >
                  {isBitou ? (
                    <Bitou stage={stage} className="h-full" />
                  ) : (
                    // eslint-disable-next-line @next/next/no-img-element
                    <img src={actor.image} alt="" className="size-[88%] rounded-2xl bg-white object-contain p-1 shadow-[0_3px_0_rgba(0,0,0,0.15)]" draggable={false} />
                  )}
                </span>
              </button>
              <button
                type="button"
                onClick={() => {
                  setSelected(actor.id);
                  say(actor.voice);
                }}
                aria-pressed={selected === actor.id}
                aria-label={`Quand je touche ${actor.name} : ${reaction ? `il ${REACTIONS[reaction].word}` : "pas encore de carte"}`}
                className={`flex w-full items-center justify-center gap-1 rounded-xl border-2 px-1 py-1 font-display text-xs font-extrabold gk-focus ${
                  wrong.has(actor.id)
                    ? "gk-motion animate-[gk-shake-soft_0.45s_ease-in-out] border-orange-400 bg-orange-50 text-orange-900"
                    : selected === actor.id && !won
                      ? "border-savanna-sun bg-savanna-sun/40 text-amber-950"
                      : "border-white bg-white/85 text-amber-900"
                }`}
              >
                {Icon ? <Icon className="size-5" strokeWidth={2.6} aria-hidden /> : <span aria-hidden>?</span>}
                <span aria-hidden>{reaction ? REACTIONS[reaction].word : "…"}</span>
              </button>
            </li>
          );
        })}
      </ul>

      {won ? (
        <ContinueButton onPress={() => onDone({ attempts: attempts.current, hints })} />
      ) : (
        <CodeDock>
          {free && ready && (
            <ActionButton3D
              tone="sky"
              shine
              onClick={() => onDone({ attempts: 1, hints: 0 })}
              icon={<Check className="h-6 w-6" strokeWidth={3} aria-hidden />}
            >
              J&apos;ai fini
            </ActionButton3D>
          )}
          <div
            role="group"
            aria-label="Les cartes réaction"
            className="grid gap-2"
            style={{ gridTemplateColumns: `repeat(${challenge.reactions.length}, minmax(0, 1fr))` }}
          >
            {challenge.reactions.map((reaction, rank) => {
              const spec = REACTIONS[reaction];
              const Icon = spec.icon;
              return (
                <Tile3D
                  key={reaction}
                  tone={rank}
                  align="center"
                  size="lg"
                  onPress={() => assign(reaction)}
                  aria-label={consigneText(spec.voice)}
                  data-reaction={reaction}
                  className={DOCK_TILE}
                >
                  <span className="flex flex-col items-center gap-0.5">
                    <Icon className="size-7" strokeWidth={2.6} aria-hidden />
                    <span className="font-display text-sm font-extrabold">{spec.word}</span>
                  </span>
                </Tile3D>
              );
            })}
          </div>
        </CodeDock>
      )}
    </Frame>
  );
}

// ---------------------------------------------------------------------------
// Chacun son programme
// ---------------------------------------------------------------------------

export function DuoGame({
  challenge,
  stage,
  index,
  total,
  title = "Code avec Pio",
  label = "Leçon",
  onDone,
  onExit,
  country = 3,
  stepMs = 520,
}: GameProps<DuoChallenge> & { country?: number; stepMs?: number }) {
  const obstacle = COUNTRY_OBSTACLE[country] ?? COUNTRY_OBSTACLE[1];
  const board = useRef<HTMLDivElement>(null);
  const fit = useBoardFit(board, challenge.id);
  const levels = useMemo(
    () => challenge.actors.map((actor) => duoLevel(challenge.rows, actor, challenge.maxBlocks)),
    [challenge],
  );
  const home = () => challenge.actors.map((actor) => ({ pos: actor.start, heading: actor.heading, bump: false }));
  const { line, say, status, replay } = useLine(challenge.consigne);
  const [programs, setPrograms] = useState<readonly (readonly Block[])[]>(challenge.actors.map(() => []));
  const [who, setWho] = useState(0);
  const [phase, setPhase] = useState<"edit" | "running" | "won">("edit");
  const [views, setViews] = useState(home);
  const [hints, setHints] = useState(0);
  const [celebration, setCelebration] = useState<number | null>(null);
  const attempts = useRef(0);
  const timers = useRef<ReturnType<typeof setTimeout>[]>([]);
  useEffect(() => () => timers.current.forEach(clearTimeout), []);
  const later = (fn: () => void, ms: number) => timers.current.push(setTimeout(fn, ms));

  const press = (tool: (typeof challenge.tools)[number]) => {
    if (phase !== "edit") return;
    if (countBlocks(programs[who]) >= challenge.maxBlocks) {
      say("retour.plein");
      return;
    }
    buzz(8);
    playSfx("carte");
    setPrograms(programs.map((program, rank) => (rank === who ? [...program, toBlock(tool)] : program)));
  };

  const removeLast = () => {
    if (phase !== "edit") return;
    playSfx("carte");
    setPrograms(programs.map((program, rank) => (rank === who ? program.slice(0, -1) : program)));
  };

  const launch = (cards: readonly (readonly Block[])[], demo = false) => {
    if (cards.some((program) => program.length === 0)) {
      // Un personnage sans programme : Pio montre lequel.
      const empty = cards.findIndex((program) => program.length === 0);
      setWho(empty);
      say("duo.vide");
      return;
    }
    if (!demo) attempts.current++;
    const results: RunResult[] = cards.map((program, rank) => runProgram(levels[rank], program));
    setPhase("running");
    setViews(home());
    playSfx("lancer");
    if (!demo) say("retour.lance");
    const longest = Math.max(...results.map((result) => result.steps.length));
    for (let rank = 0; rank < longest; rank++) {
      later(() => {
        setViews((current) =>
          current.map((view, actor) => {
            const step = results[actor].steps[rank];
            return step ? { pos: step.pos, heading: step.heading, bump: step.kind === "bump" } : view;
          }),
        );
        playSfx("pas");
      }, stepMs * (rank + 1));
    }
    later(() => {
      const won = results.every((result) => result.outcome === "success");
      if (won && !demo) {
        setPhase("won");
        setCelebration((count) => (count ?? 0) + 1);
        playSfx("reussite");
        buzz([12, 40, 12]);
        say("retour.bravo.duo", { then: ["bouton.vert"] });
        return;
      }
      if (!demo) {
        const lost = results.findIndex((result) => result.outcome !== "success");
        setWho(lost);
        say(results[lost].outcome === "bump" ? "retour.choc" : "duo.pasarrive");
      }
      later(() => {
        setViews(home());
        setPhase("edit");
        if (demo) setPrograms(challenge.actors.map(() => []));
      }, 1200);
    }, stepMs * (longest + 1));
  };

  const hint = () => {
    if (phase !== "edit") return;
    const next = hints + 1;
    setHints(next);
    if (next === 1) {
      say("aide.duo");
      return;
    }
    say("aide.3");
    const solutions = challenge.actors.map((actor) => actor.solution);
    setPrograms(solutions);
    launch(solutions, true);
  };

  const rows = challenge.rows.length;
  const cols = challenge.rows[0].length;
  const won = phase === "won";
  const editing = phase === "edit";
  const actor = challenge.actors[who];

  return (
    <Frame
      id={challenge.id}
      kind="duo"
      title={title}
      label={label}
      index={index}
      total={total}
      line={line.shown}
      status={status}
      replay={replay}
      pio={won ? "cheer" : views.some((view) => view.bump) ? "encourage" : "ask"}
      stage={stage}
      mood={won ? "joie" : "idle"}
      won={won}
      celebration={celebration}
      onExit={onExit}
      onHint={hint}
    >
      <div
        ref={board}
        role="group"
        aria-label={`Grille de ${rows} sur ${cols} cases`}
        className="relative mx-auto grid aspect-square w-[min(380px,100%,30svh)] gap-1.5 rounded-3xl border-2 border-white bg-savanna-sand-deep p-2 shadow-[0_5px_0_#b8862f,0_10px_16px_-10px_rgba(60,30,0,0.5)] [@media(max-height:700px)]:w-[min(250px,100%,26svh)]"
        style={{ gridTemplateColumns: `repeat(${cols}, minmax(0, 1fr))`, maxWidth: fit ? `${fit}px` : undefined }}
      >
        {challenge.rows.flatMap((marks, row) =>
          [...marks].map((mark, col) => {
            const cell = { row, col };
            const goals = challenge.actors.filter((entry) => same(entry.goal, cell));
            const present = challenge.actors.map((entry, rank) => ({ entry, rank })).filter(({ rank }) => same(views[rank].pos, cell));
            return (
              <div
                key={`${row},${col}`}
                data-cell={`${row},${col}`}
                className="relative flex aspect-square items-center justify-center rounded-xl bg-[#fde9a8] shadow-[inset_0_-3px_0_rgba(184,134,47,0.35),inset_0_2px_0_rgba(255,255,255,0.6)]"
              >
                {mark === "S" && (
                  // eslint-disable-next-line @next/next/no-img-element
                  <img src={obstacle.src} alt={obstacle.alt} className="size-[78%] rounded-lg object-contain mix-blend-multiply" />
                )}
                {goals.map((entry) => (
                  // eslint-disable-next-line @next/next/no-img-element
                  <img key={entry.id} src={entry.goalImage} alt={entry.goalName} className="size-[70%] rounded-lg object-contain mix-blend-multiply" />
                ))}
                {present.map(({ entry, rank }) => (
                  <span
                    key={entry.id}
                    data-actor-here={entry.id}
                    className={`absolute inset-0 z-10 flex items-end justify-center ${views[rank].bump ? "gk-motion animate-[gk-shake-soft_0.45s_ease-in-out]" : ""}`}
                  >
                    {entry.image ? (
                      // eslint-disable-next-line @next/next/no-img-element
                      <img
                        src={entry.image}
                        alt={entry.name}
                        className={`h-[92%] object-contain mix-blend-multiply ${views[rank].heading === "left" ? "-scale-x-100" : ""}`}
                      />
                    ) : (
                      <Bitou stage={stage} className={`h-[112%] ${views[rank].heading === "left" ? "-scale-x-100" : ""}`} />
                    )}
                  </span>
                ))}
              </div>
            );
          }),
        )}
      </div>

      {won ? (
        <ContinueButton onPress={() => onDone({ attempts: attempts.current, hints })} />
      ) : (
        <CodeDock>
          {/* Le personnage dont on écrit le programme. */}
          <div role="tablist" aria-label="Le programme de qui ?" className="grid grid-cols-2 gap-2">
            {challenge.actors.map((entry, rank) => (
              <button
                key={entry.id}
                type="button"
                role="tab"
                aria-selected={who === rank}
                onClick={() => {
                  setWho(rank);
                  buzz(8);
                }}
                className={`flex items-center justify-center gap-2 rounded-2xl border-2 px-2 py-1.5 font-display text-sm font-extrabold gk-focus ${
                  who === rank ? "border-savanna-sun bg-savanna-sun text-amber-950" : "border-white/70 bg-white/20 text-white"
                }`}
              >
                {entry.image ? (
                  // eslint-disable-next-line @next/next/no-img-element
                  <img src={entry.image} alt="" className="size-7 rounded-md object-contain" />
                ) : (
                  <Bitou stage={stage} alt="" className="h-7" />
                )}
                {entry.name}
                <span className="rounded-full bg-black/20 px-1.5 text-xs">{programs[rank].length}</span>
              </button>
            ))}
          </div>
          <ol
            aria-label={`Le programme de ${actor.name}`}
            className="flex min-h-[52px] flex-wrap items-center gap-1.5 rounded-2xl border border-[#c98240]/70 bg-[#5b3516]/45 p-1.5 shadow-[inset_0_2px_4px_rgba(0,0,0,0.35)]"
          >
            {programs[who].map((block, rank) => {
              const tool = toolOf(block);
              return (
                <li
                  key={rank}
                  aria-label={`${toolLabel(tool)}, carte ${rank + 1}`}
                  className="flex size-10 items-center justify-center rounded-xl border-2 border-white bg-gradient-to-b from-white to-[#fff1cc] text-amber-900 shadow-[0_3px_0_#b8862f]"
                >
                  <ToolGlyph tool={tool} className="size-5" />
                </li>
              );
            })}
          </ol>
          <div className="grid gap-2" style={{ gridTemplateColumns: `repeat(${challenge.tools.length + 1}, minmax(0, 1fr))` }}>
            {challenge.tools.map((tool) => (
              <ToolKey key={tool} tool={tool} disabled={!editing} onPress={() => press(tool)} className={DOCK_TILE} />
            ))}
            <Tile3D
              tone="neutre"
              align="center"
              size="lg"
              disabled={!editing || programs[who].length === 0}
              onPress={removeLast}
              aria-label="Enlever la dernière carte"
              className={DOCK_TILE}
            >
              <Delete className="mx-auto h-7 w-7" strokeWidth={2.6} aria-hidden />
            </Tile3D>
          </div>
          <ActionButton3D
            tone="green"
            disabled={!editing}
            shine={editing && programs.every((program) => program.length > 0)}
            onClick={() => launch(programs)}
            ariaLabel="Lancer les deux programmes"
          >
            <Play className="h-8 w-8 fill-current" aria-hidden />
          </ActionButton3D>
        </CodeDock>
      )}
    </Frame>
  );
}

// ---------------------------------------------------------------------------
// Mon premier jeu : attraper les boulons
// ---------------------------------------------------------------------------

const CATCH_COLS = 5;
const CATCH_ROWS = 6;
type Touch = "vanish" | "bounce" | "grow";
type Sound = "ding" | "none";

const TOUCH_WORDS: Record<Touch, { word: string; voice: PioConsigneKey }> = {
  vanish: { word: "disparaît", voice: "catch.disparait" },
  bounce: { word: "rebondit", voice: "catch.rebondit" },
  grow: { word: "grossit", voice: "catch.grossit" },
};
const SOUND_WORDS: Record<Sound, { word: string; voice: PioConsigneKey }> = {
  ding: { word: "un son", voice: "catch.son" },
  none: { word: "rien", voice: "catch.rien" },
};

/** Le jeu à score (niveau 5) : ce que vaut un boulon attrapé, et le score qui fait gagner. */
type Delta = 1 | 2 | -1;
const DELTA_WORDS: Record<string, { word: string; voice: PioConsigneKey }> = {
  "1": { word: "score + 1", voice: "score.plus1" },
  "2": { word: "score + 2", voice: "score.plus2" },
  "-1": { word: "score − 1", voice: "score.moins1" },
};
const GOALS = [3, 5, 10] as const;
const GOAL_VOICE: Record<number, PioConsigneKey> = { 3: "score.vaut3", 5: "score.vaut5", 10: "score.vaut10" };

/** La colonne de chaque boulon qui tombe : toujours la même suite, pour qu'un test la connaisse. */
export const catchColumn = (rank: number) => [1, 3, 0, 4, 2, 3, 1, 4, 0, 2][rank % 10];

export function CatchGame({
  challenge,
  stage,
  index,
  total,
  title = "Code avec Pio",
  label = "Leçon",
  onDone,
  onExit,
  tickMs = 420,
}: GameProps<CatchChallenge> & { tickMs?: number }) {
  const { line, say, status, replay } = useLine(challenge.consigne);
  const [touch, setTouch] = useState<Touch | null>(null);
  const [sound, setSound] = useState<Sound | null>(null);
  const [delta, setDelta] = useState<Delta | null>(null);
  const [goal, setGoal] = useState<number | null>(null);
  // Combien de boulons attraper : le but, ou (jeu à score) le score visé divisé par ce que vaut un boulon.
  const needed = challenge.score && delta && goal ? Math.ceil(goal / Math.max(1, delta)) : challenge.target;
  const [phase, setPhase] = useState<"rules" | "play" | "won">("rules");
  const [wrongRule, setWrongRule] = useState(false);
  const [basket, setBasket] = useState(2);
  const [bolt, setBolt] = useState<{ col: number; row: number; rank: number } | null>(null);
  const [caught, setCaught] = useState(0);
  const [flash, setFlash] = useState(0);
  const [hints, setHints] = useState(0);
  const [celebration, setCelebration] = useState<number | null>(null);
  const attempts = useRef(1);
  const basketRef = useRef(basket);
  useEffect(() => {
    basketRef.current = basket;
  }, [basket]);
  const caughtRef = useRef(0);

  // La partie : un boulon tombe d'une case par temps ; arrivé en bas, Bitou l'attrape ou non.
  useEffect(() => {
    if (phase !== "play") return;
    let rank = 0;
    // Le premier boulon est posé par le geste qui lance la partie (`startPlay`).
    let current = { col: catchColumn(0), row: 0, rank: 0 };
    const timer = setInterval(() => {
      const next = { ...current, row: current.row + 1 };
      if (next.row >= CATCH_ROWS - 1) {
        if (next.col === basketRef.current) {
          caughtRef.current++;
          setCaught(caughtRef.current);
          setFlash((count) => count + 1);
          playSfx("ramasse");
          buzz(12);
          if (caughtRef.current >= needed) {
            clearInterval(timer);
            setBolt(null);
            setPhase("won");
            setCelebration((count) => (count ?? 0) + 1);
            playSfx("reussite");
            say(challenge.score ? "retour.bravo.score" : "retour.bravo.catch", { then: ["bouton.vert"] });
            return;
          }
        }
        rank++;
        current = { col: catchColumn(rank), row: 0, rank };
      } else {
        current = next;
      }
      setBolt(current);
    }, tickMs);
    return () => clearInterval(timer);
  }, [challenge.score, needed, phase, say, tickMs]);

  const startPlay = () => {
    setBolt({ col: catchColumn(0), row: 0, rank: 0 });
    setPhase("play");
  };

  /** Le jeu à score : « score + 1 » et « si le score vaut 5, on gagne » (au projet, tout est permis sauf − 1). */
  const chooseScore = (nextDelta: Delta | null, nextGoal: number | null) => {
    setDelta(nextDelta);
    setGoal(nextGoal);
    setWrongRule(false);
    if (nextDelta === null || nextGoal === null) return;
    const ok = challenge.free ? nextDelta > 0 : nextDelta === 1 && nextGoal === challenge.target;
    if (ok) {
      say("score.pret");
      startPlay();
      return;
    }
    attempts.current++;
    setWrongRule(true);
    buzz(40);
    say(challenge.free ? "retour.score.libre" : "retour.score.non");
  };

  const choose = (nextTouch: Touch | null, nextSound: Sound | null) => {
    setTouch(nextTouch);
    setSound(nextSound);
    setWrongRule(false);
    if (!nextTouch || !nextSound) return;
    if (nextTouch === "vanish" && nextSound === "ding") {
      say("catch.pret");
      startPlay();
      return;
    }
    attempts.current++;
    setWrongRule(true);
    buzz(40);
    say("retour.catch.non");
  };

  const move = (by: number) => {
    if (phase !== "play") return;
    setBasket((current) => {
      const next = Math.max(0, Math.min(CATCH_COLS - 1, current + by));
      basketRef.current = next;
      return next;
    });
    playSfx("pas");
  };

  const hint = () => {
    if (phase !== "rules") return;
    setHints((count) => count + 1);
    say(challenge.consigne);
  };

  const won = phase === "won";
  return (
    <Frame
      id={challenge.id}
      kind="catch"
      title={title}
      label={label}
      index={index}
      total={total}
      line={line.shown}
      status={status}
      replay={replay}
      pio={won ? "cheer" : wrongRule ? "encourage" : "ask"}
      stage={stage}
      mood={won ? "joie" : wrongRule ? "curieux" : "idle"}
      won={won}
      celebration={celebration}
      onExit={onExit}
      onHint={hint}
    >
      {phase === "rules" && challenge.score ? (
        <div className="flex flex-col gap-3" data-catch="rules">
          <div className="rounded-2xl border-2 border-white bg-white/80 p-2.5 shadow">
            <p className="mb-2 font-display text-sm font-extrabold text-amber-950">Quand un boulon touche Bitou :</p>
            <div role="group" aria-label="Ce que gagne le score" className="grid grid-cols-3 gap-2">
              {(["1", "2", "-1"] as const).map((key, rank) => (
                <Tile3D
                  key={key}
                  tone={rank}
                  align="center"
                  state={delta === Number(key) ? (wrongRule ? "fausse" : "choisie") : "repos"}
                  onPress={() => {
                    say(DELTA_WORDS[key].voice);
                    chooseScore(Number(key) as Delta, goal);
                  }}
                  aria-label={consigneText(DELTA_WORDS[key].voice)}
                  data-delta={key}
                >
                  <span className="font-display text-sm font-extrabold">{DELTA_WORDS[key].word}</span>
                </Tile3D>
              ))}
            </div>
          </div>
          <div className="rounded-2xl border-2 border-white bg-white/80 p-2.5 shadow">
            <p className="mb-2 font-display text-sm font-extrabold text-amber-950">Si le score vaut… on gagne !</p>
            <div role="group" aria-label="Le score qui fait gagner" className="grid grid-cols-3 gap-2">
              {GOALS.map((value, rank) => (
                <Tile3D
                  key={value}
                  tone={rank + 3}
                  align="center"
                  state={goal === value ? (wrongRule ? "fausse" : "choisie") : "repos"}
                  onPress={() => {
                    say(GOAL_VOICE[value]);
                    chooseScore(delta, value);
                  }}
                  aria-label={consigneText(GOAL_VOICE[value])}
                  data-goal={value}
                >
                  <span className="font-display text-xl font-extrabold">{value}</span>
                </Tile3D>
              ))}
            </div>
          </div>
        </div>
      ) : phase === "rules" ? (
        <div className="flex flex-col gap-3" data-catch="rules">
          <div className="rounded-2xl border-2 border-white bg-white/80 p-2.5 shadow">
            <p className="mb-2 font-display text-sm font-extrabold text-amber-950">Quand un boulon touche Bitou, il…</p>
            <div role="group" aria-label="Ce que fait le boulon" className="grid grid-cols-3 gap-2">
              {(Object.keys(TOUCH_WORDS) as Touch[]).map((value, rank) => (
                <Tile3D
                  key={value}
                  tone={rank}
                  align="center"
                  state={touch === value ? (wrongRule && value !== "vanish" ? "fausse" : "choisie") : "repos"}
                  onPress={() => {
                    say(TOUCH_WORDS[value].voice);
                    choose(value, sound);
                  }}
                  aria-label={consigneText(TOUCH_WORDS[value].voice)}
                  data-touch={value}
                >
                  <span className="font-display text-sm font-extrabold">{TOUCH_WORDS[value].word}</span>
                </Tile3D>
              ))}
            </div>
          </div>
          <div className="rounded-2xl border-2 border-white bg-white/80 p-2.5 shadow">
            <p className="mb-2 font-display text-sm font-extrabold text-amber-950">… et on entend…</p>
            <div role="group" aria-label="Ce qu'on entend" className="grid grid-cols-2 gap-2">
              {(Object.keys(SOUND_WORDS) as Sound[]).map((value, rank) => (
                <Tile3D
                  key={value}
                  tone={rank + 3}
                  align="center"
                  state={sound === value ? (wrongRule && value !== "ding" ? "fausse" : "choisie") : "repos"}
                  onPress={() => {
                    if (value === "ding") playNote("note-y");
                    say(SOUND_WORDS[value].voice);
                    choose(touch, value);
                  }}
                  aria-label={consigneText(SOUND_WORDS[value].voice)}
                  data-sound={value}
                >
                  <span className="font-display text-sm font-extrabold">{SOUND_WORDS[value].word}</span>
                </Tile3D>
              ))}
            </div>
          </div>
        </div>
      ) : (
        <div className="flex flex-col items-center gap-1.5" data-catch="play">
          <p className="font-display text-sm font-extrabold text-teal-800" aria-live="polite" data-caught={caught}>
            {challenge.score && delta && goal ? `Score : ${caught * delta} / ${goal}` : `${caught} / ${challenge.target} boulons`}
          </p>
          <div
            role="group"
            aria-label="Le jeu"
            className="relative grid aspect-[5/6] w-[min(320px,100%,30svh)] gap-1 rounded-3xl border-2 border-white bg-[linear-gradient(180deg,#a7e3c4_0%,#4fbf8a_100%)] p-1.5 shadow-[0_5px_0_#2f8f63]"
            style={{ gridTemplateColumns: `repeat(${CATCH_COLS}, minmax(0, 1fr))`, gridTemplateRows: `repeat(${CATCH_ROWS}, minmax(0, 1fr))` }}
          >
            {Array.from({ length: CATCH_ROWS * CATCH_COLS }, (_, cell) => {
              const row = Math.floor(cell / CATCH_COLS);
              const col = cell % CATCH_COLS;
              const here = bolt && bolt.row === row && bolt.col === col;
              const me = row === CATCH_ROWS - 1 && col === basket;
              return (
                <div key={cell} className="relative flex items-center justify-center rounded-lg bg-white/15" data-catch-cell={`${row},${col}`}>
                  {here && (
                    // eslint-disable-next-line @next/next/no-img-element
                    <img src="/images/code/boulon.webp" alt="Un boulon qui tombe" className="size-[80%] rounded-md" />
                  )}
                  {me && (
                    <span key={flash} data-catcher className={`absolute inset-0 flex items-end justify-center ${flash ? "gk-motion animate-[gk-react-jump_0.5s_ease-in-out]" : ""}`}>
                      <Bitou stage={stage} className="h-[130%]" />
                    </span>
                  )}
                </div>
              );
            })}
          </div>
        </div>
      )}

      {won ? (
        <ContinueButton onPress={() => onDone({ attempts: attempts.current, hints })} />
      ) : phase === "play" ? (
        <CodeDock>
          <div className="grid grid-cols-2 gap-2.5">
            <ActionButton3D tone="sky" onClick={() => move(-1)} ariaLabel="Bitou va à gauche">
              <span className="text-3xl" aria-hidden>◀</span>
            </ActionButton3D>
            <ActionButton3D tone="sky" onClick={() => move(1)} ariaLabel="Bitou va à droite">
              <span className="text-3xl" aria-hidden>▶</span>
            </ActionButton3D>
          </div>
        </CodeDock>
      ) : null}
    </Frame>
  );
}
