/**
 * LES CARTES DU PROGRAMME, ET LEUR PASSAGE AUX BLOCS DU MOTEUR.
 *
 * L'écran garde le programme comme une suite plate de cartes : une carte
 * d'action, une carte qui OUVRE un bloc (« répète 3 fois », « répète jusqu'au
 * vert », « si obstacle ») et la carte « fin » qui le ferme. Un enfant pose les
 * cartes une à une, sans glisser ; `parse` en tire les blocs imbriqués du
 * moteur, `flatten` fait le chemin inverse (solutions, programmes de départ).
 * Une carte ouverte qu'on n'a pas fermée se ferme toute seule à la fin.
 *
 * LES RÈGLES (CE1) : une carte « quand… » ouvre une règle, et la carte
 * « quand » suivante la ferme toute seule (une règle ne se pose jamais dans une
 * autre). Un programme de règles n'a donc pas besoin de carte « fin ».
 */

import type { Bin, Block, Cond, Dir, FloorColor, Trigger, WasteKind } from "./engine";

export type CardId =
  | "up"
  | "down"
  | "left"
  | "right"
  | "forward"
  | "turn-left"
  | "turn-right"
  | "pick"
  | "drop"
  | "water"
  | "light-on"
  | "light-off"
  | "repeat-2"
  | "repeat-3"
  | "repeat-4"
  | "until-obstacle"
  | "until-green"
  | "if-obstacle"
  | "if-red"
  | "when-button"
  | "when-obstacle"
  | "when-dark"
  | "when-green"
  | "go"
  | "stop"
  | "recharge"
  | "until-near-1"
  | "until-near-2"
  | "until-near-3"
  | "if-near-2"
  | "else"
  | "count"
  | "repeat-count"
  | "define"
  | "call"
  | "gear-slow"
  | "gear-fast"
  | "forward-2"
  | "forward-3"
  | "until-near-2-twice"
  | "if-line-ahead"
  | "if-line-left"
  | "if-line-right"
  | "operate"
  | ExampleCard
  | "end";

/** CM2 : un exemple pour le trieur, « ex-<déchet>-<bac> ». */
export type ExampleCard = `ex-${WasteKind}-${Bin}`;

export type Opener =
  | { kind: "repeat"; times: number }
  | { kind: "until"; cond: Cond }
  | { kind: "if"; cond: Cond }
  | { kind: "when"; trigger: Trigger }
  | { kind: "repeatCount" }
  | { kind: "define" };

export interface CardSpec {
  id: CardId;
  /** Le mot de la carte, toujours écrit (même en CI, à côté du dessin). */
  label: string;
  /** Ce que la carte fait, ou ce qu'elle ouvre. */
  action: { block: Block } | { open: Opener } | { end: true } | { else: true };
  /** La famille, qui donne la couleur de la carte. */
  family: "move" | "act" | "loop" | "cond" | "event" | "end";
}

const arrow = (id: CardId, dir: Dir, label: string): CardSpec => ({
  id,
  label,
  action: { block: { kind: "move", dir } },
  family: "move",
});

const colorCond = (color: FloorColor): Cond => ({ kind: "onColor", color });

const WASTE_NAME: Record<WasteKind, string> = {
  bouteille: "la bouteille",
  canette: "la canette",
  conserve: "la boîte de conserve",
  journal: "le journal",
  bocal: "le bocal",
  sac: "le sac",
};
const BIN_NAME: Record<Bin, string> = { plastique: "plastique", metal: "métal", papier: "papier", verre: "verre" };
const WASTE_KINDS: readonly WasteKind[] = ["bouteille", "canette", "conserve", "journal", "bocal", "sac"];
const BINS: readonly Bin[] = ["plastique", "metal", "papier", "verre"];
/** Toutes les paires déchet → bac, justes ou fausses : une mission n'en met que quelques-unes dans sa boîte. */
const EXAMPLE_CARDS = Object.fromEntries(
  WASTE_KINDS.flatMap((item) =>
    BINS.map((bin): [ExampleCard, CardSpec] => {
      const id: ExampleCard = `ex-${item}-${bin}`;
      return [id, { id, label: `${WASTE_NAME[item]} → ${BIN_NAME[bin]}`, action: { block: { kind: "example", item, bin } }, family: "act" }];
    }),
  ),
) as Record<ExampleCard, CardSpec>;

