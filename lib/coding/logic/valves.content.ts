/**
 * Les étapes de « Les vannes du jardin », prêtes à poser sur le chemin.
 * Défis figés (écrits à la main, vérifiés par `lib/__tests__/logicValves.test.ts`).
 *
 * Leviers : 0 bleu, 1 jaune, 2 rouge, 3 vert.
 */

import { and, lever, not, or, truthTable, type Template, type ValvesChallenge } from "./valves";

export interface LogicStepSpec {
  /** 1 = CI (6 ans), 2 = CP, 3 = CE1, 4 = CE2, 5 = CM1, 6 = CM2. */
  level: number;
  /** Identifiant unique, de la forme `lg-<g>-n<level>-<lettre>`. */
  id: string;
  /** Titre court affiché sur le chemin (non dit : les titres restent muets). */
  title: string;
  /** La clé de l'histoire dite avant le premier défi (dans VALVES_LINES). */
  story: string;
  /** 3 à 4 défis, difficulté croissante. Ids `lg-<g>-n<level>-<lettre>-<1..4>`. */
  challenges: readonly ValvesChallenge[];
}

const A = lever(0);
const B = lever(1);
const C = lever(2);
const D = lever(3);

const leaf = (id: string, v: number): Template => ({ op: "leaf", id, v });
const gate = (id: string, a: Template, b: Template): Template => ({ op: "gate", id, a, b });

const TWO_BY_TWO = gate("g1", gate("g2", leaf("f1", 0), leaf("f2", 1)), gate("g3", leaf("f3", 0), leaf("f4", 1)));

