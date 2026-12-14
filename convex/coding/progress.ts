/**
 * « CODE AVEC PIO » DANS L'ESPACE ÉLÈVE : la progression gardée par le serveur.
 *
 * - L'élève lit sa progression (`getState`), finit une leçon (`completeLesson`),
 *   voit une cinématique (`markSeen`), donne une pile à Bitou (`givePile`).
 *   Chaque écriture passe par les règles pures de `coding/rules.ts` : une
 *   leçon n'est comptée qu'une fois REJOUÉE par le serveur, avec le même
 *   moteur que l'appareil.
 * - Les cauris passent par `creditCauris` (`economy.ts`), une référence par
 *   leçon : rejouer une leçon ne paie que les étoiles gagnées en plus.
 * - L'école place ses élèves (`setPlacement`), comme pour l'arabe : un `admin`,
 *   le `directeur` de l'école, ou le professeur de l'élève. Sans placement, le
 *   pays de la classe de l'élève s'ouvre seul.
 * - Un parent, le professeur ou l'école lisent un résumé (`studentSummary`).
 *
 * Le module est ÉTEINT par défaut : sans école qui l'allume
 * (`modules.setForSchool`), un élève ne lit rien et n'écrit rien.
 */

import { ConvexError, v } from "convex/values";
import { mutation, query, type MutationCtx, type QueryCtx } from "../_generated/server";
import type { Doc, Id } from "../_generated/dataModel";
import { callerMayReadStudent, callerProfile, studentIdsTaughtBy } from "../access";
import { creditCauris } from "../economy";
import { internal } from "../_generated/api";
import { recordQuestActivity } from "../quests";
import { callerAdministersSchool, moduleAccessForProfile } from "../modules";
import { callerMayPlace } from "../arabic/placement";
import { LEVELS, levelByNumber } from "../../lib/coding/curriculum";
import {
  bitouStage,
  boltsCount,
  currentLevel,
  givePile as givePileRule,
  guardianSeenKey,
  initialProgress,
  recordOf,
  type CodingProgress,
} from "../../lib/coding/progress";
import {
  applyCompletion,
  applySeen,
  caurisTargetFor,
  isPlacementLevel,
  isSeenKey,
  placementForClass,
  storedProgress,
  withPlacement,
} from "./rules";

const MODULE_KEY = "code_pio" as const;
const SCHOOL_STUDENTS_LIMIT = 400;
const UNKNOWN_NAME = "Élève";

// ---------------------------------------------------------------------------
// Lire
// ---------------------------------------------------------------------------

/** Le module est-il ouvert à cet élève (son école l'a allumé, son accès est ouvert) ? */
export async function moduleOpenFor(ctx: QueryCtx | MutationCtx, profile: Doc<"profiles">): Promise<boolean> {
  if (profile.role !== "student") return false;
  // Même conversion que `arabic/lessons.ts` : un MutationCtx offre toutes les lectures d'un QueryCtx.
  const access = await moduleAccessForProfile(ctx as QueryCtx, profile, MODULE_KEY);
  return access.enabled;
}

/** L'élève appelant, si le module est allumé pour son école ; `null` sinon. */
async function studentForModule(ctx: QueryCtx | MutationCtx): Promise<Doc<"profiles"> | null> {
  const profile = await callerProfile(ctx);
  if (!profile || profile.role !== "student") return null;
  return (await moduleOpenFor(ctx, profile)) ? profile : null;
}

async function progressRow(ctx: QueryCtx | MutationCtx, studentId: Id<"profiles">) {
  return await ctx.db
    .query("codingProgress")
    .withIndex("by_student", (q) => q.eq("studentId", studentId))
    .unique();
}

/** L'école où l'élève est inscrit aujourd'hui, ou `null`. */
async function currentSchool(ctx: QueryCtx | MutationCtx, studentId: Id<"profiles">): Promise<Id<"schools"> | null> {
  const membership = await ctx.db
    .query("schoolMemberships")
    .withIndex("by_student_status", (q) => q.eq("studentId", studentId).eq("status", "active"))
    .first();
  return membership?.schoolId ?? null;
}

