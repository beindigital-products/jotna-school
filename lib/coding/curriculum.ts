/**
 * LE PROGRAMME DE « CODE AVEC PIO » : LES LEÇONS ET LEURS DÉFIS.
 *
 * LE CONTENU EST DU CODE, comme celui du module Arabe : rien à ensemencer, et
 * une grille fausse se voit en revue. Ce fichier porte le niveau 1 (CI, « Bitou
 * se réveille »). Le programme complet est dans `docs/module-code.md`, §3.
 *
 * `lib/__tests__/codingCurriculum.test.ts` rejoue la solution de chaque défi
 * dans le moteur et recalcule son nombre minimal de cartes : un niveau
 * impossible, ou un `par` faux, casse le test.
 *
 * LES LEÇONS 4 ET 8 (la routine du matin, les motifs) s'appuient sur les types
 * d'exercice « remise en ordre » et « frise » des matières. Elles ne sont pas
 * encore branchées : `soon` les fait passer sans les jouer.
 */

import type { Block, Dir, Level } from "./engine";
import type { PioConsigneKey } from "./consignes";

export type Tool = Dir | "pick";

/**
 * - `direct` : chaque flèche touchée fait avancer Bitou tout de suite.
 * - `program` : on pose les cartes, puis on lance.
 */
export type ChallengeMode = "direct" | "program";

export interface Challenge {
  level: Level;
  mode: ChallengeMode;
  /** L'énoncé, dit à l'arrivée sur le défi. */
  consigne: PioConsigneKey;
  /** Les cartes proposées à l'enfant. */
  tools: readonly Tool[];
  /**
   * Un programme déjà posé, avec UNE carte fausse (leçon « Oups ! »). La carte
   * fausse est celle où Bitou se cogne : la remplacer suffit à réussir.
   */
  prefill?: readonly Block[];
  /** Le nombre minimal de cartes, sans boucle. */
  par: number;
  /** Une solution, pour l'aide de Pio et pour les tests. */
  solution: readonly Block[];
}

export interface Lesson {
  id: string;
  /** Le numéro affiché sur le chemin, ou `null` pour le Gardien. */
  number: number | null;
  title: string;
  kind: "lesson" | "guardian";
  /** L'histoire dite avant le premier défi. */
  story: PioConsigneKey | null;
  challenges: readonly Challenge[];
  /** Pas encore jouable : l'étape se passe sans se jouer. */
  soon?: boolean;
}

const move = (dir: Dir): Block => ({ kind: "move", dir });
const U = move("up");
const D = move("down");
const L = move("left");
const R = move("right");
const PICK: Block = { kind: "pick" };

const ARROWS: readonly Tool[] = ["up", "down", "left", "right"];
const ARROWS_AND_PICK: readonly Tool[] = [...ARROWS, "pick"];

function challenge(
  id: string,
  rows: string[],
  options: {
    mode: ChallengeMode;
    consigne: PioConsigneKey;
    maxBlocks: number;
    solution: Block[];
    tools?: readonly Tool[];
    prefill?: Block[];
  },
): Challenge {
  return {
    level: { id, rows, maxBlocks: options.maxBlocks },
    mode: options.mode,
    consigne: options.consigne,
    tools: options.tools ?? ARROWS,
    prefill: options.prefill,
    par: options.solution.length,
    solution: options.solution,
  };
}

