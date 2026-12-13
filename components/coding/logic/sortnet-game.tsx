"use client";

/**
 * « LE RÉSEAU DE TRI » (CS Unplugged, Sorting Networks).
 *
 * Un dessin dans le sable : des couloirs qui descendent, des barres qui
 * relient deux couloirs. Les mangues glissent toutes en même temps ; à chaque
 * barre, la plus petite part à gauche, la plus grande à droite.
 *
 * - `predict` : toucher les mangues dans l'ordre où elles arriveront, puis lancer ;
 * - `run` : poser les mangues au départ (toucher une mangue, puis un couloir),
 *   lancer, et atteindre le but (deux ordres, aucun échange, beaucoup d'échanges) ;
 * - `fix` : toucher deux couloirs sur une même ligne pour ajouter la barre
 *   qui manque, puis vérifier avec toutes les entrées de 0 et de 1.
 *
 * Le verdict vient des fonctions pures de `lib/coding/logic/sortnet.ts`.
 */

import { Check, Play } from "lucide-react";
import { useEffect, useMemo, useRef, useState } from "react";
import { ActionButton3D } from "@/components/student/game-kit";
import type { PioConsigneKey } from "@/lib/coding/consignes";
import {
  addComparator,
  applyNetwork,
  binaryInputs,
  canAdd,
  isSorted,
  judgeRun,
  predictMisses,
  runSolution,
  traceNetwork,
  type Comparator,
  type Network,
  type SortnetChallenge,
} from "@/lib/coding/logic/sortnet";
import { buzz, playSfx } from "../audio";
import { ContinueButton, Frame, useLine, type GameProps } from "../mini-games";
import { CodeDock } from "../stage";

const MANGO = "/objets/mangue.webp";
/** La hauteur d'une étape du dessin, en px. */
const ROW = 58;
const TOP = 34;

type Phase = "play" | "running" | "won";

/** Où se trouve une mangue en mouvement : sa valeur, son couloir, l'étape franchie. */
interface Flow {
  values: readonly number[];
  network: Network;
  lanes: number[][];
  swaps: boolean[][];
  stage: number;
}

const laneX = (lane: number, lanes: number) => `${((lane + 0.5) / lanes) * 100}%`;
/** Le haut d'une mangue après `stage` étapes. */
const stageY = (stage: number) => TOP + stage * ROW;
/** Le haut d'une barre de l'étape `step` (base 0). */
const barY = (step: number) => TOP + (step + 0.5) * ROW;

/** Les barres d'une étape qui se chevauchent sont décalées d'un cran en hauteur. */
function barOffsets(layer: readonly Comparator[]): number[] {
  const placed: { a: number; b: number; slot: number }[] = [];
  return layer.map(([a, b]) => {
    let slot = 0;
    while (placed.some((other) => other.slot === slot && !(b < other.a || a > other.b))) slot++;
    placed.push({ a, b, slot });
    return slot;
  });
}

/** Une mangue : sa taille (CE1) ou son nombre écrit dessus. */
function Mango({ value, sizes, binary, dim = false }: { value: number; sizes?: boolean; binary?: boolean; dim?: boolean }) {
  if (binary) {
    return (
      <span
        className={`flex size-full items-center justify-center rounded-full border-[3px] font-display text-xl font-extrabold shadow-[0_3px_0_rgba(80,40,0,0.35)] ${
          value === 1 ? "border-amber-950 bg-amber-900 text-amber-50" : "border-amber-900/50 bg-white text-amber-950"
        }`}
      >
        {value}
      </span>
    );
  }
  const scale = sizes ? 0.5 + value * 0.17 : 1;
  return (
    <span className={`relative flex size-full items-center justify-center ${dim ? "opacity-30" : ""}`}>
      {/* eslint-disable-next-line @next/next/no-img-element */}
      <img
        src={MANGO}
        alt=""
        draggable={false}
        className="size-full object-contain drop-shadow-[0_3px_2px_rgba(80,40,0,0.35)]"
        style={{ transform: `scale(${scale})` }}
      />
      {!sizes && (
        <span className="absolute inset-x-0 bottom-0 mx-auto flex size-6 items-center justify-center rounded-full border-2 border-white bg-amber-900 font-display text-sm font-extrabold text-white">
          {value}
        </span>
      )}
    </span>
  );
}

