"use client";

/**
 * « L'ÎLE AUX PIROGUES » : un automate à îles.
 *
 * Une mer, des îles, et sur chaque île deux pirogues : la rouge (◆) et la
 * bleue (●). Une flèche de la couleur de la pirogue montre l'île où elle mène.
 * Bitou saute de pirogue en pirogue selon son ticket.
 *
 * - `follow` (CE1) : toucher les îles une à une pour suivre le ticket ;
 * - `find` (CE2, CM1) : composer un ticket qui mène au trésor ;
 * - `build` (CM2) : dessiner les flèches d'une serrure qui s'ouvre seulement
 *   avec le code secret (toucher une île, puis une pirogue, puis l'île
 *   d'arrivée). Le jeu cherche le plus court ticket qui la met en défaut, et
 *   Bitou le joue devant l'enfant.
 *
 * Pas de texte à lire pour jouer : les pirogues sont des couleurs (et des
 * formes, pour qui distingue mal le rouge du bleu), les îles des images.
 */

import { Delete, Lock, LockOpen, Sailboat } from "lucide-react";
import { useEffect, useMemo, useRef, useState, type ReactNode } from "react";
import { ActionButton3D } from "@/components/student/game-kit";
import type { PioConsigneKey } from "@/lib/coding/consignes";
import {
  checkLock,
  complete,
  emptyLock,
  lockMap,
  shortestTicket,
  ticketWins,
  travel,
  type AutomatonBuild,
  type AutomatonChallenge,
  type AutomatonFind,
  type AutomatonFollow,
  type Canoe,
  type Isle,
  type IslandMap,
} from "@/lib/coding/logic/automaton";
import { buzz, playSfx } from "../audio";
import { ContinueButton, Frame, useLine, type GameProps } from "../mini-games";
import { Bitou } from "../parts";
import { CodeDock } from "../stage";

// ---------------------------------------------------------------------------
// La carte
// ---------------------------------------------------------------------------

/** La largeur et la hauteur de la carte, en unités du dessin. */
const W = 100;
const H = 70;
/** Le rayon d'une île. */
const R = 8.5;

const LAYOUTS: Record<number, readonly (readonly [number, number])[]> = {
  2: [
    [25, 36],
    [75, 36],
  ],
  3: [
    [16, 46],
    [50, 18],
    [84, 46],
  ],
  4: [
    [16, 20],
    [84, 20],
    [84, 52],
    [16, 52],
  ],
  5: [
    [14, 20],
    [50, 13],
    [86, 21],
    [72, 55],
    [28, 55],
  ],
  6: [
    [14, 16],
    [50, 12],
    [86, 16],
    [86, 52],
    [50, 58],
    [14, 52],
  ],
};

/** La serrure : les îles en arc, du départ (à gauche) au coffre (à droite). */
const LOCK_LAYOUTS: Record<number, readonly (readonly [number, number])[]> = {
  3: [
    [16, 48],
    [50, 20],
    [84, 48],
  ],
  4: [
    [12, 50],
    [37, 20],
    [63, 20],
    [88, 50],
  ],
  5: [
    [10, 52],
    [28, 22],
    [50, 14],
    [72, 22],
    [90, 52],
  ],
};

/** Ce qui pousse sur chaque île (des images du catalogue). */
const LANDMARKS = ["maison", "baobab", "manguier", "mosquee", "tente", "arbre"] as const;

const CANOE_COLOR: Record<Canoe, string> = { a: "#e11d48", b: "#2563eb" };
const CANOE_GLYPH: Record<Canoe, string> = { a: "◆", b: "●" };
const CANOE_VOICE: Record<Canoe, PioConsigneKey> = { a: "automaton.rouge", b: "automaton.bleue" };
const CANOE_NAME: Record<Canoe, string> = { a: "rouge", b: "bleue" };

type Point = readonly [number, number];

