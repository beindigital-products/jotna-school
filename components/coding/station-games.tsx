"use client";

/**
 * LES DÉFIS DE LA STATION DES ÉTOILES (niveau 6, CM2) : ABSTRAIRE, PASSER
 * AU TEXTE, COMPRENDRE LES DONNÉES ET L'IA.
 *
 * - « Devine le nombre » (`GuessGame`) : 1 à 100, plus grand ou plus petit.
 * - « Le plus court chemin » (`NetworkGame`) : relier deux villages.
 * - « Les listes » (`ListGame`) : l'inventaire de la fusée.
 * - « Apprendre à une machine » (`TrainGame`) : elle range les photos comme
 *   les exemples qu'on lui a montrés.
 * - « Des blocs au texte », « Mes premières lignes » (`CodeTextGame`) : le
 *   même programme en cartes et en texte ; on change une ligne, ou on écrit
 *   avec un clavier de mots.
 *
 * Même coque (`Frame`), mêmes règles : tout est dit, rien ne dit « faux ».
 */

import { Check, Delete, Eraser, Play } from "lucide-react";
import { useEffect, useMemo, useRef, useState } from "react";
import { ActionButton3D, Tile3D } from "@/components/student/game-kit";
import { COUNTRY_OBSTACLE, PILE_SRC } from "@/lib/coding/assets";
import { consigneText, type PioConsigneKey } from "@/lib/coding/consignes";
import type {
  CodeTextChallenge,
  GuessChallenge,
  ListChallenge,
  NetworkChallenge,
  TrainChallenge,
} from "@/lib/coding/curriculum";
import { runProgram, startOf, type Cell, type Dir } from "@/lib/coding/engine";
import {
  applyListOp,
  guessClue,
  halvingBound,
  lineText,
  linesToBlocks,
  nearestLabel,
  pathLength,
  sameList,
  shortestDistance,
  shortestPath,
  type CodeLine,
  type ListOp,
} from "@/lib/coding/station";
import { buzz, playSfx } from "./audio";
import { ContinueButton, DOCK_TILE, Frame, useLine, type GameProps } from "./mini-games";
import { Bitou } from "./parts";
import { ToolGlyph } from "./program-editor";
import { CodeDock } from "./stage";

const same = (a: Cell | null, b: Cell | null) => !!a && !!b && a.row === b.row && a.col === b.col;

/** La voix de chaque village : toucher un village le dit. */
const VILLAGE_VOICE: Partial<Record<string, PioConsigneKey>> = {
  A: "reseau.a",
  B: "reseau.b",
  C: "reseau.c",
  D: "reseau.d",
  E: "reseau.e",
  F: "reseau.f",
};

/** Ce que dit une ligne de code, à voix haute : « Avance de trois cases »… */
function lineVoice(line: CodeLine): PioConsigneKey | null {
  if (line.kind === "avance") {
    const voices: Record<number, PioConsigneKey> = { 1: "texte.avance.1", 2: "texte.avance.2", 3: "texte.avance.3", 4: "texte.avance.4" };
    return voices[line.n] ?? null;
  }
  if (line.kind === "tourne") return line.side === "gauche" ? "texte.gauche" : "texte.droite";
  if (line.kind === "saute") return "texte.saute";
  return null;
}

// ---------------------------------------------------------------------------
// Devine le nombre
// ---------------------------------------------------------------------------

