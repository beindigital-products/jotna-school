/**
 * LE NIVEAU DE ROBOTIQUE D'UN ENFANT (1 à 6), choisi par l'adulte qui gère son
 * compte. Le parcours et ses textes : `lib/robotics/levels.ts`.
 *
 * Qui choisit (`mayChooseLevel`) : l'enfant inscrit dans une école, l'école
 * (directeur, professeur de l'enfant, admin) ; l'enfant sans école, sa famille
 * (parent, tuteur ou professeur rattaché). Sans choix, le niveau 1 : la classe ne
 * fait que conseiller, un enfant de CM2 qui découvre la robotique commence au début.
 *
 * Une ligne par enfant, qui le suit s'il change d'école : c'est son niveau à lui.
 * Choisir un niveau ouvre ses missions sans en valider aucune.
 */

import { ConvexError, v } from "convex/values";
import { mutation, query, type MutationCtx, type QueryCtx } from "../_generated/server";
import type { Doc, Id } from "../_generated/dataModel";
import { callerMayReadStudent, callerProfile, studentIdsTaughtBy } from "../access";
import { callerAdministersSchool } from "../modules";
import { callerMayPlace } from "../arabic/placement";
import { starsOf } from "./progress";
import { DEFAULT_LEVEL, effectiveLevel, isLevelNumber, levelByNumber, mayChooseLevel, type LevelManager } from "../../lib/robotics/levels";

const SCHOOL_STUDENTS_LIMIT = 400;
const UNKNOWN_NAME = "Élève";

async function currentSchool(ctx: QueryCtx | MutationCtx, studentId: Id<"profiles">): Promise<Id<"schools"> | null> {
  const membership = await ctx.db
    .query("schoolMemberships")
    .withIndex("by_student_status", (q) => q.eq("studentId", studentId).eq("status", "active"))
    .first();
  return membership?.schoolId ?? null;
}

async function placementRow(ctx: QueryCtx | MutationCtx, studentId: Id<"profiles">) {
  return await ctx.db
    .query("roboticsPlacement")
    .withIndex("by_student", (q) => q.eq("studentId", studentId))
    .unique();
}

/** L'adulte appelant peut-il choisir le niveau de cet enfant ? Renvoie son profil, ou `null`. */
async function callerMayChoose(
  ctx: QueryCtx | MutationCtx,
  student: Doc<"profiles">,
): Promise<{ author: Doc<"profiles"> | null; manager: LevelManager; schoolId: Id<"schools"> | null }> {
  const schoolId = await currentSchool(ctx, student._id);
  const manager: LevelManager = schoolId ? "ecole" : "famille";
  const profile = await callerProfile(ctx);
  if (!profile) return { author: null, manager, schoolId };

  let staffOfSchool = false;
  let teachesStudent = false;
  let isGuardian = false;
  if (schoolId && (profile.role === "directeur" || profile.role === "professeur")) {
    // La règle de l'école est celle du placement en arabe et au code.
    const placer = await callerMayPlace(ctx, student._id, schoolId);
    staffOfSchool = placer !== null && profile.role === "directeur";
    teachesStudent = placer !== null && profile.role === "professeur";
  }
  if (!schoolId && (profile.role === "parent" || profile.role === "professeur")) {
    const links = await ctx.db
      .query("studentGuardians")
      .withIndex("by_studentId", (q) => q.eq("studentId", student._id))
      .take(20);
    isGuardian = links.some((link) => link.guardianId === profile._id);
  }
  const allowed = mayChooseLevel({ role: profile.role, manager, isGuardian, staffOfSchool, teachesStudent });
  return { author: allowed ? profile : null, manager, schoolId };
}

/** Le niveau de l'enfant connecté : celui qu'un adulte a choisi, sinon le niveau 1. */
export const myLevel = query({
  args: {},
  handler: async (ctx) => {
    const profile = await callerProfile(ctx);
    if (!profile || profile.role !== "student") return null;
    const row = await placementRow(ctx, profile._id);
    const floor = row?.level ?? DEFAULT_LEVEL;
    // Le choix de l'adulte est un plancher ; réussir les défis fait monter (`effectiveLevel`).
    const level = effectiveLevel(floor, await starsOf(ctx, profile._id));
    return { studentId: profile._id, level, floor, chosen: row !== null };
  },
});

