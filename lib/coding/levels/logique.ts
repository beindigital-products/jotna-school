/**
 * LES JEUX DE LOGIQUE SUR LE CHEMIN (étape 4 du programme, décembre 2026).
 *
 * Onze jeux, chacun dans `lib/coding/logic/<jeu>.ts`, apportent leurs étapes
 * toutes faites (`<JEU>_STEPS`, défis figés). Ce fichier les range par classe,
 * dans un ordre qui suit les notions du pays, et les pose sur le chemin après
 * les leçons 2 à 8, à intervalles réguliers. Comme les autres étapes de fil,
 * elles ne bloquent rien, donnent une pile la première fois et jamais de
 * boulon. Voir `docs/module-code.md`, « Les jeux de logique ».
 */

import type { Challenge, Lesson, Strand } from "../curriculum";
import type { PioConsigneKey } from "../consignes";
import { AUTOMATON_STEPS } from "../logic/automaton.content";
import { BOXES_STEPS } from "../logic/boxes.content";
import { COLORS_STEPS } from "../logic/colors.content";
import { CRANE_STEPS } from "../logic/crane.content";
import { DEDUCE_STEPS } from "../logic/deduce.content";
import { HANOI_STEPS } from "../logic/hanoi.content";
import { PARITY_STEPS } from "../logic/parity.content";
import { PLAN_STEPS } from "../logic/plan.content";
import { RHYTHM_STEPS } from "../logic/rhythm.content";
import { SORTNET_STEPS } from "../logic/sortnet.content";
import { VALVES_STEPS } from "../logic/valves.content";
import type { YearStep } from "./annee/shared";

interface Spec {
  level: number;
  id: string;
  title: string;
  story: string;
  challenges: readonly Challenge[];
}

const ALL: readonly Spec[] = [
  ...AUTOMATON_STEPS,
  ...BOXES_STEPS,
  ...COLORS_STEPS,
  ...CRANE_STEPS,
  ...DEDUCE_STEPS,
  ...HANOI_STEPS,
  ...PARITY_STEPS,
  ...PLAN_STEPS,
  ...RHYTHM_STEPS,
  ...SORTNET_STEPS,
  ...VALVES_STEPS,
];

/** Le fil de chaque jeu : la logique pure, les algorithmes, ou la création. */
const STRAND_OF: Record<string, Strand> = {
  deduce: "logique",
  colors: "logique",
  valves: "logique",
  parity: "logique",
  automaton: "logique",
  sortnet: "logique",
  crane: "algo",
  hanoi: "algo",
  boxes: "algo",
  plan: "algo",
  rhythm: "creer",
};

/**
 * L'ordre des étapes dans chaque pays : d'abord ce qui se joue en images,
 * puis ce qui demande de suivre une règle, enfin ce qui se programme.
 */
export const LOGIC_ORDER: Record<number, readonly string[]> = {
  1: ["lg-plan-n1-a", "lg-rhythm-n1-a", "lg-colors-n1-a", "lg-deduce-n1-a"],
  2: ["lg-plan-n2-a", "lg-rhythm-n2-a", "lg-deduce-n2-a", "lg-colors-n2-a"],
  3: [
    "lg-plan-n3-a",
    "lg-colors-n3-a",
    "lg-deduce-n3-a",
    "lg-rhythm-n3-a",
    "lg-automaton-n3-a",
    "lg-sortnet-n3-a",
    "lg-valves-n3-a",
    "lg-crane-n3-a",
  ],
  4: [
    "lg-plan-n4-a",
    "lg-deduce-n4-a",
    "lg-colors-n4-a",
    "lg-rhythm-n4-a",
    "lg-sortnet-n4-a",
    "lg-automaton-n4-a",
    "lg-boxes-n4-a",
    "lg-valves-n4-a",
    "lg-valves-n4-b",
    "lg-parity-n4-a",
    "lg-hanoi-n4-a",
    "lg-crane-n4-a",
    "lg-crane-n4-b",
  ],
  5: [
    "lg-plan-n5-a",
    "lg-deduce-n5-a",
    "lg-colors-n5-a",
    "lg-rhythm-n5-a",
    "lg-sortnet-n5-a",
    "lg-automaton-n5-a",
    "lg-boxes-n5-a",
    "lg-boxes-n5-b",
    "lg-valves-n5-a",
    "lg-valves-n5-b",
    "lg-parity-n5-a",
    "lg-parity-n5-b",
    "lg-hanoi-n5-a",
    "lg-crane-n5-a",
    "lg-crane-n5-b",
  ],
  6: [
    "lg-plan-n6-a",
    "lg-deduce-n6-a",
    "lg-colors-n6-a",
    "lg-rhythm-n6-a",
    "lg-sortnet-n6-a",
    "lg-automaton-n6-a",
    "lg-boxes-n6-a",
    "lg-boxes-n6-b",
    "lg-valves-n6-a",
    "lg-parity-n6-a",
    "lg-hanoi-n6-a",
    "lg-crane-n6-a",
    "lg-crane-n6-b",
  ],
};

const byId = new Map(ALL.map((spec) => [spec.id, spec]));

function place(level: number): readonly YearStep[] {
  const order = LOGIC_ORDER[level] ?? [];
  return order.map((id, rank) => {
    const spec = byId.get(id);
    if (!spec || spec.level !== level) throw new Error(`Étape de logique inconnue ou mal classée : ${id}`);
    // Les leçons 2 à 8 : sept places, les étapes réparties dans l'ordre.
    const lessonNumber = 2 + Math.floor((rank * 7) / order.length);
    const game = id.split("-")[1];
    const lesson: Lesson = {
      id,
      number: null,
      title: spec.title,
      kind: "strand",
      strand: STRAND_OF[game],
      story: spec.story as PioConsigneKey,
      challenges: spec.challenges,
    };
    return { after: `n${level}-l${lessonNumber}`, lesson };
  });
}

export const LOGIC: Record<number, readonly YearStep[]> = {
  1: place(1),
  2: place(2),
  3: place(3),
  4: place(4),
  5: place(5),
  6: place(6),
};

/** Toutes les étapes de logique écrites par les jeux, posées ou non (pour les tests). */
export const LOGIC_SPECS = ALL;
