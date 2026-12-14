/**
 * LES ÉTAPES DE « LES BOÎTES DE PIO », prêtes à poser sur le chemin.
 *
 * Défis figés, écrits à la main (les entrées des clients cachés changent de
 * longueur : un programme sans boucle passe l'exemple, pas l'épreuve
 * surprise). Chaque défi est vérifié par `lib/__tests__/logicBoxes.test.ts`.
 */

import type { BoxCardCode, BoxesBuild, BoxesChallenge, BoxesPredict, BoxTask } from "./boxes";

export interface LogicStepSpec {
  /** 1 = CI (6 ans), 2 = CP, 3 = CE1, 4 = CE2, 5 = CM1, 6 = CM2. */
  level: number;
  /** Identifiant unique, de la forme `lg-<g>-n<level>-<lettre>`. */
  id: string;
  /** Titre court affiché sur le chemin (non dit : les titres restent muets). */
  title: string;
  /** La clé de l'histoire dite avant le premier défi (dans BOXES_LINES). */
  story: string;
  /** 3 à 4 défis, difficulté croissante. Ids `lg-<g>-n<level>-<lettre>-<1..4>`. */
  challenges: readonly BoxesChallenge[];
}

const predict = (id: string, input: number[], program: BoxCardCode[], choices: number[]): BoxesPredict => ({
  kind: "boxes",
  id,
  consigne: "boxes.defi.suivre",
  bravo: "boxes.bravo.suivre",
  mode: "predict",
  boxes: ["A"],
  input,
  program,
  choices,
});

const BRAVOS = ["boxes.bravo.1", "boxes.bravo.2", "boxes.bravo.3"] as const;

const build = (
  id: string,
  task: BoxTask,
  input: number[],
  trials: number[][],
  cards: BoxCardCode[],
  maxCards: number,
  rank: number,
): BoxesBuild => ({
  kind: "boxes",
  id,
  consigne: `boxes.defi.${task}`,
  bravo: BRAVOS[rank % BRAVOS.length],
  mode: "build",
  task,
  boxes: task === "max" || task === "min" || task === "gap" ? ["A", "B"] : ["A"],
  input,
  trials,
  cards,
  maxCards,
});

const ONE_BOX: BoxCardCode[] = ["in", "out", "store:A", "load:A", "add:A", "inc", "mark:star", "jump:star"];
const TWO_BOXES: BoxCardCode[] = ["in", "out", "store:A", "store:B", "load:A", "load:B", "add:A", "sub:A", "mark:star", "jump:star", "mark:moon", "jz:moon", "jn:moon"];

export const BOXES_STEPS: readonly LogicStepSpec[] = [
  {
    level: 4,
    id: "lg-boxes-n4-a",
    title: "La mémoire de Bitou",
    story: "boxes.histoire.suivre",
    challenges: [
      predict("lg-boxes-n4-a-1", [3], ["in", "store:A", "inc", "store:A"], [3, 4, 5]),
      predict("lg-boxes-n4-a-2", [4], ["in", "store:A", "add:A", "store:A"], [4, 5, 8]),
      predict("lg-boxes-n4-a-3", [2, 5], ["in", "store:A", "in", "add:A", "store:A"], [5, 7, 10]),
      predict("lg-boxes-n4-a-4", [6, 3], ["in", "store:A", "in", "store:A", "dec", "add:A", "store:A"], [5, 6, 8]),
    ],
  },
  {
    level: 5,
    id: "lg-boxes-n5-a",
    title: "Le tapis du marché",
    story: "boxes.histoire.tapis",
    challenges: [
      build("lg-boxes-n5-a-1", "copy", [3, 7, 2], [[5, 1, 8, 4], [9], [6, 6]], ["in", "out", "mark:star", "jump:star"], 8, 0),
      build("lg-boxes-n5-a-2", "plusOne", [4, 1, 6], [[2, 8], [7, 3, 5, 0], [9]], ["in", "out", "inc", "dec", "mark:star", "jump:star"], 9, 1),
      build("lg-boxes-n5-a-3", "double", [2, 5, 3], [[4, 1], [6, 0, 7, 2], [8]], ONE_BOX, 10, 2),
    ],
  },
  {
    level: 5,
    id: "lg-boxes-n5-b",
    title: "Deux par deux",
    story: "boxes.histoire.deux",
    challenges: [
      build("lg-boxes-n5-b-1", "triple", [1, 3, 2], [[2], [4, 0, 3], [5, 1, 2, 3]], ONE_BOX, 11, 0),
      build("lg-boxes-n5-b-2", "pairSum", [3, 4, 2, 5], [[1, 1], [6, 2, 4, 4, 1, 7], [8, 0, 3, 3]], ONE_BOX, 11, 1),
      build("lg-boxes-n5-b-3", "diff", [2, 7, 1, 4], [[0, 5], [3, 9, 2, 2, 4, 6], [5, 8, 1, 9]], ["in", "out", "store:A", "load:A", "add:A", "sub:A", "dec", "mark:star", "jump:star"], 11, 2),
    ],
  },
  {
    level: 6,
    id: "lg-boxes-n6-a",
    title: "Les sauts malins",
    story: "boxes.histoire.boucle",
    challenges: [
      build("lg-boxes-n6-a-1", "nonzero", [4, 0, 7, 0], [[0, 0, 3], [5, 2, 0, 9], [0, 6]], ["in", "out", "store:A", "mark:star", "jump:star", "jz:star", "jn:star"], 9, 0),
      build("lg-boxes-n6-a-2", "nonzeroDouble", [0, 3, 0, 5], [[2, 0], [0, 0, 4, 1], [6]], ["in", "out", "store:A", "add:A", "inc", "mark:star", "jump:star", "jz:star", "jn:star"], 11, 1),
      build(
        "lg-boxes-n6-a-3",
        "countdown",
        [3, 1],
        [[2], [0, 4], [1, 2]],
        ["in", "out", "store:A", "load:A", "inc", "dec", "mark:star", "jump:star", "jz:star", "mark:moon", "jump:moon"],
        13,
        2,
      ),
    ],
  },
  {
    level: 6,
    id: "lg-boxes-n6-b",
    title: "Le plus grand",
    story: "boxes.histoire.grand",
    challenges: [
      build("lg-boxes-n6-b-1", "max", [3, 7, 8, 2], [[5, 5], [1, 9, 6, 4, 2, 2], [0, 3]], TWO_BOXES, 18, 0),
      build("lg-boxes-n6-b-2", "min", [6, 2, 4, 9], [[7, 7], [3, 8, 9, 1], [5, 0, 2, 6, 4, 4]], TWO_BOXES, 18, 1),
      build("lg-boxes-n6-b-3", "gap", [2, 6, 9, 4], [[5, 5], [8, 1, 3, 7], [0, 9, 4, 4, 6, 2]], [...TWO_BOXES, "sub:B"], 18, 2),
    ],
  },
];
