/**
 * LES COMPTINES DITES (jeu 9, « Chante avec Pio ») — un catalogue fermé.
 *
 * Le programme (section 10, point 4) écarte la voix de synthèse qui chante
 * faux : ce sont des comptines DITES en rythme, sur un tambour joué par
 * l'appareil. Les textes sont traditionnels, du domaine public (« One, two,
 * buckle my shoe » date de 1805, « Head, shoulders, knees and toes » est une
 * ronde enfantine anonyme), ou écrits pour le module. L'enfant dit avec Pio ;
 * rien n'est noté.
 *
 * Le serveur ne synthétise une ligne que si elle est ici (`voice.ts`).
 */

import type { EnglishLesson } from "./curriculum";

export interface Chant {
  title: string;
  /** Une ligne par mesure : Pio la dit, le tambour bat, l'enfant la redit. */
  lines: readonly string[];
}

export const CHANTS = {
  alphabet: {
    title: "The alphabet chant",
    lines: ["A, B, C, D, E, F, G.", "H, I, J, K, L, M, N.", "O, P, Q, R, S, T, U.", "V, W, X, Y and Z.", "Now I know my letters, A to Z!"],
  },
  body: {
    title: "Head, shoulders, knees and toes",
    lines: [
      "Head, shoulders, knees and toes, knees and toes.",
      "Head, shoulders, knees and toes, knees and toes.",
      "And eyes and ears and mouth and nose.",
      "Head, shoulders, knees and toes, knees and toes!",
    ],
  },
  numbers: {
    title: "One, two, buckle my shoe",
    lines: ["One, two, buckle my shoe.", "Three, four, knock at the door.", "Five, six, pick up sticks.", "Seven, eight, lay them straight.", "Nine, ten, a big fat hen!"],
  },
  days: {
    title: "The days of the week",
    lines: ["Monday, Tuesday, Wednesday.", "Thursday, Friday.", "Saturday and Sunday.", "Seven days in a week!"],
  },
} as const satisfies Record<string, Chant>;

export type ChantKey = keyof typeof CHANTS;

export function isChantKey(key: string): key is ChantKey {
  return Object.prototype.hasOwnProperty.call(CHANTS, key);
}

/** La ligne d'une comptine, ou `null` si elle n'existe pas. */
export function chantLine(key: string, line: number): string | null {
  if (!isChantKey(key)) return null;
  const lines: readonly string[] = CHANTS[key].lines;
  return Number.isInteger(line) && line >= 0 && line < lines.length ? lines[line] : null;
}

/**
 * La comptine d'une leçon : la première leçon de l'alphabet, du corps et des
 * nombres de chaque tour, et toute leçon qui travaille les jours.
 */
export function chantFor(lesson: EnglishLesson, previous: EnglishLesson | undefined): ChantKey | null {
  if (lesson.words.some((word) => word.key === "monday")) return "days";
  const firstOfTheme = !previous || previous.themeKey !== lesson.themeKey || previous.tour !== lesson.tour;
  if (!firstOfTheme) return null;
  if (lesson.themeKey === "alphabet") return "alphabet";
  if (lesson.themeKey === "corps") return "body";
  if (lesson.themeKey === "nombres") return "numbers";
  return null;
}
