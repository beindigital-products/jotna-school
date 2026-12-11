import { ConvexError, v } from "convex/values";
import { getAuthUserId } from "@convex-dev/auth/server";
import { mutation, query, type QueryCtx } from "./_generated/server";
import type { Doc, Id } from "./_generated/dataModel";
import { callerProfileOrNull } from "./classroomHelpers";
import { creditCauris } from "./economy";
import {
  FAMILY_CHALLENGE_CAURIS,
  THEME_LABELS,
  familyWeekKey,
  pickFamilyChallenge,
} from "../lib/family-challenges";

/**
 * LE DÉFI FAMILLE (`lib/family-challenges.ts`) : le parent le lit et le coche,
 * l'enfant le voit au camp.
 *
 * Seul un adulte LIÉ COMME PARENT OU TUTEUR coche « Fait ensemble » : c'est un
 * défi fait à la maison, pas en classe, et le professeur n'y était pas.
 * Cocher verse les cauris une fois par semaine (`creditCauris`, clé
 * `family-<semaine>`) : cocher deux fois ne paie pas deux fois.
 */

async function isFamilyOf(
  ctx: QueryCtx,
  guardianId: Id<"profiles">,
  studentId: Id<"profiles">,
): Promise<boolean> {
  const links = await ctx.db
    .query("studentGuardians")
    .withIndex("by_studentId", (q) => q.eq("studentId", studentId))
    .take(20);
  return links.some((l) => l.guardianId === guardianId && l.relation !== "professeur");
}

async function challengeView(ctx: QueryCtx, student: Doc<"profiles">, now: number) {
  const weekKey = familyWeekKey(now);
  const challenge = pickFamilyChallenge(student._id, student.class, weekKey);
  const done = await ctx.db
    .query("familyChallengeDone")
    .withIndex("by_student_week", (q) => q.eq("studentId", student._id).eq("weekKey", weekKey))
    .first();
  return {
    weekKey,
    key: challenge.key,
    title: challenge.title,
    howTo: challenge.howTo,
    kidLine: challenge.kidLine,
    minutes: challenge.minutes,
    theme: THEME_LABELS[challenge.theme],
    reward: FAMILY_CHALLENGE_CAURIS,
    doneAt: done?.doneAt ?? null,
  };
}

/** Pour le parent : le défi de la semaine d'un de ses enfants. */
export const forChild = query({
  args: { studentId: v.id("profiles") },
  handler: async (ctx, args) => {
    const profile = await callerProfileOrNull(ctx);
    if (!profile) return null;
    if (!(await isFamilyOf(ctx, profile._id, args.studentId))) return null;
    const student = await ctx.db.get(args.studentId);
    if (!student || student.role !== "student") return null;
    return await challengeView(ctx, student, Date.now());
  },
});

/** Pour l'enfant, au camp. */
export const mine = query({
  args: {},
  handler: async (ctx) => {
    const userId = await getAuthUserId(ctx);
    if (!userId) return null;
    const profile = await ctx.db
      .query("profiles")
      .withIndex("by_userId", (q) => q.eq("userId", userId as string))
      .unique();
    if (!profile || profile.role !== "student") return null;
    // Un enfant sans famille liée n'a personne pour cocher : pas de défi.
    const links = await ctx.db
      .query("studentGuardians")
      .withIndex("by_studentId", (q) => q.eq("studentId", profile._id))
      .take(20);
    if (!links.some((l) => l.relation !== "professeur")) return null;
    return await challengeView(ctx, profile, Date.now());
  },
});

/** « Fait ensemble » : le parent coche le défi de la semaine. */
export const markDone = mutation({
  args: { studentId: v.id("profiles") },
  handler: async (ctx, args) => {
    const profile = await callerProfileOrNull(ctx);
    if (!profile) throw new ConvexError("Non authentifié");
    if (!(await isFamilyOf(ctx, profile._id, args.studentId))) {
      throw new ConvexError("Seul un parent de l'enfant peut cocher son défi famille.");
    }
    const student = await ctx.db.get(args.studentId);
    if (!student || student.role !== "student") throw new ConvexError("Élève introuvable");

    const now = Date.now();
    const weekKey = familyWeekKey(now);
    const existing = await ctx.db
      .query("familyChallengeDone")
      .withIndex("by_student_week", (q) => q.eq("studentId", student._id).eq("weekKey", weekKey))
      .first();
    if (existing) return { already: true, cauris: 0 };

    const challenge = pickFamilyChallenge(student._id, student.class, weekKey);
    await ctx.db.insert("familyChallengeDone", {
      studentId: student._id,
      weekKey,
      challengeKey: challenge.key,
      doneBy: profile._id,
      doneAt: now,
    });
    const cauris = await creditCauris(ctx, student._id, {
      refKey: `family-${weekKey}`,
      target: FAMILY_CHALLENGE_CAURIS,
      reason: "family",
      at: now,
    });
    return { already: false, cauris };
  },
});
