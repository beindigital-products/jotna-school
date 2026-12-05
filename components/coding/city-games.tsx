"use client";

/**
 * LES DÉFIS DE LA VILLE (niveau 5, CM1) : LES LIENS AVEC LES MATHÉMATIQUES.
 *
 * - « La tortue dessine » (`TurtleGame`) : avance 50, tourne 90 ; refaire le
 *   dessin de Pio, avec une carte répète.
 * - « Le plan de la ville » (`CoordGame`) : aller à l'adresse (x, y).
 * - « Le langage des 0 et des 1 » (`BinaryGame`) : retourner les cartes à
 *   points (8, 4, 2, 1) pour montrer un nombre.
 * - « Ranger les sacs » (`SortGame`) : une balance qui ne compare que deux
 *   sacs ; on échange, on recommence, jusqu'à l'ordre du plus léger au plus lourd.
 *
 * Même coque que les autres défis (`Frame`), mêmes règles : tout est dit, rien
 * ne dit « faux ». Les verdicts viennent de `lib/coding/city.ts`.
 */

import { ArrowLeftRight, Delete, Minus, Play, Plus, RotateCw } from "lucide-react";
import { useEffect, useMemo, useRef, useState } from "react";
import { ActionButton3D, Tile3D } from "@/components/student/game-kit";
import type { BinaryChallenge, CoordChallenge, SortChallenge, TurtleChallenge } from "@/lib/coding/curriculum";
import {
  BINARY_CARDS,
  binaryDigits,
  binaryValue,
  drawingBox,
  drawTurtle,
  isSortedLightToHeavy,
  sameDrawing,
  swapBags,
  type Segment,
  type TurtleCmd,
} from "@/lib/coding/city";
import { buzz, playNote, playSfx } from "./audio";
import { ContinueButton, DOCK_TILE, Frame, useLine, type GameProps } from "./mini-games";
import { Bitou } from "./parts";
import { CodeDock } from "./stage";

// ---------------------------------------------------------------------------
// La tortue dessine
// ---------------------------------------------------------------------------

/** Un dessin à l'échelle d'un cadre carré. */
function Drawing({
  segments,
  frame,
  color,
  shown = segments.length,
  label,
}: {
  segments: readonly Segment[];
  frame: { minX: number; minY: number; maxX: number; maxY: number };
  color: string;
  shown?: number;
  label: string;
}) {
  const pad = 14;
  const width = Math.max(1, frame.maxX - frame.minX);
  const height = Math.max(1, frame.maxY - frame.minY);
  const size = Math.max(width, height) + pad * 2;
  const offsetX = frame.minX - pad - (size - pad * 2 - width) / 2;
  const offsetY = frame.minY - pad - (size - pad * 2 - height) / 2;
  return (
    <svg viewBox={`${offsetX} ${offsetY} ${size} ${size}`} role="img" aria-label={label} className="aspect-square w-full [@media(max-height:700px)]:mx-auto [@media(max-height:700px)]:h-[12svh] [@media(max-height:700px)]:w-auto">
      {segments.slice(0, shown).map(([x1, y1, x2, y2], rank) => (
        <line key={rank} x1={x1} y1={y1} x2={x2} y2={y2} stroke={color} strokeWidth={size / 40} strokeLinecap="round" />
      ))}
      <circle cx={0} cy={0} r={size / 45} fill="#0f766e" />
    </svg>
  );
}

const cmdLabel = (cmd: TurtleCmd) => (cmd.kind === "forward" ? `avance ${cmd.steps}` : `tourne ${cmd.angle}°`);