/** Le chemin d'une flèche, et le point où poser sa pirogue. */
function arrowGeometry(p: Point, q: Point, canoe: Canoe, self: boolean): { d: string; mid: Point } {
  if (self) {
    // Une boucle vers l'extérieur de la carte, la rouge d'un côté, la bleue de l'autre.
    const base = Math.atan2(p[1] - H / 2, p[0] - W / 2) + (canoe === "a" ? -0.75 : 0.75);
    const at = (angle: number, radius: number): Point => [p[0] + radius * Math.cos(angle), p[1] + radius * Math.sin(angle)];
    const s = at(base - 0.42, R);
    const e = at(base + 0.42, R + 1);
    const c1 = at(base - 0.62, R + 13);
    const c2 = at(base + 0.62, R + 13);
    return { d: `M${s[0]},${s[1]} C${c1[0]},${c1[1]} ${c2[0]},${c2[1]} ${e[0]},${e[1]}`, mid: at(base, R + 10) };
  }
  const dx = q[0] - p[0];
  const dy = q[1] - p[1];
  const length = Math.hypot(dx, dy) || 1;
  const ux = dx / length;
  const uy = dy / length;
  const nx = -uy;
  const ny = ux;
  const side = canoe === "a" ? 1 : -1;
  const s: Point = [p[0] + ux * R + nx * side * 2, p[1] + uy * R + ny * side * 2];
  const e: Point = [q[0] - ux * (R + 1.5) + nx * side * 2, q[1] - uy * (R + 1.5) + ny * side * 2];
  const c: Point = [(p[0] + q[0]) / 2 + nx * side * 7, (p[1] + q[1]) / 2 + ny * side * 7];
  const mid: Point = [0.25 * s[0] + 0.5 * c[0] + 0.25 * e[0], 0.25 * s[1] + 0.5 * c[1] + 0.25 * e[1]];
  return { d: `M${s[0]},${s[1]} Q${c[0]},${c[1]} ${e[0]},${e[1]}`, mid };
}

/** Un ticket : ses pirogues en couleurs, la case en cours en grand. */
function TicketChips({ ticket, slots, current, onErase, label }: { ticket: readonly Canoe[]; slots?: number; current?: number; onErase?: () => void; label: string }) {
  const count = Math.max(slots ?? ticket.length, ticket.length);
  return (
    <div className="flex flex-wrap items-center justify-center gap-1.5" aria-label={label} data-ticket={ticket.join("")}>
      <span aria-hidden className="text-2xl">
        🎫
      </span>
      {Array.from({ length: count }, (_, rank) => {
        const canoe = ticket[rank];
        const on = current === rank;
        return (
          <span
            key={rank}
            data-slot={rank}
            className={`flex size-11 items-center justify-center rounded-xl border-2 font-black text-white transition-transform ${
              canoe ? "border-white shadow-[0_3px_0_rgba(0,0,0,0.25)]" : "border-dashed border-white/80 bg-white/30"
            } ${on ? "scale-110 ring-4 ring-amber-300" : ""} ${current !== undefined && rank < current ? "opacity-45" : ""}`}
            style={canoe ? { background: CANOE_COLOR[canoe] } : undefined}
          >
            {canoe ? CANOE_GLYPH[canoe] : ""}
          </span>
        );
      })}
      {onErase && (
        <button
          type="button"
          onClick={onErase}
          disabled={ticket.length === 0}
          aria-label="Effacer la dernière case"
          className="gk-focus flex size-11 items-center justify-center rounded-xl border-2 border-white bg-white/80 text-amber-900 shadow-[0_3px_0_#b8862f] disabled:opacity-40"
        >
          <Delete className="h-5 w-5" aria-hidden />
        </button>
      )}
    </div>
  );
}

