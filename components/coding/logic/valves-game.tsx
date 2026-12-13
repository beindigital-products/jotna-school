"use client";

/**
 * « LES VANNES DU JARDIN » : la logique ET, OU, NON en tuyaux d'eau.
 *
 * Le puits en haut, le champ en bas, des vannes commandées par de gros
 * leviers de couleur. Deux vannes l'une après l'autre, c'est ET ; deux
 * chemins côte à côte, c'est OU ; la vanne NON (losange, flèche vers le bas)
 * s'ouvre quand son levier est baissé. Le bouton bleu ouvre le puits : l'eau
 * descend tuyau par tuyau, et le champ verdit (ou la chèvre se fait mouiller).
 *
 * Quatre modes (`lib/coding/logic/valves.ts`) : arroser, deux champs, remplir
 * la table de vérité, construire un circuit avec des tuiles.
 *
 * Mêmes règles que les autres défis : tout est dit, aucune phrase ne dit
 * « faux », l'aide monte d'un cran (le but, puis ce qui brille, puis le
 * premier geste).
 */

import { Droplets, Sun } from "lucide-react";
import { useCallback, useEffect, useMemo, useRef, useState, type KeyboardEvent } from "react";
import { ActionButton3D } from "@/components/student/game-kit";
import type { PioConsigneKey } from "@/lib/coding/consignes";
import {
  allFills,
  buildOk,
  challengeTable,
  rowLevers,
  solveBuild,
  solveWater,
  tableMistakes,
  templateSlots,
  templateToExpr,
  truthTable,
  waterOk,
  evaluate,
  type Expr,
  type Fill,
  type Template,
  type ValvesChallenge,
} from "@/lib/coding/logic/valves";
import { buzz, playSfx } from "../audio";
import { ContinueButton, Frame, useLine, type GameProps } from "../mini-games";
import { CodeDock } from "../stage";

// ---------------------------------------------------------------------------
// Les couleurs des leviers
// ---------------------------------------------------------------------------

const LEVERS = [
  { name: "bleu", color: "#2f7fe0", dark: "#1d4f91" },
  { name: "jaune", color: "#f2b320", dark: "#a8740c" },
  { name: "rouge", color: "#e2483d", dark: "#912a22" },
  { name: "vert", color: "#2fae55", dark: "#1b6d34" },
] as const;

const leverKey = (v: number, up: boolean) => `valves.levier.${v}.${up ? "haut" : "bas"}` as PioConsigneKey;

// ---------------------------------------------------------------------------
// Le dessin des tuyaux
// ---------------------------------------------------------------------------

type PipeNode =
  | { kind: "valve"; key: string; v: number; neg: boolean; slot?: string }
  | { kind: "and" | "or" | "gate"; key: string; a: PipeNode; b: PipeNode; slot?: string };

function fromExpr(expr: Expr, key = "r"): PipeNode {
  switch (expr.op) {
    case "var":
      return { kind: "valve", key, v: expr.v, neg: false };
    case "not":
      // Un circuit de tuyaux ne nie qu'une vanne (`isPipeable`).
      return { ...fromExpr(expr.a, key), neg: true } as PipeNode;
    case "and":
    case "or":
      return { kind: expr.op, key, a: fromExpr(expr.a, `${key}a`), b: fromExpr(expr.b, `${key}b`) };
  }
}

function fromTemplate(template: Template, fill: Fill): PipeNode {
  if (template.op === "leaf") return { kind: "valve", key: template.id, v: template.v, neg: fill[template.id] === "not", slot: template.id };
  const gate = fill[template.id];
  return {
    kind: gate === "and" || gate === "or" ? gate : "gate",
    key: template.id,
    slot: template.id,
    a: fromTemplate(template.a, fill),
    b: fromTemplate(template.b, fill),
  };
}

/** Les mesures, en unités (une vanne = 1 de large). */
const VALVE_H = 1.15;
const JOIN = 0.5;
const U = 56;

function measure(node: PipeNode): { w: number; h: number } {
  if (node.kind === "valve") return { w: 1, h: VALVE_H };
  const a = measure(node.a);
  const b = measure(node.b);
  if (node.kind === "and") return { w: Math.max(a.w, b.w), h: a.h + b.h };
  return { w: a.w + b.w, h: Math.max(a.h, b.h) + 2 * JOIN };
}

interface Pipe {
  x1: number;
  y1: number;
  x2: number;
  y2: number;
  wet: boolean;
}
interface ValveMark {
  key: string;
  x: number;
  y: number;
  v: number;
  neg: boolean;
  open: boolean;
  slot?: string;
}
interface Badge {
  x: number;
  y: number;
  slot: string;
  label: "ET" | "OU" | "?";
}

interface Drawing {
  pipes: Pipe[];
  valves: ValveMark[];
  badges: Badge[];
}