export const LEVEL_1: readonly Lesson[] = [
  {
    id: "n1-l1",
    number: 1,
    title: "Bitou écoute",
    kind: "lesson",
    story: "histoire.l1",
    challenges: [
      challenge("n1-l1-a", ["...", ".P.", ".B."], {
        mode: "direct",
        consigne: "defi.monte",
        maxBlocks: 6,
        solution: [U],
      }),
      challenge("n1-l1-b", ["...", "B.P", "..."], {
        mode: "direct",
        consigne: "defi.droite",
        maxBlocks: 6,
        solution: [R, R],
      }),
      challenge("n1-l1-c", ["P..", "...", "..B"], {
        mode: "direct",
        consigne: "defi.direct",
        maxBlocks: 8,
        solution: [L, L, U, U],
      }),
    ],
  },
  {
    id: "n1-l2",
    number: 2,
    title: "Le chemin de la pile",
    kind: "lesson",
    story: "histoire.l2",
    challenges: [
      challenge("n1-l2-a", [".P.", ".S.", "B.."], {
        mode: "direct",
        consigne: "defi.direct",
        maxBlocks: 8,
        solution: [U, U, R],
      }),
      challenge("n1-l2-b", ["..P", "S..", "B.S"], {
        mode: "direct",
        consigne: "defi.direct",
        maxBlocks: 8,
        solution: [R, U, U, R],
      }),
      challenge("n1-l2-c", ["P.S", ".S.", "..B"], {
        mode: "direct",
        consigne: "defi.direct",
        maxBlocks: 8,
        solution: [L, L, U, U],
      }),
    ],
  },
  {
    id: "n1-l3",
    number: 3,
    title: "Les cartes-flèches",
    kind: "lesson",
    story: "histoire.l3",
    challenges: [
      challenge("n1-l3-a", ["...", "B.P", "..."], {
        mode: "program",
        consigne: "defi.programme",
        maxBlocks: 6,
        solution: [R, R],
      }),
      challenge("n1-l3-b", [".P.", ".S.", "B.."], {
        mode: "program",
        consigne: "defi.programme",
        maxBlocks: 6,
        solution: [U, U, R],
      }),
      challenge("n1-l3-c", ["..P", ".S.", "B.."], {
        mode: "program",
        consigne: "defi.programme",
        maxBlocks: 6,
        solution: [U, U, R, R],
      }),
      challenge("n1-l3-d", ["P..", "S..", "..B"], {
        mode: "program",
        consigne: "defi.programme",
        maxBlocks: 6,
        solution: [L, U, U, L],
      }),
      challenge("n1-l3-e", ["B.S", "..S", "S.P"], {
        mode: "program",
        consigne: "defi.programme",
        maxBlocks: 6,
        solution: [R, D, D, R],
      }),
    ],
  },
  {
    id: "n1-l4",
    number: 4,
    title: "Le matin de Bitou",
    kind: "lesson",
    story: null,
    challenges: [],
    soon: true,
  },
  {
    id: "n1-l5",
    number: 5,
    title: "Plus loin",
    kind: "lesson",
    story: "histoire.l5",
    challenges: [
      challenge("n1-l5-a", ["...P", ".SS.", "....", "B..."], {
        mode: "program",
        consigne: "defi.programme",
        maxBlocks: 6,
        solution: [U, U, U, R, R, R],
      }),
      challenge("n1-l5-b", ["P.S.", ".S..", "...S", "S..B"], {
        mode: "program",
        consigne: "defi.programme",
        maxBlocks: 6,
        solution: [L, L, U, L, U, U],
      }),
      challenge("n1-l5-c", ["..SP", ".S..", "...S", "B.S."], {
        mode: "program",
        consigne: "defi.programme",
        maxBlocks: 6,
        solution: [R, U, R, U, R, U],
      }),
    ],
  },
  {
    id: "n1-l6",
    number: 6,
    title: "Oups !",
    kind: "lesson",
    story: "histoire.l6",
    challenges: [
      challenge("n1-l6-a", ["...", "BSP", "..."], {
        mode: "program",
        consigne: "defi.bug",
        maxBlocks: 6,
        prefill: [U, R, U, D],
        solution: [U, R, R, D],
      }),
      challenge("n1-l6-b", ["....", "...P", "..S.", "B..."], {
        mode: "program",
        consigne: "defi.bug",
        maxBlocks: 6,
        prefill: [R, R, R, U, L],
        solution: [R, R, R, U, U],
      }),
      challenge("n1-l6-c", ["P..", ".S.", "..B"], {
        mode: "program",
        consigne: "defi.bug",
        maxBlocks: 6,
        prefill: [L, L, U, R],
        solution: [L, L, U, U],
      }),
    ],
  },
  {
    id: "n1-l7",
    number: 7,
    title: "Tout ramasser",
    kind: "lesson",
    story: "histoire.l7",
    challenges: [
      challenge("n1-l7-a", ["...", "BoP", "..."], {
        mode: "program",
        consigne: "defi.ramasse",
        maxBlocks: 6,
        tools: ARROWS_AND_PICK,
        solution: [R, PICK, R],
      }),
      challenge("n1-l7-b", ["o.P", "...", "B.."], {
        mode: "program",
        consigne: "defi.ramasse",
        maxBlocks: 6,
        tools: ARROWS_AND_PICK,
        solution: [U, U, PICK, R, R],
      }),
      challenge("n1-l7-c", ["ooP.", "o...", "B...", "...."], {
        mode: "program",
        consigne: "defi.ramasse",
        maxBlocks: 8,
        tools: ARROWS_AND_PICK,
        solution: [U, PICK, U, PICK, R, PICK, R],
      }),
    ],
  },
  {
    id: "n1-l8",
    number: 8,
    title: "Les motifs",
    kind: "lesson",
    story: null,
    challenges: [],
    soon: true,
  },
  {
    id: "n1-gardien",
    number: null,
    title: "Le Gardien du camp",
    kind: "guardian",
    story: "histoire.gardien",
    challenges: [
      challenge("n1-gardien-a", ["..oP.", ".So.S", "B.o..", ".S...", "....S"], {
        mode: "program",
        consigne: "defi.gardien",
        maxBlocks: 8,
        tools: ARROWS_AND_PICK,
        solution: [R, R, PICK, U, PICK, U, PICK, R],
      }),
    ],
  },
];

/** La leçon de cet identifiant, ou `null`. */
export function findLesson(id: string): Lesson | null {
  return LEVEL_1.find((lesson) => lesson.id === id) ?? null;
}

/** Les leçons qui donnent un boulon : jouables, hors Gardien. */
export const BOLT_LESSONS: readonly Lesson[] = LEVEL_1.filter(
  (lesson) => lesson.kind === "lesson" && !lesson.soon,
);