export function SortnetGame({
  challenge,
  stage,
  index,
  total,
  title = "Code avec Pio",
  label = "Leçon",
  onDone,
  onExit,
  beatMs,
}: GameProps<SortnetChallenge>) {
  const beat = beatMs ?? 650;
  const n = challenge.lanes;
  const { line, say, status, replay } = useLine(challenge.consigne);
  const [phase, setPhase] = useState<Phase>("play");
  const [hints, setHints] = useState(0);
  const [celebration, setCelebration] = useState<number | null>(null);
  const [missed, setMissed] = useState(false);
  const attempts = useRef(0);
  const timers = useRef<ReturnType<typeof setTimeout>[]>([]);
  useEffect(() => () => timers.current.forEach(clearTimeout), []);
  const later = (fn: () => void, ms: number) => timers.current.push(setTimeout(fn, ms));

  // Le jeu en cours : prédiction (couloir de départ de la mangue arrivée), placement, barre ajoutée.
  const [guess, setGuess] = useState<(number | null)[]>(() => new Array(n).fill(null));
  const [wrongSlots, setWrongSlots] = useState<readonly number[]>([]);
  const [placed, setPlaced] = useState<(number | null)[]>(() => new Array(n).fill(null));
  const [chosenLane, setChosenLane] = useState<number | null>(null);
  const [seen, setSeen] = useState<readonly string[]>([]);
  const [swapCount, setSwapCount] = useState<number | null>(null);
  const [added, setAdded] = useState<{ step: number; pair: Comparator } | null>(null);
  const [pick, setPick] = useState<{ step: number; lane: number } | null>(null);
  const [tested, setTested] = useState<number>(0);
  const [failCode, setFailCode] = useState<number | null>(null);
  const [flow, setFlow] = useState<Flow | null>(null);
  /** Les barres qui ont échangé au dernier lancer (mode `run`), gardées en orange. */
  const [lastSwaps, setLastSwaps] = useState<boolean[][] | null>(null);

  const network = useMemo(
    () => (added ? addComparator(challenge.network, added.step, added.pair[0], added.pair[1]) : challenge.network),
    [added, challenge.network],
  );
  const steps = challenge.network.length;
  const won = phase === "won";
  const binary = challenge.mode === "fix";

  const win = (key: PioConsigneKey) => {
    setPhase("won");
    setMissed(false);
    playSfx("reussite");
    buzz([12, 40, 12]);
    setCelebration((count) => (count ?? 0) + 1);
    say(key, { then: ["bouton.vert"] });
  };

  const miss = (key: PioConsigneKey) => {
    attempts.current++;
    setMissed(true);
    buzz(40);
    say(key);
  };

  /** Fait couler `values` dans le réseau, une étape par temps, puis appelle `end`. */
  const launch = (values: readonly number[], net: Network, end: () => void) => {
    const { lanes, swaps } = traceNetwork(values, net);
    setFlow({ values, network: net, lanes, swaps, stage: 0 });
    setPhase("running");
    playSfx("lancer");
    for (let k = 1; k <= net.length; k++) {
      later(() => {
        setFlow((current) => (current ? { ...current, stage: k } : current));
        if (swaps[k - 1]?.some(Boolean)) playSfx("carte");
      }, k * beat);
    }
    later(end, (net.length + 1) * beat);
  };

  // ---- predict --------------------------------------------------------------

  const tapStartMango = (lane: number) => {
    if (phase !== "play") return;
    if (challenge.mode === "predict") {
      if (guess.includes(lane)) return;
      const slot = guess.indexOf(null);
      if (slot < 0) return;
      buzz(8);
      playSfx("bip");
      const next = guess.map((value, rank) => (rank === slot ? lane : value));
      setGuess(next);
      setWrongSlots([]);
      setFlow(null);
      if (!next.includes(null)) say("sortnet.ready");
      return;
    }
    if (challenge.mode === "run" && placed[lane] !== null) {
      // Une mangue posée retourne au panier.
      buzz(8);
      setPlaced(placed.map((value, rank) => (rank === lane ? null : value)));
      setFlow(null);
      setSwapCount(null);
      setLastSwaps(null);
    }
  };

  const clearSlot = (slot: number) => {
    if (phase !== "play" || guess[slot] === null) return;
    buzz(8);
    setGuess(guess.map((value, rank) => (rank === slot ? null : value)));
    setWrongSlots((list) => list.filter((rank) => rank !== slot));
  };

  const launchPredict = () => {
    if (guess.includes(null)) return;
    const filled = guess as number[];
    say("sortnet.watch");
    launch(challenge.values, challenge.network, () => {
      const misses = predictMisses(challenge, filled);
      if (misses.length === 0) {
        win("sortnet.predict.right");
        return;
      }
      setWrongSlots(misses);
      miss("sortnet.predict.miss");
      // Les mangues remontent ; les cases justes restent, les autres se vident.
      later(() => {
        setGuess((current) => current.map((value, rank) => (misses.includes(rank) ? null : value)));
        setWrongSlots([]);
        setFlow(null);
        setPhase("play");
      }, 2200);
    });
  };

  // ---- run ------------------------------------------------------------------

  /** Les mangues du panier (rang dans `values`) qui ne sont pas encore posées. */
  const basket = challenge.values.map((_, rank) => rank).filter((rank) => !placed.includes(rank));

  const placeFromBasket = (rank: number) => {
    if (phase !== "play") return;
    const lane = chosenLane !== null && placed[chosenLane] === null ? chosenLane : placed.indexOf(null);
    if (lane < 0) return;
    buzz(8);
    playSfx("bip");
    const next = placed.map((value, k) => (k === lane ? rank : value));
    setPlaced(next);
    setChosenLane(null);
    setFlow(null);
    setSwapCount(null);
    setLastSwaps(null);
    if (!next.includes(null)) say("sortnet.ready");
  };

  const chooseLane = (lane: number) => {
    if (phase !== "play" || placed[lane] !== null) return;
    buzz(6);
    setChosenLane(chosenLane === lane ? null : lane);
  };

  const launchRun = () => {
    if (placed.includes(null)) return;
    const start = placed.map((rank) => challenge.values[rank ?? 0]);
    say("sortnet.watch");
    launch(start, challenge.network, () => {
      const { verdict, swaps } = judgeRun(challenge, start, seen);
      setSwapCount(swaps);
      setLastSwaps(traceNetwork(start, challenge.network).swaps);
      const goal = challenge.goal ?? { kind: "runs", count: 1 };
      if (verdict === "won") {
        win(goal.kind === "calm" ? "sortnet.run.calm.won" : goal.kind === "busy" ? "sortnet.run.busy.won" : "sortnet.run.runs.won");
        return;
      }
      if (verdict === "progress") {
        setSeen((list) => [...list, start.join(",")]);
        playSfx("ramasse");
        say("sortnet.run.again");
      } else if (verdict === "seen") {
        say("sortnet.run.seen");
      } else {
        miss(goal.kind === "calm" ? "sortnet.run.calm.miss" : "sortnet.run.busy.miss");
      }
      // Les mangues remontent à leur départ : l'enfant change ce qu'il veut.
      later(() => {
        setFlow(null);
        setPhase("play");
      }, 1800);
    });
  };

  // ---- fix ------------------------------------------------------------------

  const laneBusy = (step: number, lane: number) => challenge.network[step].some(([a, b]) => a === lane || b === lane);

  const tapDot = (step: number, lane: number) => {
    if (phase !== "play") return;
    if (added && added.step === step && added.pair.includes(lane)) {
      // Toucher un bout de sa barre l'enlève.
      buzz(8);
      setAdded(null);
      setPick(null);
      setFailCode(null);
      setTested(0);
      setFlow(null);
      return;
    }
    if (laneBusy(step, lane)) {
      say("sortnet.fix.taken");
      return;
    }
    buzz(8);
    playSfx("bip");
    if (!pick || pick.step !== step) {
      setPick({ step, lane });
      say("sortnet.fix.pick");
      return;
    }
    if (pick.lane === lane) {
      setPick(null);
      return;
    }
    if (!canAdd(challenge.network, n, step, pick.lane, lane)) return;
    setAdded({ step, pair: [Math.min(pick.lane, lane), Math.max(pick.lane, lane)] });
    setPick(null);
    setFailCode(null);
    setTested(0);
    setFlow(null);
    playSfx("carte");
    say("sortnet.fix.ready");
  };

  const inputs = useMemo(() => binaryInputs(n), [n]);

  const verifyFix = () => {
    if (!added) return;
    setPhase("running");
    setFailCode(null);
    setFlow(null);
    say("sortnet.fix.testing");
    const fail = inputs.findIndex((input) => !isSorted(applyNetwork(input, network)));
    const shown = fail < 0 ? inputs.length : fail + 1;
    const tick = Math.max(20, Math.round(beat / 6));
    for (let k = 1; k <= shown; k++) later(() => setTested(k), k * tick);
    later(() => {
      if (fail < 0) {
        win("sortnet.fix.won");
        return;
      }
      setFailCode(fail);
      launch(inputs[fail], network, () => {
        setPhase("play");
        miss("sortnet.fix.miss");
      });
    }, (shown + 1) * tick);
  };

  // ---- l'aide ---------------------------------------------------------------

  const hint = () => {
    if (won || phase === "running") return;
    const level = Math.min(hints + 1, 3);
    setHints((count) => count + 1);
    if (challenge.mode === "predict") {
      if (level === 1) say("sortnet.help.predict");
      else if (level === 2) say("sortnet.help.predict.look");
      else {
        const out = applyNetwork(challenge.values, challenge.network);
        const first = challenge.values.indexOf(out[0]);
        setGuess((current) => {
          const cleared = current.map((value) => (value === first ? null : value));
          return cleared.map((value, rank) => (rank === 0 ? first : value));
        });
        setWrongSlots([]);
        say("sortnet.help.predict.first");
      }
      return;
    }
    if (challenge.mode === "run") {
      const goal = challenge.goal ?? { kind: "runs", count: 1 };
      if (level === 1) say(goal.kind === "calm" ? "sortnet.help.calm" : goal.kind === "busy" ? "sortnet.help.busy" : "sortnet.help.runs");
      else if (level === 2) say("sortnet.help.run.look");
      else {
        const solution = runSolution(challenge);
        const rank = challenge.values.indexOf(solution[0]);
        setPlaced((current) => current.map((value, lane) => (lane === 0 ? rank : value === rank ? null : value)));
        setFlow(null);
        say("sortnet.help.run.first");
      }
      return;
    }
    if (level === 1) say("sortnet.help.fix");
    else if (level === 2) say("sortnet.help.fix.look");
    else if (challenge.answer) {
      setAdded(null);
      setPick({ step: challenge.answer.step, lane: challenge.answer.pair[0] });
      say("sortnet.help.fix.first");
    }
  };
  const glowLayer = hints >= 2 && challenge.mode === "predict" ? 0 : hints >= 2 && challenge.mode === "fix" ? (challenge.answer?.step ?? -1) : -1;
  const glowLane = hints >= 2 && challenge.mode === "run" ? 0 : -1;

  // ---- le dessin ------------------------------------------------------------

  const height = stageY(steps) + 30;
  const shownStage = flow?.stage ?? 0;
  /** Les barres échangeuses de la dernière coulée, pour les montrer en orange. */
  const swapped = (step: number, rank: number) =>
    flow !== null ? flow.stage > step && flow.swaps[step]?.[rank] === true : lastSwaps?.[step]?.[rank] === true;

  // Les mangues sur le dessin : en mouvement, ou posées au départ.
  const tokens: { key: string; value: number; lane: number; stage: number; startLane: number }[] = [];
  if (flow) {
    flow.values.forEach((value, token) =>
      tokens.push({ key: `t${token}`, value, lane: flow.lanes[shownStage][token], stage: shownStage, startLane: token }),
    );
  } else if (challenge.mode === "predict") {
    challenge.values.forEach((value, lane) => tokens.push({ key: `t${lane}`, value, lane, stage: 0, startLane: lane }));
  } else if (challenge.mode === "run") {
    placed.forEach((rank, lane) => {
      if (rank !== null) tokens.push({ key: `t${lane}`, value: challenge.values[rank], lane, stage: 0, startLane: lane });
    });
  }

  const tokenSize = `min(52px, calc(${100 / n}% - 6px))`;

  return (
    <Frame
      id={challenge.id}
      kind="sortnet"
      title={title}
      label={label}
      index={index}
      total={total}
      line={line.shown}
      status={status}
      replay={replay}
      pio={won ? "cheer" : missed ? "encourage" : "ask"}
      stage={stage}
      mood={won ? "joie" : phase === "running" ? "danse" : missed ? "curieux" : "idle"}
      won={won}
      celebration={celebration}
      onExit={onExit}
      onHint={hint}
    >
      <div className="flex flex-col gap-2.5" data-mode={challenge.mode} data-phase={phase}>
        {/* Le dessin dans le sable. */}
        <div
          role="group"
          aria-label="La machine à trier dessinée dans le sable"
          className="relative w-full overflow-hidden rounded-3xl border-[3px] border-white bg-gradient-to-b from-[#f7dfa6] to-[#eec67a] shadow-[0_4px_0_#b8862f,inset_0_2px_8px_rgba(120,70,10,0.25)]"
          style={{ height }}
        >
          {/* Les couloirs. */}
          {Array.from({ length: n }, (_, lane) => (
            <span
              key={lane}
              aria-hidden
              className={`absolute top-3 bottom-3 w-3 -translate-x-1/2 rounded-full ${
                glowLane === lane ? "bg-sky-300/80 shadow-[0_0_0_4px_rgba(56,189,248,0.35)]" : "bg-[#c99a4e]/45"
              }`}
              style={{ left: laneX(lane, n) }}
            />
          ))}

          {/* Les barres. */}
          {network.map((layer, step) => {
            const offsets = barOffsets(layer);
            return layer.map(([a, b], rank) => {
              const mine = added !== null && added.step === step && added.pair[0] === a && added.pair[1] === b && rank === layer.length - 1;
              const lit = glowLayer === step;
              const active = flow !== null && phase === "running" && flow.stage === step + 1;
              const swap = swapped(step, rank);
              return (
                <span
                  key={`${step}-${rank}`}
                  aria-hidden
                  data-bar={`${step}:${a}-${b}`}
                  data-swapped={swap ? "1" : undefined}
                  className={`absolute h-2.5 -translate-y-1/2 rounded-full transition-colors ${
                    mine ? "bg-sky-500" : swap ? "bg-orange-500" : lit || active ? "bg-amber-400" : "bg-amber-900/80"
                  } ${lit ? "shadow-[0_0_0_4px_rgba(251,191,36,0.5)]" : ""}`}
                  style={{
                    left: laneX(a, n),
                    width: `${((b - a) / n) * 100}%`,
                    top: barY(step) + (offsets[rank] - (Math.max(...offsets) / 2)) * 10,
                  }}
                >
                  <span className="absolute -left-1.5 top-1/2 size-3 -translate-y-1/2 rounded-full bg-inherit" />
                  <span className="absolute -right-2.5 top-1/2 size-5 -translate-y-1/2 rounded-full bg-inherit" />
                </span>
              );
            });
          })}

          {/* Mode `fix` : les points à toucher sur chaque ligne. */}
          {challenge.mode === "fix" &&
            phase === "play" &&
            challenge.network.map((_, step) =>
              Array.from({ length: n }, (_, lane) => {
                const busy = laneBusy(step, lane);
                const mine = added !== null && added.step === step && added.pair.includes(lane);
                if (busy && !mine) return null;
                const picked = pick?.step === step && pick.lane === lane;
                return (
                  <button
                    key={`dot-${step}-${lane}`}
                    type="button"
                    data-dot={`${step}:${lane}`}
                    data-state={picked ? "picked" : mine ? "mine" : "free"}
                    onClick={() => tapDot(step, lane)}
                    aria-label={`Ligne ${step + 1}, couloir ${lane + 1}`}
                    className="gk-focus absolute flex size-11 -translate-x-1/2 -translate-y-1/2 items-center justify-center rounded-full"
                    style={{ left: laneX(lane, n), top: barY(step) }}
                  >
                    <span
                      className={`block rounded-full border-2 transition ${
                        picked
                          ? "size-6 border-white bg-sky-500 shadow-[0_0_0_4px_rgba(56,189,248,0.4)]"
                          : mine
                            ? "size-5 border-white bg-sky-500"
                            : "size-4 border-amber-900/40 bg-white/70"
                      }`}
                    />
                  </button>
                );
              }),
            )}

          {/* Mode `run` : les départs vides, à choisir. */}
          {challenge.mode === "run" &&
            !flow &&
            placed.map((rank, lane) =>
              rank === null ? (
                <button
                  key={`start-${lane}`}
                  type="button"
                  data-start={lane}
                  data-state={chosenLane === lane ? "chosen" : "empty"}
                  onClick={() => chooseLane(lane)}
                  aria-label={`Départ du couloir ${lane + 1}`}
                  className={`gk-focus absolute flex -translate-x-1/2 -translate-y-1/2 items-center justify-center rounded-full border-[3px] border-dashed ${
                    chosenLane === lane ? "border-sky-500 bg-sky-100/80" : glowLane === lane ? "border-sky-400 bg-white/70" : "border-amber-900/40 bg-white/40"
                  }`}
                  style={{ left: laneX(lane, n), top: stageY(0), width: tokenSize, height: 48 }}
                />
              ) : null,
            )}

          {/* Les mangues. */}
          {tokens.map((token) => {
            const used = challenge.mode === "predict" && !flow && guess.includes(token.startLane);
            const tappable = phase === "play" && !flow && challenge.mode !== "fix";
            return (
              <button
                key={token.key}
                type="button"
                disabled={!tappable || used}
                data-token={token.startLane}
                data-lane={token.lane}
                data-value={token.value}
                onClick={() => tapStartMango(token.startLane)}
                aria-label={binary ? `${token.value}` : `Mangue ${token.value}`}
                className="gk-focus absolute flex -translate-x-1/2 -translate-y-1/2 items-center justify-center transition-[left,top] ease-in-out disabled:cursor-default"
                style={{
                  left: laneX(token.lane, n),
                  top: stageY(token.stage),
                  width: tokenSize,
                  height: 48,
                  transitionDuration: `${Math.round(beat * 0.8)}ms`,
                }}
              >
                <Mango value={token.value} sizes={challenge.sizes} binary={binary} dim={used} />
              </button>
            );
          })}
        </div>

        {/* Ce qui est sous le dessin : les cases d'arrivée, le panier, ou le test des 0 et des 1. */}
        {challenge.mode === "predict" && (
          <div role="group" aria-label="Les cases d'arrivée" className="grid gap-1" style={{ gridTemplateColumns: `repeat(${n}, minmax(0, 1fr))` }}>
            {guess.map((start, slot) => {
              const wrong = wrongSlots.includes(slot);
              const good = won || (start !== null && !wrong && wrongSlots.length > 0);
              return (
                <button
                  key={slot}
                  type="button"
                  data-slot={slot}
                  data-item={start ?? undefined}
                  data-state={wrong ? "wrong" : good ? "right" : start === null ? "empty" : "full"}
                  disabled={phase !== "play" || start === null}
                  onClick={() => clearSlot(slot)}
                  aria-label={`Case d'arrivée ${slot + 1}`}
                  className={`gk-focus mx-auto flex h-14 w-full max-w-16 items-center justify-center rounded-2xl border-[3px] p-1 ${
                    wrong
                      ? "border-orange-400 bg-orange-50 animate-[gk-shake-soft_0.45s_ease-in-out_2]"
                      : good
                        ? "border-green-500 bg-green-50"
                        : start === null
                          ? "border-dashed border-amber-400 bg-white/60"
                          : "border-white bg-white/90"
                  }`}
                >
                  {start !== null && <Mango value={challenge.values[start]} sizes={challenge.sizes} />}
                </button>
              );
            })}
          </div>
        )}

        {challenge.mode === "run" && (
          <div className="flex flex-col gap-1.5">
            <div
              role="group"
              aria-label="Le panier de mangues"
              className="flex min-h-[60px] flex-wrap items-center justify-center gap-1.5 rounded-2xl border border-[#c98240]/70 bg-[#5b3516]/35 p-1.5 shadow-[inset_0_2px_4px_rgba(0,0,0,0.3)]"
            >
              {basket.map((rank) => (
                <button
                  key={rank}
                  type="button"
                  data-basket={rank}
                  disabled={phase !== "play"}
                  onClick={() => placeFromBasket(rank)}
                  aria-label={`Mangue ${challenge.values[rank]} du panier`}
                  className="gk-focus flex size-12 items-center justify-center rounded-xl border-2 border-white bg-white/90 p-0.5 shadow-[0_3px_0_#b8862f]"
                >
                  <Mango value={challenge.values[rank]} sizes={challenge.sizes} />
                </button>
              ))}
            </div>
            {swapCount !== null && (
              <p className="text-center font-display text-lg font-extrabold text-amber-950" data-swaps={swapCount}>
                ⇄ {swapCount}
                {challenge.goal?.kind === "busy" ? ` / ${challenge.goal.atLeast}` : ""}
              </p>
            )}
            {challenge.goal?.kind === "runs" && (
              <p className="flex justify-center gap-1.5" aria-hidden data-runs={seen.length}>
                {Array.from({ length: challenge.goal.count }, (_, k) => (
                  <span key={k} className={`size-4 rounded-full border-2 border-white ${k < seen.length + (won ? 1 : 0) ? "bg-green-500" : "bg-amber-200"}`} />
                ))}
              </p>
            )}
          </div>
        )}

        {challenge.mode === "fix" && tested > 0 && (
          <div
            role="group"
            aria-label="Le test des 0 et des 1"
            className="grid gap-1 rounded-2xl bg-[#5b3516]/30 p-1.5"
            style={{ gridTemplateColumns: `repeat(${Math.min(16, inputs.length)}, minmax(0, 1fr))` }}
          >
            {inputs.map((_, code) => (
              <span
                key={code}
                data-test={code}
                data-state={code === failCode ? "fail" : code < tested ? "ok" : "todo"}
                className={`h-3 rounded-sm ${code === failCode ? "bg-orange-500" : code < tested ? "bg-green-500" : "bg-white/50"}`}
              />
            ))}
          </div>
        )}
      </div>

      {phase === "play" && challenge.mode === "predict" && !guess.includes(null) && (
        <CodeDock>
          <ActionButton3D tone="green" shine onClick={launchPredict} icon={<Play className="h-6 w-6" strokeWidth={3} aria-hidden />}>
            Lancer
          </ActionButton3D>
        </CodeDock>
      )}
      {phase === "play" && challenge.mode === "run" && !placed.includes(null) && (
        <CodeDock>
          <ActionButton3D tone="green" shine onClick={launchRun} icon={<Play className="h-6 w-6" strokeWidth={3} aria-hidden />}>
            Lancer
          </ActionButton3D>
        </CodeDock>
      )}
      {phase === "play" && challenge.mode === "fix" && added && (
        <CodeDock>
          <ActionButton3D tone="green" shine onClick={verifyFix} icon={<Check className="h-6 w-6" strokeWidth={3} aria-hidden />}>
            Vérifier
          </ActionButton3D>
        </CodeDock>
      )}
      {won && <ContinueButton onPress={() => onDone({ attempts: attempts.current, hints })} />}
    </Frame>
  );
}