export function GuessGame({ challenge, stage, index, total, title = "Code avec Pio", label = "Leçon", onDone, onExit }: GameProps<GuessChallenge>) {
  const { line, say, status, replay } = useLine(challenge.consigne);
  const [low, setLow] = useState(1);
  const [high, setHigh] = useState(challenge.max);
  const [tries, setTries] = useState<readonly number[]>([]);
  const [won, setWon] = useState(false);
  const [hints, setHints] = useState(0);
  const [celebration, setCelebration] = useState<number | null>(null);
  const bound = halvingBound(challenge.max);

  const guess = (value: number) => {
    if (won || value < low || value > high) return;
    buzz(8);
    const next = [...tries, value];
    setTries(next);
    const clue = guessClue(challenge.secret, value);
    if (clue === "trouve") {
      setWon(true);
      setCelebration((count) => (count ?? 0) + 1);
      playSfx("reussite");
      say(next.length <= bound ? "retour.bravo.devine" : "retour.devine.long", { then: ["bouton.vert"] });
      return;
    }
    playSfx("carte");
    if (clue === "plus") setLow(value + 1);
    else setHigh(value - 1);
    say(clue === "plus" ? "devine.plus" : "devine.moins");
  };

  const hint = () => {
    if (won) return;
    setHints((count) => count + 1);
    say("aide.devine");
  };

  const middle = Math.floor((low + high) / 2);
  return (
    <Frame id={challenge.id} kind="guess" title={title} label={label} index={index} total={total} line={line.shown} status={status} replay={replay}
      pio={won ? "cheer" : "ask"} stage={stage} mood={won ? "joie" : tries.length > 0 ? "curieux" : "idle"} won={won} celebration={celebration} onExit={onExit} onHint={hint}>
      <p className="mb-1.5 text-center font-display text-sm font-extrabold text-teal-800" data-tries={tries.length}>
        Entre {low} et {high} · Essais : {tries.length}
      </p>
      <div role="group" aria-label="Les nombres de 1 à 100" className="grid grid-cols-10 gap-0.5 rounded-2xl border-2 border-white bg-white/70 p-1 shadow">
        {Array.from({ length: challenge.max }, (_, rank) => {
          const value = rank + 1;
          const out = value < low || value > high;
          const tried = tries.includes(value);
          return (
            <button
              key={value}
              type="button"
              disabled={out || won}
              onClick={() => guess(value)}
              aria-label={`${value}`}
              data-number={value}
              className={`aspect-square rounded-md font-display text-[11px] font-extrabold transition-colors gk-focus ${
                won && value === challenge.secret
                  ? "bg-emerald-500 text-white"
                  : tried
                    ? "bg-amber-200 text-amber-900"
                    : out
                      ? "bg-transparent text-amber-900/25"
                      : hints > 0 && value === middle
                        ? "gk-motion animate-[gk-pop_0.9s_ease-in-out_infinite] bg-savanna-sun text-amber-950"
                        : "bg-[#fff7e0] text-amber-950"
              }`}
            >
              {value}
            </button>
          );
        })}
      </div>
      {won && (
        // Couper en deux contre deviner au hasard : la comparaison que la leçon veut montrer.
        <p className="mt-2 text-center font-display text-sm font-extrabold text-teal-800" data-compare>
          Toi : {tries.length} essais · Au hasard : environ 50
        </p>
      )}
      {won && <ContinueButton onPress={() => onDone({ attempts: tries.length <= bound ? 1 : 4, hints })} />}
    </Frame>
  );
}

// ---------------------------------------------------------------------------
// Le plus court chemin
// ---------------------------------------------------------------------------