export function TurtleGame({
  challenge,
  stage,
  index,
  total,
  title = "Code avec Pio",
  label = "Leçon",
  onDone,
  onExit,
  stepMs = 260,
}: GameProps<TurtleChallenge> & { stepMs?: number }) {
  const target = useMemo(() => drawTurtle(challenge.target), [challenge.target]);
  const { line, say, sayAfter, hush, status, replay } = useLine(challenge.consigne);
  const [times, setTimes] = useState(1);
  const [body, setBody] = useState<readonly TurtleCmd[]>([]);
  // Niveau 6 : un seul bloc à réglage. On choisit les côtés, l'angle se calcule.
  const polygon = challenge.polygon === true;
  const [sides, setSides] = useState(3);
  const side = challenge.lengths[0] ?? 40;
  const polygonOf = (count: number) => ({
    times: count,
    body: [{ kind: "forward", steps: side }, { kind: "turn", angle: 360 / count }] as const,
  });
  const [phase, setPhase] = useState<"edit" | "run" | "won">("edit");
  const [drawn, setDrawn] = useState<readonly Segment[]>([]);
  const [shown, setShown] = useState(0);
  const [wrong, setWrong] = useState(false);
  const [hints, setHints] = useState(0);
  const [celebration, setCelebration] = useState<number | null>(null);
  const attempts = useRef(0);
  const timers = useRef<ReturnType<typeof setTimeout>[]>([]);
  useEffect(() => () => timers.current.forEach(clearTimeout), []);
  const later = (fn: () => void, ms: number) => timers.current.push(setTimeout(fn, ms));

  const frame = useMemo(() => {
    const all = [...target, ...drawn];
    return drawingBox(all.length > 0 ? all : target);
  }, [drawn, target]);

  const add = (cmd: TurtleCmd) => {
    if (phase !== "edit") return;
    if (body.length >= challenge.maxCards) {
      say("retour.plein");
      return;
    }
    buzz(8);
    playSfx("carte");
    setWrong(false);
    setBody([...body, cmd]);
  };

  const launch = (program: { times: number; body: readonly TurtleCmd[] } = polygon ? polygonOf(sides) : { times, body }, demo = false) => {
    if (program.body.length === 0) {
      say(challenge.consigne);
      return;
    }
    if (!demo) attempts.current++;
    if (polygon && !demo) say("polygone.trace");
    const segments = drawTurtle(program);
    setDrawn(segments);
    setShown(0);
    setPhase("run");
    setWrong(false);
    playSfx("lancer");
    segments.forEach((_, rank) => {
      later(() => {
        setShown(rank + 1);
        playSfx("pas");
      }, stepMs * (rank + 1));
    });
    later(() => {
      if (sameDrawing(segments, target) && !demo) {
        setPhase("won");
        setCelebration((count) => (count ?? 0) + 1);
        playSfx("reussite");
        buzz([12, 40, 12]);
        // Au polygone, « Regarde le bloc polygone dessiner » va au bout avant le bravo.
        (polygon ? sayAfter : say)("retour.bravo.tortue", { then: ["bouton.vert"] });
        return;
      }
      if (!demo) {
        setWrong(true);
        (polygon ? sayAfter : say)("retour.tortue.non");
      }
      setPhase("edit");
    }, stepMs * (segments.length + 1));
  };

  const hint = () => {
    if (phase !== "edit") return;
    const next = hints + 1;
    setHints(next);
    if (next === 1) {
      say("aide.tortue");
      return;
    }
    say("aide.3");
    if (polygon) {
      setSides(challenge.target.times);
      launch(challenge.target, true);
      return;
    }
    setTimes(challenge.target.times);
    setBody(challenge.target.body);
    launch(challenge.target, true);
  };

  const won = phase === "won";
  const editing = phase === "edit";
  const keys: TurtleCmd[] = [
    ...challenge.lengths.map((steps) => ({ kind: "forward", steps }) as const),
    ...challenge.angles.map((angle) => ({ kind: "turn", angle }) as const),
  ];

  return (
    <Frame
      id={challenge.id}
      kind="turtle"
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
      <div className="grid grid-cols-[1fr_1.6fr] items-start gap-2">
        <figure className="flex flex-col items-center gap-1 rounded-2xl border-2 border-white bg-white p-1.5 shadow [@media(max-height:700px)]:p-1">
          <figcaption className="font-display text-xs font-extrabold text-amber-900 [@media(max-height:700px)]:text-[11px] [@media(max-height:700px)]:leading-none">Le dessin de Pio</figcaption>
          <Drawing segments={target} frame={drawingBox(target)} color="#0f766e" label="Le dessin de Pio, à refaire" />
        </figure>
        <figure
          className={`flex flex-col items-center gap-1 rounded-2xl border-2 bg-[#fffaf0] p-1.5 shadow [@media(max-height:700px)]:p-1 ${wrong ? "border-orange-400" : won ? "border-emerald-500" : "border-white"}`}
          data-drawn={drawn.length}
        >
          <figcaption className="font-display text-xs font-extrabold text-amber-900 [@media(max-height:700px)]:text-[11px] [@media(max-height:700px)]:leading-none">Ton dessin</figcaption>
          <div className="relative w-full">
            {wrong && (
              <div className="pointer-events-none absolute inset-0 opacity-30">
                <Drawing segments={target} frame={frame} color="#0f766e" label="" />
              </div>
            )}
            <Drawing segments={drawn} frame={frame} color="#ea580c" shown={shown} label={`Ton dessin : ${drawn.length} traits`} />
          </div>
        </figure>
      </div>

      {won ? (
        <ContinueButton onPress={() => onDone({ attempts: attempts.current, hints })} />
      ) : polygon ? (
        <CodeDock>
          <div
            className="flex flex-col gap-1 rounded-2xl bg-violet-600 px-2 py-2 font-display font-extrabold text-white shadow-[0_4px_0_#4c1d95]"
            data-polygon={sides}
          >
            <div className="flex items-center justify-between gap-2 text-sm">
              <span className="text-base">polygone</span>
              <button
                type="button"
                disabled={!editing || sides <= 3}
                onClick={() => {
                  buzz(8);
                  playSfx("carte");
                  hush();
                  setWrong(false);
                  setSides(sides - 1);
                }}
                aria-label="Un côté de moins"
                className="flex size-10 items-center justify-center rounded-full bg-white/25 disabled:opacity-40 gk-focus"
              >
                <Minus className="size-5" strokeWidth={3} aria-hidden />
              </button>
              <span className="min-w-[2ch] text-center text-2xl" aria-label={`${sides} côtés`} data-sides={sides}>
                {sides}
              </span>
              <button
                type="button"
                disabled={!editing || sides >= 10}
                onClick={() => {
                  buzz(8);
                  playSfx("carte");
                  hush();
                  setWrong(false);
                  setSides(sides + 1);
                }}
                aria-label="Un côté de plus"
                className="flex size-10 items-center justify-center rounded-full bg-white/25 disabled:opacity-40 gk-focus"
              >
                <Plus className="size-5" strokeWidth={3} aria-hidden />
              </button>
              <span>côtés</span>
            </div>
            <p className="text-center text-xs text-violet-100" aria-live="polite">
              angle : 360 ÷ {sides} = {Math.round((360 / sides) * 10) / 10}°
            </p>
          </div>
          <ActionButton3D tone="green" disabled={!editing} shine={editing} onClick={() => launch()} ariaLabel="Lancer la tortue">
            <Play className="h-8 w-8 fill-current" aria-hidden />
          </ActionButton3D>
        </CodeDock>
      ) : (
        <CodeDock>
          <div className="flex items-center justify-between gap-2 rounded-2xl bg-amber-500 px-2 py-1.5 font-display text-sm font-extrabold text-white [@media(max-height:700px)]:py-0.5">
            <span>Répète</span>
            <button
              type="button"
              disabled={!editing || times <= 1}
              onClick={() => setTimes(times - 1)}
              aria-label="Un tour de moins"
              className="flex size-9 items-center justify-center rounded-full bg-white/25 disabled:opacity-40 gk-focus [@media(max-height:700px)]:size-8"
            >
              <Minus className="size-5" strokeWidth={3} aria-hidden />
            </button>
            <span className="min-w-[2ch] text-center text-xl" aria-label={`${times} fois`} data-times={times}>
              {times}
            </span>
            <button
              type="button"
              disabled={!editing || times >= 9}
              onClick={() => setTimes(times + 1)}
              aria-label="Un tour de plus"
              className="flex size-9 items-center justify-center rounded-full bg-white/25 disabled:opacity-40 gk-focus [@media(max-height:700px)]:size-8"
            >
              <Plus className="size-5" strokeWidth={3} aria-hidden />
            </button>
            <span>fois</span>
          </div>
          <ol
            aria-label="Mon programme de tortue"
            className="flex min-h-[48px] flex-wrap items-center gap-1.5 rounded-2xl [@media(max-height:700px)]:min-h-[40px] [@media(max-height:700px)]:py-1 border border-[#c98240]/70 bg-[#5b3516]/45 p-1.5 shadow-[inset_0_2px_4px_rgba(0,0,0,0.35)]"
          >
            {body.map((cmd, rank) => (
              <li key={rank}>
                <button
                  type="button"
                  disabled={!editing}
                  onClick={() => setBody(body.filter((_, at) => at !== rank))}
                  aria-label={`${cmdLabel(cmd)}, carte ${rank + 1}. Toucher pour l'enlever`}
                  className="rounded-xl border-2 border-white bg-gradient-to-b from-white to-[#fff1cc] px-2 py-1.5 font-display text-sm font-extrabold text-amber-900 shadow-[0_3px_0_#b8862f] gk-focus"
                >
                  {cmdLabel(cmd)}
                </button>
              </li>
            ))}
          </ol>
          <div className="grid gap-2" style={{ gridTemplateColumns: `repeat(${keys.length + 1}, minmax(0, 1fr))` }}>
            {keys.map((cmd, rank) => (
              <Tile3D
                key={cmdLabel(cmd)}
                tone={cmd.kind === "forward" ? 0 : 3}
                align="center"
                disabled={!editing}
                onPress={() => add(cmd)}
                aria-label={`Carte ${cmdLabel(cmd)}`}
                className={DOCK_TILE}
                data-rank={rank}
              >
                <span className="flex flex-col items-center font-display text-xs font-extrabold leading-tight">
                  {cmd.kind === "forward" ? <Play className="size-4 rotate-0" aria-hidden /> : <RotateCw className="size-4" aria-hidden />}
                  {cmdLabel(cmd)}
                </span>
              </Tile3D>
            ))}
            <Tile3D
              tone="neutre"
              align="center"
              disabled={!editing || body.length === 0}
              onPress={() => setBody(body.slice(0, -1))}
              aria-label="Enlever la dernière carte"
              className={DOCK_TILE}
            >
              <Delete className="mx-auto h-6 w-6" strokeWidth={2.6} aria-hidden />
            </Tile3D>
          </div>
          <ActionButton3D tone="green" disabled={!editing} shine={editing && body.length > 0} onClick={() => launch()} ariaLabel="Lancer la tortue">
            <Play className="h-8 w-8 fill-current" aria-hidden />
          </ActionButton3D>
        </CodeDock>
      )}
    </Frame>
  );
}

