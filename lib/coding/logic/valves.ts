/**
 * « Les vannes du jardin » : la logique ET, OU, NON, en tuyaux d'eau.
 *
 * Un puits en haut, un champ en bas. Entre les deux, des vannes, chacune
 * commandée par un levier de couleur :
 * - deux vannes à la suite (en série), c'est ET : l'eau passe si les deux sont ouvertes ;
 * - deux chemins côte à côte (en parallèle), c'est OU : un seul chemin ouvert suffit ;
 * - une vanne NON s'ouvre quand son levier est BAISSÉ.
 *
 * Un circuit de tuyaux est donc une expression en forme normale de négation :
 * le NON ne porte que sur une vanne (une variable). L'arbre général
 * (`var`, `not`, `and`, `or`) s'évalue quand même, pour les tables de vérité.
 *
 * Quatre modes de jeu :
 * - `water` : choisir les leviers pour arroser le champ (toute affectation qui
 *   rend l'expression vraie gagne) ;
 * - `twoFields` : arroser le champ de mil (circuit 1) sans mouiller la chèvre
 *   (circuit 2) ;
 * - `table` : remplir la table de vérité d'un circuit donné ;
 * - `build` : poser des tuiles ET / OU / NON dans un gabarit pour obtenir une
 *   table donnée.
 *
 * Les lignes d'une table : la ligne `r` met le levier `i` en haut quand le bit
 * `n - 1 - i` de `r` vaut 1 (ligne 0 : tous les leviers baissés).
 */

import type { PioConsigneKey } from "../consignes";
import { seeded } from "../generator";

// ---------------------------------------------------------------------------
// L'arbre d'expression
// ---------------------------------------------------------------------------

export type Expr =
  | { op: "var"; v: number }
  | { op: "not"; a: Expr }
  | { op: "and"; a: Expr; b: Expr }
  | { op: "or"; a: Expr; b: Expr };

/** Les constructeurs, pour écrire un circuit à la main. */
export const lever = (v: number): Expr => ({ op: "var", v });
export const not = (a: Expr): Expr => ({ op: "not", a });
export const and = (a: Expr, b: Expr, ...rest: Expr[]): Expr =>
  rest.length === 0 ? { op: "and", a, b } : and({ op: "and", a, b }, rest[0], ...rest.slice(1));
export const or = (a: Expr, b: Expr, ...rest: Expr[]): Expr =>
  rest.length === 0 ? { op: "or", a, b } : or({ op: "or", a, b }, rest[0], ...rest.slice(1));

export function evaluate(expr: Expr, levers: readonly boolean[]): boolean {
  switch (expr.op) {
    case "var":
      return levers[expr.v] === true;
    case "not":
      return !evaluate(expr.a, levers);
    case "and":
      return evaluate(expr.a, levers) && evaluate(expr.b, levers);
    case "or":
      return evaluate(expr.a, levers) || evaluate(expr.b, levers);
  }
}

/** Les leviers d'une ligne de table. */
export function rowLevers(row: number, inputs: number): boolean[] {
  return Array.from({ length: inputs }, (_, i) => ((row >> (inputs - 1 - i)) & 1) === 1);
}

/** La ligne de table de ces leviers. */
export function leversRow(levers: readonly boolean[]): number {
  return levers.reduce((row, up) => row * 2 + (up ? 1 : 0), 0);
}

export function truthTable(expr: Expr, inputs: number): boolean[] {
  return Array.from({ length: 2 ** inputs }, (_, row) => evaluate(expr, rowLevers(row, inputs)));
}

export const sameTable = (a: readonly boolean[], b: readonly boolean[]) =>
  a.length === b.length && a.every((value, i) => value === b[i]);

export const isConstant = (table: readonly boolean[]) => table.every((x) => x) || table.every((x) => !x);