export function NetworkGame({ challenge, stage, index, total, title = "Code avec Pio", label = "Leçon", onDone, onExit }: GameProps<NetworkChallenge>) {
  const { line, say, hush, status, replay } = useLine(challenge.consigne);
  const best = useMemo(() => shortestDistance(challenge.roads, challenge.from, challenge.to), [challenge]);
  const bestPath = useMemo(() => shortestPath(challenge.roads, challenge.from, challenge.to) ?? [], [challenge]);
  const [path, setPath] = useState<readonly string[]>([challenge.from]);
  const [won, setWon] = useState(false);
  const [long, setLong] = useState(false);
  const [hints, setHints] = useState(0);
  const [celebration, setCelebration] = useState<number | null>(null);
  const attempts = useRef(0);
  const byId = new Map(challenge.nodes.map((node) => [node.id, node]));
  const length = pathLength(challenge.roads, path) ?? 0;

  const tap = (id: string) => {
    if (won) return;
    hush();
    // Arrivé par un trajet trop long : le toucher suivant repart du village de départ.
    const base = long ? [challenge.from] : path;
    const last = base[base.length - 1];
    if (id === last) {
      if (long) reset();
      return;
    }
    if (pathLength(challenge.roads, [last, id]) === null) {
      buzz(40);
      say("reseau.pasroute");
      return;
    }
    buzz(8);
    playSfx("pas");
    const next = [...base, id];
    setPath(next);
    setLong(false);
    if (id !== challenge.to) {
      const voice = VILLAGE_VOICE[id];
      if (voice) say(voice);
      return;
    }
    attempts.current++;
    if (pathLength(challenge.roads, next) === best) {
      setWon(true);
      setCelebration((count) => (count ?? 0) + 1);
      playSfx("reussite");
      say("retour.bravo.reseau", { then: ["bouton.vert"] });
      return;
    }
    setLong(true);
    say("retour.reseau.long");
  };

  const reset = () => {
    setPath([challenge.from]);
    setLong(false);
    playSfx("carte");
    say("reseau.recommence");
  };

  // L'aide monte d'un cran : d'abord additionner, puis Pio montre le plus court trajet.
  const hint = () => {
    if (won) return;
    const next = hints + 1;
    setHints(next);
    say(next === 1 ? "aide.reseau" : "aide.3");
  };
  const shown = hints >= 2;
  const onBest = (road: { from: string; to: string }) =>
    bestPath.some((id, rank) => rank > 0 && ((bestPath[rank - 1] === road.from && id === road.to) || (bestPath[rank - 1] === road.to && id === road.from)));

  const here = byId.get(path[path.length - 1]);
  /** Pour le lecteur d'écran : les routes qui partent d'un village, et où est Bitou. */
  const villageRoads = (id: string) => {
    const roads = challenge.roads
      .filter((road) => road.from === id || road.to === id)
      .map((road) => `vers ${byId.get(road.from === id ? road.to : road.from)?.name ?? ""}, ${road.length} km`);
    return `${here?.id === id ? "Bitou est ici. " : ""}Routes : ${roads.join(" ; ")}.`;
  };
  return (
    <Frame id={challenge.id} kind="network" title={title} label={label} index={index} total={total} line={line.shown} status={status} replay={replay}
      pio={won ? "cheer" : long ? "encourage" : "ask"} stage={stage} mood={won ? "joie" : long ? "curieux" : "idle"} won={won} celebration={celebration} onExit={onExit} onHint={hint}>
      <p className="mb-1 text-center font-display text-sm font-extrabold text-teal-800" data-length={length} aria-live="polite">
        Ton trajet : {length} km
      </p>
      <svg viewBox="0 0 100 70" role="group" aria-label="Le réseau des villages" className="w-full rounded-2xl border-2 border-white bg-[#e8f5e9] shadow">
        {challenge.roads.map((road) => {
          const a = byId.get(road.from);
          const b = byId.get(road.to);
          if (!a || !b) return null;
          const used = path.some((id, rank) => rank > 0 && ((path[rank - 1] === road.from && id === road.to) || (path[rank - 1] === road.to && id === road.from)));
          return (
            <g key={`${road.from}-${road.to}`}>
              <line x1={a.x} y1={a.y} x2={b.x} y2={b.y} stroke={used ? "#ea580c" : "#a16207"} strokeWidth={used ? 2.2 : 1.4} strokeLinecap="round" />
              {shown && !used && onBest(road) && (
                <line x1={a.x} y1={a.y} x2={b.x} y2={b.y} stroke="#16a34a" strokeWidth={1.6} strokeDasharray="2 1.6" strokeLinecap="round" data-hint-road />
              )}
              <text x={(a.x + b.x) / 2} y={(a.y + b.y) / 2 - 1.5} textAnchor="middle" fontSize="4.2" fontWeight="800" fill="#78350f">
                {road.length}
              </text>
            </g>
          );
        })}
        {challenge.nodes.map((node) => {
          const goal = node.id === challenge.to;
          const start = node.id === challenge.from;
          return (
            <g key={node.id} role="button" tabIndex={0} aria-label={`Village ${node.name}. ${villageRoads(node.id)}`} data-village={node.id} onClick={() => tap(node.id)}
              onKeyDown={(event) => {
                if (event.key !== "Enter" && event.key !== " ") return;
                event.preventDefault();
                tap(node.id);
              }}
              className="group cursor-pointer outline-none">
              <circle cx={node.x} cy={node.y} r={7.5} fill="none" stroke="#f59e0b" strokeWidth={1.4} className="opacity-0 group-focus-visible:opacity-100" />
              <circle cx={node.x} cy={node.y} r={5.5} fill={goal ? "#16a34a" : start ? "#0f766e" : "#fff7e0"} stroke="#78350f" strokeWidth={1} />
              <text x={node.x} y={node.y + 1.6} textAnchor="middle" fontSize="4.6" fontWeight="800" fill={goal || start ? "#fff" : "#78350f"}>
                {node.name}
              </text>
            </g>
          );
        })}
        {here && (
          <foreignObject x={here.x - 6} y={here.y - 15} width={12} height={12}>
            <Bitou stage={stage} className="h-full w-full" />
          </foreignObject>
        )}
      </svg>
      {won ? (
        <ContinueButton onPress={() => onDone({ attempts: attempts.current, hints })} />
      ) : (
        <CodeDock>
          <ActionButton3D tone="white" disabled={path.length < 2} onClick={reset} icon={<Eraser className="h-5 w-5" strokeWidth={2.6} aria-hidden />}>
            Recommencer le trajet
          </ActionButton3D>
        </CodeDock>
      )}
    </Frame>
  );
}

// ---------------------------------------------------------------------------
// Les listes
// ---------------------------------------------------------------------------