export const CARDS: Record<CardId, CardSpec> = {
  up: arrow("up", "up", "en haut"),
  down: arrow("down", "down", "en bas"),
  left: arrow("left", "left", "à gauche"),
  right: arrow("right", "right", "à droite"),
  forward: { id: "forward", label: "avance", action: { block: { kind: "forward" } }, family: "move" },
  "turn-left": {
    id: "turn-left",
    label: "tourne à gauche",
    action: { block: { kind: "turn", side: "left" } },
    family: "move",
  },
  "turn-right": {
    id: "turn-right",
    label: "tourne à droite",
    action: { block: { kind: "turn", side: "right" } },
    family: "move",
  },
  pick: { id: "pick", label: "prends", action: { block: { kind: "pick" } }, family: "act" },
  drop: { id: "drop", label: "pose", action: { block: { kind: "drop" } }, family: "act" },
  water: { id: "water", label: "arrose", action: { block: { kind: "water" } }, family: "act" },
  "light-on": { id: "light-on", label: "allume", action: { block: { kind: "light", on: true } }, family: "act" },
  "light-off": { id: "light-off", label: "éteins", action: { block: { kind: "light", on: false } }, family: "act" },
  "repeat-2": { id: "repeat-2", label: "répète 2 fois", action: { open: { kind: "repeat", times: 2 } }, family: "loop" },
  "repeat-3": { id: "repeat-3", label: "répète 3 fois", action: { open: { kind: "repeat", times: 3 } }, family: "loop" },
  "repeat-4": { id: "repeat-4", label: "répète 4 fois", action: { open: { kind: "repeat", times: 4 } }, family: "loop" },
  "until-obstacle": {
    id: "until-obstacle",
    label: "jusqu'à l'obstacle",
    action: { open: { kind: "until", cond: { kind: "obstacleAhead" } } },
    family: "loop",
  },
  "until-green": {
    id: "until-green",
    label: "jusqu'au vert",
    action: { open: { kind: "until", cond: colorCond("v") } },
    family: "loop",
  },
  "if-obstacle": {
    id: "if-obstacle",
    label: "si obstacle",
    action: { open: { kind: "if", cond: { kind: "obstacleAhead" } } },
    family: "cond",
  },
  "if-red": {
    id: "if-red",
    label: "si rouge",
    action: { open: { kind: "if", cond: colorCond("r") } },
    family: "cond",
  },
  "when-button": {
    id: "when-button",
    label: "quand bouton",
    action: { open: { kind: "when", trigger: { kind: "button" } } },
    family: "event",
  },
  "when-obstacle": {
    id: "when-obstacle",
    label: "quand obstacle",
    action: { open: { kind: "when", trigger: { kind: "obstacle" } } },
    family: "event",
  },
  "when-dark": {
    id: "when-dark",
    label: "quand la nuit",
    action: { open: { kind: "when", trigger: { kind: "dark" } } },
    family: "event",
  },
  "when-green": {
    id: "when-green",
    label: "quand vert",
    action: { open: { kind: "when", trigger: { kind: "color", color: "v" } } },
    family: "event",
  },
  go: { id: "go", label: "démarre", action: { block: { kind: "go" } }, family: "move" },
  stop: { id: "stop", label: "arrête", action: { block: { kind: "stop" } }, family: "move" },
  recharge: { id: "recharge", label: "recharge au soleil", action: { block: { kind: "charge" } }, family: "act" },
  "until-near-1": {
    id: "until-near-1",
    label: "jusqu'à distance < 1",
    action: { open: { kind: "until", cond: { kind: "near", cells: 1 } } },
    family: "loop",
  },
  "until-near-2": {
    id: "until-near-2",
    label: "jusqu'à distance < 2",
    action: { open: { kind: "until", cond: { kind: "near", cells: 2 } } },
    family: "loop",
  },
  "until-near-3": {
    id: "until-near-3",
    label: "jusqu'à distance < 3",
    action: { open: { kind: "until", cond: { kind: "near", cells: 3 } } },
    family: "loop",
  },
  "if-near-2": {
    id: "if-near-2",
    label: "si distance < 2",
    action: { open: { kind: "if", cond: { kind: "near", cells: 2 } } },
    family: "cond",
  },
  else: { id: "else", label: "sinon", action: { else: true }, family: "cond" },
  count: { id: "count", label: "compteur + 1", action: { block: { kind: "count" } }, family: "act" },
  "repeat-count": { id: "repeat-count", label: "répète compteur fois", action: { open: { kind: "repeatCount" } }, family: "loop" },
  define: { id: "define", label: "mon bloc =", action: { open: { kind: "define" } }, family: "event" },
  call: { id: "call", label: "mon bloc", action: { block: { kind: "call" } }, family: "event" },
  "gear-slow": { id: "gear-slow", label: "vitesse lente", action: { block: { kind: "gear", fast: false } }, family: "act" },
  "gear-fast": { id: "gear-fast", label: "vitesse rapide", action: { block: { kind: "gear", fast: true } }, family: "act" },
  "forward-2": { id: "forward-2", label: "avance 2", action: { block: { kind: "forward", n: 2 } }, family: "move" },
  "forward-3": { id: "forward-3", label: "avance 3", action: { block: { kind: "forward", n: 3 } }, family: "move" },
  "until-near-2-twice": {
    id: "until-near-2-twice",
    label: "jusqu'à distance < 2, deux fois",
    action: { open: { kind: "until", cond: { kind: "near", cells: 2, twice: true } } },
    family: "loop",
  },
  "if-line-ahead": {
    id: "if-line-ahead",
    label: "si ligne devant",
    action: { open: { kind: "if", cond: { kind: "line", side: "ahead" } } },
    family: "cond",
  },
  "if-line-left": {
    id: "if-line-left",
    label: "si ligne à gauche",
    action: { open: { kind: "if", cond: { kind: "line", side: "left" } } },
    family: "cond",
  },
  "if-line-right": {
    id: "if-line-right",
    label: "si ligne à droite",
    action: { open: { kind: "if", cond: { kind: "line", side: "right" } } },
    family: "cond",
  },
  operate: { id: "operate", label: "actionne", action: { block: { kind: "operate" } }, family: "act" },
  ...EXAMPLE_CARDS,
  end: { id: "end", label: "fin", action: { end: true }, family: "end" },
};

