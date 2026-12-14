/**
 * LES BRIQUES POUR ÉCRIRE UN NIVEAU : les blocs en abrégé et la fabrique d'un
 * défi de grille. Chaque fichier de `lib/coding/levels/` s'en sert, pour que
 * les défis se lisent comme des programmes : `[rep(3, R), PICK]`.
 */

import type { ChallengeMode, GridChallenge } from "./curriculum";
import type { PioConsigneKey } from "./consignes";
import { countBlocks, type Block, type Cond, type Dir, type MatColor, type PathTool } from "./engine";
import type { Tool } from "./tools";

export const move = (dir: Dir): Block => ({ kind: "move", dir });
export const U = move("up");
export const D = move("down");
export const L = move("left");
export const R = move("right");
export const PICK: Block = { kind: "pick" };
export const FWD: Block = { kind: "forward" };
export const TL: Block = { kind: "turn", side: "left" };
export const TR: Block = { kind: "turn", side: "right" };
export const JUMP: Block = { kind: "jump" };

export const rep = (times: number, ...body: Block[]): Block => ({ kind: "repeat", times, body });
export const until = (cond: Cond, ...body: Block[]): Block => ({ kind: "until", cond, body });
export const when = (cond: Cond, then: Block[], otherwise?: Block[]): Block =>
  otherwise ? { kind: "if", cond, then, else: otherwise } : { kind: "if", cond, then };
export const call = (name: string): Block => ({ kind: "call", name });

export const AT_GOAL: Cond = { kind: "atGoal" };
export const STONE_AHEAD: Cond = { kind: "stoneAhead" };
export const FREE_AHEAD: Cond = { kind: "freeAhead" };
export const BOLT_HERE: Cond = { kind: "boltHere" };
export const onColor = (color: MatColor): Cond => ({ kind: "onColor", color });

export const ARROWS: readonly Tool[] = ["up", "down", "left", "right"];
export const ARROWS_AND_PICK: readonly Tool[] = [...ARROWS, "pick"];
/** Bitou a un avant (niveau 3 et plus). */
export const HEADED: readonly Tool[] = ["forward", "turnLeft", "turnRight"];

export interface ChallengeOptions {
  mode: ChallengeMode;
  consigne: PioConsigneKey;
  maxBlocks: number;
  solution: Block[];
  tools?: readonly Tool[];
  prefill?: Block[];
  heading?: Dir;
  goalCount?: number;
  functions?: Readonly<Record<string, readonly Block[]>>;
  /** Le plus court programme ; par défaut, le compte des cartes de la solution. */
  par?: number;
  pathTools?: readonly PathTool[];
  /** D'autres grilles que le MÊME programme doit réussir (généraliser). */
  variants?: readonly (readonly string[])[];
}

export function challenge(id: string, rows: string[], options: ChallengeOptions): GridChallenge {
  return {
    kind: "grid",
    level: {
      id,
      rows,
      maxBlocks: options.maxBlocks,
      ...(options.heading ? { heading: options.heading } : {}),
      ...(options.goalCount !== undefined ? { goalCount: options.goalCount } : {}),
    },
    mode: options.mode,
    consigne: options.consigne,
    tools: options.tools ?? ARROWS,
    prefill: options.prefill,
    par: options.par ?? countBlocks(options.solution),
    solution: options.solution,
    ...(options.functions ? { functions: options.functions } : {}),
    ...(options.pathTools ? { pathTools: options.pathTools } : {}),
    ...(options.variants ? { variants: options.variants } : {}),
  };
}