export function ListGame({ challenge, stage, index, total, title = "Code avec Pio", label = "Leçon", onDone, onExit }: GameProps<ListChallenge>) {
  const { line, say, sayAfter, status, replay } = useLine(challenge.consigne);
  const [list, setList] = useState<readonly string[]>(challenge.start);
  const [phase, setPhase] = useState<"edit" | "check" | "won">("edit");
  const [checking, setChecking] = useState<number | null>(null);
  const [hints, setHints] = useState(0);
  const [celebration, setCelebration] = useState<number | null>(null);
  const ops = useRef(0);
  const timers = useRef<ReturnType<typeof setTimeout>[]>([]);
  useEffect(() => () => timers.current.forEach(clearTimeout), []);
  const byId = new Map(challenge.items.map((item) => [item.id, item]));

  const apply = (op: ListOp) => {
    if (phase !== "edit") return;
    buzz(8);
    playSfx("carte");
    ops.current++;
    setList(applyListOp(list, op));
    if (op.kind !== "add") {
      say(op.kind === "removeFirst" ? "liste.premier" : "liste.dernier");
      return;
    }
    const item = byId.get(op.item);
    if (item) say(item.voice);
  };

  /** Parcourir : Bitou passe sur chaque objet, un après l'autre, puis dit si la liste est celle de Pio. */
  const walk = () => {
    if (phase !== "edit") return;
    buzz(8);
    const right = sameList(list, challenge.target);
    setPhase("check");
    playSfx("lancer");
    // Le nom du dernier objet ajouté va au bout, puis Pio annonce le parcours.
    sayAfter(right ? "liste.parcours" : "liste.pasjuste");
    list.forEach((_, rank) => {
      timers.current.push(setTimeout(() => { setChecking(rank); playSfx("pas"); }, 500 * (rank + 1)));
    });
    timers.current.push(setTimeout(() => {
      setChecking(null);
      if (!right) {
        setPhase("edit");
        return;
      }
      setPhase("won");
      setCelebration((count) => (count ?? 0) + 1);
      playSfx("reussite");
      sayAfter("retour.bravo.liste", { then: ["bouton.vert"] });
    }, 500 * (list.length + 1)));
  };

  /** Ce qu'il faut faire ensuite pour aller vers la liste de Pio (l'aide du deuxième cran). */
  const nextStep = (): "removeFirst" | "removeLast" | "walk" | string => {
    if (sameList(list, challenge.target)) return "walk";
    const prefix = list.every((id, rank) => challenge.target[rank] === id) && list.length < challenge.target.length;
    if (prefix) return challenge.target[list.length];
    return list[0] !== challenge.target[0] ? "removeFirst" : "removeLast";
  };
  // L'aide monte d'un cran : d'abord comparer case par case, puis Pio montre la touche suivante.
  const hint = () => {
    if (phase !== "edit") return;
    const next = hints + 1;
    setHints(next);
    say(next === 1 ? "aide.liste" : "aide.3");
  };
  const pointed = hints >= 2 && phase === "edit" ? nextStep() : null;
  const pulse = (key: string) => (pointed === key ? "gk-motion animate-[gk-pop_0.9s_ease-in-out_infinite]" : "");

  const row = (items: readonly string[], name: string, active?: number | null) => (
    <ol aria-label={name} className="flex min-h-[56px] flex-wrap items-center gap-1.5 rounded-2xl border-2 border-white bg-white/80 p-1.5 shadow">
      {items.map((id, rank) => {
        const item = byId.get(id);
        return (
          <li key={`${id}-${rank}`} aria-label={`${rank + 1} : ${item?.name ?? id}`} data-item={id}
            className={`flex size-12 items-center justify-center rounded-xl bg-[#fff7e0] shadow gk-motion transition-transform ${active === rank ? "scale-110 ring-4 ring-savanna-sun" : ""}`}>
            {/* eslint-disable-next-line @next/next/no-img-element */}
            {item && <img src={item.image} alt="" className="size-10 object-contain mix-blend-multiply" />}
          </li>
        );
      })}
    </ol>
  );

  const won = phase === "won";
  return (
    <Frame id={challenge.id} kind="list" title={title} label={label} index={index} total={total} line={line.shown} status={status} replay={replay}
      pio={won ? "cheer" : "ask"} stage={stage} mood={won ? "joie" : phase === "check" ? "danse" : "idle"} won={won} celebration={celebration} onExit={onExit} onHint={hint}>
      <p className="mb-1 font-display text-xs font-extrabold text-amber-900">La liste de Pio</p>
      {row(challenge.target, "La liste de Pio")}
      <p className="mb-1 mt-2 font-display text-xs font-extrabold text-amber-900">L&apos;inventaire de la fusée</p>
      <div data-list={list.join(",")}>{row(list, "L'inventaire de la fusée", checking)}</div>
      {won ? (
        <ContinueButton onPress={() => onDone({ attempts: ops.current <= challenge.bestOps ? 1 : 4, hints })} />
      ) : (
        <CodeDock>
          <div className="grid gap-2" style={{ gridTemplateColumns: `repeat(${challenge.items.length}, minmax(0, 1fr))` }}>
            {challenge.items.map((item, rank) => (
              <Tile3D key={item.id} tone={rank} align="center" disabled={phase !== "edit"} onPress={() => apply({ kind: "add", item: item.id })}
                aria-label={`Ajouter ${item.name}`} className={`${DOCK_TILE} ${pulse(item.id)}`}>
                <span className="flex flex-col items-center gap-0.5">
                  {/* eslint-disable-next-line @next/next/no-img-element */}
                  <img src={item.image} alt="" className="size-8 object-contain" />
                  <span className="font-display text-[11px] font-extrabold">ajouter</span>
                </span>
              </Tile3D>
            ))}
          </div>
          <div className="grid grid-cols-2 gap-2">
            <Tile3D tone="neutre" align="center" disabled={phase !== "edit" || list.length === 0} onPress={() => apply({ kind: "removeFirst" })} aria-label="Retirer le premier" className={`${DOCK_TILE} ${pulse("removeFirst")}`}>
              <span className="font-display text-sm font-extrabold">retirer le premier</span>
            </Tile3D>
            <Tile3D tone="neutre" align="center" disabled={phase !== "edit" || list.length === 0} onPress={() => apply({ kind: "removeLast" })} aria-label="Retirer le dernier" className={`${DOCK_TILE} ${pulse("removeLast")}`}>
              <span className="font-display text-sm font-extrabold">retirer le dernier</span>
            </Tile3D>
          </div>
          <ActionButton3D tone="green" disabled={phase !== "edit" || list.length === 0} shine={phase === "edit" && list.length > 0} onClick={walk}
            className={pulse("walk")} icon={<Play className="h-6 w-6 fill-current" aria-hidden />}>
            Parcourir la liste
          </ActionButton3D>
        </CodeDock>
      )}
    </Frame>
  );
}