async function placementRow(ctx: QueryCtx | MutationCtx, studentId: Id<"profiles">, schoolId: Id<"schools">) {
  return await ctx.db
    .query("codingPlacement")
    .withIndex("by_student_school", (q) => q.eq("studentId", studentId).eq("schoolId", schoolId))
    .unique();
}

/**
 * Le pays ouvert d'office : celui où l'école de l'élève l'a placé, sinon celui
 * de sa classe. Le placement d'une ancienne école ne compte plus.
 */
async function placementLevel(ctx: QueryCtx | MutationCtx, student: Doc<"profiles">): Promise<number> {
  const schoolId = await currentSchool(ctx, student._id);
  const row = schoolId ? await placementRow(ctx, student._id, schoolId) : null;
  return row?.level ?? placementForClass(student.class);
}

/** La progression telle que le jeu la voit : gardée en base, ouverte jusqu'au pays de placement. */
export async function progressOf(ctx: QueryCtx | MutationCtx, student: Doc<"profiles">): Promise<CodingProgress> {
  const row = await progressRow(ctx, student._id);
  return withPlacement(storedProgress(row?.progress), await placementLevel(ctx, student));
}

/** Ce que l'élève voit : le module est-il allumé, et sa progression. */
export const getState = query({
  args: {},
  handler: async (ctx) => {
    const student = await studentForModule(ctx);
    if (!student) return { enabled: false as const, progress: initialProgress, name: null };
    // Le nom sert au diplôme ; il voyage avec l'état, donc aussi hors ligne.
    return { enabled: true as const, progress: await progressOf(ctx, student), name: student.name };
  },
});

// ---------------------------------------------------------------------------
// Écrire
// ---------------------------------------------------------------------------

async function save(ctx: MutationCtx, studentId: Id<"profiles">, progress: CodingProgress) {
  const row = await progressRow(ctx, studentId);
  // `placed` n'est pas gardé : il se recalcule à chaque lecture depuis l'école.
  const { placed: _placed, ...kept } = progress;
  const stored = { ...kept, v: 1 as const };
  if (row) await ctx.db.patch(row._id, { progress: stored, updatedAt: Date.now() });
  else await ctx.db.insert("codingProgress", { studentId, progress: stored, updatedAt: Date.now() });
}

export const evidenceValidator = v.object({
  attempts: v.number(),
  hints: v.number(),
  // Un programme est un arbre : relu bloc par bloc par `asBlocks`, jamais pris tel quel.
  program: v.optional(v.any()),
  lines: v.optional(v.any()),
  // La preuve d'un jeu de logique : relue champ par champ dans `rules.ts`.
  proof: v.optional(v.any()),
});

/**
 * Finir une leçon. Le serveur la rejoue (`applyCompletion`) : une leçon fermée,
 * un programme qui n'arrive pas ou une preuve mal formée n'est pas comptée.
 */
/**
 * Compter une leçon pour un élève dont le module est ouvert : la rejouer,
 * l'écrire, payer les cauris dus. Partagée par la mutation en ligne et par la
 * synchronisation de l'application (`offline/sync.ts`).
 */
export async function completeLessonFor(
  ctx: MutationCtx,
  student: Doc<"profiles">,
  lessonId: string,
  runs: readonly { attempts: number; hints: number; program?: unknown; lines?: unknown; proof?: unknown }[],
  at: number,
) {
  if (runs.length > 12) return { ok: false as const, reason: "too_many_runs" };
  const done = applyCompletion(await progressOf(ctx, student), lessonId, runs, Math.min(at, Date.now()));
  if (!done.ok) return done;
  await save(ctx, student._id, done.progress);
  await creditCauris(ctx, student._id, {
    refKey: `code:${lessonId}`,
    target: caurisTargetFor(lessonId, recordOf(done.progress, lessonId)?.stars ?? done.stars),
    reason: "code",
    at,
  });

  // Une leçon de code compte comme un palier pour le reste du jeu : elle
  // prépare le coffre du jour (`economy.playedOn`), fait avancer la mission
  // « Fais une leçon avec Bitou », et peut donner un trophée. Le moment est
  // celui où l'enfant a joué, jamais dans le futur.
  const when = Math.min(at, Date.now());
  const row = await progressRow(ctx, student._id);
  if (row && (row.lastLessonAt ?? 0) < when) await ctx.db.patch(row._id, { lastLessonAt: when });
  await recordQuestActivity(ctx, student._id, { exercises: 0, stars: 0, palierValidated: false, codingLessons: 1 }, when);
  await ctx.scheduler.runAfter(0, internal.badges.checkAndAward, { studentId: student._id });

  return { ok: true as const, stars: done.stars, reward: done.reward };
}

