"use client";

import { createContext, useContext, useEffect, useRef } from "react";

/**
 * LES CARTES À L'ÉCRAN : la touche d'une carte, et le programme que l'enfant
 * construit.
 *
 * Deux façons d'afficher le programme :
 * - À PLAT (niveaux 1 et 2 sans boucle) : une rangée de cases, comme une
 *   réglette ; une carte enlevée au milieu laisse un trou que la suivante
 *   comble (la leçon « Oups ! »).
 * - EN ARBRE (dès qu'il y a une boucle ou une condition) : chaque conteneur
 *   est un cadre coloré avec ses cartes dedans. Le CURSEUR (l'endroit où la
 *   prochaine carte ira) est une case « + » qui brille ; toucher un cadre y
 *   met le curseur.
 *
 * Tout passe par les pièces du kit (`Tile3D`) : mêmes cartes en relief que
 * les exercices des matières.
 */

import {
  ArrowUp,
  ChevronsUp,
  CornerUpLeft,
  CornerUpRight,
  Minus,
  Plus,
  Puzzle,
  Repeat,
} from "lucide-react";
import { Tile3D } from "@/components/student/game-kit";
import { BOLT_SRC, COUNTRY_OBSTACLE, PILE_SRC } from "@/lib/coding/assets";
import { enter, REPEAT_MAX, REPEAT_MIN, sameCursor, type Branch, type Cursor } from "@/lib/coding/editor";
import type { Block } from "@/lib/coding/engine";
import { condKey, toolLabel, toolOf, type CondKey, type Tool } from "@/lib/coding/tools";

/** La teinte du kit de chaque carte (les six teintes d'option de `Tile3D`). */
export function toolTone(tool: Tool): number | "neutre" {
  switch (tool) {
    case "up":
    case "forward":
      return 0;
    case "right":
    case "turnRight":
      return 1;
    case "down":
    case "jump":
      return 2;
    case "left":
    case "turnLeft":
      return 3;
    case "pick":
      return 4;
    default:
      return 5;
  }
}

const TURN: Record<string, number> = { up: 0, right: 90, down: 180, left: 270 };

/**
 * L'OBSTACLE DU PAYS : la carte « si un obstacle est devant » montre ce qui
 * ferme les cases de la grille où l'on joue (pierre, charrette, crocodile,
 * baobab…), pas toujours une pierre.
 */
export const ObstacleContext = createContext<{ src: string; alt: string }>(COUNTRY_OBSTACLE[1]);

/** La petite image d'une condition : ce que Bitou regarde. */
export function CondPicture({ cond, className = "size-6" }: { cond: CondKey; className?: string }) {
  const obstacle = useContext(ObstacleContext);
  const image = (src: string, alt: string) => (
    // eslint-disable-next-line @next/next/no-img-element
    <img src={src} alt={alt} className={`${className} rounded-md object-contain`} />
  );
  if (cond === "goal") return image(PILE_SRC, "la pile");
  if (cond === "stone") return image(obstacle.src, obstacle.alt.toLowerCase());
  if (cond === "bolt") return image(BOLT_SRC, "un boulon");
  if (cond === "red" || cond === "green" || cond === "yellow") {
    const color = cond === "red" ? "#ef4444" : cond === "green" ? "#22c55e" : "#facc15";
    return (
      <span
        role="img"
        aria-label={cond === "red" ? "le tapis rouge" : cond === "green" ? "le tapis vert" : "le tapis jaune"}
        className={`${className} inline-block rounded-md border-2 border-white shadow`}
        style={{ background: color }}
      />
    );
  }
  if (cond === "free") return <ArrowUp className={className} strokeWidth={3} aria-label="la voie libre" />;
  const count = Number(cond.slice(5)) || 1;
  return (
    <span role="img" aria-label={`${count} boulons`} className="inline-flex items-center gap-0.5">
      <span className="font-display text-base font-extrabold">{count}</span>
      {image(BOLT_SRC, "")}
    </span>
  );
}

