/**
 * LES RÈGLES DE « CODE AVEC PIO » CÔTÉ SERVEUR. Fonctions pures, testées sans
 * base (`convex/__tests__/codingRules.test.ts`) : le dépôt n'a pas
 * `convex-test`, une garde écrite dans une mutation ne serait vérifiée par
 * aucun test.
 *
 * Le serveur est l'autorité : il REJOUE chaque programme de grille et chaque
 * programme écrit avec le moteur du jeu (`lib/coding/engine.ts`, le même que
 * l'appareil), et ne croit l'appareil que sur ce qu'il ne peut pas rejouer
 * (le nombre d'essais et d'aides d'un défi sans grille).
 */

import { LEVELS, findLesson, lessonCountry, type Challenge } from "../../lib/coding/curriculum";
import { countBlocks, runProgram, type Block, type Cond, type Level } from "../../lib/coding/engine";
import {
  DAILY_BONUS,
  SEEN_KEYS,
  activeBridge,
  challengeStars,
  completeLesson,
  initialProgress,
  isDone,
  isUnlocked,
  lessonStars,
  markSeen,
  type CodingProgress,
  type LessonReward,
  type SeenKey,
} from "../../lib/coding/progress";
import { linesToBlocks, type CodeLine } from "../../lib/coding/station";
import { cardCount, programFits, runCrane, type CraneCard, type CraneChallenge, type CraneProgram } from "../../lib/coding/logic/crane";
import { isGoal, minMoves, playMoves, startPegs, type HanoiMove } from "../../lib/coding/logic/hanoi";
import { dailyFitsTime } from "../../lib/coding/generator";

// ---------------------------------------------------------------------------
// Le placement
// ---------------------------------------------------------------------------

const CLASS_LEVEL: Record<string, number> = { CI: 1, CP: 2, CE1: 3, CE2: 4, CM1: 5, CM2: 6 };

/** Le pays de la classe : CI ouvre le camp, CE2 la forêt, CM2 la station. Une autre classe : le camp. */
export function placementForClass(className: string | undefined): number {
  return (className && CLASS_LEVEL[className]) || 1;
}

export const MAX_LEVEL = LEVELS[LEVELS.length - 1].number;

/** Un niveau de placement valide, de 1 au dernier pays. */
export const isPlacementLevel = (level: number) => Number.isInteger(level) && level >= 1 && level <= MAX_LEVEL;

/**
 * La progression vue par le jeu : celle gardée en base, ouverte jusqu'au pays
 * de placement. Placer OUVRE des pays, n'en valide aucun, et ne referme jamais
 * ce que l'élève a déjà ouvert.
 */
export function withPlacement(progress: CodingProgress, level: number): CodingProgress {
  const placed = Math.max(progress.placed ?? 1, isPlacementLevel(level) ? level : 1);
  return placed === (progress.placed ?? 1) ? progress : { ...progress, placed };
}

// ---------------------------------------------------------------------------
// Relire ce que l'appareil envoie (données non fiables)
// ---------------------------------------------------------------------------

const MAX_BLOCKS = 80;
const MAX_DEPTH = 5;
const DIRS = new Set(["up", "down", "left", "right"]);
const SIDES = new Set(["left", "right"]);
const MAT_COLORS = new Set(["r", "g", "y"]);

/** Une condition reçue de l'appareil, recopiée champ par champ (jamais l'objet reçu tel quel). */
function asCond(value: unknown): Cond | null {
  if (!value || typeof value !== "object") return null;
  const cond = value as Record<string, unknown>;
  switch (cond.kind) {
    case "atGoal":
    case "stoneAhead":
    case "freeAhead":
    case "boltHere":
      return { kind: cond.kind };
    case "onColor":
      return typeof cond.color === "string" && MAT_COLORS.has(cond.color) ? { kind: "onColor", color: cond.color as "r" } : null;
    case "count":
      return typeof cond.atLeast === "number" && Number.isInteger(cond.atLeast) && cond.atLeast >= 0 && cond.atLeast <= 20
        ? { kind: "count", atLeast: cond.atLeast }
        : null;
    default:
      return null;
  }
}

/**
 * Un programme reçu de l'appareil, relu bloc par bloc : un genre connu, des
 * champs du bon type, une profondeur et une taille bornées. Rien d'autre
 * n'atteint le moteur.
 */