// ---------------------------------------------------------------------------
// Apprendre à une machine
// ---------------------------------------------------------------------------

export function TrainGame({ challenge, stage, index, total, title = "Code avec Pio", label = "Leçon", onDone, onExit }: GameProps<TrainChallenge>) {
  const { line, say, sayAfter, status, replay } = useLine(challenge.consigne);
  const [labels, setLabels] = useState<Partial<Record<string, string>>>({});
  const [selected, setSelected] = useState(challenge.training[0].id);
  const [phase, setPhase] = useState<"label" | "test" | "won">("label");
  const [guesses, setGuesses] = useState<Record<string, string>>({});
  const [shown, setShown] = useState(0);
  const [wrong, setWrong] = useState<ReadonlySet<string>>(new Set());
  const [hints, setHints] = useState(0);
  const [celebration, setCelebration] = useState<number | null>(null);
  const attempts = useRef(0);
  const timers = useRef<ReturnType<typeof setTimeout>[]>([]);
  useEffect(() => () => timers.current.forEach(clearTimeout), []);
  const labelName = (id: string | undefined) => challenge.labels.find((entry) => entry.id === id)?.name ?? "…";

  const give = (labelId: string) => {
    if (phase !== "label") return;
    buzz(8);
    playSfx("carte");
    const next = { ...labels, [selected]: labelId };
    setLabels(next);
    setWrong((current) => { const copy = new Set(current); copy.delete(selected); return copy; });
    const left = challenge.training.find((example) => !next[example.id]);
    if (left) setSelected(left.id);
    const spoken = challenge.labels.find((entry) => entry.id === labelId);
    if (spoken) say(spoken.voice);
  };

  const train = () => {
    if (challenge.training.some((example) => !labels[example.id])) {
      say("train.tout");
      return;
    }
    attempts.current++;
    const taught = challenge.training.map((example) => ({ ...example, label: labels[example.id] as string }));
    const result = Object.fromEntries(challenge.tests.map((test) => [test.id, nearestLabel(taught, test.features) ?? ""]));
    setGuesses(result);
    setPhase("test");
    setShown(0);
    say("train.essai");
    challenge.tests.forEach((_, rank) => {
      timers.current.push(setTimeout(() => { setShown(rank + 1); playSfx("bip"); }, 900 * (rank + 1)));
    });
    timers.current.push(setTimeout(() => {
      const ok = challenge.tests.every((test) => result[test.id] === test.label);
      if (ok) {
        setPhase("won");
        setCelebration((count) => (count ?? 0) + 1);
        playSfx("reussite");
        sayAfter("retour.bravo.train", { then: ["bouton.vert"] });
        return;
      }
      // La machine s'est trompée : elle a appris de mauvais exemples. On les montre.
      const mistakes = challenge.training.filter((example) => labels[example.id] !== example.label).map((example) => example.id);
      setWrong(new Set(mistakes));
      if (mistakes[0]) setSelected(mistakes[0]);
      sayAfter("retour.train.non");
      timers.current.push(setTimeout(() => setPhase("label"), 1600));
    }, 900 * (challenge.tests.length + 1)));
  };

  const hint = () => {
    if (phase !== "label") return;
    setHints((count) => count + 1);
    const bad = challenge.training.find((example) => labels[example.id] && labels[example.id] !== example.label);
    if (bad) setSelected(bad.id);
    say(challenge.help ?? "aide.train");
  };

  const won = phase === "won";
  return (
    <Frame id={challenge.id} kind="train" title={title} label={label} index={index} total={total} line={line.shown} status={status} replay={replay}
      pio={won ? "cheer" : wrong.size > 0 ? "encourage" : "ask"} stage={stage} mood={won ? "joie" : phase === "test" ? "curieux" : "idle"} won={won} celebration={celebration} onExit={onExit} onHint={hint}>
      {phase === "label" ? (
        <>
          <p className="mb-1 font-display text-xs font-extrabold text-amber-900">Les exemples pour la machine</p>
          <ul aria-label="Les exemples" className="grid grid-cols-4 gap-1.5">
            {challenge.training.map((example) => (
              <li key={example.id}>
                <button type="button" onClick={() => { setSelected(example.id); say(example.voice); }} aria-pressed={selected === example.id}
                  aria-label={`${consigneText(example.voice)} Étiquette : ${labelName(labels[example.id])}`} data-example={example.id} data-label={labels[example.id]}
                  className={`flex w-full flex-col items-center rounded-xl border-[3px] bg-white p-1 shadow gk-focus ${wrong.has(example.id) ? "border-orange-400 gk-motion animate-[gk-shake-soft_0.45s_ease-in-out]" : selected === example.id ? "border-savanna-sun" : "border-white"}`}>
                  {/* eslint-disable-next-line @next/next/no-img-element */}
                  <img src={example.image} alt="" className="aspect-square w-full rounded-lg object-contain" />
                  <span className="font-display text-[11px] font-extrabold text-amber-950">{labelName(labels[example.id])}</span>
                </button>
              </li>
            ))}
          </ul>
        </>
      ) : (
        <>
          <p className="mb-1 font-display text-xs font-extrabold text-amber-900">La machine essaie toute seule</p>
          <ul aria-label="Les photos nouvelles" className="grid grid-cols-2 gap-2">
            {challenge.tests.map((test, rank) => {
              const guess = guesses[test.id];
              const visible = rank < shown || won;
              const right = guess === test.label;
              return (
                <li key={test.id} data-test={test.id} data-guess={visible ? guess : undefined}
                  className={`flex flex-col items-center rounded-2xl border-[3px] bg-white p-1.5 shadow ${visible ? (right ? "border-emerald-500" : "border-orange-400") : "border-white"}`}>
                  {/* eslint-disable-next-line @next/next/no-img-element */}
                  <img src={test.image} alt={consigneText(test.voice)} className="aspect-square w-full rounded-lg object-contain" />
                  <span className="font-display text-sm font-extrabold text-amber-950">{visible ? `La machine : ${labelName(guess)}` : "…"}</span>
                </li>
              );
            })}
          </ul>
        </>
      )}
      {won ? (
        <ContinueButton onPress={() => onDone({ attempts: attempts.current, hints })} />
      ) : phase === "label" ? (
        <CodeDock>
          <div className="grid grid-cols-2 gap-2">
            {challenge.labels.map((entry, rank) => (
              <Tile3D key={entry.id} tone={rank} align="center" onPress={() => give(entry.id)} aria-label={consigneText(entry.voice)} className={DOCK_TILE}>
                <span className="font-display text-base font-extrabold">{entry.name}</span>
              </Tile3D>
            ))}
          </div>
          <ActionButton3D tone="green" shine={challenge.training.every((example) => labels[example.id])} onClick={train} icon={<Check className="h-6 w-6" strokeWidth={3} aria-hidden />}>
            Entraîner la machine
          </ActionButton3D>
        </CodeDock>
      ) : null}
    </Frame>
  );
}

