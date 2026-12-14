/**
 * LES PHRASES DES JEUX DE LOGIQUE (étape 4 du programme, décembre 2026).
 * Chaque jeu garde ses phrases dans son fichier `<jeu>.voix.ts` ; elles entrent
 * ici dans le catalogue fermé de `lib/coding/consignes.ts`.
 */

import { DEDUCE_LINES } from "./deduce.voix";
import { COLORS_LINES } from "./colors.voix";
import { VALVES_LINES } from "./valves.voix";
import { PARITY_LINES } from "./parity.voix";
import { CRANE_LINES } from "./crane.voix";
import { HANOI_LINES } from "./hanoi.voix";
import { BOXES_LINES } from "./boxes.voix";
import { AUTOMATON_LINES } from "./automaton.voix";
import { SORTNET_LINES } from "./sortnet.voix";
import { RHYTHM_LINES } from "./rhythm.voix";
import { PLAN_LINES } from "./plan.voix";

export const LOGIC_LINES = {
  ...DEDUCE_LINES,
  ...COLORS_LINES,
  ...VALVES_LINES,
  ...PARITY_LINES,
  ...CRANE_LINES,
  ...HANOI_LINES,
  ...BOXES_LINES,
  ...AUTOMATON_LINES,
  ...SORTNET_LINES,
  ...RHYTHM_LINES,
  ...PLAN_LINES,
} as const;