/** Le dessin d'une carte : une flèche, un geste, une boucle. */
export function ToolGlyph({ tool, className = "size-7" }: { tool: Tool; className?: string }) {
  if (tool in TURN) {
    return (
      <svg viewBox="0 0 24 24" className={className} aria-hidden style={{ transform: `rotate(${TURN[tool]}deg)` }}>
        <path d="M12 19V5M5 12l7-7 7 7" fill="none" stroke="currentColor" strokeWidth={3.5} strokeLinecap="round" strokeLinejoin="round" />
      </svg>
    );
  }
  switch (tool) {
    case "pick":
      return (
        <svg viewBox="0 0 24 24" className={className} fill="none" stroke="currentColor" strokeWidth={3} strokeLinecap="round" strokeLinejoin="round" aria-hidden>
          <path d="M12 4v11M7 10l5 5 5-5M5 20h14" />
        </svg>
      );
    case "forward":
      return <ArrowUp className={className} strokeWidth={3.4} aria-hidden />;
    case "turnLeft":
      return <CornerUpLeft className={className} strokeWidth={3.2} aria-hidden />;
    case "turnRight":
      return <CornerUpRight className={className} strokeWidth={3.2} aria-hidden />;
    case "jump":
      return <ChevronsUp className={className} strokeWidth={3.2} aria-hidden />;
    case "repeat":
      return <Repeat className={className} strokeWidth={3} aria-hidden />;
  }
  const kind = tool.slice(0, tool.indexOf(":"));
  const rest = tool.slice(tool.indexOf(":") + 1) as CondKey;
  if (kind === "call") {
    return (
      <span className="inline-flex items-center gap-1 font-display text-sm font-extrabold">
        <Puzzle className="size-5" strokeWidth={2.8} aria-hidden />
        {rest}
      </span>
    );
  }
  return (
    <span className="inline-flex items-center gap-1 font-display text-lg font-extrabold">
      {kind === "until" ? <Repeat className="size-5" strokeWidth={3} aria-hidden /> : <span aria-hidden>?</span>}
      <CondPicture cond={rest} className="size-6" />
    </span>
  );
}

/** Une touche du socle : la carte à poser. */
export function ToolKey({
  tool,
  onPress,
  disabled,
  glowing = false,
  className = "",
}: {
  tool: Tool;
  onPress: () => void;
  disabled: boolean;
  /** L'aide de Pio la montre. */
  glowing?: boolean;
  className?: string;
}) {
  return (
    <Tile3D
      tone={toolTone(tool)}
      state={glowing ? "choisie" : "repos"}
      align="center"
      size="lg"
      disabled={disabled}
      onPress={onPress}
      aria-label={toolLabel(tool)}
      data-tool={tool}
      className={`${className} ${glowing ? "gk-motion animate-[gk-pop_0.9s_ease-in-out_infinite]" : ""}`}
    >
      <ToolGlyph tool={tool} className="mx-auto size-8" />
    </Tile3D>
  );
}

const FRAMES: Record<"repeat" | "until" | "if", { border: string; head: string; label: string }> = {
  repeat: { border: "border-amber-500", head: "bg-amber-500", label: "Répète" },
  until: { border: "border-teal-600", head: "bg-teal-600", label: "Jusqu'à" },
  if: { border: "border-violet-600", head: "bg-violet-600", label: "Si" },
};

export interface TreeHandlers {
  cursor: Cursor;
  editing: boolean;
  /** La carte de premier rang qui joue en ce moment. */
  active: number | null;
  onCursor: (cursor: Cursor) => void;
  onRemove: (cursor: Cursor, index: number) => void;
  onTimes: (cursor: Cursor, index: number, times: number) => void;
  /** Le nombre de tours s'écrit en chiffre (CE1 et plus) plutôt qu'en points. */
  digits?: boolean;
}