/** Pose le nœud, centré en `cx`, à partir de `y` ; rend vrai si l'eau ressort en bas. */
function place(node: PipeNode, cx: number, y: number, wet: boolean, levers: readonly boolean[], out: Drawing): boolean {
  if (node.kind === "valve") {
    const open = node.neg ? !levers[node.v] : levers[node.v] === true;
    const through = wet && open;
    out.pipes.push({ x1: cx, y1: y, x2: cx, y2: y + VALVE_H / 2, wet });
    out.pipes.push({ x1: cx, y1: y + VALVE_H / 2, x2: cx, y2: y + VALVE_H, wet: through });
    out.valves.push({ key: node.key, x: cx, y: y + VALVE_H / 2, v: node.v, neg: node.neg, open, slot: node.slot });
    return through;
  }
  const a = measure(node.a);
  const b = measure(node.b);
  if (node.kind === "and") {
    const mid = place(node.a, cx, y, wet, levers, out);
    if (node.slot) out.badges.push({ x: cx, y: y + a.h, slot: node.slot, label: "ET" });
    return place(node.b, cx, y + a.h, mid, levers, out);
  }
  const w = a.w + b.w;
  const h = Math.max(a.h, b.h);
  const ax = cx - w / 2 + a.w / 2;
  const bx = cx - w / 2 + a.w + b.w / 2;
  const top = y + JOIN / 2;
  out.pipes.push({ x1: cx, y1: y, x2: cx, y2: top, wet });
  out.pipes.push({ x1: ax, y1: top, x2: bx, y2: top, wet });
  out.pipes.push({ x1: ax, y1: top, x2: ax, y2: y + JOIN, wet });
  out.pipes.push({ x1: bx, y1: top, x2: bx, y2: y + JOIN, wet });
  const flowA = place(node.a, ax, y + JOIN, wet, levers, out);
  const flowB = place(node.b, bx, y + JOIN, wet, levers, out);
  const bottom = y + JOIN + h;
  const merge = bottom + JOIN / 2;
  out.pipes.push({ x1: ax, y1: y + JOIN + a.h, x2: ax, y2: merge, wet: flowA });
  out.pipes.push({ x1: bx, y1: y + JOIN + b.h, x2: bx, y2: merge, wet: flowB });
  out.pipes.push({ x1: ax, y1: merge, x2: cx, y2: merge, wet: flowA });
  out.pipes.push({ x1: cx, y1: merge, x2: bx, y2: merge, wet: flowB });
  out.pipes.push({ x1: cx, y1: merge, x2: cx, y2: bottom + JOIN, wet: flowA || flowB });
  if (node.slot) out.badges.push({ x: cx, y: top, slot: node.slot, label: node.kind === "or" ? "OU" : "?" });
  return flowA || flowB;
}

/** Le temps que met l'eau pour descendre d'une unité. */
const FLOW_MS = 170;

const STYLE = `
@keyframes valves-flow { to { stroke-dashoffset: -0.9; } }
@keyframes valves-sprout { from { transform: scale(0.2); opacity: 0 } to { transform: scale(1); opacity: 1 } }
@keyframes valves-splash { 0%,100% { transform: translateY(0) } 30% { transform: translateY(-6px) rotate(-6deg) } 60% { transform: translateY(0) rotate(6deg) } }
@keyframes valves-glow { 0%,100% { opacity: 0.25 } 50% { opacity: 0.9 } }
.valves-water { stroke-dasharray: 0.5 0.4; animation: valves-flow 0.6s linear infinite; }
@media (prefers-reduced-motion: reduce) { .valves-water { animation: none; } }
`;

interface Target {
  kind: "field" | "goat";
  wet: boolean;
  x: number;
}

/**
 * Le jardin : le puits, les tuyaux, les vannes, et en bas le champ (et
 * l'enclos de la chèvre). `flowing` : l'eau coule (sinon tout est sec).
 */
