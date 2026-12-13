import { v } from "convex/values";
import { internalQuery, query, type QueryCtx } from "./_generated/server";
import type { Id } from "./_generated/dataModel";
import { callerMayReadStudent } from "./access";
import {
  DAY_MS,
  WEEK_DAYS,
  buildWeeklySummary,
  weekStart,
  type WeeklyAnswer,
  type WeeklySummary,
} from "./weeklyRules";

/**
 * LA SEMAINE D'UN ENFANT, pour ses parents (et son professeur).
 *
 * Tout le calcul est dans `weeklyRules.buildWeeklySummary`, pur et testé ; ce
 * fichier lit les lignes des sept derniers jours et les lui passe.
 *
 * Bornes de lecture : chaque table est lue par un index qui commence par
 * l'élève, et coupée à un plafond. Un enfant qui répond à plus de 1 500
 * questions de matière en une semaine verrait les plus anciennes ignorées :
 * le résumé reste juste dans son esprit (il a beaucoup joué), et la requête
 * reste bornée.
 */

const MAX_ROWS = 1500;

export async function loadWeek(
  ctx: QueryCtx,
  studentId: Id<"profiles">,
  now: number,
  childName: string,
): Promise<WeeklySummary> {
  const since = weekStart(now);
  const answers: WeeklyAnswer[] = [];

  // Matières de l'école : `attempts` n'a pas d'index par date, mais son index
  // par élève est rangé par date de création ; on le lit à rebours et on
  // s'arrête à la première ligne trop ancienne.
  let read = 0;
  for await (const row of ctx.db
    .query("attempts")
    .withIndex("by_studentId", (q) => q.eq("studentId", studentId))
    .order("desc")) {
    if (row.submittedAt < since || ++read > MAX_ROWS) break;
    // Une ligne d'indice (`attemptNumber: 0`) n'est pas une réponse.
    if (row.attemptNumber <= 0) continue;
    answers.push({
      module: "school",
      at: row.submittedAt,
      correct: row.isCorrect,
      timeSpentMs: row.timeSpentMs,
    });
  }

  const english = await ctx.db
    .query("englishAttempts")
    .withIndex("by_student_at", (q) => q.eq("studentId", studentId).gte("at", since))
    .take(MAX_ROWS);
  for (const row of english) {
    answers.push({ module: "english", at: row.at, correct: row.correct });
  }

  const arabic = await ctx.db
    .query("arabicAttempts")
    .withIndex("by_student_at", (q) => q.eq("studentId", studentId).gte("at", since))
    .take(MAX_ROWS);
  for (const row of arabic) {
    answers.push({ module: "arabic", at: row.at, correct: row.correct });
  }

  const coding = await ctx.db
    .query("codingProgress")
    .withIndex("by_student", (q) => q.eq("studentId", studentId))
    .first();

  const topicsCompleted: { name: string; at: number }[] = [];
  const progress = await ctx.db
    .query("studentTopicProgress")
    .withIndex("by_studentId", (q) => q.eq("studentId", studentId))
    .take(300);
  for (const row of progress) {
    if (row.completedAt == null || row.completedAt < since) continue;
    const topic = await ctx.db.get(row.topicId);
    topicsCompleted.push({ name: topic?.name ?? "Une thématique", at: row.completedAt });
  }

  const badges: { name: string; at: number }[] = [];
  const earned = await ctx.db
    .query("earnedBadges")
    .withIndex("by_studentId", (q) => q.eq("studentId", studentId))
    .take(300);
  for (const row of earned) {
    if (row.earnedAt < since) continue;
    const badge = await ctx.db.get(row.badgeId);
    if (badge) badges.push({ name: badge.name, at: row.earnedAt });
  }

  const lessonsCompleted: { at: number }[] = [];
  for (const row of await ctx.db
    .query("englishLessonProgress")
    .withIndex("by_student", (q) => q.eq("studentId", studentId))
    .take(300)) {
    if (row.completedAt != null && row.completedAt >= since) {
      lessonsCompleted.push({ at: row.completedAt });
    }
  }
  for (const row of await ctx.db
    .query("arabicLessonProgress")
    .withIndex("by_student", (q) => q.eq("studentId", studentId))
    .take(300)) {
    if (row.completedAt != null && row.completedAt >= since) {
      lessonsCompleted.push({ at: row.completedAt });
    }
  }

  return buildWeeklySummary(
    {
      now,
      answers,
      codingLastLessonAt: coding?.lastLessonAt ?? null,
      topicsCompleted,
      badges,
      lessonsCompleted,
    },
    childName,
  );
}

/**
 * La semaine d'un enfant. Même garde que les bilans (`callerMayReadStudent`) :
 * un tuteur lié, son professeur, l'enfant lui-même ou un administrateur.
 * Une requête ne lève jamais : `null` pour tout autre appelant.
 */
export const childWeek = query({
  args: { studentId: v.id("profiles") },
  handler: async (ctx, args) => {
    if (!(await callerMayReadStudent(ctx, args.studentId))) return null;
    const student = await ctx.db.get(args.studentId);
    if (!student || student.role !== "student") return null;
    return await loadWeek(ctx, args.studentId, Date.now(), student.name);
  },
});

/**
 * Pour le courriel du dimanche (`weeklyEmail.ts`) : les enfants d'un parent,
 * leur semaine, et s'ils avaient joué la semaine d'avant.
 */
export const parentDigest = internalQuery({
  args: { parentId: v.id("profiles"), now: v.number() },
  handler: async (ctx, args) => {
    const parent = await ctx.db.get(args.parentId);
    if (!parent || parent.role !== "parent") return null;
    const user = await ctx.db.get(parent.userId as Id<"users">);
    const email = (user as { email?: string } | null)?.email ?? null;

    const links = await ctx.db
      .query("studentGuardians")
      .withIndex("by_guardianId", (q) => q.eq("guardianId", args.parentId))
      .take(20);
    const children = [];
    for (const link of links) {
      if (link.relation === "professeur") continue;
      const child = await ctx.db.get(link.studentId);
      if (!child || child.role !== "student") continue;
      const week = await loadWeek(ctx, child._id, args.now, child.name);
      const previous = await loadWeek(
        ctx,
        child._id,
        args.now - WEEK_DAYS * DAY_MS,
        child.name,
      );
      children.push({
        name: child.name,
        week,
        lastWeekActive: previous.activeDays > 0,
      });
    }
    return {
      parentName: parent.name,
      preferences: parent.preferences ?? null,
      email,
      children,
    };
  },
});

/** Une page de parents, pour le courriel du dimanche. */
export const parentPage = internalQuery({
  args: { cursor: v.union(v.string(), v.null()) },
  handler: async (ctx, args) => {
    const page = await ctx.db
      .query("profiles")
      .withIndex("by_role", (q) => q.eq("role", "parent"))
      .paginate({ numItems: 50, cursor: args.cursor });
    return {
      parentIds: page.page.map((p) => p._id),
      continueCursor: page.continueCursor,
      isDone: page.isDone,
    };
  },
});
