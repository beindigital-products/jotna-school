/**
 * LA PROGRESSION DANS « CODE AVEC PIO » : CE QUI S'OUVRE, CE QUE L'ON GAGNE,
 * OÙ EN EST LA RÉPARATION DE BITOU.
 *
 * Des fonctions pures sur un état sérialisable. Aujourd'hui l'écran garde cet
 * état sur l'appareil (`useCodingProgress`, dans `components/coding/code-module.tsx`) ; demain
 * Convex le portera, et ces règles passeront au serveur telles quelles.
 *
 * LES RÈGLES tenues ici :
 * - six pays, un par niveau. Un pays s'ouvre quand le Gardien du pays d'avant
 *   est battu, ou quand l'élève a été PLACÉ à ce niveau ou plus haut (§4 :
 *   placer ouvre, ne valide rien ; c'est un plancher, jamais un plafond) ;
 * - dans un pays, une leçon s'ouvre quand les leçons obligatoires d'avant (les
 *   leçons et le Gardien) sont finies ; l'atelier et la capsule ne bloquent rien ;
 * - rien n'est payé deux fois : rejouer une leçon ne redonne ni boulon ni
 *   pile, et ne paie que les étoiles gagnées en plus ;
 * - rien ne redescend : les étoiles gardées sont les meilleures, et l'énergie
 *   de Bitou ne baisse jamais toute seule ;
 * - c'est la CINÉMATIQUE de réparation qui répare Bitou, pas la fin du
 *   Gardien : un enfant qui quitte sur la récolte la verra en revenant.
 */

import {
  BRIDGES,
  LEVELS,
  boltLessons,
  bridgeOf,
  findLesson,
  guardianOf,
  levelByNumber,
  levelOf,
  type BridgeInfo,
  type Lesson,
  type LevelInfo,
} from "./curriculum";

/**
 * Les cinématiques déjà vues : la découverte, la première pile, une réparation
 * par Gardien, et celle qui suit une passerelle (`bridge3` : passerelle finie
 * par un élève entré au pays 3).
 */
export type SeenKey =
  | "discovery"
  | "firstPile"
  | "guardian1"
  | "guardian2"
  | "guardian3"
  | "guardian4"
  | "guardian5"
  | "guardian6"
  | "bridge3"
  | "bridge4"
  | "bridge5"
  | "bridge6";

export const SEEN_KEYS: readonly SeenKey[] = [
  "discovery",
  "firstPile",
  "guardian1",
  "guardian2",
  "guardian3",
  "guardian4",
  "guardian5",
  "guardian6",
  "bridge3",
  "bridge4",
  "bridge5",
  "bridge6",
];

export interface CodingProgress {
  v: 1;
  seen: Record<SeenKey, boolean>;
  /** Les leçons finies, avec leurs meilleures étoiles (1 à 3). */
  lessons: Record<string, { stars: number }>;
  /**
   * Les défis du jour réussis (`jour-2026-12-09-3`), à part des leçons : ils ne
   * comptent ni dans les étapes du chemin ni dans les trophées. Seuls les
   * derniers sont gardés (`DAILY_KEPT`).
   */
  daily?: Record<string, { stars: number }>;
  /** Les piles en poche, à donner à Bitou. */
  piles: number;
  /** L'énergie de Bitou, de 0 à 5. */
  energy: number;
  cauris: number;
  /**
   * Le niveau où l'élève a été placé (1 par défaut). Ouvre ce pays et ceux
   * d'avant, sans valider aucune leçon.
   */
  placed?: number;
}

export const MAX_ENERGY = 5;

export const initialProgress: CodingProgress = {
  v: 1,
  seen: Object.fromEntries(SEEN_KEYS.map((key) => [key, false])) as Record<SeenKey, boolean>,
  lessons: {},
  piles: 1,
  energy: 1,
  cauris: 0,
};

/** La clé « réparation vue » du Gardien d'un pays. */
export const guardianSeenKey = (level: number) => `guardian${level}` as SeenKey;

/** La clé « réparation vue » d'une passerelle finie par un élève entré à ce pays. */
export const bridgeSeenKey = (level: number) => `bridge${level}` as SeenKey;

/** Les étapes qui comptent pour ouvrir la suite : les leçons et le Gardien. */
const required = (lesson: Lesson) => !lesson.soon && (lesson.kind === "lesson" || lesson.kind === "guardian");

/** Les défis du jour gardés dans la progression : deux semaines. */
export const DAILY_KEPT = 14;

/** Ce qui est gardé d'une étape finie (leçon ou défi du jour), ou `undefined`. */
export function recordOf(progress: CodingProgress, lessonId: string): { stars: number } | undefined {
  return progress.lessons[lessonId] ?? progress.daily?.[lessonId];
}

export function isDone(progress: CodingProgress, lessonId: string): boolean {
  return recordOf(progress, lessonId) !== undefined;
}