/** La case « + » : là où ira la prochaine carte. */
function CursorTarget({ here, onPress, editing, label }: { here: boolean; onPress: () => void; editing: boolean; label: string }) {
  return (
    <button
      type="button"
      disabled={!editing}
      onClick={onPress}
      aria-label={label}
      aria-pressed={here}
      data-cursor-here={here || undefined}
      className={`gk-focus flex h-[46px] min-w-[46px] items-center justify-center rounded-xl border-2 border-dashed ${
        here ? "gk-motion animate-[gk-pop_0.9s_ease-in-out_infinite] border-savanna-sun bg-savanna-sun/30 text-amber-50" : "border-[#e9c58f]/70 text-[#e9c58f]"
      }`}
    >
      <Plus className="size-5" strokeWidth={3} aria-hidden />
    </button>
  );
}

/** Une liste de cartes (la racine, le contenu d'une boucle, une branche). */
function BlockList({
  blocks,
  at,
  handlers,
  topIndex,
  label,
}: {
  blocks: readonly Block[];
  at: Cursor;
  handlers: TreeHandlers;
  /** Le rang de premier niveau qui contient cette liste (`null` à la racine). */
  topIndex: number | null;
  label: string;
}) {
  const here = sameCursor(handlers.cursor, at);
  return (
    <div className="flex flex-wrap items-center gap-1.5" data-list={label}>
      {blocks.map((block, index) => (
        <BlockView key={index} block={block} at={at} index={index} handlers={handlers} topIndex={topIndex ?? index} />
      ))}
      <CursorTarget
        here={here}
        editing={handlers.editing}
        onPress={() => handlers.onCursor(at)}
        label={here ? `Les cartes vont ici : ${label}` : `Poser les cartes ici : ${label}`}
      />
    </div>
  );
}