function Garden({
  nodes,
  levers,
  flowing,
  glowValves,
  glowSlots,
  onSlot,
  slotLabel,
}: {
  nodes: { node: PipeNode; target: "field" | "goat" }[];
  levers: readonly boolean[];
  flowing: boolean;
  glowValves: ReadonlySet<number>;
  glowSlots: ReadonlySet<string>;
  onSlot?: (slot: string, isGate: boolean) => void;
  slotLabel?: (slot: string, isGate: boolean) => string;
}) {
  const sizes = nodes.map(({ node }) => measure(node));
  const width = Math.max(3, sizes.reduce((sum, size) => sum + size.w, 0) + (nodes.length - 1) * 0.6);
  const netH = Math.max(...sizes.map((size) => size.h));
  const wellH = 1.3;
  const splitH = nodes.length > 1 ? JOIN : 0;
  const top = wellH + splitH;
  const fieldY = top + netH + 0.25;
  const height = fieldY + 1.35;
  const cx = width / 2;

  const drawing: Drawing = { pipes: [], valves: [], badges: [] };
  const targets: Target[] = [];
  const total = sizes.reduce((sum, size) => sum + size.w, 0) + (nodes.length - 1) * 0.6;
  let left = cx - total / 2;
  const centers = sizes.map((size) => {
    const center = left + size.w / 2;
    left += size.w + 0.6;
    return center;
  });
  drawing.pipes.push({ x1: cx, y1: wellH - 0.15, x2: cx, y2: wellH + splitH / 2, wet: true });
  if (nodes.length > 1) {
    drawing.pipes.push({ x1: centers[0], y1: wellH + splitH / 2, x2: centers.at(-1)!, y2: wellH + splitH / 2, wet: true });
    centers.forEach((center) => drawing.pipes.push({ x1: center, y1: wellH + splitH / 2, x2: center, y2: top, wet: true }));
  }
  nodes.forEach(({ node, target }, rank) => {
    const wet = place(node, centers[rank], top, true, levers, drawing);
    drawing.pipes.push({ x1: centers[rank], y1: top + sizes[rank].h, x2: centers[rank], y2: fieldY + 0.15, wet });
    targets.push({ kind: target, wet, x: centers[rank] });
  });

  const delay = (y: number) => `${Math.round(Math.max(0, y - wellH) * FLOW_MS)}ms`;
  const arrive = `${Math.round((fieldY - wellH) * FLOW_MS)}ms`;

  const slotKeys = (slot: string, isGate: boolean) => ({
    role: "button" as const,
    tabIndex: 0,
    "aria-label": slotLabel?.(slot, isGate) ?? slot,
    onClick: () => onSlot?.(slot, isGate),
    onKeyDown: (event: KeyboardEvent) => {
      if (event.key === "Enter" || event.key === " ") {
        event.preventDefault();
        onSlot?.(slot, isGate);
      }
    },
    className: "cursor-pointer outline-none [&:focus-visible_.valves-ring]:stroke-sky-500",
  });

  return (
    <svg
      viewBox={`0 0 ${width * U} ${height * U}`}
      className="mx-auto block h-auto max-h-[44svh] w-full max-w-[420px]"
      role="img"
      aria-label="Le jardin : le puits, les tuyaux, les vannes et le champ"
      data-garden
    >
      <style>{STYLE}</style>
      {/* Le ciel et la terre */}
      <rect x={0} y={0} width={width * U} height={height * U} rx={18} fill="#fdf3d7" />
      <rect x={0} y={(fieldY - 0.1) * U} width={width * U} height={(height - fieldY + 0.1) * U} fill="#e9cf98" />

      {/* Le puits */}
      <g transform={`translate(${cx * U}, ${0.55 * U})`} aria-hidden>
        <rect x={-0.7 * U} y={-0.38 * U} width={1.4 * U} height={0.12 * U} rx={4} fill="#8a5a2b" />
        <rect x={-0.62 * U} y={-0.38 * U} width={0.08 * U} height={0.55 * U} fill="#8a5a2b" />
        <rect x={0.54 * U} y={-0.38 * U} width={0.08 * U} height={0.55 * U} fill="#8a5a2b" />
        <ellipse cx={0} cy={0.2 * U} rx={0.62 * U} ry={0.2 * U} fill="#2b6cb0" />
        <path
          d={`M ${-0.62 * U} ${0.2 * U} L ${-0.62 * U} ${0.6 * U} Q 0 ${0.8 * U} ${0.62 * U} ${0.6 * U} L ${0.62 * U} ${0.2 * U} Q 0 ${0.42 * U} ${-0.62 * U} ${0.2 * U} Z`}
          fill="#b9a58a"
          stroke="#7c6a52"
          strokeWidth={2}
        />
        <path d={`M ${-0.4 * U} ${0.45 * U} h ${0.25 * U} M ${0.05 * U} ${0.5 * U} h ${0.3 * U}`} stroke="#7c6a52" strokeWidth={2} />
      </g>

      {/* Les tuyaux : le fond sec, puis l'eau qui arrive */}
      <g strokeLinecap="round" transform={`scale(${U})`}>
        {drawing.pipes.map((pipe, rank) => (
          <line key={`o${rank}`} x1={pipe.x1} y1={pipe.y1} x2={pipe.x2} y2={pipe.y2} stroke="#7a4b21" strokeWidth={0.3} />
        ))}
        {drawing.pipes.map((pipe, rank) => (
          <line key={`i${rank}`} x1={pipe.x1} y1={pipe.y1} x2={pipe.x2} y2={pipe.y2} stroke="#dcc293" strokeWidth={0.18} />
        ))}
        {drawing.pipes.map((pipe, rank) => (
          <line
            key={`w${rank}`}
            data-pipe-wet={flowing && pipe.wet ? "true" : "false"}
            x1={pipe.x1}
            y1={pipe.y1}
            x2={pipe.x2}
            y2={pipe.y2}
            stroke="#3aa6f0"
            strokeWidth={0.18}
            className="valves-water"
            style={{
              opacity: flowing && pipe.wet ? 1 : 0,
              transition: "opacity 220ms ease-out",
              transitionDelay: flowing ? delay(Math.min(pipe.y1, pipe.y2)) : "0ms",
            }}
          />
        ))}
      </g>

      {/* Les vannes */}
      {drawing.valves.map((valve) => {
        const lever = LEVERS[valve.v];
        const glow = glowValves.has(valve.v) || (valve.slot !== undefined && glowSlots.has(valve.slot));
        const body = (
          <g transform={`translate(${valve.x * U}, ${valve.y * U})`} data-valve={valve.key} data-open={valve.open ? "true" : "false"} data-neg={valve.neg ? "true" : "false"}>
            {glow && <circle r={0.48 * U} fill="#fde047" style={{ animation: "valves-glow 1s ease-in-out infinite" }} />}
            {valve.neg ? (
              <rect
                className="valves-ring"
                x={-0.27 * U}
                y={-0.27 * U}
                width={0.54 * U}
                height={0.54 * U}
                rx={6}
                transform="rotate(45)"
                fill={lever.color}
                stroke={lever.dark}
                strokeWidth={3}
                strokeDasharray="5 3"
              />
            ) : (
              <circle className="valves-ring" r={0.3 * U} fill={lever.color} stroke={lever.dark} strokeWidth={3} />
            )}
            {/* La porte : debout quand l'eau passe, couchée quand elle bloque */}
            <rect
              x={-0.05 * U}
              y={-0.2 * U}
              width={0.1 * U}
              height={0.4 * U}
              rx={3}
              fill={valve.open ? "#e0f2fe" : "#3b2410"}
              style={{ transform: valve.open ? "rotate(0deg)" : "rotate(90deg)", transition: "transform 250ms ease-out, fill 250ms" }}
            />
            {/* La flèche : vers le haut, ouverte levier levé ; vers le bas (NON), ouverte levier baissé */}
            <g transform={`translate(${0.42 * U}, ${-0.2 * U})`}>
              <circle r={0.15 * U} fill="white" stroke={lever.dark} strokeWidth={2} />
              <path d={valve.neg ? "M -4 -3 L 4 -3 L 0 4 Z" : "M -4 3 L 4 3 L 0 -4 Z"} fill={lever.dark} />
            </g>
          </g>
        );
        if (!onSlot || !valve.slot) return <g key={valve.key}>{body}</g>;
        return (
          <g key={valve.key} {...slotKeys(valve.slot, false)} data-slot={valve.slot} data-fill={valve.neg ? "not" : "plain"}>
            <circle cx={valve.x * U} cy={valve.y * U} r={0.5 * U} fill="transparent" />
            {body}
          </g>
        );
      })}

      {/* Les ronds à tuile (mode construire) */}
      {drawing.badges.map((badge) => (
        <g key={badge.slot} {...slotKeys(badge.slot, true)} data-slot={badge.slot} data-fill={badge.label === "ET" ? "and" : badge.label === "OU" ? "or" : "empty"}>
          {glowSlots.has(badge.slot) && <circle cx={badge.x * U} cy={badge.y * U} r={0.5 * U} fill="#fde047" style={{ animation: "valves-glow 1s ease-in-out infinite" }} />}
          <circle
            className="valves-ring"
            cx={badge.x * U}
            cy={badge.y * U}
            r={0.34 * U}
            fill={badge.label === "?" ? "#fff7e0" : badge.label === "ET" ? "#7c3aed" : "#0d9488"}
            stroke={badge.label === "?" ? "#b8862f" : "white"}
            strokeWidth={3}
            strokeDasharray={badge.label === "?" ? "5 4" : undefined}
          />
          <text
            x={badge.x * U}
            y={badge.y * U + 6}
            textAnchor="middle"
            fontSize={17}
            fontWeight={900}
            fill={badge.label === "?" ? "#b8862f" : "white"}
            className="font-display"
          >
            {badge.label}
          </text>
        </g>
      ))}

      {/* Le champ de mil, et l'enclos de la chèvre */}
      {targets.map((target, rank) => {
        const wet = flowing && target.wet;
        const x = target.x * U;
        const y = fieldY * U;
        return (
          <g key={rank} data-target={target.kind} data-wet={wet ? "true" : "false"}>
            <rect
              x={x - 0.75 * U}
              y={y + 0.1 * U}
              width={1.5 * U}
              height={0.95 * U}
              rx={12}
              fill={target.kind === "goat" ? "#d8c7a4" : wet ? "#7cc36a" : "#c99a5b"}
              stroke={target.kind === "goat" ? "#8a6a3a" : "#7a4b21"}
              strokeWidth={3}
              style={{ transition: "fill 500ms ease-out", transitionDelay: wet ? arrive : "0ms" }}
            />
            {target.kind === "field" ? (
              <g>
                {[-0.45, 0, 0.45].map((dx) => (
                  <g key={dx} transform={`translate(${x + dx * U}, ${y + 0.75 * U})`}>
                    <path d="M 0 0 L 0 -18" stroke={wet ? "#2f7d32" : "#8a6a3a"} strokeWidth={3} />
                    {wet ? (
                      <g style={{ animation: "valves-sprout 600ms ease-out both", animationDelay: arrive, transformOrigin: "0 0" }}>
                        <ellipse cx={-6} cy={-14} rx={7} ry={3.5} fill="#43a047" transform="rotate(-30 -6 -14)" />
                        <ellipse cx={6} cy={-20} rx={7} ry={3.5} fill="#43a047" transform="rotate(30 6 -20)" />
                        <ellipse cx={0} cy={-27} rx={3.5} ry={7} fill="#f2c94c" />
                      </g>
                    ) : (
                      <path d="M 0 -18 l -5 4 M 0 -12 l 5 3" stroke="#8a6a3a" strokeWidth={2} />
                    )}
                  </g>
                ))}
              </g>
            ) : (
              <g>
                {[-0.6, -0.2, 0.2, 0.6].map((dx) => (
                  <rect key={dx} x={x + dx * U - 2} y={y + 0.15 * U} width={4} height={0.85 * U} fill="#8a6a3a" />
                ))}
                <text
                  x={x}
                  y={y + 0.78 * U}
                  textAnchor="middle"
                  fontSize={30}
                  style={wet ? { animation: "valves-splash 0.5s ease-in-out 3", animationDelay: arrive, transformBox: "fill-box", transformOrigin: "center" } : undefined}
                >
                  🐐
                </text>
                {wet && (
                  <text x={x + 0.45 * U} y={y + 0.35 * U} fontSize={18} style={{ animation: "valves-sprout 400ms ease-out both", animationDelay: arrive }}>
                    💦
                  </text>
                )}
              </g>
            )}
          </g>
        );
      })}
    </svg>
  );
}