export function asBlocks(value: unknown, depth = 0, budget = { left: MAX_BLOCKS }): Block[] | null {
  if (!Array.isArray(value) || depth > MAX_DEPTH) return null;
  const blocks: Block[] = [];
  for (const raw of value) {
    if (--budget.left < 0 || !raw || typeof raw !== "object") return null;
    const item = raw as Record<string, unknown>;
    switch (item.kind) {
      case "move":
        if (typeof item.dir !== "string" || !DIRS.has(item.dir)) return null;
        blocks.push({ kind: "move", dir: item.dir as "up" });
        break;
      case "forward":
      case "pick":
      case "jump":
        blocks.push({ kind: item.kind });
        break;
      case "turn":
        if (typeof item.side !== "string" || !SIDES.has(item.side)) return null;
        blocks.push({ kind: "turn", side: item.side as "left" });
        break;
      case "repeat": {
        const body = asBlocks(item.body, depth + 1, budget);
        if (!body || typeof item.times !== "number" || !Number.isInteger(item.times) || item.times < 1 || item.times > 20) return null;
        blocks.push({ kind: "repeat", times: item.times, body });
        break;
      }
      case "until": {
        const cond = asCond(item.cond);
        const body = asBlocks(item.body, depth + 1, budget);
        if (!cond || !body) return null;
        blocks.push({ kind: "until", cond, body });
        break;
      }
      case "if": {
        const cond = asCond(item.cond);
        const then = asBlocks(item.then, depth + 1, budget);
        const otherwise = item.else === undefined ? undefined : asBlocks(item.else, depth + 1, budget);
        if (!cond || !then || otherwise === null) return null;
        blocks.push(otherwise ? { kind: "if", cond, then, else: otherwise } : { kind: "if", cond, then });
        break;
      }
      case "call":
        if (typeof item.name !== "string" || item.name.length > 40) return null;
        blocks.push({ kind: "call", name: item.name });
        break;
      default:
        return null;
    }
  }
  return blocks;
}

/** Des lignes de code reçues de l'appareil, relues comme les blocs. */
export function asLines(value: unknown): CodeLine[] | null {
  if (!Array.isArray(value) || value.length > 12) return null;
  const lines: CodeLine[] = [];
  for (const raw of value) {
    if (!raw || typeof raw !== "object") return null;
    const line = raw as Record<string, unknown>;
    if (line.kind === "avance" && typeof line.n === "number" && Number.isInteger(line.n) && line.n >= 1 && line.n <= 9) {
      lines.push({ kind: "avance", n: line.n });
    } else if (line.kind === "tourne" && (line.side === "gauche" || line.side === "droite")) {
      lines.push({ kind: "tourne", side: line.side });
    } else if (line.kind === "saute" || line.kind === "ramasse") {
      lines.push({ kind: line.kind });
    } else {
      return null;
    }
  }
  return lines;
}

const asCount = (value: unknown) =>
  typeof value === "number" && Number.isInteger(value) && value >= 0 && value <= 999 ? value : null;

// ---------------------------------------------------------------------------
// Rejouer une leçon
// ---------------------------------------------------------------------------

/** Ce que l'appareil envoie pour un défi : ses essais, ses aides, et le programme gagnant quand il y en a un. */
export interface ChallengeEvidence {
  attempts: unknown;
  hints: unknown;
  program?: unknown;
  lines?: unknown;
  /** La preuve d'un jeu de logique : le programme de la grue, les coups des tours. */
  proof?: unknown;
}

export type Verdict = { ok: true; stars: number } | { ok: false; reason: string };

/** Le programme mène-t-il Bitou au bout, sur la grille et sur chaque forêt de plus ? */
function solves(
  level: Level,
  variants: readonly (readonly string[])[] | undefined,
  program: Block[],
  functions?: Readonly<Record<string, readonly Block[]>>,
) {
  const places = [level, ...(variants ?? []).map((rows) => ({ ...level, rows }))];
  return places.every((place) => runProgram(place, program, { functions }).outcome === "success");
}


const CRANE_OPS = new Set(["left", "right", "down", "f1", "f2", "f3"]);
const CRANE_FLAGS = new Set(["r", "b", "y", "g", "empty"]);