// ---------------------------------------------------------------------------
// Le plan de la ville
// ---------------------------------------------------------------------------

export function CoordGame({
  challenge,
  stage,
  index,
  total,
  title = "Code avec Pio",
  label = "Leçon",
  onDone,
  onExit,
}: GameProps<CoordChallenge>) {
  const first = challenge.targets[0];
  // L'énoncé, puis la première adresse.
  const { line, say, status, replay } = useLine(challenge.consigne, [first.voice]);
  const [step, setStep] = useState(0);
  const [bitou, setBitou] = useState({ x: 0, y: 0 });
  const [oops, setOops] = useState<string | null>(null);
  const [won, setWon] = useState(false);
  const [hints, setHints] = useState(0);
  const [celebration, setCelebration] = useState<number | null>(null);
  const attempts = useRef(1);
  const size = challenge.size;
  const current = challenge.targets[Math.min(step, challenge.targets.length - 1)];

  const pick = (x: number, y: number) => {
    if (won) return;
    buzz(8);
    if (x !== current.x || y !== current.y) {
      attempts.current++;
      setOops(`${x},${y}`);
      say("retour.coord.non", { then: [current.voice] });
      return;
    }
    setOops(null);
    setBitou({ x, y });
    playSfx("pas");
    const next = step + 1;
    if (next >= challenge.targets.length) {
      setStep(next);
      setWon(true);
      setCelebration((count) => (count ?? 0) + 1);
      playSfx("reussite");
      say("retour.bravo.coord", { then: ["bouton.vert"] });
      return;
    }
    setStep(next);
    playNote("note-y");
    say(challenge.targets[next].voice);
  };

  const hint = () => {
    if (won) return;
    setHints((count) => count + 1);
    say("aide.coord", { then: [current.voice] });
  };

  return (
    <Frame
      id={challenge.id}
      kind="coords"
      title={title}
      label={label}
      index={index}
      total={total}
      line={line.shown}
      status={status}
      replay={replay}
      pio={won ? "cheer" : oops ? "encourage" : "ask"}
      stage={stage}
      mood={won ? "joie" : oops ? "curieux" : "idle"}
      won={won}
      celebration={celebration}
      onExit={onExit}
      onHint={hint}
    >
      {!won && (
        <p className="mb-1.5 text-center font-display text-3xl font-extrabold text-teal-800" data-target={`${current.x},${current.y}`}>
          ({current.x}, {current.y})
        </p>
      )}
      <div className="mx-auto grid w-[min(360px,100%,32svh)] grid-cols-[auto_1fr] gap-1">
        {/* L'axe des y, de bas en haut, puis la grille. */}
        <div className="grid" style={{ gridTemplateRows: `repeat(${size}, minmax(0, 1fr))` }} aria-hidden>
          {Array.from({ length: size }, (_, row) => (
            <span key={row} className="flex items-center pr-1 font-display text-sm font-extrabold text-amber-900">
              {size - 1 - row}
            </span>
          ))}
        </div>
        <div
          role="group"
          aria-label="Le plan de la ville"
          className="grid aspect-square gap-1 rounded-2xl border-2 border-white bg-slate-300 p-1 shadow-[0_4px_0_#64748b]"
          style={{ gridTemplateColumns: `repeat(${size}, minmax(0, 1fr))` }}
        >
          {Array.from({ length: size * size }, (_, cell) => {
            const row = Math.floor(cell / size);
            const x = cell % size;
            const y = size - 1 - row;
            const here = bitou.x === x && bitou.y === y;
            return (
              <button
                key={cell}
                type="button"
                onClick={() => pick(x, y)}
                aria-label={`Adresse ${x}, ${y}`}
                data-coord={`${x},${y}`}
                className={`relative flex aspect-square items-end justify-center rounded-lg bg-[#fff7e0] shadow-[inset_0_-3px_0_rgba(100,116,139,0.35)] gk-focus ${
                  oops === `${x},${y}` ? "gk-motion animate-[gk-shake-soft_0.45s_ease-in-out] ring-4 ring-orange-400" : ""
                }`}
              >
                {here && <Bitou stage={stage} className="h-[110%] transition-all duration-300" />}
              </button>
            );
          })}
        </div>
        <span aria-hidden />
        <div className="grid" style={{ gridTemplateColumns: `repeat(${size}, minmax(0, 1fr))` }} aria-hidden>
          {Array.from({ length: size }, (_, x) => (
            <span key={x} className="text-center font-display text-sm font-extrabold text-amber-900">
              {x}
            </span>
          ))}
        </div>
      </div>
      {won && <ContinueButton onPress={() => onDone({ attempts: attempts.current, hints })} />}
    </Frame>
  );
}