/** Les deux grosses pirogues à toucher. */
function CanoeButtons({ onPick, picked, label }: { onPick: (canoe: Canoe) => void; picked?: Canoe | null; label: string }) {
  return (
    <div role="group" aria-label={label} className="flex justify-center gap-3">
      {(["a", "b"] as const).map((canoe) => (
        <button
          key={canoe}
          type="button"
          onClick={() => onPick(canoe)}
          data-canoe={canoe}
          aria-label={`La pirogue ${CANOE_NAME[canoe]}`}
          className={`gk-focus flex h-14 min-w-24 items-center justify-center gap-2 rounded-2xl border-[3px] border-white px-3 text-2xl font-black text-white shadow-[0_4px_0_rgba(0,0,0,0.3)] ${
            picked === canoe ? "scale-110 ring-4 ring-amber-300" : ""
          }`}
          style={{ background: `linear-gradient(180deg, ${CANOE_COLOR[canoe]}cc, ${CANOE_COLOR[canoe]})` }}
        >
          <Sailboat className="h-7 w-7" aria-hidden />
          {CANOE_GLYPH[canoe]}
        </button>
      ))}
    </div>
  );
}

interface MapProps {
  map: IslandMap;
  layout: readonly Point[];
  stage: GameProps<AutomatonChallenge>["stage"];
  bitouAt: number;
  /** La pirogue du dernier saut (pour la colorer sous Bitou), et un compteur qui relance le saut. */
  hop: { canoe: Canoe | null; nonce: number };
  onIsle?: (isle: number) => void;
  litIsles?: readonly number[];
  litArrows?: readonly { from: number; canoe: Canoe }[];
  selected?: number | null;
  shake?: number | null;
  /** Le coffre s'ouvre (la serrure) ou le trésor brille. */
  open?: boolean;
  /** Les îles d'une serrure : pas d'image, des numéros muets. */
  lock?: boolean;
  disabled?: boolean;
}