/** Le programme de la grue, relu carte par carte : rien n'est pris tel quel. */
function asCraneProgram(value: unknown): CraneProgram | null {
  if (!value || typeof value !== "object") return null;
  const raw = value as Record<string, unknown>;
  const line = (cards: unknown): CraneCard[] | null => {
    if (cards === undefined) return [];
    if (!Array.isArray(cards) || cards.length > 20) return null;
    const out: CraneCard[] = [];
    for (const card of cards) {
      if (!card || typeof card !== "object") return null;
      const { op, flag } = card as Record<string, unknown>;
      if (typeof op !== "string" || !CRANE_OPS.has(op)) return null;
      if (flag !== undefined && (typeof flag !== "string" || !CRANE_FLAGS.has(flag))) return null;
      out.push(flag === undefined ? { op: op as CraneCard["op"] } : { op: op as CraneCard["op"], flag: flag as CraneCard["flag"] });
    }
    return out;
  };
  const main = line(raw.main);
  const f1 = line(raw.f1);
  const f2 = line(raw.f2);
  const f3 = line(raw.f3);
  if (!main || !f1 || !f2 || !f3) return null;
  return { main, f1, f2, f3 };
}

/** Les coups des tours de Mame, relus un à un. */
function asHanoiMoves(value: unknown): HanoiMove[] | null {
  if (!Array.isArray(value) || value.length > 200) return null;
  const peg = (x: unknown) => x === 0 || x === 1 || x === 2;
  const moves: HanoiMove[] = [];
  for (const raw of value) {
    if (!raw || typeof raw !== "object") return null;
    const { from, to } = raw as Record<string, unknown>;
    if (!peg(from) || !peg(to)) return null;
    moves.push({ from: from as HanoiMove["from"], to: to as HanoiMove["to"] });
  }
  return moves;
}

function verifyCrane(challenge: CraneChallenge, proof: unknown, attempts: number, hints: number): Verdict {
  const program = asCraneProgram(proof);
  if (!program || !programFits(challenge, program)) return { ok: false, reason: "bad_proof" };
  if (runCrane(challenge, program).outcome !== "win") return { ok: false, reason: "not_solved" };
  return { ok: true, stars: challengeStars({ attempts, hints, blocks: cardCount(program), par: cardCount(challenge.reference) }) };
}

function verifyChallenge(challenge: Challenge, evidence: ChallengeEvidence, country: number): Verdict {
  const attempts = asCount(evidence.attempts);
  const hints = asCount(evidence.hints);
  if (attempts === null || hints === null) return { ok: false, reason: "bad_counts" };

  if (challenge.kind === "grid") {
    // L'atelier est libre : rien à gagner, rien à rejouer.
    if (challenge.workshop) return { ok: true, stars: 3 };
    const program = asBlocks(evidence.program);
    if (!program) return { ok: false, reason: "bad_program" };
    if (!solves(challenge.level, challenge.variants, program, challenge.functions)) return { ok: false, reason: "not_solved" };
    const run = country >= 2 ? { attempts, hints, blocks: countBlocks(program), par: challenge.par } : { attempts, hints };
    return { ok: true, stars: challengeStars(run) };
  }

  if (challenge.kind === "code") {
    const lines = asLines(evidence.lines);
    if (!lines || lines.length > challenge.maxLines) return { ok: false, reason: "bad_lines" };
    const level = { id: challenge.id, rows: challenge.rows, maxBlocks: 99, heading: challenge.heading };
    if (runProgram(level, linesToBlocks(lines)).outcome !== "success") return { ok: false, reason: "not_solved" };
    return { ok: true, stars: challengeStars({ attempts, hints, blocks: lines.length, par: challenge.solution.length }) };
  }

  // La grue du port : le programme rejoué, ses cartes comptées contre la référence.
  if (challenge.kind === "crane") return verifyCrane(challenge, evidence.proof, attempts, hints);

  // Les tours de Mame, jouées à la main : les coups rejoués, comptés contre le minimum.
  if (challenge.kind === "hanoi" && challenge.mode === "play") {
    const moves = asHanoiMoves(evidence.proof);
    if (!moves) return { ok: false, reason: "bad_proof" };
    const { pegs, illegalAt } = playMoves(startPegs(challenge.n, challenge.from), moves);
    if (illegalAt !== null || !isGoal(pegs, challenge.n, challenge.to)) return { ok: false, reason: "not_solved" };
    return { ok: true, stars: challengeStars({ attempts, hints, blocks: moves.length, par: minMoves(challenge.n) }) };
  }

  // Un défi sans grille ne se rejoue pas : ses étoiles viennent des essais et des aides.
  return { ok: true, stars: challengeStars({ attempts, hints }) };
}