function BlockView({
  block,
  at,
  index,
  handlers,
  topIndex,
}: {
  block: Block;
  at: Cursor;
  index: number;
  handlers: TreeHandlers;
  topIndex: number;
}) {
  const tool = toolOf(block);
  const active = handlers.active === topIndex;
  if (block.kind === "repeat" || block.kind === "until" || block.kind === "if") {
    const frame = FRAMES[block.kind];
    const branches: { branch: Branch; list: readonly Block[]; name: string }[] =
      block.kind === "if"
        ? [
            { branch: "then", list: block.then, name: "alors" },
            ...(block.else ? [{ branch: "else" as const, list: block.else, name: "sinon" }] : []),
          ]
        : [{ branch: "body", list: block.body, name: "dedans" }];
    return (
      <div
        data-block={block.kind}
        data-active={active || undefined}
        className={`w-full rounded-2xl border-[3px] ${frame.border} bg-[#fff8e6]/95 p-1.5 shadow-[0_4px_0_rgba(0,0,0,0.25)] ${active ? "ring-4 ring-savanna-sun" : ""}`}
      >
        <div className={`flex items-center gap-2 rounded-xl ${frame.head} px-2 py-1 text-white`}>
          <span className="font-display text-sm font-extrabold">{frame.label}</span>
          {block.kind === "repeat" ? (
            <span className="flex items-center gap-1">
              <button
                type="button"
                disabled={!handlers.editing || block.times <= REPEAT_MIN}
                onClick={() => handlers.onTimes(at, index, block.times - 1)}
                aria-label="Un tour de moins"
                className="gk-focus flex size-9 items-center justify-center rounded-full bg-white/25 disabled:opacity-40"
              >
                <Minus className="size-5" strokeWidth={3} aria-hidden />
              </button>
              <span className="flex items-center gap-0.5" role="img" aria-label={`${block.times} fois`} data-times={block.times}>
                {handlers.digits ? (
                  // Du CE1 au CM2, le nombre s'écrit (§2) ; avant, il se compte en points.
                  <span className="min-w-[1.5ch] text-center font-display text-lg font-extrabold text-white">{block.times}</span>
                ) : (
                  Array.from({ length: block.times }, (_, dot) => <span key={dot} className="size-2.5 rounded-full bg-white" />)
                )}
              </span>
              <button
                type="button"
                disabled={!handlers.editing || block.times >= REPEAT_MAX}
                onClick={() => handlers.onTimes(at, index, block.times + 1)}
                aria-label="Un tour de plus"
                className="gk-focus flex size-9 items-center justify-center rounded-full bg-white/25 disabled:opacity-40"
              >
                <Plus className="size-5" strokeWidth={3} aria-hidden />
              </button>
            </span>
          ) : (
            <span className="rounded-lg bg-white/90 p-0.5">
              <CondPicture cond={condKey(block.cond)} className="size-6" />
            </span>
          )}
          <button
            type="button"
            disabled={!handlers.editing}
            onClick={() => handlers.onRemove(at, index)}
            aria-label={`${toolLabel(tool)}, carte ${index + 1}. Toucher pour l'enlever`}
            className="gk-focus ml-auto flex size-9 items-center justify-center rounded-full bg-white/25 font-display text-lg font-extrabold"
          >
            ×
          </button>
        </div>
        {branches.map(({ branch, list, name }) => (
          <div key={branch} className="mt-1.5 flex items-start gap-1.5">
            {block.kind === "if" && (
              <span className="mt-3 w-11 shrink-0 text-center font-display text-xs font-extrabold uppercase text-violet-800">{name}</span>
            )}
            <div className="min-w-0 flex-1 rounded-xl bg-[#5b3516]/80 p-1.5">
              <BlockList
                blocks={list}
                at={enter(at, index, branch)}
                handlers={handlers}
                topIndex={topIndex}
                label={`${frame.label} ${name}`}
              />
            </div>
          </div>
        ))}
      </div>
    );
  }
  return (
    <Tile3D
      tone={toolTone(tool)}
      state={active ? "choisie" : "repos"}
      align="center"
      disabled={!handlers.editing}
      onPress={() => handlers.onRemove(at, index)}
      aria-label={`${toolLabel(tool)}, carte ${index + 1}. Toucher pour l'enlever`}
      data-active={active}
      className="!w-auto [&_.gk-face-light]:!min-h-[42px] [&_.gk-face-light]:!min-w-[48px] [&_.gk-face-light]:!px-1.5 [&_.gk-face-light]:!py-1"
    >
      <ToolGlyph tool={tool} className="mx-auto size-6" />
    </Tile3D>
  );
}

/** Le programme en arbre, posé dans le socle en bois. */
export function ProgramTree({ program, handlers }: { program: readonly Block[]; handlers: TreeHandlers }) {
  // Le programme défile dans son cadre (un écran court ne garde qu'une petite
  // hauteur) : la case « + » où ira la prochaine carte reste en vue.
  const box = useRef<HTMLDivElement>(null);
  const cursorKey = JSON.stringify(handlers.cursor);
  useEffect(() => {
    const here = box.current?.querySelector("[data-cursor-here]");
    if (here && typeof here.scrollIntoView === "function") here.scrollIntoView({ block: "nearest" });
  }, [cursorKey, program]);
  return (
    <div
      ref={box}
      role="group"
      aria-label="Mon programme"
      className="max-h-[18svh] overflow-y-auto [@media(min-height:900px)]:max-h-[30svh] [@media(max-height:700px)]:max-h-[15svh] rounded-2xl border border-[#c98240]/70 bg-[#5b3516]/45 p-1.5 shadow-[inset_0_2px_4px_rgba(0,0,0,0.35)]"
    >
      <BlockList blocks={program} at={[]} handlers={handlers} topIndex={null} label="le programme" />
    </div>
  );
}

/** Vrai quand un défi propose une boucle ou une condition : le programme s'affiche en arbre. */
export const needsTree = (tools: readonly Tool[], prefill?: readonly Block[]) =>
  tools.some((tool) => tool === "repeat" || tool.includes(":")) ||
  (prefill ?? []).some((block) => block.kind !== "move" && block.kind !== "pick");