function SeaMap({ map, layout, stage, bitouAt, hop, onIsle, litIsles = [], litArrows = [], selected = null, shake = null, open = false, lock = false, disabled = false }: MapProps) {
  const arrows = map.isles.flatMap((isle: Isle, from) =>
    (["a", "b"] as const).flatMap((canoe) => {
      const to = isle[canoe];
      if (to === null) return [];
      return [{ from, to, canoe, ...arrowGeometry(layout[from], layout[to], canoe, from === to) }];
    }),
  );
  const [bx, by] = layout[bitouAt];
  return (
    <div className="relative w-full overflow-hidden rounded-3xl border-4 border-white shadow-[0_4px_0_#1e3a5f]" style={{ aspectRatio: `${W} / ${H}` }}>
      <svg viewBox={`0 0 ${W} ${H}`} className="absolute inset-0 h-full w-full" aria-hidden>
        <defs>
          <linearGradient id="sea" x1="0" y1="0" x2="0" y2="1">
            <stop offset="0" stopColor="#38bdf8" />
            <stop offset="1" stopColor="#0369a1" />
          </linearGradient>
          {(["a", "b"] as const).map((canoe) => (
            <marker key={canoe} id={`tip-${canoe}`} viewBox="0 0 10 10" refX="7" refY="5" markerWidth="4.5" markerHeight="4.5" orient="auto-start-reverse">
              <path d="M0,0 L10,5 L0,10 z" fill={CANOE_COLOR[canoe]} />
            </marker>
          ))}
        </defs>
        <rect width={W} height={H} fill="url(#sea)" />
        {Array.from({ length: 6 }, (_, row) => (
          <path
            key={row}
            d={`M-5,${8 + row * 11} q5,-2 10,0 t10,0 t10,0 t10,0 t10,0 t10,0 t10,0 t10,0 t10,0 t10,0 t10,0`}
            fill="none"
            stroke="white"
            strokeOpacity="0.18"
            strokeWidth="0.6"
            className="gk-motion animate-[gk-drift_6s_ease-in-out_infinite_alternate]"
          />
        ))}
        {arrows.map((arrow) => {
          const lit = litArrows.some((one) => one.from === arrow.from && one.canoe === arrow.canoe);
          return (
            <g key={`${arrow.from}-${arrow.canoe}`} data-arrow={`${arrow.from}${arrow.canoe}${arrow.to}`}>
              {lit && <path d={arrow.d} fill="none" stroke="#fcd34d" strokeWidth="3.2" strokeLinecap="round" />}
              <path d={arrow.d} fill="none" stroke={CANOE_COLOR[arrow.canoe]} strokeWidth="1.3" strokeLinecap="round" markerEnd={`url(#tip-${arrow.canoe})`} />
              <circle cx={arrow.mid[0]} cy={arrow.mid[1]} r="2.6" fill={CANOE_COLOR[arrow.canoe]} stroke="white" strokeWidth="0.6" />
              <text x={arrow.mid[0]} y={arrow.mid[1] + 1.1} textAnchor="middle" fontSize="3.2" fill="white" fontWeight="900">
                {CANOE_GLYPH[arrow.canoe]}
              </text>
            </g>
          );
        })}
      </svg>

      {layout.map(([x, y], isle) => {
        const treasure = isle === map.treasure;
        const lit = litIsles.includes(isle);
        return (
          <button
            key={isle}
            type="button"
            onClick={() => onIsle?.(isle)}
            disabled={disabled || !onIsle}
            data-isle={isle}
            data-lit={lit ? "" : undefined}
            aria-label={treasure ? "L'île au trésor" : isle === map.start ? "L'île de départ" : `L'île ${isle + 1}`}
            className={`gk-focus absolute flex -translate-x-1/2 -translate-y-1/2 items-center justify-center rounded-full disabled:cursor-default ${
              selected === isle ? "ring-4 ring-white" : lit ? "ring-4 ring-amber-300 gk-motion animate-[gk-bob_0.8s_ease-in-out_infinite]" : ""
            } ${shake === isle ? "gk-motion animate-[gk-shake-soft_0.45s_ease-in-out]" : ""}`}
            style={{ left: `${x}%`, top: `${(y / H) * 100}%`, width: `${(2 * R * 100) / W}%`, aspectRatio: "1" }}
          >
            <span className="absolute inset-0 rounded-full bg-[radial-gradient(circle_at_40%_35%,#fef3c7,#fcd34d_55%,#d97706)] shadow-[0_3px_0_#92400e,0_0_0_3px_#4ade80]" />
            <span className="relative flex size-full items-center justify-center">
              {treasure ? (
                <span aria-hidden className={`text-[min(7vw,2rem)] leading-none ${open ? "gk-motion animate-[gk-pop_0.6s_ease-out]" : ""}`}>
                  {lock ? open ? <LockOpen className="h-[1em] w-[1em] text-amber-700" /> : <Lock className="h-[1em] w-[1em] text-amber-800" /> : open ? "💎" : "🧰"}
                </span>
              ) : lock ? (
                <span className="font-display text-xl font-black text-amber-900">{isle === map.start ? "🚩" : ""}</span>
              ) : (
                // eslint-disable-next-line @next/next/no-img-element
                <img src={`/objets/${LANDMARKS[isle % LANDMARKS.length]}.webp`} alt="" draggable={false} className="h-[70%] w-[70%] object-contain drop-shadow" />
              )}
            </span>
          </button>
        );
      })}

      {/* Bitou : il glisse d'île en île, et saute à chaque pirogue. */}
      <div
        data-bitou-at={bitouAt}
        className="pointer-events-none absolute z-10 -translate-x-1/2 -translate-y-[85%] transition-[left,top] duration-500 ease-out"
        style={{ left: `${bx}%`, top: `${(by / H) * 100}%`, width: "11%" }}
      >
        <span key={hop.nonce} className={`relative block ${hop.nonce > 0 ? "gk-motion animate-[gk-react-jump_0.55s_ease-out]" : ""}`}>
          <Bitou stage={stage} pose={open ? "joie" : "idle"} className="w-full drop-shadow-[0_4px_4px_rgba(0,0,0,0.35)]" />
          {hop.canoe && (
            <span
              aria-hidden
              className="absolute -bottom-1 left-1/2 h-2 w-[130%] -translate-x-1/2 rounded-b-full"
              style={{ background: CANOE_COLOR[hop.canoe] }}
            />
          )}
        </span>
      </div>
    </div>
  );
}

