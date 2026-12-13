import { v } from "convex/values";
import { query, type QueryCtx } from "./_generated/server";
import type { Doc, Id } from "./_generated/dataModel";
import { callerMayReadStudent } from "./access";
import {
  CLASS_STUDENTS_LIMIT,
  callerProfileOrNull,
  canManageClass,
} from "./classroomHelpers";
import { isHiddenClass } from "./curriculum";
import {
  buildNotebookSubject,
  classTopicCoverage,
  competenceStatus,
  type ClassStudentSignal,
  type CompetenceStatus,
  type NotebookSubject,
  type TopicProgressLike,
} from "./notebookRules";
import { weekStart } from "./weeklyRules";

/**
 * LE CARNET DE COMPÉTENCES d'un enfant (parent, professeur) et LE TABLEAU DE
 * LA CLASSE (professeur, direction).
 *
 * Les états viennent de `notebookRules.competenceStatus`, pur et testé ; ce
 * fichier lit et assemble. Les deux requêtes ne lèvent jamais : `null` pour
 * un appelant sans lien avec l'enfant ou la classe.
 */

/** Les matières qui ont au moins une thématique à ce niveau, dans l'ordre. */
async function subjectsWithTopics(
  ctx: QueryCtx,
  klass: Doc<"profiles">["class"],
): Promise<{ subject: Doc<"subjects">; topics: Doc<"topics">[] }[]> {
  if (!klass || isHiddenClass(klass)) return [];
  const subjects = (await ctx.db.query("subjects").take(50)).sort(
    (a, b) => a.order - b.order,
  );
  const result = [];
  for (const subject of subjects) {
    const topics = await ctx.db
      .query("topics")
      .withIndex("by_subjectId_class", (q) =>
        q.eq("subjectId", subject._id).eq("class", klass),
      )
      .take(200);
    if (topics.length === 0) continue;
    result.push({ subject, topics: topics.sort((a, b) => a.order - b.order) });
  }
  return result;
}

async function progressMap(
  ctx: QueryCtx,
  studentId: Id<"profiles">,
  limit: number,
): Promise<Map<string, TopicProgressLike>> {
  const rows = await ctx.db
    .query("studentTopicProgress")
    .withIndex("by_studentId", (q) => q.eq("studentId", studentId))
    .take(limit);
  return new Map(rows.map((r) => [r.topicId as string, r] as const));
}

export const childNotebook = query({
  args: { studentId: v.id("profiles") },
  handler: async (ctx, args) => {
    if (!(await callerMayReadStudent(ctx, args.studentId))) return null;
    const student = await ctx.db.get(args.studentId);
    if (!student || student.role !== "student") return null;

    const progress = await progressMap(ctx, student._id, 500);
    const subjects: NotebookSubject[] = (await subjectsWithTopics(ctx, student.class)).map(
      ({ subject, topics }) => buildNotebookSubject(subject, topics, progress),
    );

    // Les langues hors matières : le nombre de leçons finies suffit au carnet.
    const english = await ctx.db
      .query("englishLessonProgress")
      .withIndex("by_student", (q) => q.eq("studentId", student._id))
      .take(300);
    const arabic = await ctx.db
      .query("arabicLessonProgress")
      .withIndex("by_student", (q) => q.eq("studentId", student._id))
      .take(300);

    return {
      class: student.class ?? null,
      subjects,
      englishLessonsDone: english.filter((l) => l.status === "completed").length,
      arabicLessonsDone: arabic.filter((l) => l.status === "completed").length,
    };
  },
});

/**
 * Le tableau de la classe : qui a joué cette semaine, qui bute, et où en est
 * le groupe sur chaque thématique du niveau.
 *
 * Lectures bornées par élève (60 au plus par classe) pour tenir dans les
 * limites d'une requête : soixante réponses de matière, trente d'anglais et
 * trente d'arabe pour la semaine — assez pour dire « a joué » et « juste ou
 * pas », sans tout relire.
 */
export const classBoard = query({
  args: { schoolClassId: v.id("schoolClasses") },
  handler: async (ctx, args) => {
    const profile = await callerProfileOrNull(ctx);
    if (!profile) return null;
    const schoolClass = await ctx.db.get(args.schoolClassId);
    if (!schoolClass || !(await canManageClass(ctx, profile, schoolClass))) {
      return null;
    }

    const now = Date.now();
    const since = weekStart(now);
    const subjects = await subjectsWithTopics(ctx, schoolClass.class);
    const memberships = await ctx.db
      .query("schoolMemberships")
      .withIndex("by_class_status", (q) =>
        q.eq("schoolClassId", schoolClass._id).eq("status", "active"),
      )
      .take(CLASS_STUDENTS_LIMIT);

    const statusByStudent = new Map<string, Map<string, CompetenceStatus>>();
    const signals: ClassStudentSignal[] = [];
    const topicNames = new Map<string, string>();
    for (const { topics } of subjects) {
      for (const t of topics) topicNames.set(t._id, t.name);
    }

    for (const m of memberships) {
      const student = await ctx.db.get(m.studentId);
      if (!student) continue;

      const days = new Set<string>();
      let answers = 0;
      let correct = 0;
      const count = (at: number, ok: boolean) => {
        days.add(new Date(at).toISOString().slice(0, 10));
        answers++;
        if (ok) correct++;
      };

      let read = 0;
      for await (const row of ctx.db
        .query("attempts")
        .withIndex("by_studentId", (q) => q.eq("studentId", student._id))
        .order("desc")) {
        if (row.submittedAt < since || ++read > 60) break;
        if (row.attemptNumber > 0) count(row.submittedAt, row.isCorrect);
      }
      for (const row of await ctx.db
        .query("englishAttempts")
        .withIndex("by_student_at", (q) => q.eq("studentId", student._id).gte("at", since))
        .take(30)) {
        count(row.at, row.correct);
      }
      for (const row of await ctx.db
        .query("arabicAttempts")
        .withIndex("by_student_at", (q) => q.eq("studentId", student._id).gte("at", since))
        .take(30)) {
        count(row.at, row.correct);
      }

      const progress = await progressMap(ctx, student._id, 80);
      const statuses = new Map<string, CompetenceStatus>();
      const struggling: string[] = [];
      let acquired = 0;
      for (const [topicId, row] of progress) {
        if (!topicNames.has(topicId)) continue;
        const status = competenceStatus(row);
        statuses.set(topicId, status);
        if (status === "acquired") acquired++;
        if (status === "struggling") struggling.push(topicNames.get(topicId) as string);
      }
      statusByStudent.set(student._id, statuses);

      signals.push({
        studentId: student._id,
        name: student.name,
        activeDays: days.size,
        answers,
        correctRate: answers > 0 ? correct / answers : null,
        acquired,
        struggling,
      });
    }
    signals.sort((a, b) => a.name.localeCompare(b.name, "fr"));

    return {
      class: schoolClass.class,
      label: schoolClass.label,
      topicCount: topicNames.size,
      students: signals,
      subjects: subjects.map(({ subject, topics }) => ({
        subjectId: subject._id,
        name: subject.name,
        color: subject.color,
        coverage: classTopicCoverage(topics, statusByStudent),
      })),
    };
  },
});
