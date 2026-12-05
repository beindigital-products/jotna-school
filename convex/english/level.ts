/**
 * CHOISIR LE NIVEAU D'ANGLAIS D'UN ENFANT — par niveau, pas seulement par classe.
 *
 * La règle (qui, et ce que ça ouvre) est dans `levels.ts`, pure et testée. Ce
 * fichier lit les liens en base (tutelle, classe, direction) et applique la
 * règle. L'élève ne choisit jamais son propre niveau.
 */

import { ConvexError, v } from "convex/values";
import { mutation, query, type MutationCtx, type QueryCtx } from "../_generated/server";
import type { Doc, Id } from "../_generated/dataModel";
import { callerProfileOrNull } from "../classroomHelpers";
import { englishLevelValidator } from "./levelValidator";
import {
  ENGLISH_LEVELS,
  LEVEL_INFO,
  effectiveLevel,
  isEnglishLevel,
  levelForClass,
  mayChooseLevel,
  type EnglishLevel,
} from "./levels";

/** Le niveau choisi par un adulte, ou `null` (la classe décide alors). */
export async function chosenLevelFor(
  ctx: QueryCtx | MutationCtx,
  studentId: Id<"profiles">,
): Promise<{ level: EnglishLevel; setByRole: string; updatedAt: number } | null> {
  const row = await ctx.db
    .query("englishLevels")
    .withIndex("by_student", (q) => q.eq("studentId", studentId))
    .unique();
  if (!row || !isEnglishLevel(row.level)) return null;
  return { level: row.level, setByRole: row.setByRole, updatedAt: row.updatedAt };
}

/** Les liens entre cet adulte et cet élève, lus en base. */
async function linksBetween(
  ctx: QueryCtx | MutationCtx,
  caller: Doc<"profiles">,
  studentId: Id<"profiles">,
): Promise<{ isGuardian: boolean; teachesStudent: boolean; directsSchool: boolean }> {
  const guardians = await ctx.db
    .query("studentGuardians")
    .withIndex("by_studentId", (q) => q.eq("studentId", studentId))
    .take(50);
  const isGuardian = guardians.some((link) => link.guardianId === caller._id);

  let teachesStudent = false;
  let directsSchool = false;
  if (caller.role === "professeur" || caller.role === "directeur") {
    const memberships = await ctx.db
      .query("schoolMemberships")
      .withIndex("by_student_status", (q) => q.eq("studentId", studentId).eq("status", "active"))
      .take(4);
    const staffRows =
      caller.role === "directeur"
        ? await ctx.db
            .query("schoolStaff")
            .withIndex("by_profile", (q) => q.eq("profileId", caller._id))
            .take(20)
        : [];
    for (const membership of memberships) {
      const schoolClass = await ctx.db.get(membership.schoolClassId);
      if (schoolClass?.teacherId === caller._id) teachesStudent = true;
      if (
        staffRows.some(
          (row) => row.status === "active" && row.staffRole === "directeur" && row.schoolId === membership.schoolId,
        )
      ) {
        directsSchool = true;
      }
    }
  }
  return { isGuardian, teachesStudent, directsSchool };
}

async function guard(
  ctx: QueryCtx | MutationCtx,
  studentId: Id<"profiles">,
): Promise<{ caller: Doc<"profiles">; student: Doc<"profiles"> } | null> {
  const caller = await callerProfileOrNull(ctx);
  if (!caller) return null;
  const student = await ctx.db.get(studentId);
  if (!student || student.role !== "student") return null;
  const links = await linksBetween(ctx, caller, studentId);
  if (!mayChooseLevel({ role: caller.role, ...links })) return null;
  return { caller, student };
}

/**
 * Le niveau d'un enfant, pour l'adulte qui peut le choisir. `null` si l'appelant
 * n'a aucun droit sur cet enfant (rien ne fuit : ni nom, ni classe).
 */
export const forStudent = query({
  args: { studentId: v.id("profiles") },
  handler: async (ctx, args) => {
    const allowed = await guard(ctx, args.studentId);
    if (!allowed) return null;
    const chosen = await chosenLevelFor(ctx, args.studentId);
    const klass = allowed.student.class ?? null;
    return {
      studentName: allowed.student.name,
      klass,
      chosen: chosen?.level ?? null,
      chosenByRole: chosen?.setByRole ?? null,
      fromClass: levelForClass(klass),
      effective: effectiveLevel({ chosen: chosen?.level ?? null, klass }),
      levels: ENGLISH_LEVELS.map((level) => LEVEL_INFO[level]),
    };
  },
});

/**
 * Pose le niveau, ou le retire (`null` : la classe décide de nouveau).
 * Ne valide aucune leçon : le niveau ouvre le chemin, il ne remplit rien.
 */
export const setLevel = mutation({
  args: { studentId: v.id("profiles"), level: v.union(englishLevelValidator, v.null()) },
  handler: async (ctx, args) => {
    const allowed = await guard(ctx, args.studentId);
    if (!allowed) throw new ConvexError("Vous ne pouvez pas choisir le niveau de cet enfant.");

    const existing = await ctx.db
      .query("englishLevels")
      .withIndex("by_student", (q) => q.eq("studentId", args.studentId))
      .unique();

    if (args.level === null) {
      if (existing) await ctx.db.delete(existing._id);
      return null;
    }

    const row = {
      studentId: args.studentId,
      level: args.level,
      setBy: allowed.caller._id,
      setByRole: allowed.caller.role,
      updatedAt: Date.now(),
    };
    if (existing) await ctx.db.patch(existing._id, row);
    else await ctx.db.insert("englishLevels", row);
    return null;
  },
});
