/**
 * REVENIR CHAQUE JOUR — les règles pures du défi du jour, de l'entraînement
 * et du feu de camp du module « Anglais ».
 *
 * Un enfant qui a fini sa leçon du jour doit encore avoir une raison de
 * revenir demain (docs/module-anglais.md, section 13, point 1 : 10 à 15
 * minutes par jour, cinq jours sur sept). Trois choses s'ajoutent autour du
 * chemin, sans le faire avancer :
 *
 *   - LE DÉFI DU JOUR : une courte manche sur les mots de l'album, la même
 *     toute la journée, qui donne des étoiles et quelques cauris une fois ;
 *   - S'ENTRAÎNER : des manches sans fin sur les mots déjà appris, sans
 *     cauris (rejouer en boucle ne paie pas), qui font remonter les mots dus ;
 *   - LE FEU DE CAMP : les jours joués de la semaine, et la série de l'espace
 *     élève (`streak.ts`). Rien ne se perd : un jour manqué éteint une bûche,
 *     il ne punit pas (`docs/economie-du-jeu.md`).
 *
 * Le jour est celui de Dakar, comme partout (`streakRules.ts`).
 */

import { addDaysYmd, daysBetween } from "../streakRules";
import { starsFor } from "../arabic/progressRules";

/** Les cauris du défi du jour, versés une fois par jour : autant que le défi du code. */
export const DAILY_CAURIS = 2;

/** Il faut au moins ce nombre de mots dans l'album pour jouer : trois ballons. */
export const PRACTICE_MIN_WORDS = 3;

/** Une manche : des ballons, puis une chose à nommer au micro. */
export const PRACTICE_ROUND_SIZE = 5;

/** Les jours que montre le feu de camp : une semaine. */
export const WEEK_DAYS = 7;

/** L'objectif de la semaine (section 13, point 1) : cinq jours sur sept. */
export const WEEK_GOAL = 5;

/** Ce que l'enfant a joué en anglais un jour donné. */
export type PlayKind = "lesson" | "practice" | "daily";

/** L'identifiant du défi d'un jour : `jour-2026-12-10`. */
export function dailyIdOf(dayKey: string): string {
  return `jour-${dayKey}`;
}

/**
 * Un défi se joue le jour qu'il porte, à un jour près (une fin de partie
 * juste après minuit, une horloge de téléphone un peu décalée). Jamais à
 * l'avance d'un jour entier, jamais une semaine plus tard.
 */
export function dailyFitsDay(dayKey: string, todayKey: string): boolean {
  if (!/^\d{4}-\d{2}-\d{2}$/.test(dayKey)) return false;
  return Math.abs(daysBetween(dayKey, todayKey)) <= 1;
}

/**
 * Les étoiles d'une manche, sur les bonnes réponses du PREMIER essai. Un
 * enfant qui a joué gagne toujours au moins une étoile : on ne dit jamais
 * « faux ».
 */
export function practiceStars(correct: number, total: number): 1 | 2 | 3 {
  if (!Number.isFinite(total) || total <= 0) return 1;
  const ok = Math.max(0, Math.min(total, Number.isFinite(correct) ? correct : 0));
  return starsFor(ok / total);
}

/**
 * La semaine du feu de camp : les sept derniers jours, du plus ancien à
 * aujourd'hui, et pour chacun s'il a été joué.
 */
export function weekOf(playedDays: readonly string[], todayKey: string): { day: string; played: boolean }[] {
  const played = new Set(playedDays);
  const out: { day: string; played: boolean }[] = [];
  for (let back = WEEK_DAYS - 1; back >= 0; back -= 1) {
    const day = addDaysYmd(todayKey, -back);
    out.push({ day, played: played.has(day) });
  }
  return out;
}

/** La taille du feu, de 0 (des braises) à 3 (un grand feu) : les jours joués de la semaine. */
export function fireSize(week: readonly { played: boolean }[]): 0 | 1 | 2 | 3 {
  const days = week.filter((d) => d.played).length;
  if (days >= WEEK_GOAL) return 3;
  if (days >= 3) return 2;
  if (days >= 1) return 1;
  return 0;
}
