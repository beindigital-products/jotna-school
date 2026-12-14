/**
 * UNE MANCHE D'ENTRAÎNEMENT OU LE DÉFI DU JOUR — fonction pure, testée.
 *
 * Tout se joue avec les mots de l'ALBUM, ceux que l'enfant a déjà appris : on
 * ne fait rien entendre de neuf, on fait revenir (`convex/english/dailyRules.ts`).
 *
 *   1. des ballons : cinq mots, les mots dus à la révision d'abord ;
 *   2. à partir du CE1 (le pays du Ghana), deux mots épelés par Pio ;
 *   3. une chose à nommer au micro, « What is it? », prise dans une leçon
 *      finie qui la contient : le micro du serveur la juge dans cette leçon.
 *
 * Le hasard est tiré d'une graine : le défi du jour prend celle du jour (le
 * même défi toute la journée), l'entraînement une nouvelle à chaque manche.
 */

import {
  ENGLISH_CURRICULUM,
  lessonItem,
  type EnglishLesson,
  type LessonItem,
} from "@/convex/english/curriculum";
import { getWord, type EnglishWord } from "@/convex/english/words";
import { PRACTICE_ROUND_SIZE } from "@/convex/english/dailyRules";
import { choiceOfWord, roundsFor, seeded, shuffle, type BalloonRound } from "./session";

export interface PracticeSet {
  /** La leçon qui donne le décor, la langue des consignes et l'étape : la dernière finie. */
  lesson: EnglishLesson;
  balloons: BalloonRound[];
  /** Pio épelle, l'enfant reconnaît le mot (à partir du CE1). */
  listen: BalloonRound[];
  /** La chose à nommer au micro, et la leçon finie qui la contient. */
  speak: { lesson: EnglishLesson; item: LessonItem; word: EnglishWord } | null;
}

/** Les réponses qui comptent pour les étoiles : ballons et épellations (le micro est jugé à part). */
export function practiceTotal(set: PracticeSet): number {
  return set.balloons.length + set.listen.length;
}

/**
 * Construit une manche, ou `null` s'il n'y a pas de quoi jouer (moins de
 * trois mots connus, ou aucune leçon finie).
 */
export function buildPractice(input: {
  learnedWordKeys: readonly string[];
  dueWordKeys: readonly string[];
  completedLessonKeys: readonly string[];
  seed: string;
}): PracticeSet | null {
  const rand = seeded(input.seed);
  const words = uniqueWords(input.learnedWordKeys);
  if (words.length < 3) return null;

  const done = new Set(input.completedLessonKeys);
  const finished = ENGLISH_CURRICULUM.filter((l) => done.has(l.key));
  const lesson = finished[finished.length - 1];
  if (!lesson) return null;

  const pool = words.map(choiceOfWord);
  const due = new Set(input.dueWordKeys);
  // Les mots dus d'abord (deux au plus), puis les autres, mélangés.
  const dueFirst = shuffle(words.filter((w) => due.has(w.key)), rand).slice(0, 2);
  const others = shuffle(words.filter((w) => !dueFirst.includes(w)), rand);
  const targets = [...dueFirst, ...others].slice(0, PRACTICE_ROUND_SIZE).map(choiceOfWord);
  const balloons = roundsFor(targets, pool, rand);

  let listen: BalloonRound[] = [];
  if (lesson.stage > 1) {
    const spellable = shuffle(
      words.filter((w) => /^[a-z]{2,10}$/i.test(w.en)),
      rand,
    ).slice(0, 2);
    listen = roundsFor(spellable.map(choiceOfWord), pool, rand);
  }

  return { lesson, balloons, listen, speak: pickSpeak(words, finished, rand) };
}

/** Un mot qu'on peut montrer (une image ou une couleur) et qu'une leçon finie fait dire. */
function pickSpeak(
  words: readonly EnglishWord[],
  finished: readonly EnglishLesson[],
  rand: () => number,
): PracticeSet["speak"] {
  const pictured = shuffle(
    words.filter((w) => (w.kind === "thing" && w.pic) || (w.kind === "color" && w.color)),
    rand,
  );
  for (const word of pictured) {
    // La leçon finie la plus récente qui contient ce mot : le micro y est ouvert.
    for (let i = finished.length - 1; i >= 0; i -= 1) {
      const item = lessonItem(finished[i].key, `w:${word.key}`);
      if (item) return { lesson: finished[i], item, word };
    }
  }
  return null;
}

function uniqueWords(keys: readonly string[]): EnglishWord[] {
  const out: EnglishWord[] = [];
  const seen = new Set<string>();
  for (const key of keys) {
    if (seen.has(key)) continue;
    seen.add(key);
    const word = getWord(key);
    if (word) out.push(word);
  }
  return out;
}