// ---------------------------------------------------------------------------
// Le jeu
// ---------------------------------------------------------------------------

function useTimers() {
  const timers = useRef<ReturnType<typeof setTimeout>[]>([]);
  useEffect(() => {
    const list = timers.current;
    return () => list.forEach(clearTimeout);
  }, []);
  return {
    later(fn: () => void, ms: number) {
      timers.current.push(setTimeout(fn, ms));
    },
  };
}

export function AutomatonGame(props: GameProps<AutomatonChallenge>) {
  const { challenge } = props;
  if (challenge.mode === "follow") return <FollowGame key={challenge.id} {...props} challenge={challenge} />;
  if (challenge.mode === "find") return <FindGame key={challenge.id} {...props} challenge={challenge} />;
  return <LockGame key={challenge.id} {...props} challenge={challenge} />;
}

/** La coque commune des trois modes. */
function Shell({
  props,
  line,
  won,
  miss,
  hint,
  celebration,
  onContinue,
  dock,
  children,
}: {
  props: GameProps<AutomatonChallenge>;
  line: ReturnType<typeof useLine>;
  won: boolean;
  miss: number;
  hint: () => void;
  celebration: number | null;
  onContinue: () => void;
  dock?: ReactNode;
  children: ReactNode;
}) {
  const { challenge, stage, index, total, title = "Code avec Pio", label = "Leçon", onExit } = props;
  return (
    <Frame
      id={challenge.id}
      kind="automaton"
      title={title}
      label={label}
      index={index}
      total={total}
      line={line.line.shown}
      status={line.status}
      replay={line.replay}
      pio={won ? "cheer" : miss > 0 ? "encourage" : "ask"}
      stage={stage}
      mood={won ? "joie" : miss > 0 ? "curieux" : "idle"}
      won={won}
      celebration={celebration}
      onExit={onExit}
      onHint={hint}
    >
      <div className="flex flex-col gap-2" data-mode={challenge.mode}>
        {children}
      </div>
      {won ? <ContinueButton onPress={onContinue} /> : dock ? <CodeDock>{dock}</CodeDock> : null}
    </Frame>
  );
}

function FollowGame(props: GameProps<AutomatonFollow>) {
  const { challenge, onDone, stage } = props;
  const voice = useLine(challenge.consigne);
  const path = useMemo(() => travel(challenge.map, challenge.ticket), [challenge]);
  const layout = LAYOUTS[challenge.map.isles.length];
  const [done, setDone] = useState(0);
  const [hop, setHop] = useState<{ canoe: Canoe | null; nonce: number }>({ canoe: null, nonce: 0 });
  const [shake, setShake] = useState<number | null>(null);
  const [hints, setHints] = useState(0);
  const [miss, setMiss] = useState(0);
  const [celebration, setCelebration] = useState<number | null>(null);
  const attempts = useRef(0);
  const won = done === challenge.ticket.length;
  const here = path[done];
  const next = path[done + 1];
  const tap = (isle: number) => {
    if (won) return;
    buzz(8);
    if (isle !== next) {
      attempts.current++;
      buzz(40);
      setMiss((count) => count + 1);
      setShake(isle);
      voice.say("automaton.retour.suivre.non");
      return;
    }
    playSfx("pas");
    setShake(null);
    const canoe = challenge.ticket[done];
    setHop((current) => ({ canoe, nonce: current.nonce + 1 }));
    const count = done + 1;
    setDone(count);
    if (count === challenge.ticket.length) {
      playSfx("reussite");
      setCelebration((value) => (value ?? 0) + 1);
      voice.say(challenge.bravo, { then: ["bouton.vert"] });
    } else {
      voice.say("automaton.retour.suivre.oui", { then: [CANOE_VOICE[challenge.ticket[count]]] });
    }
  };

  const hint = () => {
    if (won) return;
    const level = hints + 1;
    setHints(level);
    voice.say(level === 1 ? "automaton.aide.suivre.1" : level === 2 ? "automaton.aide.suivre.2" : "automaton.aide.suivre.3");
  };

  return (
    <Shell props={props} line={voice} won={won} miss={miss} hint={hint} celebration={celebration} onContinue={() => onDone({ attempts: attempts.current, hints })}>
      <TicketChips ticket={challenge.ticket} current={won ? undefined : done} label="Le ticket de Bitou" />
      <SeaMap
        map={challenge.map}
        layout={layout}
        stage={stage}
        bitouAt={here}
        hop={hop}
        onIsle={tap}
        shake={shake}
        open={won && here === challenge.map.treasure}
        litArrows={!won && hints >= 2 ? [{ from: here, canoe: challenge.ticket[done] }] : []}
        litIsles={!won && hints >= 3 ? [next] : []}
        disabled={won}
      />
    </Shell>
  );
}