// ---------------------------------------------------------------------------
// Le langage des 0 et des 1
// ---------------------------------------------------------------------------

export function BinaryGame({
  challenge,
  stage,
  index,
  total,
  title = "Code avec Pio",
  label = "Leçon",
  onDone,
  onExit,
}: GameProps<BinaryChallenge>) {
  const { line, say, status, replay } = useLine(challenge.consigne);
  const [faceUp, setFaceUp] = useState<readonly boolean[]>(BINARY_CARDS.map(() => false));
  const [won, setWon] = useState(false);
  const [hints, setHints] = useState(0);
  const [glow, setGlow] = useState<number | null>(null);
  const [celebration, setCelebration] = useState<number | null>(null);
  const flips = useRef(0);
  const value = binaryValue(faceUp);

  const flip = (rank: number) => {
    if (won) return;
    buzz(8);
    playSfx("carte");
    flips.current++;
    setGlow(null);
    const next = faceUp.map((up, at) => (at === rank ? !up : up));
    setFaceUp(next);
    if (binaryValue(next) === challenge.target) {
      setWon(true);
      setCelebration((count) => (count ?? 0) + 1);
      playSfx("reussite");
      say("retour.bravo.binaire", { then: ["bouton.vert"] });
    }
  };

  const hint = () => {
    if (won) return;
    setHints((count) => count + 1);
    // La plus grande carte qui manque (ou de trop) : celle qu'il faut retourner.
    const wanted = BINARY_CARDS.map((card, rank) => ((challenge.target & card) !== 0) !== faceUp[rank]);
    setGlow(wanted.indexOf(true));
    say("aide.binaire");
  };

  return (
    <Frame
      id={challenge.id}
      kind="binary"
      title={title}
      label={label}
      index={index}
      total={total}
      line={line.shown}
      status={status}
      replay={replay}
      pio={won ? "cheer" : "ask"}
      stage={stage}
      mood={won ? "joie" : "idle"}
      won={won}
      celebration={celebration}
      onExit={onExit}
      onHint={hint}
    >
      <p className="mb-2 text-center font-display text-lg font-extrabold text-amber-950">
        Montre le nombre <span className="text-3xl text-teal-700">{challenge.target}</span>
      </p>
      <div role="group" aria-label="Les cartes à points" className="grid grid-cols-4 gap-2">
        {BINARY_CARDS.map((card, rank) => (
          <button
            key={card}
            type="button"
            onClick={() => flip(rank)}
            aria-pressed={faceUp[rank]}
            aria-label={`Carte ${card} : ${faceUp[rank] ? "points visibles" : "retournée"}`}
            data-card={card}
            className={`flex aspect-[3/4] flex-col items-center justify-center gap-1 rounded-2xl border-[3px] p-1 shadow-[0_4px_0_#b8862f] transition-transform duration-200 gk-focus ${
              faceUp[rank] ? "border-white bg-white" : "border-white bg-[repeating-linear-gradient(45deg,#0f766e_0_6px,#115e59_6px_12px)]"
            } ${glow === rank ? "gk-motion animate-[gk-pop_0.9s_ease-in-out_infinite] ring-4 ring-savanna-sun" : ""}`}
          >
            {faceUp[rank] && (
              <span className="flex flex-wrap items-center justify-center gap-1" aria-hidden>
                {Array.from({ length: card }, (_, dot) => (
                  <span key={dot} className="size-2.5 rounded-full bg-amber-900" />
                ))}
              </span>
            )}
          </button>
        ))}
        {faceUp.map((up, rank) => (
          <span key={rank} className="text-center font-display text-2xl font-extrabold text-amber-900" aria-hidden>
            {up ? "1" : "0"}
          </span>
        ))}
      </div>
      <p className="mt-1 text-center font-display text-base font-extrabold text-teal-800" aria-live="polite" data-value={value}>
        {binaryDigits(faceUp)} = {value}
      </p>
      {won && <ContinueButton onPress={() => onDone({ attempts: Math.max(1, flips.current - 2), hints })} />}
    </Frame>
  );
}

