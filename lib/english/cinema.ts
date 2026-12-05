/**
 * QUAND LE VOYAGE DEVIENT UN FILM — les règles des cinématiques, pures.
 *
 * L'écran (`components/english/cinematics.tsx`) les joue ; ici, on décide
 * QUAND : Pio s'envole de chez lui vers la Gambie avant la toute première
 * leçon, d'un pays au suivant à la première leçon d'une étape, vers Londres
 * avant la fête de Londres. Un tampon tombe dans le passeport à la dernière
 * leçon d'un pays ; la toute dernière leçon finit en feu d'artifice.
 */

import { ENGLISH_CURRICULUM, type EnglishLesson } from "@/convex/english/curriculum";

export type Place = "home" | 1 | 2 | 3 | "london";

export function isLondonParty(lesson: EnglishLesson): boolean {
  return lesson.key.endsWith("fete-londres");
}

/** Le vol à jouer avant cette leçon, s'il y en a un. */
export function travelBefore(lesson: EnglishLesson): { from: Place; to: Place } | null {
  if (isLondonParty(lesson)) return { from: 3, to: "london" };
  const previous = ENGLISH_CURRICULUM[lesson.index - 1];
  if (!previous) return { from: "home", to: lesson.stage };
  if (previous.stage !== lesson.stage) return { from: previous.stage, to: lesson.stage };
  return null;
}

/** Ce qui clôt cette leçon au-delà des étoiles : un tampon de pays, ou la finale. */
export function endsStage(lesson: EnglishLesson): "stamp" | "finale" | null {
  const next = ENGLISH_CURRICULUM[lesson.index + 1];
  if (!next) return "finale";
  return next.stage !== lesson.stage ? "stamp" : null;
}