function FindGame(props: GameProps<AutomatonFind>) {
  const { challenge, onDone, stage, beatMs } = props;
  const voice = useLine(challenge.consigne);
  const timers = useTimers();
  const layout = LAYOUTS[challenge.map.isles.length];
  const best = useMemo(() => shortestTicket(challenge.map) ?? [], [challenge]);
  const [ticket, setTicket] = useState<Canoe[]>([]);
  const [bitouAt, setBitouAt] = useState(challenge.map.start);
  const [hop, setHop] = useState<{ canoe: Canoe | null; nonce: number }>({ canoe: null, nonce: 0 });
  const [sailing, setSailing] = useState(false);
  const [won, setWon] = useState(false);
  const [hints, setHints] = useState(0);
  const [miss, setMiss] = useState(0);
  const [celebration, setCelebration] = useState<number | null>(null);
  const attempts = useRef(0);
  const step = beatMs ?? 650;

  const home = () => {
    setBitouAt(challenge.map.start);
    setHop((current) => ({ canoe: null, nonce: current.nonce }));
  };

  const pick = (canoe: Canoe) => {
    if (won || sailing) return;
    buzz(8);
    if (ticket.length >= challenge.maxLength) {
      voice.say("automaton.retour.plein");
      return;
    }
    playSfx("carte");
    home();
    setTicket((list) => [...list, canoe]);
    voice.say(CANOE_VOICE[canoe]);
  };

  const erase = () => {
    if (won || sailing) return;
    playSfx("ramasse");
    home();
    voice.hush();
    setTicket((list) => list.slice(0, -1));
  };

  const sail = () => {
    if (won || sailing) return;
    if (ticket.length === 0) {
      voice.say("automaton.retour.vide");
      return;
    }
    playSfx("lancer");
    const path = travel(challenge.map, ticket);
    setSailing(true);
    setBitouAt(challenge.map.start);
    path.slice(1).forEach((isle, rank) => {
      timers.later(() => {
        playSfx("pas");
        setBitouAt(isle);
        setHop((current) => ({ canoe: ticket[rank], nonce: current.nonce + 1 }));
      }, step * (rank + 1));
    });
    timers.later(() => {
      setSailing(false);
      if (ticketWins(challenge, ticket)) {
        playSfx("reussite");
        setWon(true);
        setCelebration((value) => (value ?? 0) + 1);
        voice.say(challenge.bravo, { then: ["bouton.vert"] });
        return;
      }
      attempts.current++;
      buzz(40);
      setMiss((count) => count + 1);
      const passed = path.slice(1, -1).includes(challenge.map.treasure);
      voice.say(passed ? "automaton.retour.passe" : "automaton.retour.ailleurs");
    }, step * path.length);
  };

  const hint = () => {
    if (won || sailing) return;
    const level = hints + 1;
    setHints(level);
    if (level === 1) voice.say("automaton.aide.trouver.1");
    else if (level === 2) voice.say("automaton.aide.trouver.2");
    else {
      let keep = 0;
      while (keep < ticket.length && keep < best.length && ticket[keep] === best[keep]) keep++;
      home();
      setTicket(best.slice(0, Math.min(best.length, keep + 1)));
      voice.say("automaton.aide.trouver.3");
    }
  };

  const intoTreasure = challenge.map.isles.flatMap((isle, from) =>
    (["a", "b"] as const).filter((canoe) => isle[canoe] === challenge.map.treasure && from !== challenge.map.treasure).map((canoe) => ({ from, canoe })),
  );

  return (
    <Shell
      props={props}
      line={voice}
      won={won}
      miss={miss}
      hint={hint}
      celebration={celebration}
      onContinue={() => onDone({ attempts: attempts.current, hints })}
      dock={
        <div className="flex w-full flex-col items-center gap-2">
          <CanoeButtons onPick={pick} label="Les pirogues" />
          <ActionButton3D tone="green" onClick={sail} disabled={sailing} shine={ticket.length > 0 && !sailing} icon={<Sailboat className="h-6 w-6" aria-hidden />}>
            En route
          </ActionButton3D>
        </div>
      }
    >
      <TicketChips ticket={ticket} slots={challenge.maxLength} onErase={won || sailing ? undefined : erase} label="Ton ticket" />
      <SeaMap
        map={challenge.map}
        layout={layout}
        stage={stage}
        bitouAt={bitouAt}
        hop={hop}
        open={won}
        litIsles={hints >= 2 && !won ? [challenge.map.treasure] : []}
        litArrows={hints >= 2 && !won ? intoTreasure : []}
      />
    </Shell>
  );
}

