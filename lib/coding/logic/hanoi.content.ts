/**
 * « LES TOURS DE MAME » : LES ÉTAPES PRÊTES À POSER SUR LE CHEMIN.
 *
 * CE2 : trois calebasses à la main (après un échauffement à deux), puis une
 * arrivée au milieu. CM1 : quatre calebasses. CM2 : la recette récursive
 * pour trois, puis quatre, puis « elle marche aussi pour cinq ! ».
 * `lib/__tests__/logicHanoi.test.ts` vérifie chaque défi.
 */

import type { PioConsigneKey } from "../consignes";
import type { HanoiChallenge } from "./hanoi";

export interface LogicStepSpec {
  /** 1 = CI (6 ans), 2 = CP, 3 = CE1, 4 = CE2, 5 = CM1, 6 = CM2. */
  level: number;
  /** Identifiant unique, de la forme `lg-<g>-n<level>-<lettre>`. */
  id: string;
  /** Titre court affiché sur le chemin (non dit : les titres restent muets). */
  title: string;
  /** La clé de l'histoire dite avant le premier défi (dans HANOI_LINES). */
  story: PioConsigneKey;
  /** 3 à 4 défis, difficulté croissante. Ids `lg-<g>-n<level>-<lettre>-<1..4>`. */
  challenges: readonly HanoiChallenge[];
}

export const HANOI_STEPS: readonly LogicStepSpec[] = [
  {
    level: 4,
    id: "lg-hanoi-n4-a",
    title: "Les tours de Mame",
    story: "hanoi.histoire.ce2",
    challenges: [
      { kind: "hanoi", id: "lg-hanoi-n4-a-1", consigne: "hanoi.c.droite", mode: "play", n: 2, from: 0, to: 2, bravo: "hanoi.bravo.2" },
      { kind: "hanoi", id: "lg-hanoi-n4-a-2", consigne: "hanoi.c.droite", mode: "play", n: 3, from: 0, to: 2, bravo: "hanoi.bravo.3" },
      { kind: "hanoi", id: "lg-hanoi-n4-a-3", consigne: "hanoi.c.milieu", mode: "play", n: 3, from: 0, to: 1, bravo: "hanoi.bravo.3" },
    ],
  },
  {
    level: 5,
    id: "lg-hanoi-n5-a",
    title: "La légende des calebasses",
    story: "hanoi.histoire.cm1",
    challenges: [
      { kind: "hanoi", id: "lg-hanoi-n5-a-1", consigne: "hanoi.c.gauche", mode: "play", n: 3, from: 2, to: 0, bravo: "hanoi.bravo.3" },
      { kind: "hanoi", id: "lg-hanoi-n5-a-2", consigne: "hanoi.c.droite", mode: "play", n: 4, from: 0, to: 2, bravo: "hanoi.bravo.4" },
      { kind: "hanoi", id: "lg-hanoi-n5-a-3", consigne: "hanoi.c.milieu", mode: "play", n: 4, from: 0, to: 1, bravo: "hanoi.bravo.4" },
    ],
  },
  {
    level: 6,
    id: "lg-hanoi-n6-a",
    title: "La recette de Mame",
    story: "hanoi.histoire.cm2",
    challenges: [
      { kind: "hanoi", id: "lg-hanoi-n6-a-1", consigne: "hanoi.r.c3", mode: "recipe", n: 3, from: 0, to: 2, bravo: "hanoi.bravo.3" },
      { kind: "hanoi", id: "lg-hanoi-n6-a-2", consigne: "hanoi.r.c4", mode: "recipe", n: 4, from: 0, to: 2, bravo: "hanoi.bravo.4" },
      { kind: "hanoi", id: "lg-hanoi-n6-a-3", consigne: "hanoi.r.c5", mode: "recipe", n: 5, from: 0, to: 2, bravo: "hanoi.bravo.5" },
    ],
  },
];
