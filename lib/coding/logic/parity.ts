/**
 * « Le tour de magie de Pio » : la parité, pour retrouver le disque retourné
 * (CS Unplugged, « Error Detection »).
 *
 * Une grille de disques en calebasse, face claire ou face sombre. Le magicien
 * ajoute une ligne et une colonne « magiques » pour que chaque ligne et chaque
 * colonne ait un nombre PAIR de disques sombres. Quand la chèvre retourne un
 * seul disque, sa ligne et sa colonne deviennent impaires : le disque est à
 * leur croisement. Avec deux disques retournés, plusieurs explications
 * collent : la parité ne suffit plus.
 *
 * Une grille s'écrit en lignes de texte : `#` sombre, `.` clair.
 * La grille complète (`withParity`) a une ligne et une colonne de plus, en
 * bas et à droite.
 */

import type { PioConsigneKey } from "../consignes";
import { seeded } from "../generator";

export interface Cell {
  row: number;
  col: number;
}

export type Grid = readonly (readonly boolean[])[];

export type ParityMode = "find" | "complete" | "double";

export interface ParityChallenge {
  kind: "parity";
  id: string;
  consigne: PioConsigneKey;
  /**
   * - `find` : la grille arrive avec sa parité, la chèvre retourne un disque, l'enfant le retrouve ;
   * - `complete` : l'enfant pose d'abord la ligne et la colonne magiques, puis le tour ;
   * - `double` : la chèvre retourne deux disques ; peut-on encore les trouver ? (non)
   */
  mode: ParityMode;
  /** Les disques du départ, sans la parité : n lignes de n signes (`#` sombre, `.` clair). */
  data: readonly string[];
  /** Le ou les disques que retourne la chèvre, dans la grille complète. */
  flips: readonly Cell[];
}

export const parseGrid = (rows: readonly string[]): boolean[][] => rows.map((line) => [...line].map((char) => char === "#"));

export const gridText = (grid: Grid): string[] => grid.map((line) => line.map((dark) => (dark ? "#" : ".")).join(""));

/** La grille complète : chaque ligne et chaque colonne a un nombre pair de disques sombres. */
export function withParity(data: Grid): boolean[][] {
  const rows = data.map((line) => [...line, line.filter(Boolean).length % 2 === 1]);
  const size = rows[0]?.length ?? 0;
  const last = Array.from({ length: size }, (_, col) => rows.filter((line) => line[col]).length % 2 === 1);
  return [...rows, last];
}

/** Le nombre de disques sombres de chaque ligne et de chaque colonne. */
export function counts(grid: Grid): { rows: number[]; cols: number[] } {
  const width = grid[0]?.length ?? 0;
  return {
    rows: grid.map((line) => line.filter(Boolean).length),
    cols: Array.from({ length: width }, (_, col) => grid.filter((line) => line[col]).length),
  };
}

/** Les lignes et colonnes impaires. */
export function oddLines(grid: Grid): { rows: number[]; cols: number[] } {
  const { rows, cols } = counts(grid);
  return {
    rows: rows.flatMap((count, i) => (count % 2 === 1 ? [i] : [])),
    cols: cols.flatMap((count, i) => (count % 2 === 1 ? [i] : [])),
  };
}

export const allEven = (grid: Grid) => {
  const odd = oddLines(grid);
  return odd.rows.length === 0 && odd.cols.length === 0;
};

export function flipCells(grid: Grid, cells: readonly Cell[]): boolean[][] {
  return grid.map((line, row) => line.map((dark, col) => (cells.some((cell) => cell.row === row && cell.col === col) ? !dark : dark)));
}

/** Le disque retourné, si un seul l'a été : au croisement de la ligne et de la colonne impaires. */
export function locateFlip(grid: Grid): Cell | null {
  const odd = oddLines(grid);
  if (odd.rows.length !== 1 || odd.cols.length !== 1) return null;
  return { row: odd.rows[0], col: odd.cols[0] };
}

/** La grille complète après le passage de la chèvre. */
export function afterGoat(challenge: ParityChallenge): boolean[][] {
  return flipCells(withParity(parseGrid(challenge.data)), challenge.flips);
}

/** L'enfant a touché le bon disque (mode `find` ou `complete`). */
export const findOk = (challenge: ParityChallenge, cell: Cell) =>
  challenge.flips.length === 1 && challenge.flips[0].row === cell.row && challenge.flips[0].col === cell.col;

/**
 * La ligne et la colonne magiques posées par l'enfant : `extraRow` (n + 1
 * cases, le coin compris) et `extraCol` (n cases, sans le coin).
 */
export function completeGrid(data: Grid, extraRow: readonly boolean[], extraCol: readonly boolean[]): boolean[][] {
  const rows = data.map((line, i) => [...line, extraCol[i] === true]);
  return [...rows, [...extraRow]];
}

export const completeOk = (data: Grid, extraRow: readonly boolean[], extraCol: readonly boolean[]) =>
  allEven(completeGrid(data, extraRow, extraCol));

