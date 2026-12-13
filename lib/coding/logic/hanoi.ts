/**
 * « LES TOURS DE MAME » : LES TOURS DE HANOÏ AVEC DES CALEBASSES, PUIS LA
 * RECETTE RÉCURSIVE.
 *
 * Trois piquets, 2 à 5 calebasses de tailles différentes. Une seule bouge à
 * la fois, et une grande ne va jamais sur une petite. Le plus court chemin
 * pour n calebasses fait 2^n − 1 coups.
 *
 * En CM2, la RECETTE : « pour déplacer n calebasses, déplace les n−1 du
 * dessus vers le piquet libre, déplace la grande, puis remets les n−1
 * dessus ». L'enfant choisit les deux piquets qui manquent ; la carte
 * « déplace n−1 » s'ouvre sur sa propre recette (la même, une calebasse de
 * moins) ; puis la recette se DÉPLIE en coups, et on la regarde jouer.
 *
 * Une calebasse est un nombre : 1 la plus petite, n la plus grande. Un
 * piquet est une liste du bas vers le haut.
 */

import type { PioConsigneKey } from "../consignes";
import { seeded } from "../generator";

export type Peg = 0 | 1 | 2;
export const PEGS: readonly Peg[] = [0, 1, 2];

export interface HanoiChallenge {
  kind: "hanoi";
  id: string;
  consigne: PioConsigneKey;
  /** « play » : déplacer la tour à la main ; « recipe » : compléter la recette, puis la regarder jouer. */
  mode: "play" | "recipe";
  /** Le nombre de calebasses (2 à 5). */
  n: number;
  /** Le piquet de départ et celui d'arrivée (différents). */
  from: Peg;
  to: Peg;
  /** Ce que Pio dit quand la tour est arrivée. */
  bravo: PioConsigneKey;
}

export type Pegs = readonly (readonly number[])[];
export interface HanoiMove {
  from: Peg;
  to: Peg;
}

export const spareOf = (a: Peg, b: Peg): Peg => (3 - a - b) as Peg;
export const minMoves = (n: number) => 2 ** n - 1;

export function startPegs(n: number, from: Peg): number[][] {
  const tower = Array.from({ length: n }, (_, i) => n - i);
  return PEGS.map((peg) => (peg === from ? [...tower] : []));
}

export const topOf = (pegs: Pegs, peg: Peg): number | undefined => pegs[peg][pegs[peg].length - 1];

/** Le coup est-il permis ? Une calebasse à prendre, et pas de plus petite dessous à l'arrivée. */
export function legalMove(pegs: Pegs, move: HanoiMove): boolean {
  if (move.from === move.to) return false;
  const disk = topOf(pegs, move.from);
  if (disk === undefined) return false;
  const under = topOf(pegs, move.to);
  return under === undefined || under > disk;
}

export function applyMove(pegs: Pegs, move: HanoiMove): number[][] {
  const disk = topOf(pegs, move.from)!;
  return pegs.map((stack, peg) => (peg === move.from ? stack.slice(0, -1) : peg === move.to ? [...stack, disk] : [...stack]));
}

export const isGoal = (pegs: Pegs, n: number, to: Peg) =>
  pegs[to].length === n && pegs[to].every((disk, i) => disk === n - i);

/** Le plus court chemin : la recette dépliée, de `from` vers `to`. */
export function solveHanoi(n: number, from: Peg, to: Peg): HanoiMove[] {
  if (n <= 0) return [];
  const via = spareOf(from, to);
  return [...solveHanoi(n - 1, from, via), { from, to }, ...solveHanoi(n - 1, via, to)];
}

/** Rejoue des coups : l'état final, ou l'indice du premier coup interdit. */
export function playMoves(start: Pegs, moves: readonly HanoiMove[]): { pegs: number[][]; illegalAt: number | null } {
  let pegs = start.map((stack) => [...stack]);
  for (let i = 0; i < moves.length; i++) {
    if (!legalMove(pegs, moves[i])) return { pegs, illegalAt: i };
    pegs = applyMove(pegs, moves[i]);
  }
  return { pegs, illegalAt: null };
}

const keyOf = (pegs: Pegs) => pegs.map((stack) => stack.join(",")).join("|");

/**
 * Le meilleur coup suivant depuis N'IMPORTE QUEL état (l'enfant a pu s'égarer) :
 * un parcours en largeur sur les 3^n états, depuis le but. `null` au but.
 */
export function nextBestMove(pegs: Pegs, n: number, to: Peg): HanoiMove | null {
  if (isGoal(pegs, n, to)) return null;
  const start = keyOf(pegs);
  const seen = new Map<string, HanoiMove | null>([[start, null]]);
  const queue: { pegs: number[][]; first: HanoiMove | null }[] = [{ pegs: pegs.map((s) => [...s]), first: null }];
  while (queue.length > 0) {
    const { pegs: current, first } = queue.shift()!;
    for (const a of PEGS) {
      for (const b of PEGS) {
        const move = { from: a, to: b };
        if (!legalMove(current, move)) continue;
        const next = applyMove(current, move);
        const key = keyOf(next);
        if (seen.has(key)) continue;
        const firstMove = first ?? move;
        if (isGoal(next, n, to)) return firstMove;
        seen.set(key, firstMove);
        queue.push({ pegs: next, first: firstMove });
      }
    }
  }
  return null;
}