/** Un levier : une grosse cible, la manette se lève ou se baisse. */
function LeverButton({
  v,
  up,
  glow,
  disabled,
  onPress,
}: {
  v: number;
  up: boolean;
  glow: boolean;
  disabled?: boolean;
  onPress?: () => void;
}) {
  const lever = LEVERS[v];
  return (
    <button
      type="button"
      onClick={onPress}
      disabled={disabled}
      data-lever={v}
      data-state={up ? "up" : "down"}
      aria-label={`Levier ${lever.name}, ${up ? "levé" : "baissé"}`}
      aria-pressed={up}
      className={`gk-focus relative flex h-[72px] w-[64px] flex-col items-center justify-end rounded-2xl border-[3px] border-white bg-gradient-to-b from-white to-[#fff1cc] pb-1 shadow-[0_3px_0_#b8862f] transition-transform active:translate-y-[2px] ${
        glow ? "ring-4 ring-yellow-300" : ""
      } disabled:opacity-90`}
    >
      <LeverPicture v={v} up={up} size={54} />
    </button>
  );
}

function LeverPicture({ v, up, size }: { v: number; up: boolean; size: number }) {
  const lever = LEVERS[v];
  return (
    <svg viewBox="0 0 60 60" width={size} height={size} aria-hidden>
      <rect x={12} y={42} width={36} height={12} rx={5} fill={lever.dark} />
      <g style={{ transform: `rotate(${up ? -28 : 28}deg)`, transformOrigin: "30px 46px", transition: "transform 220ms cubic-bezier(.3,1.6,.5,1)" }}>
        <rect x={27} y={12} width={6} height={34} rx={3} fill="#6b4a2a" />
        <circle cx={30} cy={12} r={10} fill={lever.color} stroke={lever.dark} strokeWidth={3} />
      </g>
    </svg>
  );
}

