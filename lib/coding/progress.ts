/**
 * LA PROGRESSION DANS « CODE AVEC PIO » : CE QUI S'OUVRE, CE QUE L'ON GAGNE,
 * OÙ EN EST LA RÉPARATION DE BITOU.
 *
 * Des fonctions pures sur un état sérialisable. Aujourd'hui l'écran garde cet
 * état sur l'appareil (`useCodingProgress`, dans `components/coding/code-module.tsx`) ; demain
 * Convex le portera, et ces règles passeront au serveur telles quelles.
 *
 * TROIS RÈGLES tenues ici :
 * - une leçon s'ouvre quand toutes les leçons jouables d'avant sont finies ;
 * - rien n'est payé deux fois : rejouer une leçon ne redonne ni boulon ni
 *   pile, et ne paie que les étoiles gagnées en plus ;
 * - rien ne redescend : les étoiles gardées sont les meilleures, et l'énergie
 *   de Bitou ne baisse jamais toute seule.
 */

import { BOLT_LESSONS, LEVEL_1, findLesson, type Lesson } from "./curriculum";

export interface CodingProgress {
  v: 1;
  /** Les cinématiques déjà vues. */
  seen: { discovery: boolean; firstPile: boolean; guardian1: boolean };
  /** Les leçons finies, avec leurs meilleures étoiles (1 à 3). */
  lessons: Record<string, { stars: number }>;
  /** Les piles en poche, à donner à Bitou. */
  piles: number;
  /** L'énergie de Bitou, de 0 à 5. */
  energy: number;
  cauris: number;
}

export const MAX_ENERGY = 5;

export const initialProgress: CodingProgress = {
  v: 1,
  seen: { discovery: false, firstPile: false, guardian1: false },
  lessons: {},
  piles: 1,
  energy: 1,
  cauris: 0,
};

/** Les leçons que l'enfant doit finir avant celle-ci. */
function prerequisites(lesson: Lesson): Lesson[] {
  const rank = LEVEL_1.indexOf(lesson);
  return LEVEL_1.slice(0, rank).filter((previous) => !previous.soon);
}

export function isDone(progress: CodingProgress, lessonId: string): boolean {
  return progress.lessons[lessonId] !== undefined;
}

export function isUnlocked(progress: CodingProgress, lessonId: string): boolean {
  const lesson = findLesson(lessonId);
  if (!lesson || lesson.soon) return false;
  return prerequisites(lesson).every((previous) => isDone(progress, previous.id));
}

/** La première leçon jouable pas encore finie, ou `null` quand tout est fait. */
export function nextLesson(progress: CodingProgress): Lesson | null {
  return (
    LEVEL_1.find((lesson) => !lesson.soon && !isDone(progress, lesson.id)) ??
    null
  );
}

/** Les boulons gagnés : un par leçon finie, hors Gardien. */
export function boltsCount(progress: CodingProgress): number {
  return BOLT_LESSONS.filter((lesson) => isDone(progress, lesson.id)).length;
}

export const BOLTS_TOTAL = BOLT_LESSONS.length;

/**
 * L'ÉTAT DE RÉPARATION DE BITOU, de 0 à 7 (`docs/module-code.md`, §11).
 * 0 : trouvé cassé. 1 : rallumé par la première pile. 2 : pieds réparés, une
 * fois le Gardien du camp battu ET la cinématique « Debout ! » vue. Les états 3 à 7 viendront avec les niveaux
 * suivants.
 */
export function bitouStage(progress: CodingProgress): 0 | 1 | 2 {
  if (isDone(progress, GUARDIAN_ID) && progress.seen.guardian1) return 2;
  return progress.seen.firstPile ? 1 : 0;
}

const GUARDIAN_ID = "n1-gardien";

/**
 * Le Gardien est battu mais la cinématique de réparation n'a pas été vue (l'enfant
 * a quitté sur l'écran de récolte) : c'est ELLE qui répare Bitou, donc on la
 * lui doit encore.
 */
export function repairPending(progress: CodingProgress): boolean {
  return isDone(progress, GUARDIAN_ID) && !progress.seen.guardian1;
}

/**
 * LES ÉTOILES D'UN DÉFI EN CI. À six ans on récompense d'arriver au bout, pas
 * d'optimiser : la troisième étoile ne dépend pas du nombre de cartes.
 * Un défi terminé vaut toujours une étoile, même avec la solution montrée.
 */
export function challengeStars(run: { hints: number; attempts: number }): 1 | 2 | 3 {
  if (run.hints > 0) return 1;
  return run.attempts <= 3 ? 3 : 2;
}

/** Les étoiles d'une leçon : la moyenne de ses défis, arrondie vers le bas. */
export function lessonStars(stars: readonly number[]): number {
  if (stars.length === 0) return 0;
  const mean = stars.reduce((sum, value) => sum + value, 0) / stars.length;
  return Math.max(1, Math.floor(mean));
}

export interface LessonReward {
  /** Les étoiles gagnées EN PLUS par cette partie. */
  starsGained: number;
  cauris: number;
  bolt: boolean;
  pile: boolean;
}

/** Les cauris d'une leçon : un par étoile, plus cinq la première fois. */
const FIRST_TIME_BONUS = 5;

export function completeLesson(
  progress: CodingProgress,
  lessonId: string,
  stars: number,
): { progress: CodingProgress; reward: LessonReward } {
  const lesson = findLesson(lessonId);
  const previous = progress.lessons[lessonId]?.stars ?? 0;
  const first = previous === 0;
  const best = Math.max(previous, stars);
  const starsGained = best - previous;
  const reward: LessonReward = {
    starsGained,
    cauris: starsGained + (first ? FIRST_TIME_BONUS : 0),
    bolt: first && lesson?.kind === "lesson",
    pile: first,
  };
  return {
    reward,
    progress: {
      ...progress,
      lessons: { ...progress.lessons, [lessonId]: { stars: best } },
      piles: progress.piles + (reward.pile ? 1 : 0),
      cauris: progress.cauris + reward.cauris,
    },
  };
}

/** Donner une pile à Bitou. Sans pile, ou Bitou plein, rien ne change. */
export function givePile(progress: CodingProgress): CodingProgress {
  if (progress.piles <= 0 || progress.energy >= MAX_ENERGY) return progress;
  return { ...progress, piles: progress.piles - 1, energy: progress.energy + 1 };
}

export function markSeen(
  progress: CodingProgress,
  cinematic: keyof CodingProgress["seen"],
): CodingProgress {
  if (progress.seen[cinematic]) return progress;
  return { ...progress, seen: { ...progress.seen, [cinematic]: true } };
}

/** Relit un état gardé sur l'appareil. Tout ce qui n'a pas la bonne forme repart de zéro. */
export function parseProgress(raw: string | null): CodingProgress {
  if (!raw) return initialProgress;
  try {
    const data = JSON.parse(raw) as Partial<CodingProgress> | null;
    if (!data || data.v !== 1 || typeof data.lessons !== "object") {
      return initialProgress;
    }
    return {
      ...initialProgress,
      ...data,
      seen: { ...initialProgress.seen, ...data.seen },
      lessons: { ...data.lessons },
    };
  } catch {
    return initialProgress;
  }
}