/** Vrai quand le levier `v` change parfois le résultat. */
export function dependsOn(expr: Expr, inputs: number, v: number): boolean {
  const table = truthTable(expr, inputs);
  const bit = 1 << (inputs - 1 - v);
  return table.some((value, row) => value !== table[row ^ bit]);
}

/** Vrai quand l'arbre se dessine en tuyaux : le NON ne porte que sur une vanne. */
export function isPipeable(expr: Expr): boolean {
  switch (expr.op) {
    case "var":
      return true;
    case "not":
      return expr.a.op === "var";
    case "and":
    case "or":
      return isPipeable(expr.a) && isPipeable(expr.b);
  }
}

/** Les leviers que nomme le circuit. */
export function leversOf(expr: Expr, into = new Set<number>()): Set<number> {
  if (expr.op === "var") into.add(expr.v);
  else if (expr.op === "not") leversOf(expr.a, into);
  else {
    leversOf(expr.a, into);
    leversOf(expr.b, into);
  }
  return into;
}

/** Le nombre de vannes (les feuilles). */
export function valveCount(expr: Expr): number {
  if (expr.op === "var") return 1;
  if (expr.op === "not") return valveCount(expr.a);
  return valveCount(expr.a) + valveCount(expr.b);
}

/** La largeur du dessin, en vannes côte à côte (un OU les met côte à côte). */
export function pipeWidth(expr: Expr): number {
  if (expr.op === "var" || expr.op === "not") return 1;
  if (expr.op === "and") return Math.max(pipeWidth(expr.a), pipeWidth(expr.b));
  return pipeWidth(expr.a) + pipeWidth(expr.b);
}

/** Vrai quand l'arbre contient une vanne NON. */
export function hasNot(expr: Expr): boolean {
  if (expr.op === "not") return true;
  if (expr.op === "var") return false;
  return hasNot(expr.a) || hasNot(expr.b);
}

/** Vrai quand l'arbre contient un OU. */
export function hasOr(expr: Expr): boolean {
  if (expr.op === "or") return true;
  if (expr.op === "var") return false;
  if (expr.op === "not") return hasOr(expr.a);
  return hasOr(expr.a) || hasOr(expr.b);
}

// ---------------------------------------------------------------------------
// Le gabarit à remplir (mode « construire »)
// ---------------------------------------------------------------------------

/** Un gabarit : des ronds à tuile ET / OU, et des vannes à retourner (NON). */
export type Template = { op: "leaf"; id: string; v: number } | { op: "gate"; id: string; a: Template; b: Template };

/** Ce que l'enfant a posé : `and` / `or` sur un rond, `not` / `plain` sur une vanne. */
export type Fill = Readonly<Record<string, "and" | "or" | "not" | "plain">>;

export function templateSlots(template: Template): { gates: string[]; leaves: string[] } {
  const gates: string[] = [];
  const leaves: string[] = [];
  const walk = (node: Template) => {
    if (node.op === "leaf") leaves.push(node.id);
    else {
      gates.push(node.id);
      walk(node.a);
      walk(node.b);
    }
  };
  walk(template);
  return { gates, leaves };
}

/** Le circuit d'un gabarit rempli, ou `null` tant qu'un rond est vide. */
export function templateToExpr(template: Template, fill: Fill): Expr | null {
  if (template.op === "leaf") return fill[template.id] === "not" ? not(lever(template.v)) : lever(template.v);
  const gate = fill[template.id];
  if (gate !== "and" && gate !== "or") return null;
  const a = templateToExpr(template.a, fill);
  const b = templateToExpr(template.b, fill);
  if (!a || !b) return null;
  return gate === "and" ? and(a, b) : or(a, b);
}

/** Toutes les façons de remplir un gabarit (2^ronds × 2^vannes). */
export function allFills(template: Template): Fill[] {
  const { gates, leaves } = templateSlots(template);
  const slots = [...gates, ...leaves];
  const fills: Fill[] = [];
  for (let mask = 0; mask < 2 ** slots.length; mask++) {
    const fill: Record<string, "and" | "or" | "not" | "plain"> = {};
    slots.forEach((id, i) => {
      const bit = ((mask >> i) & 1) === 1;
      fill[id] = gates.includes(id) ? (bit ? "or" : "and") : bit ? "not" : "plain";
    });
    fills.push(fill);
  }
  return fills;
}

