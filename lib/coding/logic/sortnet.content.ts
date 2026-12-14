/**
 * « Le réseau de tri » : les étapes prêtes à poser sur le chemin (CE1 à CM2).
 * Défis figés, vérifiés par `lib/__tests__/logicSortnet.test.ts`.
 */

import { SORTERS, type SortnetChallenge } from "./sortnet";

export interface LogicStepSpec {
  /** 1 = CI (6 ans), 2 = CP, 3 = CE1, 4 = CE2, 5 = CM1, 6 = CM2. */
  level: number;
  /** Identifiant unique, de la forme `lg-<g>-n<level>-<lettre>`. */
  id: string;
  /** Titre court affiché sur le chemin (non dit : les titres restent muets). */
  title: string;
  /** La clé de l'histoire dite avant le premier défi (dans SORTNET_LINES). */
  story: string;
  /** 3 à 4 défis, difficulté croissante. Ids `lg-<g>-n<level>-<lettre>-<1..4>`. */
  challenges: readonly SortnetChallenge[];
}

export const SORTNET_STEPS: readonly LogicStepSpec[] = [
  {
    level: 3,
    id: "lg-sortnet-n3-a",
    title: "Les mangues qui glissent",
    story: "sortnet.story.ce1",
    challenges: [
      { kind: "sortnet", id: "lg-sortnet-n3-a-1", consigne: "sortnet.predict", mode: "predict", lanes: 3, network: SORTERS[3], values: [3, 1, 2], sizes: true },
      { kind: "sortnet", id: "lg-sortnet-n3-a-2", consigne: "sortnet.predict", mode: "predict", lanes: 3, network: SORTERS[3], values: [2, 3, 1], sizes: true },
      {
        kind: "sortnet",
        id: "lg-sortnet-n3-a-3",
        consigne: "sortnet.predict.partial",
        mode: "predict",
        lanes: 3,
        network: [[[0, 1]], [[1, 2]]],
        values: [3, 2, 1],
        sizes: true,
      },
      { kind: "sortnet", id: "lg-sortnet-n3-a-4", consigne: "sortnet.predict", mode: "predict", lanes: 3, network: SORTERS[3], values: [7, 2, 5] },
    ],
  },
  {
    level: 4,
    id: "lg-sortnet-n4-a",
    title: "La grande machine",
    story: "sortnet.story.ce2",
    challenges: [
      {
        kind: "sortnet",
        id: "lg-sortnet-n4-a-1",
        consigne: "sortnet.run.runs",
        mode: "run",
        lanes: 6,
        network: SORTERS[6],
        values: [4, 8, 1, 6, 3, 9],
        goal: { kind: "runs", count: 2 },
      },
      { kind: "sortnet", id: "lg-sortnet-n4-a-2", consigne: "sortnet.predict", mode: "predict", lanes: 4, network: SORTERS[4], values: [6, 2, 9, 4] },
      {
        kind: "sortnet",
        id: "lg-sortnet-n4-a-3",
        consigne: "sortnet.run.calm",
        mode: "run",
        lanes: 6,
        network: SORTERS[6],
        values: [5, 2, 8, 1, 7, 3],
        goal: { kind: "calm" },
      },
      {
        kind: "sortnet",
        id: "lg-sortnet-n4-a-4",
        consigne: "sortnet.run.busy",
        mode: "run",
        lanes: 6,
        network: SORTERS[6],
        values: [2, 9, 4, 7, 1, 6],
        goal: { kind: "busy", atLeast: 9 },
      },
    ],
  },
  {
    level: 5,
    id: "lg-sortnet-n5-a",
    title: "Suivre et réparer",
    story: "sortnet.story.cm1",
    challenges: [
      {
        kind: "sortnet",
        id: "lg-sortnet-n5-a-1",
        consigne: "sortnet.predict.partial",
        mode: "predict",
        lanes: 4,
        network: [
          [
            [0, 1],
            [2, 3],
          ],
          [[1, 2]],
        ],
        values: [8, 3, 6, 1],
      },
      {
        kind: "sortnet",
        id: "lg-sortnet-n5-a-2",
        consigne: "sortnet.predict.partial",
        mode: "predict",
        lanes: 4,
        network: [
          [
            [0, 2],
            [1, 3],
          ],
          [[0, 1]],
        ],
        values: [9, 5, 4, 2],
      },
      {
        kind: "sortnet",
        id: "lg-sortnet-n5-a-3",
        consigne: "sortnet.fix",
        mode: "fix",
        lanes: 3,
        network: [[[0, 1]], [[1, 2]], []],
        values: [],
        answer: { step: 2, pair: [0, 1] },
      },
      {
        kind: "sortnet",
        id: "lg-sortnet-n5-a-4",
        consigne: "sortnet.fix",
        mode: "fix",
        lanes: 4,
        network: [
          [
            [0, 1],
            [2, 3],
          ],
          [
            [0, 2],
            [1, 3],
          ],
          [],
        ],
        values: [],
        answer: { step: 2, pair: [1, 2] },
      },
    ],
  },
  {
    level: 6,
    id: "lg-sortnet-n6-a",
    title: "Le test des 0 et des 1",
    story: "sortnet.story.cm2",
    challenges: [
      {
        kind: "sortnet",
        id: "lg-sortnet-n6-a-1",
        consigne: "sortnet.fix",
        mode: "fix",
        lanes: 4,
        network: [
          [
            [0, 1],
            [2, 3],
          ],
          [[1, 3]],
          [[1, 2]],
        ],
        values: [],
        answer: { step: 1, pair: [0, 2] },
      },
      {
        kind: "sortnet",
        id: "lg-sortnet-n6-a-2",
        consigne: "sortnet.fix",
        mode: "fix",
        lanes: 4,
        network: [
          [[0, 1]],
          [
            [0, 2],
            [1, 3],
          ],
          [[1, 2]],
        ],
        values: [],
        answer: { step: 0, pair: [2, 3] },
      },
      {
        kind: "sortnet",
        id: "lg-sortnet-n6-a-3",
        consigne: "sortnet.fix",
        mode: "fix",
        lanes: 5,
        network: [
          [
            [0, 1],
            [3, 4],
          ],
          [[2, 4]],
          [
            [2, 3],
            [1, 4],
          ],
          [],
          [
            [0, 2],
            [1, 3],
          ],
          [[1, 2]],
        ],
        values: [],
        answer: { step: 3, pair: [0, 3] },
      },
      {
        kind: "sortnet",
        id: "lg-sortnet-n6-a-4",
        consigne: "sortnet.fix",
        mode: "fix",
        lanes: 6,
        network: [
          [
            [1, 2],
            [4, 5],
          ],
          [
            [0, 2],
            [3, 5],
          ],
          [
            [0, 1],
            [3, 4],
            [2, 5],
          ],
          [[0, 3]],
          [
            [2, 4],
            [1, 3],
          ],
          [[2, 3]],
        ],
        values: [],
        answer: { step: 3, pair: [1, 4] },
      },
    ],
  },
];