export const completeLesson = mutation({
  args: { lessonId: v.string(), runs: v.array(evidenceValidator) },
  handler: async (ctx, args) => {
    const student = await studentForModule(ctx);
    if (!student) throw new ConvexError("Le module n'est pas ouvert.");
    const done = await completeLessonFor(ctx, student, args.lessonId, args.runs, Date.now());
    if (!done.ok) throw new ConvexError(`Leçon refusée : ${done.reason}`);
    return { stars: done.stars, reward: done.reward };
  },
});

/** Une cinématique vue : une réparation ne se marque qu'une fois son Gardien battu. */
/** Marquer une cinématique vue ; `false` si elle n'est pas encore ouverte. */
export async function markSeenFor(ctx: MutationCtx, student: Doc<"profiles">, key: string): Promise<boolean> {
  if (!isSeenKey(key)) return false;
  const next = applySeen(await progressOf(ctx, student), key);
  if (!next) return false;
  await save(ctx, student._id, next);
  return true;
}

export const markSeen = mutation({
  args: { key: v.string() },
  handler: async (ctx, args) => {
    const student = await studentForModule(ctx);
    if (!student) throw new ConvexError("Le module n'est pas ouvert.");
    if (!(await markSeenFor(ctx, student, args.key))) throw new ConvexError("Cette cinématique n'est pas encore ouverte.");
    return null;
  },
});

/** Donner une pile à Bitou (sans pile, ou Bitou plein, rien ne change). */
export async function givePileFor(ctx: MutationCtx, student: Doc<"profiles">): Promise<void> {
  await save(ctx, student._id, givePileRule(await progressOf(ctx, student)));
}

export const givePile = mutation({
  args: {},
  handler: async (ctx) => {
    const student = await studentForModule(ctx);
    if (!student) throw new ConvexError("Le module n'est pas ouvert.");
    await givePileFor(ctx, student);
    return null;
  },
});

// ---------------------------------------------------------------------------
// Les adultes : résumé, placement
// ---------------------------------------------------------------------------

/** Le résumé d'une progression, pour un adulte : le pays, les boulons, les étoiles. */
function summarize(progress: CodingProgress) {
  const level = currentLevel(progress);
  const stars = Object.values(progress.lessons).reduce((sum, entry) => sum + entry.stars, 0);
  return {
    level: level.number,
    place: level.place,
    grade: level.grade,
    bolts: boltsCount(progress, level),
    boltsTotal: level.lessons.filter((lesson) => lesson.kind === "lesson").length,
    lessonsDone: Object.keys(progress.lessons).length,
    stars,
    bitouStage: bitouStage(progress),
    finished: progress.seen[guardianSeenKey(LEVELS[LEVELS.length - 1].number)] === true,
  };
}

/** Le résumé d'un élève, pour lui-même, son parent, son professeur ou l'école. */
export const studentSummary = query({
  args: { studentId: v.id("profiles") },
  handler: async (ctx, args) => {
    if (!(await callerMayReadStudent(ctx, args.studentId))) return null;
    const student = await ctx.db.get(args.studentId);
    if (!student || student.role !== "student") return null;
    const row = await progressRow(ctx, args.studentId);
    if (!row) return null;
    return summarize(withPlacement(storedProgress(row.progress), await placementLevel(ctx, student)));
  },
});