// ---------------------------------------------------------------------------
// Le défi
// ---------------------------------------------------------------------------

export type ValvesMode = "water" | "twoFields" | "table" | "build";

export interface ValvesChallenge {
  kind: "valves";
  id: string;
  consigne: PioConsigneKey;
  mode: ValvesMode;
  /** Le nombre de leviers (1 à 4) : bleu, jaune, rouge, vert. */
  inputs: number;
  /** Le circuit du champ (modes `water`, `twoFields`, `table`). */
  circuit?: Expr;
  /** Le circuit de l'enclos de la chèvre (mode `twoFields`) : il doit rester sec. */
  goat?: Expr;
  /** La position des leviers au départ (modes `water`, `twoFields`). */
  start?: readonly boolean[];
  /** Le gabarit à remplir (mode `build`). */
  template?: Template;
  /** La table à obtenir (mode `build`), une case par ligne. */
  target?: readonly boolean[];
}

/** Le champ boit (et la chèvre reste au sec, en mode `twoFields`). */
export function waterOk(challenge: ValvesChallenge, levers: readonly boolean[]): boolean {
  if (!challenge.circuit) return false;
  const field = evaluate(challenge.circuit, levers);
  if (challenge.mode === "twoFields") return field && !(challenge.goat ? evaluate(challenge.goat, levers) : false);
  return field;
}

/** La table du défi (celle du circuit, ou la table cible). */
export function challengeTable(challenge: ValvesChallenge): boolean[] {
  if (challenge.mode === "build") return [...(challenge.target ?? [])];
  return challenge.circuit ? truthTable(challenge.circuit, challenge.inputs) : [];
}

/** Les lignes où la réponse de l'enfant diffère (`null` : case vide). */
export function tableMistakes(challenge: ValvesChallenge, answers: readonly (boolean | null)[]): number[] {
  const table = challengeTable(challenge);
  return table.flatMap((value, row) => (answers[row] === value ? [] : [row]));
}

export function buildOk(challenge: ValvesChallenge, fill: Fill): boolean {
  if (!challenge.template || !challenge.target) return false;
  const expr = templateToExpr(challenge.template, fill);
  return expr !== null && sameTable(truthTable(expr, challenge.inputs), challenge.target);
}

/** Une position des leviers qui gagne, la plus proche du départ (ou `null`). */
export function solveWater(challenge: ValvesChallenge): boolean[] | null {
  const start = challenge.start ?? Array<boolean>(challenge.inputs).fill(false);
  let best: boolean[] | null = null;
  let bestMoves = Infinity;
  for (let row = 0; row < 2 ** challenge.inputs; row++) {
    const levers = rowLevers(row, challenge.inputs);
    if (!waterOk(challenge, levers)) continue;
    const moves = levers.filter((up, i) => up !== start[i]).length;
    if (moves < bestMoves) {
      best = levers;
      bestMoves = moves;
    }
  }
  return best;
}

/** Un remplissage gagnant du gabarit (ou `null`). */
export function solveBuild(challenge: ValvesChallenge): Fill | null {
  if (!challenge.template) return null;
  return allFills(challenge.template).find((fill) => buildOk(challenge, fill)) ?? null;
}

/** Le défi a une solution. */
export function solvable(challenge: ValvesChallenge): boolean {
  switch (challenge.mode) {
    case "water":
    case "twoFields":
      return solveWater(challenge) !== null;
    case "table":
      return challenge.circuit !== undefined;
    case "build":
      return solveBuild(challenge) !== null;
  }
}

// ---------------------------------------------------------------------------
// Le générateur
// ---------------------------------------------------------------------------

type Rng = ReturnType<typeof seeded>;