/**
 * CM2, « du bloc au texte » : la même carte écrite comme une ligne de code (un
 * pseudo-Python en français). Les missions `text` n'utilisent que ces cartes.
 */
export const CODE_LABEL: Partial<Record<CardId, string>> = {
  forward: "avance()",
  "forward-2": "avance(2)",
  "forward-3": "avance(3)",
  "turn-left": "gauche()",
  "turn-right": "droite()",
  pick: "prends()",
  drop: "pose()",
  operate: "actionne()",
  "repeat-2": "répète 2:",
  "repeat-3": "répète 3:",
  "repeat-4": "répète 4:",
  "until-obstacle": "jusqu'à obstacle:",
  "if-obstacle": "si obstacle:",
  "if-line-ahead": "si ligne_devant:",
  "if-line-left": "si ligne_gauche:",
  "if-line-right": "si ligne_droite:",
  else: "sinon:",
  end: "fin",
};

/** Une carte « quand… » : elle ouvre une règle. */
export function isRuleCard(id: CardId): boolean {
  const { action } = CARDS[id];
  return "open" in action && action.open.kind === "when";
}

/** Les cartes posées avant la première règle, dans un programme de règles : elles ne font rien. */
export function looseCards(cards: readonly CardId[]): number {
  const first = cards.findIndex(isRuleCard);
  return first <= 0 ? 0 : first;
}