function LockGame(props: GameProps<AutomatonBuild>) {
  const { challenge, onDone, stage, beatMs } = props;
  const voice = useLine(challenge.consigne);
  const timers = useTimers();
  const n = challenge.code.length;
  const layout = LOCK_LAYOUTS[n + 1];
  const reference = useMemo(() => lockMap(challenge.code), [challenge]);
  const [drawn, setDrawn] = useState<IslandMap>(() => emptyLock(challenge.code));
  const [from, setFrom] = useState<number | null>(null);
  const [canoe, setCanoe] = useState<Canoe | null>(null);
  const [witness, setWitness] = useState<Canoe[] | null>(null);
  const [bitouAt, setBitouAt] = useState(0);
  const [hop, setHop] = useState<{ canoe: Canoe | null; nonce: number }>({ canoe: null, nonce: 0 });
  const [testing, setTesting] = useState(false);
  const [won, setWon] = useState(false);
  const [hints, setHints] = useState(0);
  const [miss, setMiss] = useState(0);
  const [celebration, setCelebration] = useState<number | null>(null);
  const attempts = useRef(0);
  const step = beatMs ?? 600;
  const busy = testing || won;

  const reset = () => {
    setWitness(null);
    setBitouAt(0);
    setHop((current) => ({ canoe: null, nonce: current.nonce }));
  };

  const setArrow = (isle: number, which: Canoe, to: number) =>
    setDrawn((map) => ({ ...map, isles: map.isles.map((one, i) => (i === isle ? { ...one, [which]: to } : one)) }));

  const tapIsle = (isle: number) => {
    if (busy) return;
    buzz(8);
    reset();
    if (from !== null && canoe !== null) {
      playSfx("carte");
      setArrow(from, canoe, isle);
      setFrom(null);
      setCanoe(null);
      voice.say("automaton.retour.fleche");
      return;
    }
    if (isle === drawn.treasure) {
      // Le coffre a déjà ses pirogues : une fois ouvert, il reste ouvert.
      voice.say("automaton.aide.serrure.1");
      return;
    }
    playSfx("bip");
    setFrom(isle);
    setCanoe(null);
    voice.say("automaton.retour.choisisPirogue");
  };

  const pickCanoe = (which: Canoe) => {
    if (busy || from === null) return;
    buzz(8);
    setCanoe(which);
    voice.say("automaton.retour.choisisIle", { first: CANOE_VOICE[which], then: ["automaton.retour.choisisIle"] });
  };

  const play = (word: readonly Canoe[], map: IslandMap, then: () => void) => {
    const path = travel(map, word);
    setBitouAt(0);
    path.slice(1).forEach((isle, rank) => {
      timers.later(() => {
        playSfx("pas");
        setBitouAt(isle);
        setHop((current) => ({ canoe: word[rank], nonce: current.nonce + 1 }));
      }, step * (rank + 1));
    });
    timers.later(then, step * (word.length + 1));
  };

  const test = () => {
    if (busy) return;
    setFrom(null);
    setCanoe(null);
    if (!complete(drawn)) {
      voice.say("automaton.retour.manque");
      return;
    }
    playSfx("lancer");
    const verdict = checkLock(challenge.code, drawn);
    setTesting(true);
    if (verdict.ok) {
      setWitness([...challenge.code]);
      play(challenge.code, drawn, () => {
        setTesting(false);
        playSfx("reussite");
        setWon(true);
        setCelebration((value) => (value ?? 0) + 1);
        voice.say(challenge.bravo, { then: ["bouton.vert"] });
      });
      return;
    }
    setWitness(verdict.witness);
    voice.say("automaton.retour.essai");
    play(verdict.witness!, drawn, () => {
      setTesting(false);
      attempts.current++;
      buzz(40);
      setMiss((count) => count + 1);
      voice.say(verdict.opensWrongly ? "automaton.retour.ouvreTrop" : "automaton.retour.ouvrePas");
    });
  };

  const hint = () => {
    if (busy) return;
    const level = hints + 1;
    setHints(level);
    if (level === 1) voice.say("automaton.aide.serrure.1");
    else if (level === 2) voice.say("automaton.aide.serrure.2");
    else {
      // D'abord le chemin du code (d'île en île jusqu'au coffre), puis les retours en arrière.
      const order = [
        ...challenge.code.map((which, isle) => ({ isle, which })),
        ...Array.from({ length: n }, (_, isle) => (["a", "b"] as const).map((which) => ({ isle, which }))).flat(),
      ];
      const missing = order.find(({ isle, which }) => drawn.isles[isle][which] !== reference.isles[isle][which]);
      if (missing) setArrow(missing.isle, missing.which, reference.isles[missing.isle][missing.which]!);
      reset();
      voice.say("automaton.aide.serrure.3");
    }
  };

  return (
    <Shell
      props={props}
      line={voice}
      won={won}
      miss={miss}
      hint={hint}
      celebration={celebration}
      onContinue={() => onDone({ attempts: attempts.current, hints })}
      dock={
        <div className="flex w-full flex-col items-center gap-2">
          {from !== null && <CanoeButtons onPick={pickCanoe} picked={canoe} label="Quelle pirogue ?" />}
          <ActionButton3D tone="green" onClick={test} disabled={testing} shine={complete(drawn) && !testing} icon={<LockOpen className="h-6 w-6" aria-hidden />}>
            Essaie la serrure
          </ActionButton3D>
        </div>
      }
    >
      <div className="flex flex-col items-center gap-1 rounded-2xl bg-[#5b3516]/35 p-1.5">
        <TicketChips ticket={challenge.code} label="Le code secret" />
      </div>
      <SeaMap
        map={drawn}
        layout={layout}
        stage={stage}
        bitouAt={bitouAt}
        hop={hop}
        onIsle={tapIsle}
        selected={from}
        lock
        open={won}
        disabled={busy}
        litIsles={hints >= 2 && !busy ? Array.from({ length: n + 1 }, (_, i) => i) : []}
        litArrows={from !== null && canoe !== null ? [{ from, canoe }] : []}
      />
      {witness && !won && (
        <div data-witness={witness.join("")} className="flex justify-center">
          <TicketChips ticket={witness} label="Le ticket essayé" />
        </div>
      )}
    </Shell>
  );
}