/** La case « eau » ou « sec » d'une table. */
function Outcome({ value }: { value: boolean | null }) {
  if (value === null) return <span className="size-6 rounded-full border-2 border-dashed border-amber-400" aria-hidden />;
  return value ? (
    <Droplets className="size-7 text-sky-500" strokeWidth={2.5} aria-hidden />
  ) : (
    <Sun className="size-7 text-amber-500" strokeWidth={2.5} aria-hidden />
  );
}

// ---------------------------------------------------------------------------
// Le jeu
// ---------------------------------------------------------------------------

type Tile = "and" | "or" | "not";

const TILES: readonly { tile: Tile; label: string; voice: PioConsigneKey; color: string }[] = [
  { tile: "and", label: "ET", voice: "valves.tuile.et", color: "from-violet-500 to-violet-700" },
  { tile: "or", label: "OU", voice: "valves.tuile.ou", color: "from-teal-500 to-teal-700" },
  { tile: "not", label: "NON", voice: "valves.tuile.non", color: "from-slate-600 to-slate-800" },
];

const HELP_GOAL: Record<ValvesChallenge["mode"], PioConsigneKey> = {
  water: "valves.aide.but",
  twoFields: "valves.aide.but.deux",
  table: "valves.aide.but.table",
  build: "valves.aide.but.construis",
};