// ---------------------------------------------------------------------------
// Des blocs au texte, mes premières lignes
// ---------------------------------------------------------------------------

/** La petite grille où Bitou joue le programme écrit. */
function MiniGrid({ rows, pos, heading, stage, obstacle }: { rows: readonly string[]; pos: Cell; heading: Dir; stage: number; obstacle: { src: string; alt: string } }) {
  const cols = rows[0].length;
  return (
    <div role="group" aria-label={`Grille de ${rows.length} sur ${cols} cases`} className="mx-auto grid aspect-square w-[min(220px,60%,24svh)] [@media(max-height:700px)]:w-[19svh] gap-1 rounded-2xl border-2 border-white bg-savanna-sand-deep p-1.5 shadow"
      style={{ gridTemplateColumns: `repeat(${cols}, minmax(0, 1fr))` }}>
      {rows.flatMap((line, row) => [...line].map((mark, col) => (
        <div key={`${row},${col}`} data-cell={`${row},${col}`} className="relative flex aspect-square items-center justify-center rounded-md bg-[#fde9a8]">
          {mark === "S" && (
            // eslint-disable-next-line @next/next/no-img-element
            <img src={obstacle.src} alt={obstacle.alt} className="size-[80%] object-contain mix-blend-multiply" />
          )}
          {mark === "P" && !same(pos, { row, col }) && (
            // eslint-disable-next-line @next/next/no-img-element
            <img src={PILE_SRC} alt="La pile" className="size-[75%] rounded" />
          )}
          {same(pos, { row, col }) && (
            <span data-testid="bitou-cell" className="absolute inset-0 flex items-end justify-center">
              <Bitou stage={stage as 0} className={`h-[110%] ${heading === "left" ? "-scale-x-100" : ""}`} />
            </span>
          )}
        </div>
      )))}
    </div>
  );
}

