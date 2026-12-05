/**
 * L'OUVERTURE DES LEÇONS ET LA RÉVISION DES MOTS — fonctions pures.
 *
 * Le serveur (`lessons.ts`) les applique pour refuser une leçon fermée ;
 * l'écran les applique au programme qu'il porte déjà, pour dessiner le chemin.
 * Une seule règle, écrite une fois.
 */

import type { Verdict } from "./matching";

/**
 * Une leçon est ouverte si elle vient AVANT ou AU DÉBUT du niveau de l'enfant
 * (`floor`, l'indice de la première leçon de son étape), ou si la leçon qui la
 * précède est terminée. Le niveau est un plancher, jamais un plafond.
 */
export function isLessonUnlocked(args: {
  order: readonly string[];
  index: number;
  completed: ReadonlySet<string>;
  floor: number;
}): boolean {
  const { order, index, completed, floor } = args;
  if (index < 0 || index >= order.length) return false;
  if (index <= floor) return true;
  return completed.has(order[index - 1]);
}

/**
 * Les intervalles de révision, en jours, rangés par échelon. Un mot revient
 * le lendemain, puis à 3, 7, 16 et 35 jours : c'est ce qui l'empêche d'être
 * oublié en juin quand il a été appris en octobre.
 */
export const REVIEW_INTERVAL_DAYS: readonly number[] = [1, 3, 7, 16, 35];

const DAY_MS = 24 * 60 * 60 * 1000;

/**
 * L'échelon suivant d'un mot et sa prochaine date. Une réussite monte d'un
 * cran, un « presque » ne bouge pas, un échec descend d'UN cran, jamais sous
 * zéro : un enfant qui bute un soir n'a pas tout oublié.
 */
export function nextReview(args: { strength: number; verdict: Verdict; now: number }): {
  strength: number;
  dueAt: number;
} {
  const last = REVIEW_INTERVAL_DAYS.length - 1;
  const current = Math.min(last, Math.max(0, Math.floor(args.strength)));
  const strength =
    args.verdict === "ok" ? Math.min(last, current + 1) : args.verdict === "retry" ? Math.max(0, current - 1) : current;
  return { strength, dueAt: args.now + REVIEW_INTERVAL_DAYS[strength] * DAY_MS };
}