// ---------------------------------------------------------------------------
// Ranger les sacs
// ---------------------------------------------------------------------------

const BAG_NAMES = ["A", "B", "C", "D", "E", "F"];

export function SortGame({
  challenge,
  stage,
  index,
  total,
  title = "Code avec Pio",
  label = "Leçon",
  onDone,
  onExit,
}: GameProps<SortChallenge>) {
  const { line, say, status, replay } = useLine(challenge.consigne);
  // Chaque sac garde son nom (sa lettre) et son poids caché.
  const [bags, setBags] = useState(() => challenge.weights.map((weight, rank) => ({ name: BAG_NAMES[rank], weight })));
  const [selected, setSelected] = useState<readonly number[]>([]);
  const [tilt, setTilt] = useState<"left" | "right" | null>(null);
  const [won, setWon] = useState(false);
  const [hints, setHints] = useState(0);
  const [celebration, setCelebration] = useState<number | null>(null);
  const weighings = useRef(0);

  const choose = (rank: number) => {
    if (won) return;
    buzz(8);
    playSfx("carte");
    if (selected.includes(rank)) {
      setSelected(selected.filter((at) => at !== rank));
      setTilt(null);
      return;
    }
    const next = selected.length >= 2 ? [rank] : [...selected, rank];
    setSelected(next);
    setTilt(null);
    if (next.length === 2) {
      weighings.current++;
      const [a, b] = [...next].sort((x, y) => x - y);
      // La balance penche du côté du sac le plus lourd (le sac de gauche à gauche).
      setTilt(bags[a].weight > bags[b].weight ? "left" : "right");
      playSfx("pas");
      say("tri.pese");
    }
  };

  const swap = () => {
    if (selected.length !== 2 || won) return;
    const [a, b] = selected;
    const next = swapBags(bags, a, b);
    setBags(next);
    setSelected([]);
    setTilt(null);
    playSfx("carte");
    if (isSortedLightToHeavy(next.map((bag) => bag.weight))) {
      setWon(true);
      setCelebration((count) => (count ?? 0) + 1);
      playSfx("reussite");
      say("retour.bravo.tri", { then: ["bouton.vert"] });
    }
  };

  const hint = () => {
    if (won) return;
    setHints((count) => count + 1);
    // Deux voisins mal rangés : Pio les montre.
    const rank = bags.findIndex((bag, at) => at > 0 && bags[at - 1].weight > bag.weight);
    if (rank > 0) setSelected([rank - 1, rank]);
    say("aide.tri");
  };

  const [left, right] = [...selected].sort((x, y) => x - y);
  return (
    <Frame
      id={challenge.id}
      kind="sort"
      title={title}
      label={label}
      index={index}
      total={total}
      line={line.shown}
      status={status}
      replay={replay}
      pio={won ? "cheer" : "ask"}
      stage={stage}
      mood={won ? "joie" : tilt ? "curieux" : "idle"}
      won={won}
      celebration={celebration}
      onExit={onExit}
      onHint={hint}
    >
      {/* La balance : le fléau penche du côté le plus lourd. */}
      <svg viewBox="0 0 200 90" className="mx-auto mb-2 w-[min(280px,100%)]" role="img" aria-label={tilt ? `La balance penche à ${tilt === "left" ? "gauche" : "droite"}` : "La balance"} data-tilt={tilt ?? undefined}>
        <polygon points="100,40 88,86 112,86" fill="#a16207" />
        <g style={{ transform: `rotate(${tilt === "left" ? -12 : tilt === "right" ? 12 : 0}deg)`, transformOrigin: "100px 40px", transition: "transform 0.5s" }}>
          <rect x="20" y="36" width="160" height="8" rx="4" fill="#ca8a04" />
          <line x1="30" y1="40" x2="30" y2="60" stroke="#78350f" strokeWidth="2" />
          <line x1="170" y1="40" x2="170" y2="60" stroke="#78350f" strokeWidth="2" />
          <path d="M10 60 h40 a20 10 0 0 1 -40 0z" fill="#fbbf24" />
          <path d="M150 60 h40 a20 10 0 0 1 -40 0z" fill="#fbbf24" />
          {left !== undefined && <text x="30" y="56" textAnchor="middle" className="font-display" fontSize="14" fontWeight="800" fill="#78350f">{bags[left].name}</text>}
          {right !== undefined && <text x="170" y="56" textAnchor="middle" className="font-display" fontSize="14" fontWeight="800" fill="#78350f">{bags[right].name}</text>}
        </g>
      </svg>
      <ol aria-label="Les sacs, de gauche à droite" className="grid gap-2" style={{ gridTemplateColumns: `repeat(${bags.length}, minmax(0, 1fr))` }}>
        {bags.map((bag, rank) => (
          <li key={bag.name}>
            <button
              type="button"
              onClick={() => choose(rank)}
              aria-pressed={selected.includes(rank)}
              aria-label={`Sac ${bag.name}, place ${rank + 1}`}
              data-bag={bag.name}
              className={`flex w-full flex-col items-center rounded-2xl border-[3px] p-1 font-display text-xl font-extrabold text-amber-950 shadow-[0_4px_0_#b8862f] transition-transform gk-focus ${
                selected.includes(rank) ? "-translate-y-1 border-savanna-sun bg-amber-100" : "border-white bg-[#fff7e0]"
              }`}
            >
              <svg viewBox="0 0 40 44" className="w-full" aria-hidden>
                <path d="M12 10 q8 -10 16 0 l6 30 q-14 6 -28 0z" fill="#c2410c" />
                <path d="M14 10 q6 -6 12 0" stroke="#7c2d12" strokeWidth="2" fill="none" />
              </svg>
              {bag.name}
            </button>
          </li>
        ))}
      </ol>
      {won ? (
        <ContinueButton onPress={() => onDone({ attempts: Math.max(1, weighings.current - bags.length), hints })} />
      ) : (
        <CodeDock>
          <ActionButton3D
            tone="sky"
            disabled={selected.length !== 2}
            shine={selected.length === 2}
            onClick={swap}
            icon={<ArrowLeftRight className="h-6 w-6" strokeWidth={3} aria-hidden />}
          >
            Échanger
          </ActionButton3D>
        </CodeDock>
      )}
    </Frame>
  );
}