/** Un pays est ouvert : le premier, un pays où l'élève est placé, ou après un Gardien battu. */
export function isLevelOpen(progress: CodingProgress, number: number): boolean {
  if (number <= 1) return true;
  if ((progress.placed ?? 1) >= number) return true;
  const before = levelByNumber(number - 1);
  return before !== null && isDone(progress, guardianOf(before).id);
}

/** Le pays le plus loin ouvert : celui où l'enfant joue. */
export function currentLevel(progress: CodingProgress): LevelInfo {
  let current = LEVELS[0];
  for (const level of LEVELS) if (isLevelOpen(progress, level.number)) current = level;
  return current;
}

/**
 * Les leçons que l'enfant doit finir avant celle-ci : les étapes
 * OBLIGATOIRES d'avant, dans son pays. L'atelier et la capsule « Citoyen »
 * ne bloquent jamais rien, et s'ouvrent comme la suite du chemin.
 */
function prerequisites(lesson: Lesson): Lesson[] {
  const level = levelOf(lesson.id);
  if (!level) return [];
  const rank = level.lessons.indexOf(lesson);
  return level.lessons.slice(0, rank).filter(required);
}

/**
 * LA PASSERELLE DE L'ÉLÈVE (§4), ou `null`. Elle s'ouvre pour un élève PLACÉ
 * au fleuve ou plus haut (par sa classe ou par son maître) qui n'a pas battu
 * le Gardien du pays d'avant : il entre dans un pays sans avoir fait le
 * voyage. Celui qui arrive par le Gardien d'avant n'en a pas besoin.
 */
export function activeBridge(progress: CodingProgress): { bridge: BridgeInfo; level: number } | null {
  const entry = progress.placed ?? 1;
  const bridge = BRIDGES.find((candidate) => candidate.entries.includes(entry));
  const before = levelByNumber(entry - 1);
  if (!bridge || !before || isDone(progress, guardianOf(before).id)) return null;
  return { bridge, level: entry };
}

/** Les étapes du chemin d'un pays : la passerelle d'abord, si c'est le pays d'entrée de l'élève. */
export function pathLessons(progress: CodingProgress, level: LevelInfo): readonly Lesson[] {
  const active = activeBridge(progress);
  return active && active.level === level.number ? [...active.bridge.lessons, ...level.lessons] : level.lessons;
}

export function isUnlocked(progress: CodingProgress, lessonId: string): boolean {
  const lesson = findLesson(lessonId);
  if (!lesson || lesson.soon) return false;
  // Une étape déjà faite reste rejouable, même si le placement a changé depuis.
  if (isDone(progress, lessonId)) return true;
  // Le défi du jour d'un pays ouvert. Sa date, le serveur la juge (`dailyFitsTime`).
  if (lesson.kind === "daily") return isLevelOpen(progress, lesson.from ?? 1);
  const active = activeBridge(progress);
  const bridge = bridgeOf(lessonId);
  if (bridge) {
    // Une étape de passerelle : celle de l'élève seulement, dans l'ordre.
    if (active?.bridge !== bridge) return false;
    const rank = bridge.lessons.indexOf(lesson);
    return bridge.lessons.slice(0, rank).every((previous) => isDone(progress, previous.id));
  }
  const level = levelOf(lessonId);
  if (!level || !isLevelOpen(progress, level.number)) return false;
  // Dans le pays d'entrée, la passerelle passe avant tout le reste.
  if (active && active.level === level.number && !active.bridge.lessons.every((step) => isDone(progress, step.id))) {
    return false;
  }
  return prerequisites(lesson).every((previous) => isDone(progress, previous.id));
}

/**
 * La première étape jouable pas encore finie d'un pays (par défaut le pays
 * où l'enfant joue), passerelle comprise, ou `null` quand tout y est fait.
 */
export function nextLesson(progress: CodingProgress, level: LevelInfo = currentLevel(progress)): Lesson | null {
  return pathLessons(progress, level).find((lesson) => !lesson.soon && !isDone(progress, lesson.id)) ?? null;
}

/**
 * La passerelle finie dont la réparation n'a pas été vue : le pays d'entrée
 * (la cinématique fera passer Bitou à cet état), ou `null`.
 */
export function bridgeRepairPending(progress: CodingProgress): number | null {
  const active = activeBridge(progress);
  if (!active || progress.seen[bridgeSeenKey(active.level)]) return null;
  return active.bridge.lessons.every((step) => isDone(progress, step.id)) ? active.level : null;
}

/** Les boulons gagnés dans un pays : un par leçon finie, hors Gardien. */
export function boltsCount(progress: CodingProgress, level: LevelInfo = currentLevel(progress)): number {
  return boltLessons(level).filter((lesson) => isDone(progress, lesson.id)).length;
}

/** Le nombre de boulons d'un pays. */
export const boltsTotal = (level: LevelInfo = LEVELS[0]) => boltLessons(level).length;

/** Les boulons du niveau 1 (le compte de la maquette). */
export const BOLTS_TOTAL = boltsTotal(LEVELS[0]);

