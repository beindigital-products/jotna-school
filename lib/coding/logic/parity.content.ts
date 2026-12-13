/**
 * Les étapes de « Le tour de magie de Pio », prêtes à poser sur le chemin.
 * Défis figés (écrits à la main, vérifiés par `lib/__tests__/logicParity.test.ts`).
 *
 * `data` : la grille sans la parité (`#` sombre, `.` clair) ; `flips` : les
 * disques que retourne la chèvre, dans la grille complète (ligne et colonne
 * dorées comprises, en bas et à droite).
 */

import type { ParityChallenge } from "./parity";

export interface LogicStepSpec {
  /** 1 = CI (6 ans), 2 = CP, 3 = CE1, 4 = CE2, 5 = CM1, 6 = CM2. */
  level: number;
  /** Identifiant unique, de la forme `lg-<g>-n<level>-<lettre>`. */
  id: string;
  /** Titre court affiché sur le chemin (non dit : les titres restent muets). */
  title: string;
  /** La clé de l'histoire dite avant le premier défi (dans PARITY_LINES). */
  story: string;
  /** 3 à 4 défis, difficulté croissante. Ids `lg-<g>-n<level>-<lettre>-<1..4>`. */
  challenges: readonly ParityChallenge[];
}

export const PARITY_STEPS: readonly LogicStepSpec[] = [
  // CE2 : la parité est donnée, retrouver la calebasse retournée.
  {
    level: 4,
    id: "lg-parity-n4-a",
    title: "Le tour de magie de Pio",
    story: "parity.histoire.tour",
    challenges: [
      { kind: "parity", id: "lg-parity-n4-a-1", consigne: "parity.consigne.trouve", mode: "find", data: ["#.", "##"], flips: [{ row: 1, col: 0 }] },
      { kind: "parity", id: "lg-parity-n4-a-2", consigne: "parity.consigne.trouve", mode: "find", data: ["#..", ".#.", "##."], flips: [{ row: 0, col: 2 }] },
      { kind: "parity", id: "lg-parity-n4-a-3", consigne: "parity.consigne.trouve", mode: "find", data: [".#.", "#.#", "##."], flips: [{ row: 2, col: 1 }] },
      // La chèvre retourne une case dorée : le tour marche quand même.
      { kind: "parity", id: "lg-parity-n4-a-4", consigne: "parity.consigne.trouve", mode: "find", data: ["#.#", "..#", ".##"], flips: [{ row: 3, col: 1 }] },
    ],
  },
  // CM1 : l'enfant pose la parité (grilles 4 × 4 et 5 × 5 avec la parité).
  {
    level: 5,
    id: "lg-parity-n5-a",
    title: "La ligne dorée",
    story: "parity.histoire.ajoute",
    challenges: [
      { kind: "parity", id: "lg-parity-n5-a-1", consigne: "parity.consigne.ajoute", mode: "complete", data: ["##.", "#..", ".#."], flips: [{ row: 1, col: 1 }] },
      { kind: "parity", id: "lg-parity-n5-a-2", consigne: "parity.consigne.ajoute", mode: "complete", data: [".#.", "###", "#.."], flips: [{ row: 0, col: 3 }] },
      {
        kind: "parity",
        id: "lg-parity-n5-a-3",
        consigne: "parity.consigne.ajoute",
        mode: "complete",
        data: ["#..#", ".#..", "#.##", "...#"],
        flips: [{ row: 2, col: 2 }],
      },
    ],
  },
  // CM1 : le grand tour.
  {
    level: 5,
    id: "lg-parity-n5-b",
    title: "Le grand tour",
    story: "parity.histoire.grand",
    challenges: [
      { kind: "parity", id: "lg-parity-n5-b-1", consigne: "parity.consigne.trouve", mode: "find", data: ["#.#.", ".##.", "#..#", "..#."], flips: [{ row: 1, col: 3 }] },
      {
        kind: "parity",
        id: "lg-parity-n5-b-2",
        consigne: "parity.consigne.trouve",
        mode: "find",
        data: ["#.#..", ".##.#", "#..#.", "..#.#", ".#..."],
        flips: [{ row: 3, col: 0 }],
      },
      {
        kind: "parity",
        id: "lg-parity-n5-b-3",
        consigne: "parity.consigne.magicien",
        mode: "complete",
        data: ["#..#.", ".#..#", "##...", "..#.#", "#.#.."],
        flips: [{ row: 4, col: 5 }],
      },
    ],
  },
  // CM2 : deux calebasses retournées, la parité ne suffit plus ; puis le magicien.
  {
    level: 6,
    id: "lg-parity-n6-a",
    title: "Deux calebasses",
    story: "parity.histoire.deux",
    challenges: [
      {
        kind: "parity",
        id: "lg-parity-n6-a-1",
        consigne: "parity.consigne.deux",
        mode: "double",
        data: ["#.#.", ".##.", "#..#", "..#."],
        flips: [
          { row: 0, col: 0 },
          { row: 2, col: 3 },
        ],
      },
      {
        kind: "parity",
        id: "lg-parity-n6-a-2",
        consigne: "parity.consigne.deux",
        mode: "double",
        data: ["##..", ".#.#", "#..#", "..##"],
        flips: [
          { row: 1, col: 0 },
          { row: 1, col: 2 },
        ],
      },
      {
        kind: "parity",
        id: "lg-parity-n6-a-3",
        consigne: "parity.consigne.magicien",
        mode: "complete",
        data: ["#.##.", ".#..#", "#.#..", "..##.", "#...#"],
        flips: [{ row: 2, col: 4 }],
      },
    ],
  },
];