export function isOpener(id: CardId): boolean {
  return "open" in CARDS[id].action;
}

/** Les cartes qui comptent dans la limite : toutes sauf « fin ». */
export function countCards(cards: readonly CardId[]): number {
  return cards.filter((id) => id !== "end").length;
}

/**
 * Les cartes « fin » qui ne ferment rien : l'enfant n'apprend à fermer un bloc
 * que si l'écran le lui dit (revue du 13 décembre 2026, « manqué » n° 1).
 */
export function orphanEnds(cards: readonly CardId[]): number {
  let open = 0;
  let orphans = 0;
  for (const id of cards) {
    if (id === "end") {
      if (open > 0) open -= 1;
      else orphans += 1;
    } else if (isRuleCard(id)) open = 1;
    else if (isOpener(id)) open += 1;
  }
  return orphans;
}

/** Le nombre de blocs ouverts qu'aucune carte « fin » ne ferme. */
export function openBlocks(cards: readonly CardId[]): number {
  let open = 0;
  for (const id of cards) {
    if (id === "end") open = Math.max(0, open - 1);
    else if (isRuleCard(id)) open = 1;
    else if (isOpener(id)) open += 1;
  }
  return open;
}

/** Les cartes en blocs du moteur. Une carte « fin » de trop est ignorée. */
export function parse(cards: readonly CardId[]): Block[] {
  type Frame = { opener: Opener | null; body: Block[]; otherwise?: Block[] };
  const stack: Frame[] = [{ opener: null, body: [] }];
  const target = (frame: Frame) => frame.otherwise ?? frame.body;
  const close = () => {
    const frame = stack.pop()!;
    const parent = target(stack[stack.length - 1]);
    const opener = frame.opener!;
    if (opener.kind === "repeat") parent.push({ kind: "repeat", times: opener.times, body: frame.body });
    else if (opener.kind === "until") parent.push({ kind: "until", cond: opener.cond, body: frame.body });
    else if (opener.kind === "if")
      parent.push({ kind: "if", cond: opener.cond, then: frame.body, ...(frame.otherwise ? { else: frame.otherwise } : {}) });
    else if (opener.kind === "repeatCount") parent.push({ kind: "repeatCount", body: frame.body });
    else if (opener.kind === "define") parent.push({ kind: "define", body: frame.body });
    else parent.push({ kind: "when", trigger: opener.trigger, body: frame.body });
  };
  for (const id of cards) {
    const { action } = CARDS[id];
    if ("block" in action) target(stack[stack.length - 1]).push(action.block);
    else if ("else" in action) {
      // « sinon » ouvre la deuxième branche du « si » ouvert ; ailleurs, il ne fait rien.
      const top = stack[stack.length - 1];
      if (top.opener?.kind === "if" && !top.otherwise) top.otherwise = [];
    }
    else if ("open" in action) {
      // Une règle ferme tout ce qui est ouvert : elle se pose toujours au premier rang.
      if (action.open.kind === "when") while (stack.length > 1) close();
      stack.push({ opener: action.open, body: [] });
    }
    else if (stack.length > 1) close();
  }
  while (stack.length > 1) close();
  return stack[0].body;
}

/** La profondeur de chaque carte (pour l'indentation à l'écran). */
export function depths(cards: readonly CardId[]): number[] {
  let depth = 0;
  return cards.map((id) => {
    if (id === "end") {
      depth = Math.max(0, depth - 1);
      return depth;
    }
    if (isRuleCard(id)) {
      depth = 1;
      return 0;
    }
    if (id === "else") return Math.max(0, depth - 1);
    const mine = depth;
    if (isOpener(id)) depth += 1;
    return mine;
  });
}

