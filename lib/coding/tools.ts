/**
 * LES CARTES QUE L'ENFANT TOUCHE, ET LES BLOCS DU MOTEUR QU'ELLES DONNENT.
 *
 * Une carte est un mot court (`"forward"`, `"until:goal"`, `"call:contourne"`)
 * qu'un défi liste dans ses outils. `toBlock` en fait un bloc du moteur ;
 * `toolOf` fait l'inverse, pour que l'aide de Pio fasse briller la bonne
 * carte. Les boucles et les conditions sont des CONTENEURS : posées vides,
 * l'enfant les remplit ensuite.
 */

import type { Block, Cond, Dir } from "./engine";

/** Les clés des conditions : ce que Bitou teste, en un mot. */
export type CondKey =
  | "goal"
  | "stone"
  | "free"
  | "bolt"
  | "red"
  | "green"
  | "yellow"
  | `count${number}`;

export type Tool =
  | Dir
  | "pick"
  | "forward"
  | "turnLeft"
  | "turnRight"
  | "jump"
  | "repeat"
  | `until:${CondKey}`
  | `if:${CondKey}`
  | `ifelse:${CondKey}`
  | `call:${string}`;

const DIRS: readonly Dir[] = ["up", "down", "left", "right"];

/** La condition derrière sa clé. */
export function condOf(key: CondKey): Cond {
  switch (key) {
    case "goal":
      return { kind: "atGoal" };
    case "stone":
      return { kind: "stoneAhead" };
    case "free":
      return { kind: "freeAhead" };
    case "bolt":
      return { kind: "boltHere" };
    case "red":
      return { kind: "onColor", color: "r" };
    case "green":
      return { kind: "onColor", color: "g" };
    case "yellow":
      return { kind: "onColor", color: "y" };
    default:
      return { kind: "count", atLeast: Number(key.slice(5)) || 1 };
  }
}

/** La clé d'une condition. */
export function condKey(cond: Cond): CondKey {
  switch (cond.kind) {
    case "atGoal":
      return "goal";
    case "stoneAhead":
      return "stone";
    case "freeAhead":
      return "free";
    case "boltHere":
      return "bolt";
    case "onColor":
      return cond.color === "r" ? "red" : cond.color === "g" ? "green" : "yellow";
    case "count":
      return `count${cond.atLeast}`;
  }
}

export function toBlock(tool: Tool): Block {
  if ((DIRS as readonly string[]).includes(tool)) return { kind: "move", dir: tool as Dir };
  switch (tool) {
    case "pick":
      return { kind: "pick" };
    case "forward":
      return { kind: "forward" };
    case "turnLeft":
      return { kind: "turn", side: "left" };
    case "turnRight":
      return { kind: "turn", side: "right" };
    case "jump":
      return { kind: "jump" };
    case "repeat":
      return { kind: "repeat", times: 2, body: [] };
  }
  const [kind, rest] = [tool.slice(0, tool.indexOf(":")), tool.slice(tool.indexOf(":") + 1)];
  if (kind === "until") return { kind: "until", cond: condOf(rest as CondKey), body: [] };
  if (kind === "if") return { kind: "if", cond: condOf(rest as CondKey), then: [] };
  if (kind === "ifelse") return { kind: "if", cond: condOf(rest as CondKey), then: [], else: [] };
  return { kind: "call", name: rest };
}

/** La carte qui donne ce bloc (pour l'aide de Pio). */
export function toolOf(block: Block): Tool {
  switch (block.kind) {
    case "move":
      return block.dir;
    case "pick":
      return "pick";
    case "forward":
      return "forward";
    case "turn":
      return block.side === "left" ? "turnLeft" : "turnRight";
    case "jump":
      return "jump";
    case "repeat":
      return "repeat";
    case "until":
      return `until:${condKey(block.cond)}`;
    case "if":
      return block.else ? `ifelse:${condKey(block.cond)}` : `if:${condKey(block.cond)}`;
    case "call":
      return `call:${block.name}`;
  }
}

export const isContainerTool = (tool: Tool) =>
  tool === "repeat" || tool.startsWith("until:") || tool.startsWith("if:") || tool.startsWith("ifelse:");

const COND_WORDS: Record<string, string> = {
  goal: "la pile",
  stone: "un obstacle devant",
  free: "la voie libre devant",
  bolt: "un boulon ici",
  red: "le tapis rouge",
  green: "le tapis vert",
  yellow: "le tapis jaune",
};

const condWords = (key: string) =>
  COND_WORDS[key] ?? (key.startsWith("count") ? `${key.slice(5)} boulons` : key);

/** Le nom de la carte, pour le lecteur d'écran et la bulle d'aide. */
export function toolLabel(tool: Tool): string {
  switch (tool) {
    case "up":
      return "Flèche vers le haut";
    case "down":
      return "Flèche vers le bas";
    case "left":
      return "Flèche vers la gauche";
    case "right":
      return "Flèche vers la droite";
    case "pick":
      return "Carte ramasse";
    case "forward":
      return "Carte avance";
    case "turnLeft":
      return "Carte tourne à gauche";
    case "turnRight":
      return "Carte tourne à droite";
    case "jump":
      return "Carte saute";
    case "repeat":
      return "Carte répète";
  }
  const kind = tool.slice(0, tool.indexOf(":"));
  const rest = tool.slice(tool.indexOf(":") + 1);
  if (kind === "until") return `Carte répète jusqu'à ${condWords(rest)}`;
  if (kind === "if") return `Carte si ${condWords(rest)}`;
  if (kind === "ifelse") return `Carte si ${condWords(rest)}, sinon`;
  return `Mon bloc ${rest}`;
}