// ---------------------------------------------------------------------------
// La recette (CM2)
// ---------------------------------------------------------------------------

/**
 * Les deux cases de la recette : où vont les n−1 d'abord (`first`), où elles
 * vont à la fin (`last`). La bonne recette : `first` = le piquet libre,
 * `last` = l'arrivée.
 */
export interface RecipeChoice {
  first: Peg | null;
  last: Peg | null;
}

export const recipeAnswer = (from: Peg, to: Peg): { first: Peg; last: Peg } => ({ first: spareOf(from, to), last: to });

export type RecipeVerdict = "ok" | "missing" | "firstOnTarget" | "firstStays" | "lastWrong";

/** Ce que vaut la recette de l'enfant, et ce qui cloche en premier. */
export function checkRecipe(from: Peg, to: Peg, choice: RecipeChoice): RecipeVerdict {
  if (choice.first === null || choice.last === null) return "missing";
  if (choice.first === from) return "firstStays";
  if (choice.first === to) return "firstOnTarget";
  if (choice.last !== to) return "lastWrong";
  return "ok";
}

/** Une ligne de recette : ce que fait chaque carte (pour l'afficher et la déplier). */
export interface RecipeLine {
  /** Combien de calebasses bougent (n−1, puis 1 : la grande, puis n−1). */
  count: number;
  from: Peg;
  to: Peg;
  /** La carte qui déplace une seule calebasse (la grande) ne s'ouvre pas. */
  big: boolean;
}

/** Les trois cartes de la recette pour n calebasses de `from` vers `to`. */
export function recipeLines(n: number, from: Peg, to: Peg): RecipeLine[] {
  const via = spareOf(from, to);
  return [
    { count: n - 1, from, to: via, big: false },
    { count: 1, from, to, big: true },
    { count: n - 1, from: via, to, big: false },
  ];
}

/** La recette dépliée, avec la carte du haut qui joue chaque coup (0, 1 ou 2). */
export function unfoldRecipe(n: number, from: Peg, to: Peg): { move: HanoiMove; card: 0 | 1 | 2 }[] {
  const via = spareOf(from, to);
  return [
    ...solveHanoi(n - 1, from, via).map((move) => ({ move, card: 0 as const })),
    { move: { from, to }, card: 1 as const },
    ...solveHanoi(n - 1, via, to).map((move) => ({ move, card: 2 as const })),
  ];
}

// ---------------------------------------------------------------------------
// Le générateur
// ---------------------------------------------------------------------------

const BRAVO: Record<number, PioConsigneKey> = {
  2: "hanoi.bravo.2",
  3: "hanoi.bravo.3",
  4: "hanoi.bravo.4",
  5: "hanoi.bravo.5",
};

/** La consigne : le piquet d'arrivée se dit (droite, milieu, gauche). */
export const HANOI_CONSIGNE: Record<Peg, PioConsigneKey> = {
  0: "hanoi.c.gauche",
  1: "hanoi.c.milieu",
  2: "hanoi.c.droite",
};

export const RECIPE_CONSIGNE: Record<number, PioConsigneKey> = {
  3: "hanoi.r.c3",
  4: "hanoi.r.c4",
  5: "hanoi.r.c5",
};

export function hanoiChallengeOk(challenge: HanoiChallenge): boolean {
  if (challenge.from === challenge.to) return false;
  if (!PEGS.includes(challenge.from) || !PEGS.includes(challenge.to)) return false;
  if (challenge.mode === "play" && (challenge.n < 2 || challenge.n > 5)) return false;
  if (challenge.mode === "recipe" && (challenge.n < 3 || challenge.n > 5)) return false;
  const run = playMoves(startPegs(challenge.n, challenge.from), solveHanoi(challenge.n, challenge.from, challenge.to));
  return run.illegalAt === null && isGoal(run.pegs, challenge.n, challenge.to);
}

/**
 * Un défi neuf : palier 0 (CE2, 2 ou 3 calebasses, du piquet de gauche),
 * 1 (3 calebasses, départ et arrivée au hasard), 2 (CM1, 4 calebasses),
 * 3 (CM2, la recette pour 3 à 5).
 */
export function generateHanoi(seed: string, tier: number): HanoiChallenge {
  const rank = Math.max(0, Math.min(3, Math.round(tier)));
  const rng = seeded(`${seed}|hanoi|${rank}`);
  const id = `hanoi-${rank}-${seed}`;
  if (rank === 3) {
    const n = rng.int(3, 5);
    const from = rng.pick(PEGS);
    const to = rng.pick(PEGS.filter((peg) => peg !== from));
    return { kind: "hanoi", id, consigne: RECIPE_CONSIGNE[n], mode: "recipe", n, from, to, bravo: BRAVO[n] };
  }
  const n = rank === 0 ? rng.int(2, 3) : rank === 1 ? 3 : 4;
  const from: Peg = rank === 0 ? 0 : rng.pick(PEGS);
  const to: Peg = rank === 0 ? rng.pick([1, 2] as const) : rng.pick(PEGS.filter((peg) => peg !== from));
  return { kind: "hanoi", id, consigne: HANOI_CONSIGNE[to], mode: "play", n, from, to, bravo: BRAVO[n] };
}