function randomTree(rng: Rng, inputs: number, depth: number, negate: boolean): Expr {
  if (depth === 0 || (depth === 1 && rng.next() < 0.2)) {
    const leaf = lever(rng.int(0, inputs - 1));
    return negate && rng.next() < 0.35 ? not(leaf) : leaf;
  }
  const a = randomTree(rng, inputs, depth - 1, negate);
  const b = randomTree(rng, inputs, rng.next() < 0.5 ? depth - 1 : Math.max(0, depth - 2), negate);
  return rng.next() < 0.5 ? and(a, b) : or(a, b);
}

/** Un circuit qui tient dans l'écran, dépend de chaque levier, et n'est jamais constant. */
function goodCircuit(expr: Expr, inputs: number, maxValves: number, maxWidth: number): boolean {
  const table = truthTable(expr, inputs);
  if (isConstant(table)) return false;
  if (valveCount(expr) > maxValves || pipeWidth(expr) > maxWidth) return false;
  for (let v = 0; v < inputs; v++) if (!dependsOn(expr, inputs, v)) return false;
  // Trivial : le circuit ne fait que recopier un seul levier (ou son contraire).
  return valveCount(expr) >= Math.min(2, inputs);
}

function drawCircuit(rng: Rng, inputs: number, depth: number, negate: boolean, maxValves: number): Expr {
  for (let attempt = 0; attempt < 400; attempt++) {
    const expr = randomTree(rng, inputs, depth, negate);
    if (!goodCircuit(expr, inputs, maxValves, 4)) continue;
    if (negate && !hasNot(expr)) continue;
    return expr;
  }
  // Repli : un circuit sûr, qui nomme chaque levier.
  const leaves = Array.from({ length: inputs }, (_, v) => (negate && v === inputs - 1 ? not(lever(v)) : lever(v)));
  return leaves.length === 1 ? leaves[0] : leaves.length === 2 ? and(leaves[0], leaves[1]) : or(and(leaves[0], leaves[1]), leaves[2], ...leaves.slice(3));
}

/** Un départ où le champ reste sec : l'enfant doit agir. */
function dryStart(rng: Rng, challenge: ValvesChallenge): boolean[] {
  const rows = Array.from({ length: 2 ** challenge.inputs }, (_, row) => row).filter(
    (row) => !waterOk(challenge, rowLevers(row, challenge.inputs)),
  );
  return rowLevers(rng.pick(rows), challenge.inputs);
}

/** Les gabarits du mode « construire » : leurs vannes, et leur nombre de leviers. */
const TEMPLATES: readonly { inputs: number; template: Template }[] = [
  { inputs: 2, template: { op: "gate", id: "g1", a: { op: "leaf", id: "f1", v: 0 }, b: { op: "leaf", id: "f2", v: 1 } } },
  {
    inputs: 3,
    template: {
      op: "gate",
      id: "g1",
      a: { op: "gate", id: "g2", a: { op: "leaf", id: "f1", v: 0 }, b: { op: "leaf", id: "f2", v: 1 } },
      b: { op: "leaf", id: "f3", v: 2 },
    },
  },
  {
    inputs: 2,
    template: {
      op: "gate",
      id: "g1",
      a: { op: "gate", id: "g2", a: { op: "leaf", id: "f1", v: 0 }, b: { op: "leaf", id: "f2", v: 1 } },
      b: { op: "gate", id: "g3", a: { op: "leaf", id: "f3", v: 0 }, b: { op: "leaf", id: "f4", v: 1 } },
    },
  },
];

const CONSIGNE: Record<ValvesMode, PioConsigneKey> = {
  water: "valves.consigne.arrose",
  twoFields: "valves.consigne.deux",
  table: "valves.consigne.table",
  build: "valves.consigne.construis",
};