function cardOf(block: Block): CardId {
  switch (block.kind) {
    case "move":
      return block.dir;
    case "forward":
      if (block.n === 2) return "forward-2";
      if (block.n === 3) return "forward-3";
      return "forward";
    case "turn":
      return block.side === "left" ? "turn-left" : "turn-right";
    case "pick":
      return "pick";
    case "drop":
      return "drop";
    case "water":
      return "water";
    case "light":
      return block.on ? "light-on" : "light-off";
    case "go":
      return "go";
    case "stop":
      return "stop";
    case "charge":
      return "recharge";
    case "count":
      return "count";
    case "call":
      return "call";
    case "gear":
      return block.fast ? "gear-fast" : "gear-slow";
    case "operate":
      return "operate";
    case "example":
      return `ex-${block.item}-${block.bin}`;
    default:
      throw new Error(`Bloc sans carte : ${block.kind}`);
  }
}

function openerCard(block: Block): CardId {
  if (block.kind === "repeat") {
    const id = `repeat-${block.times}` as CardId;
    if (!(id in CARDS)) throw new Error(`Pas de carte « répète ${block.times} fois »`);
    return id;
  }
  if (block.kind === "until") {
    if (block.cond.kind === "obstacleAhead") return "until-obstacle";
    if (block.cond.kind === "onColor" && block.cond.color === "v") return "until-green";
  }
  if (block.kind === "until" && block.cond.kind === "near") {
    if (block.cond.twice) {
      if (block.cond.cells === 2) return "until-near-2-twice";
      throw new Error("Pas de carte « deux fois » pour ce seuil");
    }
    if (block.cond.cells === 1) return "until-near-1";
    if (block.cond.cells === 2) return "until-near-2";
    if (block.cond.cells === 3) return "until-near-3";
  }
  if (block.kind === "if" && block.cond.kind === "near" && block.cond.cells === 2) return "if-near-2";
  if (block.kind === "if" && block.cond.kind === "line") {
    if (block.cond.side === "ahead") return "if-line-ahead";
    if (block.cond.side === "left") return "if-line-left";
    if (block.cond.side === "right") return "if-line-right";
  }
  if (block.kind === "if" && !block.else) {
    if (block.cond.kind === "obstacleAhead") return "if-obstacle";
    if (block.cond.kind === "onColor" && block.cond.color === "r") return "if-red";
  }
  if (block.kind === "when") {
    const trigger = block.trigger;
    if (trigger.kind === "button") return "when-button";
    if (trigger.kind === "obstacle") return "when-obstacle";
    if (trigger.kind === "dark") return "when-dark";
    if (trigger.kind === "color" && trigger.color === "v") return "when-green";
  }
  throw new Error(`Bloc sans carte : ${block.kind}`);
}

/** Les blocs en cartes. Chaque bloc ouvert reçoit sa carte « fin ». */
export function flatten(blocks: readonly Block[]): CardId[] {
  const out: CardId[] = [];
  for (const block of blocks) {
    if (block.kind === "repeat" || block.kind === "until") {
      out.push(openerCard(block), ...flatten(block.body), "end");
    } else if (block.kind === "if") {
      out.push(openerCard(block), ...flatten(block.then), ...(block.else ? ["else" as const, ...flatten(block.else)] : []), "end");
    } else if (block.kind === "repeatCount") {
      out.push("repeat-count", ...flatten(block.body), "end");
    } else if (block.kind === "define") {
      out.push("define", ...flatten(block.body), "end");
    } else if (block.kind === "when") {
      // La règle suivante, ou la fin du programme, ferme la règle : pas de carte « fin ».
      out.push(openerCard(block), ...flatten(block.body));
    } else {
      out.push(cardOf(block));
    }
  }
  return out;
}