/**
 * Toutes les paires de disques dont le retournement rend la grille paire :
 * les explications possibles après deux retournements.
 */
export function pairExplanations(grid: Grid): [Cell, Cell][] {
  const cells = grid.flatMap((line, row) => line.map((_, col) => ({ row, col })));
  const pairs: [Cell, Cell][] = [];
  for (let i = 0; i < cells.length; i++) {
    for (let j = i + 1; j < cells.length; j++) {
      if (allEven(flipCells(grid, [cells[i], cells[j]]))) pairs.push([cells[i], cells[j]]);
    }
  }
  return pairs;
}

/**
 * Les disques suspects après deux retournements : au croisement des lignes
 * et colonnes impaires ; quand il n'y a pas de ligne impaire (les deux sur la
 * même ligne), toute la colonne est suspecte (et inversement).
 */
export function suspects(grid: Grid): Cell[] {
  const odd = oddLines(grid);
  const size = grid.length;
  const rows = odd.rows.length > 0 ? odd.rows : Array.from({ length: size }, (_, i) => i);
  const cols = odd.cols.length > 0 ? odd.cols : Array.from({ length: grid[0]?.length ?? 0 }, (_, i) => i);
  if (odd.rows.length === 0 && odd.cols.length === 0) return [];
  return rows.flatMap((row) => cols.map((col) => ({ row, col })));
}

/** Le tour marche : un seul disque, retrouvé sans hésiter ; deux disques, jamais sûr. */
export function trickWorks(challenge: ParityChallenge): boolean {
  const grid = afterGoat(challenge);
  if (challenge.flips.length === 1) {
    const found = locateFlip(grid);
    return found !== null && findOk(challenge, found);
  }
  return pairExplanations(grid).length > 1;
}

// ---------------------------------------------------------------------------
// Le générateur
// ---------------------------------------------------------------------------

type Rng = ReturnType<typeof seeded>;

function randomData(rng: Rng, size: number): string[] {
  for (let attempt = 0; attempt < 100; attempt++) {
    const grid = Array.from({ length: size }, () => Array.from({ length: size }, () => rng.next() < 0.45));
    const dark = grid.flat().filter(Boolean).length;
    // Assez de disques sombres pour que compter ait du sens, jamais tout sombre.
    if (dark < Math.max(2, Math.floor(size * size * 0.25)) || dark > size * size - 2) continue;
    // La parité ne doit pas être déjà toute claire : l'enfant a quelque chose à poser.
    const full = withParity(grid);
    if (full[size].every((x) => !x) && full.every((line) => !line[size])) continue;
    return gridText(grid);
  }
  return Array.from({ length: size }, (_, row) => Array.from({ length: size }, (_, col) => ((row + col) % 3 === 0 ? "#" : ".")).join(""));
}

const randomCell = (rng: Rng, size: number): Cell => ({ row: rng.int(0, size - 1), col: rng.int(0, size - 1) });

const CONSIGNE: Record<ParityMode, PioConsigneKey> = {
  find: "parity.consigne.trouve",
  complete: "parity.consigne.ajoute",
  double: "parity.consigne.deux",
};

/**
 * Un défi au hasard, rejouable par sa graine.
 * - palier 0 : retrouver le disque, grille 3 × 3 (4 × 4 avec la parité) ;
 * - palier 1 : poser la parité d'une grille 3 × 3 ou 4 × 4, puis le tour ;
 * - palier 2 : retrouver le disque dans une grande grille (5 × 5) ;
 * - palier 3 : deux disques retournés (4 × 4), ou le magicien sur 5 × 5.
 */
export function generateParity(seed: string, tier: number): ParityChallenge {
  const rng = seeded(`parity:${seed}:${tier}`);
  const id = `parity-${seed}-${tier}`;
  if (tier <= 0) {
    const data = randomData(rng, 3);
    return { kind: "parity", id, consigne: CONSIGNE.find, mode: "find", data, flips: [randomCell(rng, 4)] };
  }
  if (tier === 1) {
    const size = rng.int(3, 4);
    return { kind: "parity", id, consigne: CONSIGNE.complete, mode: "complete", data: randomData(rng, size), flips: [randomCell(rng, size + 1)] };
  }
  if (tier === 2) {
    return { kind: "parity", id, consigne: CONSIGNE.find, mode: "find", data: randomData(rng, 5), flips: [randomCell(rng, 6)] };
  }
  if (rng.next() < 0.5) {
    return { kind: "parity", id, consigne: "parity.consigne.magicien", mode: "complete", data: randomData(rng, 5), flips: [randomCell(rng, 6)] };
  }
  const first = randomCell(rng, 5);
  let second = randomCell(rng, 5);
  while (second.row === first.row && second.col === first.col) second = randomCell(rng, 5);
  return { kind: "parity", id, consigne: CONSIGNE.double, mode: "double", data: randomData(rng, 4), flips: [first, second] };
}