export const VALVES_STEPS: readonly LogicStepSpec[] = [
  // CE1 : la découverte, des vannes en série seulement.
  {
    level: 3,
    id: "lg-valves-n3-a",
    title: "Les vannes du jardin",
    story: "valves.histoire.serie",
    challenges: [
      { kind: "valves", id: "lg-valves-n3-a-1", consigne: "valves.consigne.serie", mode: "water", inputs: 1, circuit: A, start: [false] },
      { kind: "valves", id: "lg-valves-n3-a-2", consigne: "valves.consigne.serie", mode: "water", inputs: 2, circuit: and(A, B), start: [false, false] },
      { kind: "valves", id: "lg-valves-n3-a-3", consigne: "valves.consigne.serie", mode: "water", inputs: 3, circuit: and(A, B, C), start: [true, false, false] },
      { kind: "valves", id: "lg-valves-n3-a-4", consigne: "valves.consigne.serie", mode: "water", inputs: 4, circuit: and(A, B, C, D), start: [false, true, false, true] },
    ],
  },
  // CE2 : ET et OU.
  {
    level: 4,
    id: "lg-valves-n4-a",
    title: "ET, OU : les chemins de l'eau",
    story: "valves.histoire.etou",
    challenges: [
      { kind: "valves", id: "lg-valves-n4-a-1", consigne: "valves.consigne.arrose", mode: "water", inputs: 2, circuit: or(A, B), start: [false, false] },
      { kind: "valves", id: "lg-valves-n4-a-2", consigne: "valves.consigne.arrose", mode: "water", inputs: 3, circuit: or(and(A, B), C), start: [true, false, false] },
      { kind: "valves", id: "lg-valves-n4-a-3", consigne: "valves.consigne.arrose", mode: "water", inputs: 3, circuit: and(A, or(B, C)), start: [false, true, false] },
      { kind: "valves", id: "lg-valves-n4-a-4", consigne: "valves.consigne.arrose", mode: "water", inputs: 4, circuit: and(or(A, B), or(C, D)), start: [true, true, false, false] },
    ],
  },
  // CE2 : deux champs, la chèvre doit rester au sec.
  {
    level: 4,
    id: "lg-valves-n4-b",
    title: "La chèvre reste au sec",
    story: "valves.histoire.chevre",
    challenges: [
      { kind: "valves", id: "lg-valves-n4-b-1", consigne: "valves.consigne.deux", mode: "twoFields", inputs: 2, circuit: or(A, B), goat: A, start: [true, false] },
      { kind: "valves", id: "lg-valves-n4-b-2", consigne: "valves.consigne.deux", mode: "twoFields", inputs: 2, circuit: or(A, B), goat: and(A, B), start: [false, false] },
      { kind: "valves", id: "lg-valves-n4-b-3", consigne: "valves.consigne.deux", mode: "twoFields", inputs: 3, circuit: and(or(A, B), C), goat: and(A, C), start: [true, false, true] },
      { kind: "valves", id: "lg-valves-n4-b-4", consigne: "valves.consigne.deux", mode: "twoFields", inputs: 3, circuit: or(and(A, B), and(B, C)), goat: and(A, C), start: [true, false, true] },
    ],
  },
  // CM1 : la vanne NON.
  {
    level: 5,
    id: "lg-valves-n5-a",
    title: "La vanne NON",
    story: "valves.histoire.non",
    challenges: [
      { kind: "valves", id: "lg-valves-n5-a-1", consigne: "valves.consigne.non", mode: "water", inputs: 1, circuit: not(A), start: [true] },
      { kind: "valves", id: "lg-valves-n5-a-2", consigne: "valves.consigne.non", mode: "water", inputs: 2, circuit: and(A, not(B)), start: [false, true] },
      { kind: "valves", id: "lg-valves-n5-a-3", consigne: "valves.consigne.non", mode: "water", inputs: 3, circuit: or(and(not(A), B), and(A, not(C))), start: [true, false, true] },
      { kind: "valves", id: "lg-valves-n5-a-4", consigne: "valves.consigne.non", mode: "twoFields", inputs: 2, circuit: or(A, B), goat: or(not(A), not(B)), start: [false, false] },
    ],
  },
  // CM1 : la table de vérité.
  {
    level: 5,
    id: "lg-valves-n5-b",
    title: "Le tableau du jardinier",
    story: "valves.histoire.table",
    challenges: [
      { kind: "valves", id: "lg-valves-n5-b-1", consigne: "valves.consigne.table", mode: "table", inputs: 2, circuit: and(A, B) },
      { kind: "valves", id: "lg-valves-n5-b-2", consigne: "valves.consigne.table", mode: "table", inputs: 2, circuit: or(A, B) },
      { kind: "valves", id: "lg-valves-n5-b-3", consigne: "valves.consigne.table", mode: "table", inputs: 2, circuit: or(A, not(B)) },
      { kind: "valves", id: "lg-valves-n5-b-4", consigne: "valves.consigne.table", mode: "table", inputs: 3, circuit: and(or(A, B), not(C)) },
    ],
  },
  // CM2 : construire un circuit d'après sa table.
  {
    level: 6,
    id: "lg-valves-n6-a",
    title: "L'ingénieur du jardin",
    story: "valves.histoire.construis",
    challenges: [
      {
        kind: "valves",
        id: "lg-valves-n6-a-1",
        consigne: "valves.consigne.construis",
        mode: "build",
        inputs: 2,
        template: gate("g1", leaf("f1", 0), leaf("f2", 1)),
        target: truthTable(and(A, B), 2),
      },
      {
        kind: "valves",
        id: "lg-valves-n6-a-2",
        consigne: "valves.consigne.construis",
        mode: "build",
        inputs: 2,
        template: gate("g1", leaf("f1", 0), leaf("f2", 1)),
        target: truthTable(and(A, not(B)), 2),
      },
      {
        kind: "valves",
        id: "lg-valves-n6-a-3",
        consigne: "valves.consigne.construis",
        mode: "build",
        inputs: 3,
        template: gate("g1", gate("g2", leaf("f1", 0), leaf("f2", 1)), leaf("f3", 2)),
        target: truthTable(or(and(A, B), not(C)), 3),
      },
      {
        // Le OU exclusif : de l'eau quand un seul levier est levé.
        kind: "valves",
        id: "lg-valves-n6-a-4",
        consigne: "valves.consigne.construis",
        mode: "build",
        inputs: 2,
        template: TWO_BY_TWO,
        target: truthTable(or(and(A, not(B)), and(not(A), B)), 2),
      },
    ],
  },
];