type PlacementLine = {
  studentId: Id<"profiles">;
  schoolId: Id<"schools">;
  name: string;
  class: string | null;
  /** Le pays posé par l'école, ou `null` (le pays de la classe s'applique). */
  level: number | null;
  /** Le pays qui s'applique vraiment : le placement, ou la classe. */
  effective: number;
  summary: ReturnType<typeof summarize> | null;
};

async function lineFor(ctx: QueryCtx, studentId: Id<"profiles">, schoolId: Id<"schools">): Promise<PlacementLine> {
  const student = await ctx.db.get(studentId);
  const row = await placementRow(ctx, studentId, schoolId);
  const progress = await progressRow(ctx, studentId);
  const effective = row?.level ?? placementForClass(student?.class);
  return {
    studentId,
    schoolId,
    name: student?.name ?? UNKNOWN_NAME,
    class: student?.class ?? null,
    level: row?.level ?? null,
    effective,
    summary: progress ? summarize(withPlacement(storedProgress(progress.progress), effective)) : null,
  };
}

/** Les élèves d'une école, leur placement et leur progression : pour l'admin et le directeur. */
export const listForSchool = query({
  args: { schoolId: v.id("schools") },
  handler: async (ctx, args) => {
    if (!(await callerAdministersSchool(ctx, args.schoolId))) return { students: [], truncated: false };
    const memberships = await ctx.db
      .query("schoolMemberships")
      .withIndex("by_school_status", (q) => q.eq("schoolId", args.schoolId).eq("status", "active"))
      .take(SCHOOL_STUDENTS_LIMIT);
    const students = await Promise.all(memberships.map((membership) => lineFor(ctx, membership.studentId, args.schoolId)));
    return {
      students: students.sort((a, b) => a.name.localeCompare(b.name)),
      truncated: memberships.length === SCHOOL_STUDENTS_LIMIT,
    };
  },
});

/** Les élèves du professeur appelant, leur placement et leur progression. */
export const listForTeacher = query({
  args: {},
  handler: async (ctx) => {
    const profile = await callerProfile(ctx);
    if (!profile || (profile.role !== "professeur" && profile.role !== "admin")) return { students: [] };
    const ids = await studentIdsTaughtBy(ctx, profile._id);
    const lines = await Promise.all(
      ids.map(async (studentId) => {
        const schoolId = await currentSchool(ctx, studentId);
        return schoolId ? await lineFor(ctx, studentId, schoolId) : null;
      }),
    );
    const students = lines.filter((line): line is PlacementLine => line !== null);
    return { students: students.sort((a, b) => a.name.localeCompare(b.name)) };
  },
});

/**
 * Placer un élève dans un pays (1 à 6), ou revenir au pays de sa classe
 * (`level: null`). Qui place : un `admin`, le `directeur` de l'école, le
 * professeur de l'élève (`arabic/placement.ts` pose la même question). Placer
 * ouvre des pays, ne valide aucune leçon.
 */
export const setPlacement = mutation({
  args: { schoolId: v.id("schools"), studentId: v.id("profiles"), level: v.union(v.number(), v.null()) },
  handler: async (ctx, args) => {
    const author = await callerMayPlace(ctx, args.studentId, args.schoolId);
    if (!author) throw new ConvexError("Rôle non autorisé");
    if ((await currentSchool(ctx, args.studentId)) !== args.schoolId) throw new ConvexError("Cet élève n'est pas inscrit dans cette école.");
    const row = await placementRow(ctx, args.studentId, args.schoolId);
    if (args.level === null) {
      if (row) await ctx.db.delete(row._id);
      return null;
    }
    if (!isPlacementLevel(args.level) || !levelByNumber(args.level)) throw new ConvexError("Pays inconnu.");
    const fields = { level: args.level, updatedBy: author._id, updatedAt: Date.now() };
    if (row) await ctx.db.patch(row._id, fields);
    else await ctx.db.insert("codingPlacement", { studentId: args.studentId, schoolId: args.schoolId, ...fields });
    return null;
  },
});