export function ValvesGame({
  challenge,
  stage,
  index,
  total,
  title = "Code avec Pio",
  label = "Leçon",
  onDone,
  onExit,
}: GameProps<ValvesChallenge>) {
  const { mode, inputs } = challenge;
  const { line, say, sayAfter, status, replay } = useLine(challenge.consigne);
  const [levers, setLevers] = useState<boolean[]>(() => [...(challenge.start ?? Array<boolean>(inputs).fill(false))]);
  const [flowing, setFlowing] = useState(false);
  const [busy, setBusy] = useState(false);
  const [won, setWon] = useState(false);
  const [sorry, setSorry] = useState(false);
  const [hints, setHints] = useState(0);
  const [celebration, setCelebration] = useState<number | null>(null);
  const [glowLevers, setGlowLevers] = useState<ReadonlySet<number>>(new Set());
  const [glowSlots, setGlowSlots] = useState<ReadonlySet<string>>(new Set());
  const [glowRows, setGlowRows] = useState<ReadonlySet<number>>(new Set());
  // Table de vérité.
  const rows = 2 ** inputs;
  const [answers, setAnswers] = useState<(boolean | null)[]>(() => Array<boolean | null>(rows).fill(null));
  const [row, setRow] = useState<number | null>(null);
  const [wrongRows, setWrongRows] = useState<ReadonlySet<number>>(new Set());
  // Construire.
  const [fill, setFill] = useState<Record<string, "and" | "or" | "not" | "plain">>(() => {
    const start: Record<string, "and" | "or" | "not" | "plain"> = {};
    if (challenge.template) for (const leaf of templateSlots(challenge.template).leaves) start[leaf] = "plain";
    return start;
  });
  const [tile, setTile] = useState<Tile | null>(null);
  const [results, setResults] = useState<(boolean | null)[]>(() => Array<boolean | null>(rows).fill(null));

  const attempts = useRef(0);
  const timers = useRef<ReturnType<typeof setTimeout>[]>([]);
  const later = useCallback((ms: number, run: () => void) => {
    timers.current.push(setTimeout(run, ms));
  }, []);
  useEffect(() => () => timers.current.forEach(clearTimeout), []);

  const table = useMemo(() => challengeTable(challenge), [challenge]);

  const nodes = useMemo(() => {
    if (mode === "build" && challenge.template) return [{ node: fromTemplate(challenge.template, fill), target: "field" as const }];
    const list: { node: PipeNode; target: "field" | "goat" }[] = [];
    if (challenge.circuit) list.push({ node: fromExpr(challenge.circuit), target: "field" });
    if (mode === "twoFields" && challenge.goat) list.push({ node: fromExpr(challenge.goat, "g"), target: "goat" });
    return list;
  }, [challenge, fill, mode]);

  /** Le temps que met l'eau du puits au champ. */
  const flowTime = useMemo(() => {
    const height = Math.max(...nodes.map(({ node }) => measure(node).h));
    return Math.round((height + 1.8) * FLOW_MS) + 500;
  }, [nodes]);

  const win = (bravo: PioConsigneKey) => {
    playSfx("reussite");
    buzz([10, 40, 10]);
    setWon(true);
    setSorry(false);
    setCelebration((count) => (count ?? 0) + 1);
    say(bravo);
    sayAfter("bouton.vert");
  };

  const miss = (key: PioConsigneKey) => {
    attempts.current++;
    buzz(40);
    setSorry(true);
    say(key);
  };

  // --- Arroser -------------------------------------------------------------

  const toggleLever = (v: number) => {
    if (won || busy) return;
    const next = levers.map((up, i) => (i === v ? !up : up));
    playSfx("carte");
    buzz(8);
    setLevers(next);
    setFlowing(false);
    setSorry(false);
    setGlowLevers((set) => {
      const copy = new Set(set);
      copy.delete(v);
      return copy;
    });
    say(leverKey(v, next[v]));
  };

  const pour = () => {
    if (won || busy) return;
    setBusy(true);
    setFlowing(true);
    playSfx("lancer");
    say("valves.eau");
    const ok = waterOk(challenge, levers);
    later(flowTime, () => {
      setBusy(false);
      if (ok) {
        win(mode === "twoFields" ? "valves.oui.deux" : "valves.oui.champ");
        return;
      }
      if (mode === "twoFields" && challenge.circuit && challenge.goat) {
        const goatWet = evaluate(challenge.goat, levers);
        miss(goatWet ? "valves.non.chevre" : evaluate(challenge.circuit, levers) ? "valves.non.champ" : "valves.non.sec");
        return;
      }
      miss("valves.non.champ");
    });
  };

  // --- La table ------------------------------------------------------------

  const shownLevers = mode === "table" ? rowLevers(row ?? 0, inputs) : levers;

  const pickRow = (r: number) => {
    if (won || busy) return;
    playSfx("carte");
    setRow(r);
    setFlowing(false);
    say("valves.table.ligne");
  };

  const toggleAnswer = (r: number) => {
    if (won || busy) return;
    const current = answers[r];
    const next = current === null ? true : !current;
    playSfx("carte");
    buzz(8);
    setRow(r);
    setFlowing(false);
    setAnswers((list) => list.map((value, i) => (i === r ? next : value)));
    setWrongRows((set) => {
      const copy = new Set(set);
      copy.delete(r);
      return copy;
    });
    say(next ? "valves.table.goutte" : "valves.table.soleil");
  };

  const checkTable = () => {
    if (won || busy) return;
    const mistakes = tableMistakes(challenge, answers);
    if (mistakes.length === 0) {
      win("valves.table.oui");
      return;
    }
    setWrongRows(new Set(mistakes));
    setRow(mistakes[0]);
    miss("valves.table.non");
  };

  // --- Construire ----------------------------------------------------------

  const { gates } = useMemo(() => (challenge.template ? templateSlots(challenge.template) : { gates: [], leaves: [] }), [challenge]);
  const complete = gates.every((gate) => fill[gate] === "and" || fill[gate] === "or");

  const pickTile = (next: Tile) => {
    if (won || busy) return;
    playSfx("carte");
    buzz(8);
    setTile(next);
    say(TILES.find((t) => t.tile === next)!.voice);
  };

  const placeTile = (slot: string, isGate: boolean) => {
    if (won || busy) return;
    if (!tile) {
      say("valves.place.choisis");
      return;
    }
    if (isGate && tile === "not") {
      say("valves.place.rond");
      return;
    }
    if (!isGate && tile !== "not") {
      say("valves.place.vanne");
      return;
    }
    playSfx("ramasse");
    buzz(10);
    setFlowing(false);
    setResults(Array<boolean | null>(rows).fill(null));
    setWrongRows(new Set());
    setSorry(false);
    setGlowSlots((set) => {
      const copy = new Set(set);
      copy.delete(slot);
      return copy;
    });
    setFill((current) => ({ ...current, [slot]: isGate ? tile : current[slot] === "not" ? "plain" : "not" }));
  };

  /** Le banc d'essai : chaque ligne du tableau passe, l'eau coule, la case se remplit. */
  const testBuild = () => {
    if (won || busy || !challenge.template) return;
    if (!complete) {
      say("valves.place.vide");
      return;
    }
    const expr = templateToExpr(challenge.template, fill)!;
    const mine = truthTable(expr, inputs);
    setBusy(true);
    setResults(Array<boolean | null>(rows).fill(null));
    setWrongRows(new Set());
    playSfx("lancer");
    say("valves.eau");
    const step = Math.max(650, flowTime - 200);
    for (let r = 0; r < rows; r++) {
      later(r * step, () => {
        setLevers(rowLevers(r, inputs));
        setFlowing(true);
        setRow(r);
      });
      later(r * step + step - 150, () => {
        setResults((list) => list.map((value, i) => (i === r ? mine[r] : value)));
        if (mine[r] === table[r]) playSfx("bip");
        setFlowing(false);
      });
    }
    later(rows * step, () => {
      setBusy(false);
      setRow(null);
      if (buildOk(challenge, fill)) {
        setFlowing(true);
        win("valves.construis.oui");
        return;
      }
      setWrongRows(new Set(mine.flatMap((value, r) => (value === table[r] ? [] : [r]))));
      miss("valves.construis.non");
    });
  };

  // --- L'aide ---------------------------------------------------------------

  const hint = () => {
    if (won || busy) return;
    const level = hints + 1;
    setHints(level);
    if (level === 1) {
      say(HELP_GOAL[mode]);
      return;
    }
    if (mode === "water" || mode === "twoFields") {
      const solution = solveWater(challenge);
      if (!solution) return;
      const differ = solution.flatMap((up, v) => (up === levers[v] ? [] : [v]));
      if (level === 2) {
        setGlowLevers(new Set(differ));
        say("valves.aide.regarde");
        return;
      }
      if (differ.length > 0) {
        const v = differ[0];
        setLevers((list) => list.map((up, i) => (i === v ? solution[v] : up)));
        setFlowing(false);
        setGlowLevers(new Set(differ.slice(1)));
      }
      say("valves.aide.coup");
      return;
    }
    if (mode === "table") {
      const target = answers.findIndex((value, r) => value !== table[r]);
      if (target < 0) return;
      if (level === 2) {
        setGlowRows(new Set([target]));
        setRow(target);
        say("valves.aide.regarde");
        return;
      }
      setAnswers((list) => list.map((value, r) => (r === target ? table[r] : value)));
      setRow(target);
      setGlowRows(new Set());
      setWrongRows((set) => {
        const copy = new Set(set);
        copy.delete(target);
        return copy;
      });
      say("valves.aide.coup");
      return;
    }
    // Construire : le premier rond (ou la première vanne) qui diffère d'une solution.
    const solution = closestFill(challenge, fill);
    if (!solution) return;
    const slots = challenge.template ? [...templateSlots(challenge.template).gates, ...templateSlots(challenge.template).leaves] : [];
    const slot = slots.find((id) => solution[id] !== fill[id]);
    if (!slot) return;
    if (level === 2) {
      setGlowSlots(new Set([slot]));
      say("valves.aide.regarde");
      return;
    }
    setFill((current) => ({ ...current, [slot]: solution[slot] }));
    setGlowSlots(new Set());
    setResults(Array<boolean | null>(rows).fill(null));
    say("valves.aide.coup");
  };

  // --- L'écran -------------------------------------------------------------

  const slotLabel = (slot: string, isGate: boolean) => {
    if (isGate) {
      const value = fill[slot];
      return value === "and" ? "Rond ET" : value === "or" ? "Rond OU" : "Rond vide";
    }
    const leaf = findLeaf(challenge.template, slot);
    const name = leaf ? LEVERS[leaf.v].name : "";
    return `Vanne ${name}${fill[slot] === "not" ? " NON" : ""}`;
  };

  const showTable = mode === "table" || mode === "build";

  return (
    <Frame
      id={challenge.id}
      kind="valves"
      title={title}
      label={label}
      index={index}
      total={total}
      line={line.shown}
      status={status}
      replay={replay}
      pio={won ? "cheer" : busy ? "amazed" : sorry ? "encourage" : "ask"}
      stage={stage}
      mood={won ? "joie" : sorry ? "curieux" : "idle"}
      won={won}
      celebration={celebration}
      onExit={onExit}
      onHint={hint}
    >
      <div className="flex flex-col items-center gap-3" data-mode={mode}>
        <Garden
          nodes={nodes}
          levers={shownLevers}
          flowing={flowing}
          glowValves={glowLevers}
          glowSlots={glowSlots}
          onSlot={mode === "build" ? placeTile : undefined}
          slotLabel={slotLabel}
        />

        {mode !== "table" && (
          <div role="group" aria-label="Les leviers" className="flex flex-wrap justify-center gap-2.5">
            {levers.map((up, v) => (
              <LeverButton key={v} v={v} up={up} glow={glowLevers.has(v)} disabled={won || busy} onPress={() => toggleLever(v)} />
            ))}
          </div>
        )}

        {mode === "build" && (
          <div role="group" aria-label="Les tuiles" className="flex justify-center gap-2.5">
            {TILES.map((entry) => (
              <button
                key={entry.tile}
                type="button"
                data-tile={entry.tile}
                data-state={tile === entry.tile ? "choisie" : "repos"}
                aria-pressed={tile === entry.tile}
                aria-label={`Tuile ${entry.label}`}
                disabled={won || busy}
                onClick={() => pickTile(entry.tile)}
                className={`gk-focus min-h-[52px] min-w-[72px] rounded-2xl border-[3px] bg-gradient-to-b px-3 font-display text-xl font-black text-white shadow-[0_3px_0_#b8862f] transition-transform ${entry.color} ${
                  tile === entry.tile ? "-translate-y-1 border-yellow-300 ring-4 ring-yellow-300" : "border-white"
                }`}
              >
                {entry.label}
              </button>
            ))}
          </div>
        )}

        {showTable && (
          <div role="table" aria-label="La table de vérité" className="w-full max-w-[360px] rounded-2xl border-[3px] border-white bg-white/80 p-1.5 shadow-[0_3px_0_#b8862f]">
            <div role="row" className="flex items-center gap-1 px-1 pb-1">
              {Array.from({ length: inputs }, (_, v) => (
                <span key={v} role="columnheader" aria-label={`Levier ${LEVERS[v].name}`} className="flex flex-1 justify-center">
                  <span className="size-5 rounded-full border-2 border-white shadow" style={{ background: LEVERS[v].color }} />
                </span>
              ))}
              <span role="columnheader" aria-label="Le champ" className="flex w-14 justify-center text-xl">
                🌱
              </span>
              {mode === "build" && (
                <span role="columnheader" aria-label="Ton circuit" className="flex w-14 justify-center text-xl">
                  🔧
                </span>
              )}
            </div>
            {Array.from({ length: rows }, (_, r) => {
              const levelsOfRow = rowLevers(r, inputs);
              const wrong = wrongRows.has(r);
              const glow = glowRows.has(r);
              const selected = row === r;
              return (
                <div
                  key={r}
                  role="row"
                  data-row={r}
                  data-state={wrong ? "pas-encore" : won ? "juste" : "repos"}
                  className={`flex items-center gap-1 rounded-xl px-1 transition-colors ${
                    wrong ? "bg-orange-200" : glow ? "bg-yellow-200" : selected ? "bg-sky-100" : ""
                  }`}
                >
                  <button
                    type="button"
                    onClick={() => (mode === "table" ? pickRow(r) : undefined)}
                    disabled={mode !== "table" || won || busy}
                    aria-label={`Ligne ${r + 1}`}
                    className="gk-focus flex min-h-[44px] flex-1 items-center rounded-lg disabled:cursor-default"
                  >
                    {levelsOfRow.map((up, v) => (
                      <span key={v} className="flex flex-1 justify-center">
                        <LeverPicture v={v} up={up} size={34} />
                      </span>
                    ))}
                  </button>
                  {mode === "table" ? (
                    <button
                      type="button"
                      data-answer={r}
                      data-value={answers[r] === null ? "vide" : answers[r] ? "eau" : "sec"}
                      onClick={() => toggleAnswer(r)}
                      disabled={won || busy}
                      aria-label={`Ligne ${r + 1} : ${answers[r] === null ? "case vide" : answers[r] ? "l'eau arrive" : "le champ reste sec"}`}
                      className="gk-focus flex h-11 w-14 items-center justify-center rounded-xl border-2 border-amber-300 bg-white shadow-[0_2px_0_#b8862f]"
                    >
                      <Outcome value={answers[r]} />
                    </button>
                  ) : (
                    <>
                      <span className="flex h-11 w-14 items-center justify-center" aria-label={table[r] ? "l'eau arrive" : "le champ reste sec"}>
                        <Outcome value={table[r]} />
                      </span>
                      <span data-result={r} className="flex h-11 w-14 items-center justify-center rounded-xl bg-white/70" aria-label="ton circuit">
                        <Outcome value={results[r]} />
                      </span>
                    </>
                  )}
                </div>
              );
            })}
          </div>
        )}
      </div>

      {won ? (
        <ContinueButton onPress={() => onDone({ attempts: attempts.current, hints })} />
      ) : (
        <CodeDock>
          {mode === "table" ? (
            <ActionButton3D
              tone="sky"
              shine={answers.every((value) => value !== null)}
              disabled={busy || answers.some((value) => value === null)}
              onClick={checkTable}
              icon={<Droplets className="h-6 w-6" strokeWidth={3} aria-hidden />}
            >
              Vérifier
            </ActionButton3D>
          ) : (
            <ActionButton3D
              tone="sky"
              shine={mode !== "build" || complete}
              disabled={busy}
              onClick={mode === "build" ? testBuild : pour}
              icon={<Droplets className="h-6 w-6" strokeWidth={3} aria-hidden />}
            >
              Ouvrir le puits
            </ActionButton3D>
          )}
        </CodeDock>
      )}
    </Frame>
  );
}

function findLeaf(template: Template | undefined, id: string): { v: number } | null {
  if (!template) return null;
  if (template.op === "leaf") return template.id === id ? { v: template.v } : null;
  return findLeaf(template.a, id) ?? findLeaf(template.b, id);
}

/** La solution du gabarit la plus proche de ce que l'enfant a posé. */
function closestFill(challenge: ValvesChallenge, fill: Fill): Fill | null {
  if (!challenge.template) return null;
  let best: Fill | null = null;
  let bestDistance = Infinity;
  for (const candidate of allFills(challenge.template)) {
    if (!buildOk(challenge, candidate)) continue;
    const distance = Object.keys(candidate).filter((id) => candidate[id] !== fill[id]).length;
    if (distance < bestDistance) {
      best = candidate;
      bestDistance = distance;
    }
  }
  return best ?? solveBuild(challenge);
}
