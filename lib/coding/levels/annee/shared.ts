/**
 * LES BRIQUES DES ÉTAPES DE L'ANNÉE (étape 3 du programme CI–CM2).
 *
 * Une étape de l'année est une étape de fil (`kind: "strand"`), posée sur le
 * chemin après une leçon : elle s'ouvre avec les leçons d'avant, ne bloque
 * rien, donne une pile la première fois et jamais de boulon. Voir
 * `docs/module-code.md`, « L'année complète ».
 */

import type { Challenge, Lesson, QuizChallenge, Strand, Thing } from "../../curriculum";
import type { PioConsigneKey } from "../../consignes";

export interface YearStep {
  /** La leçon après laquelle l'étape se pose sur le chemin. */
  after: string;
  lesson: Lesson;
}

export function step(
  after: string,
  id: string,
  strand: Strand,
  title: string,
  story: PioConsigneKey,
  challenges: readonly Challenge[],
): YearStep {
  return { after, lesson: { id, number: null, title, kind: "strand", strand, story, challenges } };
}

/** Une chose du catalogue d'images (`/objets/<id>.webp`), son nom écrit et dit. */
export const pic = (id: string, name: string, voice: PioConsigneKey): Thing => ({
  id,
  name,
  image: `/objets/${id}.webp`,
  voice,
});

/** Un choix d'image du catalogue, avec son nom écrit (règle des tuiles de CI). */
export const picChoice = (thing: Thing) => ({ id: thing.id, image: thing.image, label: thing.name, voice: thing.voice });

/** Un quiz. L'écran garde l'ordre des choix : la bonne réponse change de place d'un quiz à l'autre. */
export function quiz(
  id: string,
  consigne: PioConsigneKey,
  choices: QuizChallenge["choices"],
  answer: string,
  right: PioConsigneKey,
  wrong: PioConsigneKey,
  program?: QuizChallenge["program"],
): QuizChallenge {
  return { kind: "quiz", id, consigne, choices, answer, right, wrong, ...(program ? { program } : {}) };
}