export function CodeTextGame({ challenge, stage, index, total, title = "Code avec Pio", label = "Leçon", onDone, onExit, country = 6, stepMs = 450 }: GameProps<CodeTextChallenge> & { country?: number; stepMs?: number }) {
  const level = useMemo(() => ({ id: challenge.id, rows: challenge.rows, maxBlocks: 99, heading: challenge.heading }), [challenge]);
  const start = useMemo(() => startOf(level), [level]);
  const { line, say, hush, status, replay } = useLine(challenge.consigne);
  const [lines, setLines] = useState<readonly CodeLine[]>(challenge.start ?? []);
  const [phase, setPhase] = useState<"edit" | "run" | "won">("edit");
  const [view, setView] = useState<{ pos: Cell; heading: Dir }>({ pos: start, heading: challenge.heading ?? "right" });
  const [active, setActive] = useState<number | null>(null);
  const [hints, setHints] = useState(0);
  const [celebration, setCelebration] = useState<number | null>(null);
  const attempts = useRef(0);
  const timers = useRef<ReturnType<typeof setTimeout>[]>([]);
  useEffect(() => () => timers.current.forEach(clearTimeout), []);
  const obstacle = COUNTRY_OBSTACLE[country] ?? COUNTRY_OBSTACLE[1];

  /** Le mode « des blocs au texte » : toucher un nombre ou un sens le change. */
  const edit = (rank: number) => {
    if (phase !== "edit" || challenge.mode !== "edit") return;
    playSfx("carte");
    const changed = lines.map((entry, at): CodeLine => {
      if (at !== rank) return entry;
      if (entry.kind === "avance") return { ...entry, n: (entry.n % 4) + 1 };
      if (entry.kind === "tourne") return { ...entry, side: entry.side === "gauche" ? "droite" : "gauche" };
      return entry;
    });
    setLines(changed);
    // La ligne changée se dit : l'enfant entend ce qu'il vient d'écrire.
    const voice = lineVoice(changed[rank]);
    if (voice) say(voice);
    else hush();
  };

  const add = (entry: CodeLine) => {
    if (phase !== "edit") return;
    if (lines.length >= challenge.maxLines) { say("retour.plein"); return; }
    buzz(8);
    playSfx("carte");
    const voice = lineVoice(entry);
    if (voice) say(voice);
    else hush();
    setLines([...lines, entry]);
  };

  const launch = (program = lines, demo = false) => {
    if (program.length === 0) { say(challenge.consigne); return; }
    if (!demo) attempts.current++;
    const result = runProgram(level, linesToBlocks(program));
    setPhase("run");
    setView({ pos: start, heading: challenge.heading ?? "right" });
    playSfx("lancer");
    result.steps.forEach((step, rank) => {
      timers.current.push(setTimeout(() => {
        setView({ pos: step.pos, heading: step.heading });
        setActive(step.index);
        // Un choc ne fait pas de bruit d'échec (décision D9) : une vibration, puis Pio le dit.
        if (step.kind === "bump") buzz(40);
        else playSfx("pas");
      }, stepMs * (rank + 1)));
    });
    timers.current.push(setTimeout(() => {
      setActive(null);
      if (result.outcome === "success" && !demo) {
        setPhase("won");
        setCelebration((count) => (count ?? 0) + 1);
        playSfx("reussite");
        say("retour.bravo.texte", { then: ["bouton.vert"] });
        return;
      }
      if (!demo) say(result.outcome === "bump" ? "retour.choc" : "retour.texte.non");
      timers.current.push(setTimeout(() => {
        setView({ pos: start, heading: challenge.heading ?? "right" });
        setPhase("edit");
      }, 900));
    }, stepMs * (result.steps.length + 1)));
  };

  const hint = () => {
    if (phase !== "edit") return;
    const next = hints + 1;
    setHints(next);
    if (next === 1) { say("aide.texte"); return; }
    say("aide.3");
    setLines(challenge.solution);
    launch(challenge.solution, true);
  };

  const won = phase === "won";
  const editing = phase === "edit";
  return (
    <Frame id={challenge.id} kind="code" title={title} label={label} index={index} total={total} line={line.shown} status={status} replay={replay}
      pio={won ? "cheer" : "ask"} stage={stage} mood={won ? "joie" : "idle"} won={won} celebration={celebration} onExit={onExit} onHint={hint}>
      <MiniGrid rows={challenge.rows} pos={view.pos} heading={view.heading} stage={stage} obstacle={obstacle} />
      <div className="mt-2 grid grid-cols-2 gap-2">
        <ol aria-label="Le programme en cartes" className="flex flex-col gap-1 rounded-2xl bg-[#5b3516]/45 p-1.5">
          {linesToBlocks(lines).map((block, rank) => (
            <li key={rank} className={`flex items-center gap-1 rounded-lg bg-white px-1.5 py-1 text-amber-900 ${active === rank ? "ring-4 ring-savanna-sun" : ""}`}>
              {block.kind === "repeat" ? (
                <>
                  <span className="rounded bg-amber-500 px-1 font-display text-xs font-extrabold text-white">×{block.times}</span>
                  <ToolGlyph tool="forward" className="size-4" />
                </>
              ) : (
                <ToolGlyph tool={block.kind === "turn" ? (block.side === "left" ? "turnLeft" : "turnRight") : block.kind === "jump" ? "jump" : "pick"} className="size-4" />
              )}
            </li>
          ))}
        </ol>
        <ol aria-label="Le programme en texte" className="flex flex-col gap-1 rounded-2xl bg-slate-900 p-1.5 font-mono text-sm text-emerald-300" data-code={lines.map(lineText).join(";")}>
          {lines.map((entry, rank) => (
            <li key={rank}>
              {challenge.mode === "edit" ? (
                <button type="button" disabled={!editing} onClick={() => edit(rank)} aria-label={`Ligne ${rank + 1} : ${lineText(entry)}. Toucher pour changer`}
                  className={`w-full rounded px-1 text-left underline decoration-dotted underline-offset-4 ${active === rank ? "bg-emerald-900" : ""}`}>
                  {lineText(entry)}
                </button>
              ) : (
                <span aria-label={`Ligne ${rank + 1} : ${lineText(entry)}`} className={`block w-full rounded px-1 ${active === rank ? "bg-emerald-900" : ""}`}>
                  {lineText(entry)}
                </span>
              )}
            </li>
          ))}
        </ol>
      </div>
      {won ? (
        <ContinueButton onPress={() => onDone({ attempts: attempts.current, hints, blocks: lines.length, par: challenge.solution.length, lines })} />
      ) : (
        <CodeDock>
          {challenge.mode === "compose" && (
            <div className="grid grid-cols-4 gap-1.5">
              {challenge.palette.map((entry) => (
                <Tile3D key={lineText(entry)} tone={entry.kind === "avance" ? 0 : 3} align="center" disabled={!editing} onPress={() => add(entry)}
                  aria-label={`Écrire ${lineText(entry)}`} className={DOCK_TILE}>
                  <span className="font-mono text-[11px] font-extrabold">{lineText(entry)}</span>
                </Tile3D>
              ))}
              <Tile3D tone="neutre" align="center" disabled={!editing || lines.length === 0} onPress={() => setLines(lines.slice(0, -1))} aria-label="Effacer la dernière ligne" className={DOCK_TILE}>
                <Delete className="mx-auto h-6 w-6" strokeWidth={2.6} aria-hidden />
              </Tile3D>
            </div>
          )}
          <ActionButton3D tone="green" disabled={!editing} shine={editing && lines.length > 0} onClick={() => launch()} ariaLabel="Lancer le programme">
            <Play className="h-8 w-8 fill-current" aria-hidden />
          </ActionButton3D>
        </CodeDock>
      )}
    </Frame>
  );
}