/**
 * L'ÉTAT DE RÉPARATION DE BITOU, de 0 à 7 (`docs/module-code.md`, §11).
 * 0 : trouvé cassé. 1 : rallumé par la première pile. Puis un état de plus
 * par Gardien battu ET réparation vue, pays après pays.
 *
 * Une passerelle finie et sa réparation vue comptent pour les pays d'avant :
 * l'élève entré à la ville retrouve Bitou à l'état 5, comme s'il avait fait
 * le voyage, puis chaque Gardien battu le répare encore.
 */
export function bitouStage(progress: CodingProgress): 0 | 1 | 2 | 3 | 4 | 5 | 6 | 7 {
  if (!progress.seen.firstPile) return 0;
  const climb = (from: number) => {
    let stage = from;
    for (const level of LEVELS.filter((entry) => entry.number >= from)) {
      if (isDone(progress, guardianOf(level).id) && progress.seen[guardianSeenKey(level.number)]) stage++;
      else break;
    }
    return stage;
  };
  let stage = climb(1);
  for (const level of [3, 4, 5, 6]) if (progress.seen[bridgeSeenKey(level)]) stage = Math.max(stage, climb(level));
  return Math.min(7, stage) as 0 | 1 | 2 | 3 | 4 | 5 | 6 | 7;
}

/**
 * Le pays dont le Gardien est battu mais dont la réparation n'a pas été vue
 * (l'enfant a quitté sur l'écran de récolte) : c'est ELLE qui répare Bitou,
 * donc on la lui doit encore. `null` quand rien n'attend.
 */
export function repairPending(progress: CodingProgress): LevelInfo | null {
  return (
    LEVELS.find(
      (level) => isDone(progress, guardianOf(level).id) && !progress.seen[guardianSeenKey(level.number)],
    ) ?? null
  );
}

/**
 * LES ÉTOILES D'UN DÉFI (§5). Un défi terminé vaut toujours une étoile, même
 * avec la solution montrée ; sans aide, deux.
 * - En CI, la troisième étoile ne dépend pas du nombre de cartes (à six ans
 *   on récompense d'arriver au bout) : trois essais au plus.
 * - Du CP au CM2, elle va au programme le plus court : `blocks` cartes au
 *   plus `par`. Un défi sans `par` (mini-jeu) garde la règle des essais.
 */
export function challengeStars(run: {
  hints: number;
  attempts: number;
  blocks?: number;
  par?: number;
}): 1 | 2 | 3 {
  if (run.hints > 0) return 1;
  if (run.par !== undefined && run.blocks !== undefined) return run.blocks <= run.par ? 3 : 2;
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
/** Le défi du jour : un par étoile, plus deux. Revenir chaque jour paie, sans dépasser une leçon. */
export const DAILY_BONUS = 2;

export function completeLesson(
  progress: CodingProgress,
  lessonId: string,
  stars: number,
): { progress: CodingProgress; reward: LessonReward } {
  const lesson = findLesson(lessonId);
  const previous = recordOf(progress, lessonId)?.stars ?? 0;
  const first = previous === 0;
  const best = Math.max(previous, stars);
  const starsGained = best - previous;
  const daily = lesson?.kind === "daily";
  const reward: LessonReward = {
    starsGained,
    cauris: starsGained + (first ? (daily ? DAILY_BONUS : FIRST_TIME_BONUS) : 0),
    bolt: first && lesson?.kind === "lesson",
    pile: first,
  };
  if (daily) {
    // Les plus récents d'abord : l'identifiant commence par la date.
    const kept = Object.entries({ ...progress.daily, [lessonId]: { stars: best } })
      .sort(([a], [b]) => (a < b ? 1 : a > b ? -1 : 0))
      .slice(0, DAILY_KEPT);
    return {
      reward,
      progress: {
        ...progress,
        daily: Object.fromEntries(kept),
        piles: progress.piles + (reward.pile ? 1 : 0),
        cauris: progress.cauris + reward.cauris,
      },
    };
  }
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

/** Ce que comptent les trophées (`convex/badgeRules.ts`) : les étapes finies et les Gardiens battus. */
export function codingCounts(progress: CodingProgress): { codingLessonsDone: number; codingGuardiansBeaten: number } {
  const done = Object.keys(progress.lessons).map((id) => findLesson(id)).filter((lesson) => lesson !== null);
  return {
    codingLessonsDone: done.length,
    codingGuardiansBeaten: done.filter((lesson) => lesson.kind === "guardian").length,
  };
}

/** Donner une pile à Bitou. Sans pile, ou Bitou plein, rien ne change. */
export function givePile(progress: CodingProgress): CodingProgress {
  if (progress.piles <= 0 || progress.energy >= MAX_ENERGY) return progress;
  return { ...progress, piles: progress.piles - 1, energy: progress.energy + 1 };
}

export function markSeen(progress: CodingProgress, cinematic: SeenKey): CodingProgress {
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
      ...(data.daily && typeof data.daily === "object" ? { daily: { ...data.daily } } : {}),
    };
  } catch {
    return initialProgress;
  }
}