/**
 * Les étoiles d'une leçon, recalculées par le serveur à partir de ce que
 * l'appareil a joué. Un défi par entrée, dans l'ordre de la leçon. Une seule
 * preuve fausse et la leçon n'est pas comptée.
 */
export function verifyLesson(lessonId: string, runs: readonly ChallengeEvidence[]): Verdict {
  const lesson = findLesson(lessonId);
  if (!lesson) return { ok: false, reason: "unknown_lesson" };
  if (runs.length !== lesson.challenges.length) return { ok: false, reason: "wrong_count" };
  // Une étape de passerelle compte comme le pays d'où viennent ses défis.
  const country = lessonCountry(lessonId);
  const stars: number[] = [];
  for (const [rank, challenge] of lesson.challenges.entries()) {
    const verdict = verifyChallenge(challenge, runs[rank], country);
    if (!verdict.ok) return verdict;
    stars.push(verdict.stars);
  }
  return { ok: true, stars: lessonStars(stars) };
}

// ---------------------------------------------------------------------------
// Ce qui change la progression
// ---------------------------------------------------------------------------

/** Les cauris dus pour une leçon, en tout : un par étoile, plus cinq la première fois (`completeLesson`). */
export const caurisTarget = (stars: number) => stars + 5;

/** Les cauris dus pour cette étape : un défi du jour paie un par étoile, plus deux. */
export const caurisTargetFor = (lessonId: string, stars: number) =>
  findLesson(lessonId)?.kind === "daily" ? stars + DAILY_BONUS : caurisTarget(stars);

export type Completion =
  | { ok: true; progress: CodingProgress; reward: LessonReward; stars: number }
  | { ok: false; reason: string };

/**
 * Finir une leçon : ouverte, rejouée, puis comptée par la règle du jeu. `at`
 * est le moment où l'enfant a joué : un défi du jour n'est compté que ce
 * jour-là (à un jour près), jamais à l'avance.
 */
export function applyCompletion(
  progress: CodingProgress,
  lessonId: string,
  runs: readonly ChallengeEvidence[],
  at: number = Date.now(),
): Completion {
  const lesson = findLesson(lessonId);
  if (!lesson) return { ok: false, reason: "unknown_lesson" };
  if (lesson.kind === "daily" && !dailyFitsTime(lessonId, at)) return { ok: false, reason: "wrong_day" };
  if (!isUnlocked(progress, lessonId)) return { ok: false, reason: "locked" };
  const verdict = verifyLesson(lessonId, runs);
  if (!verdict.ok) return verdict;
  const done = completeLesson(progress, lessonId, verdict.stars);
  return { ok: true, progress: done.progress, reward: done.reward, stars: verdict.stars };
}

export const isSeenKey = (value: string): value is SeenKey => (SEEN_KEYS as readonly string[]).includes(value);

/**
 * Une cinématique vue : « L'étoile tombée » toujours, « La première pile »
 * après elle, une réparation seulement quand le Gardien de ce pays est battu,
 * celle d'une passerelle seulement quand l'élève a fini SA passerelle, entré
 * à ce pays.
 */
export function applySeen(progress: CodingProgress, key: SeenKey): CodingProgress | null {
  if (key === "firstPile" && !progress.seen.discovery) return null;
  const guardian = /^guardian(\d)$/.exec(key);
  if (guardian) {
    const level = LEVELS.find((entry) => entry.number === Number(guardian[1]));
    const boss = level?.lessons.find((lesson) => lesson.kind === "guardian");
    if (!boss || !isDone(progress, boss.id)) return null;
  }
  const bridge = /^bridge(\d)$/.exec(key);
  if (bridge) {
    const active = activeBridge(progress);
    if (!active || active.level !== Number(bridge[1])) return null;
    if (!active.bridge.lessons.every((step) => isDone(progress, step.id))) return null;
  }
  return markSeen(progress, key);
}

/** Relit une progression gardée en base ; une forme inattendue repart de zéro. */
export function storedProgress(value: unknown): CodingProgress {
  if (!value || typeof value !== "object") return initialProgress;
  const raw = value as Partial<CodingProgress>;
  if (raw.v !== 1 || typeof raw.seen !== "object" || typeof raw.lessons !== "object") return initialProgress;
  return { ...initialProgress, ...raw, seen: { ...initialProgress.seen, ...raw.seen } } as CodingProgress;
}