/** Le niveau d'un enfant vu par un adulte qui le suit, et s'il peut le changer. */
export const forStudent = query({
  args: { studentId: v.id("profiles") },
  handler: async (ctx, args) => {
    if (!(await callerMayReadStudent(ctx, args.studentId))) return null;
    const student = await ctx.db.get(args.studentId);
    if (!student || student.role !== "student") return null;
    const row = await placementRow(ctx, student._id);
    const { author, manager } = await callerMayChoose(ctx, student);
    return {
      studentId: student._id,
      name: student.name,
      class: student.class ?? null,
      level: row?.level ?? DEFAULT_LEVEL,
      chosen: row !== null,
      manager,
      canChoose: author !== null,
      updatedAt: row?.updatedAt ?? null,
    };
  },
});

type RosterLine = { studentId: Id<"profiles">; name: string; class: string | null; level: number; chosen: boolean };

async function lineFor(ctx: QueryCtx, studentId: Id<"profiles">): Promise<RosterLine> {
  const student = await ctx.db.get(studentId);
  const row = await placementRow(ctx, studentId);
  return {
    studentId,
    name: student?.name ?? UNKNOWN_NAME,
    class: student?.class ?? null,
    level: row?.level ?? DEFAULT_LEVEL,
    chosen: row !== null,
  };
}

/** Les élèves d'une école et leur niveau de robotique : pour l'admin et le directeur. */
export const listForSchool = query({
  args: { schoolId: v.id("schools") },
  handler: async (ctx, args) => {
    if (!(await callerAdministersSchool(ctx, args.schoolId))) return { students: [], truncated: false };
    const memberships = await ctx.db
      .query("schoolMemberships")
      .withIndex("by_school_status", (q) => q.eq("schoolId", args.schoolId).eq("status", "active"))
      .take(SCHOOL_STUDENTS_LIMIT);
    const students = await Promise.all(memberships.map((membership) => lineFor(ctx, membership.studentId)));
    return {
      students: students.sort((a, b) => a.name.localeCompare(b.name)),
      truncated: memberships.length === SCHOOL_STUDENTS_LIMIT,
    };
  },
});

/** Les élèves du professeur appelant et leur niveau de robotique. */
export const listForTeacher = query({
  args: {},
  handler: async (ctx) => {
    const profile = await callerProfile(ctx);
    if (!profile || (profile.role !== "professeur" && profile.role !== "admin")) return { students: [] };
    const ids = await studentIdsTaughtBy(ctx, profile._id);
    const students = await Promise.all(ids.map((studentId) => lineFor(ctx, studentId)));
    return { students: students.sort((a, b) => a.name.localeCompare(b.name)) };
  },
});

/** Choisir le niveau d'un enfant (1 à 6), ou revenir au niveau 1 par défaut (`level: null`). */
export const setLevel = mutation({
  args: { studentId: v.id("profiles"), level: v.union(v.number(), v.null()) },
  handler: async (ctx, args) => {
    const student = await ctx.db.get(args.studentId);
    if (!student || student.role !== "student") throw new ConvexError("Élève introuvable.");
    const { author, manager, schoolId } = await callerMayChoose(ctx, student);
    if (!author) {
      throw new ConvexError(
        manager === "ecole"
          ? "Cet enfant est inscrit dans une école : c'est l'école qui choisit son niveau de robotique."
          : "Seule la famille de cet enfant peut choisir son niveau de robotique.",
      );
    }
    const row = await placementRow(ctx, student._id);
    if (args.level === null) {
      if (row) await ctx.db.delete(row._id);
      return null;
    }
    if (!isLevelNumber(args.level)) throw new ConvexError("Niveau inconnu.");
    if (!levelByNumber(args.level)?.available) throw new ConvexError("Ce niveau arrive bientôt.");
    const fields = {
      level: args.level,
      schoolId: schoolId ?? undefined,
      updatedBy: author._id,
      updatedAt: Date.now(),
    };
    if (row) await ctx.db.patch(row._id, fields);
    else await ctx.db.insert("roboticsPlacement", { studentId: student._id, ...fields });
    return null;
  },
});