/**
 * Un défi au hasard, rejouable par sa graine.
 * - palier 0 : arroser, 2 leviers, ET et OU ;
 * - palier 1 : arroser avec des vannes NON (3 leviers), ou deux champs ;
 * - palier 2 : remplir la table d'un circuit (2 ou 3 leviers) ;
 * - palier 3 : construire un circuit d'après sa table.
 */
export function generateValves(seed: string, tier: number): ValvesChallenge {
  const rng = seeded(`valves:${seed}:${tier}`);
  const id = `valves-${seed}-${tier}`;
  if (tier <= 0) {
    const circuit = drawCircuit(rng, 2, rng.int(1, 2), false, 4);
    const challenge: ValvesChallenge = { kind: "valves", id, consigne: CONSIGNE.water, mode: "water", inputs: 2, circuit };
    return { ...challenge, start: dryStart(rng, challenge) };
  }
  if (tier === 1) {
    if (rng.next() < 0.5) {
      const circuit = drawCircuit(rng, 3, 2, true, 5);
      const challenge: ValvesChallenge = { kind: "valves", id, consigne: "valves.consigne.non", mode: "water", inputs: 3, circuit };
      return { ...challenge, start: dryStart(rng, challenge) };
    }
    for (let attempt = 0; attempt < 200; attempt++) {
      const inputs = rng.int(2, 3);
      const circuit = drawCircuit(rng, inputs, rng.int(1, 2), false, 3);
      const goat = drawCircuit(rng, inputs, 1, false, 2);
      const challenge: ValvesChallenge = { kind: "valves", id, consigne: CONSIGNE.twoFields, mode: "twoFields", inputs, circuit, goat };
      if (twoFieldsGood(challenge)) return { ...challenge, start: dryStart(rng, challenge) };
    }
    const circuit = or(lever(0), lever(1));
    const challenge: ValvesChallenge = { kind: "valves", id, consigne: CONSIGNE.twoFields, mode: "twoFields", inputs: 2, circuit, goat: lever(0) };
    return { ...challenge, start: [false, false] };
  }
  if (tier === 2) {
    const inputs = rng.int(2, 3);
    const circuit = drawCircuit(rng, inputs, 2, rng.next() < 0.6, inputs === 2 ? 3 : 4);
    return { kind: "valves", id, consigne: CONSIGNE.table, mode: "table", inputs, circuit };
  }
  for (let attempt = 0; attempt < 200; attempt++) {
    const { inputs, template } = rng.pick(TEMPLATES);
    const fills = allFills(template);
    const fill = rng.pick(fills);
    const expr = templateToExpr(template, fill)!;
    const target = truthTable(expr, inputs);
    if (!goodBuildTarget(expr, inputs)) continue;
    return { kind: "valves", id, consigne: CONSIGNE.build, mode: "build", inputs, template, target };
  }
  const { template } = TEMPLATES[2];
  return {
    kind: "valves",
    id,
    consigne: CONSIGNE.build,
    mode: "build",
    inputs: 2,
    template,
    target: truthTable(or(and(lever(0), not(lever(1))), and(not(lever(0)), lever(1))), 2),
  };
}

/** Deux champs : un chemin gagne, et un piège existe (arroser les deux). */
export function twoFieldsGood(challenge: ValvesChallenge): boolean {
  if (!challenge.circuit || !challenge.goat) return false;
  const rows = Array.from({ length: 2 ** challenge.inputs }, (_, row) => rowLevers(row, challenge.inputs));
  const win = rows.some((levers) => waterOk(challenge, levers));
  const trap = rows.some((levers) => evaluate(challenge.circuit!, levers) && evaluate(challenge.goat!, levers));
  return win && trap && !isConstant(truthTable(challenge.goat, challenge.inputs));
}

/** Une table cible pour « construire » : jamais constante, elle dépend de chaque levier. */
export function goodBuildTarget(expr: Expr, inputs: number): boolean {
  const table = truthTable(expr, inputs);
  if (isConstant(table)) return false;
  for (let v = 0; v < inputs; v++) if (!dependsOn(expr, inputs, v)) return false;
  return true;
}
