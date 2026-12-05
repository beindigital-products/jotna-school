/**
 * CE QUE LES ACTIONS DE LA VOIX (`voice.ts`) NE PEUVENT PAS FAIRE ELLES-MÊMES :
 * lire l'appelant, compter la dépense, écrire une tentative jugée au serveur.
 * Toutes INTERNES : aucun client ne les atteint.
 */

import { v } from "convex/values";
import { internalMutation, internalQuery } from "../_generated/server";
import { dayKey } from "../aiGateway/quota";
import { englishAccessForProfile } from "./access";
import { assertUnlocked, insertAttempt } from "./lessons";
import { getLesson } from "./curriculum";

/** Transcriptions par enfant et par jour : une leçon en demande une douzaine. */
export const STT_DAILY_LIMIT = 80;

export const callerContext = internalQuery({
  args: { userId: v.string() },
  handler: async (ctx, args) => {
    const profile = await ctx.db
      .query("profiles")
      .withIndex("by_userId", (q) => q.eq("userId", args.userId))
      .unique();
    const access = await englishAccessForProfile(ctx, profile);
    if (!profile) return { enabled: false, profileId: null, isStudent: false };
    return { enabled: access.enabled, profileId: profile._id, isStudent: profile.role === "student" };
  },
});

export const consumeSttQuota = internalMutation({
  args: { studentId: v.id("profiles") },
  handler: async (ctx, args) => {
    const key = dayKey();
    const now = Date.now();
    const row = await ctx.db
      .query("englishVoiceUsage")
      .withIndex("by_student_day", (q) => q.eq("studentId", args.studentId).eq("dayKey", key))
      .unique();
    if (!row) {
      await ctx.db.insert("englishVoiceUsage", { studentId: args.studentId, dayKey: key, sttCalls: 1, ttsChars: 0, updatedAt: now });
      return { allowed: true, remaining: STT_DAILY_LIMIT - 1 };
    }
    if (row.sttCalls >= STT_DAILY_LIMIT) return { allowed: false, remaining: 0 };
    await ctx.db.patch(row._id, { sttCalls: row.sttCalls + 1, updatedAt: now });
    return { allowed: true, remaining: STT_DAILY_LIMIT - row.sttCalls - 1 };
  },
});

export const addTtsChars = internalMutation({
  args: { studentId: v.id("profiles"), chars: v.number() },
  handler: async (ctx, args) => {
    const key = dayKey();
    const now = Date.now();
    const row = await ctx.db
      .query("englishVoiceUsage")
      .withIndex("by_student_day", (q) => q.eq("studentId", args.studentId).eq("dayKey", key))
      .unique();
    if (!row) {
      await ctx.db.insert("englishVoiceUsage", { studentId: args.studentId, dayKey: key, sttCalls: 0, ttsChars: args.chars, updatedAt: now });
      return null;
    }
    await ctx.db.patch(row._id, { ttsChars: row.ttsChars + args.chars, updatedAt: now });
    return null;
  },
});

/**
 * La leçon est-elle ouverte à cet élève ? Posée AVANT de prendre un jeton de
 * transcription : une leçon fermée ne coûte ni quota ni appel au fournisseur.
 */
export const lessonOpen = internalQuery({
  args: { studentId: v.id("profiles"), lessonKey: v.string() },
  handler: async (ctx, args) => {
    const student = await ctx.db.get(args.studentId);
    const lesson = getLesson(args.lessonKey);
    if (!student || !lesson) return false;
    try {
      await assertUnlocked(ctx, student, lesson);
      return true;
    } catch {
      return false;
    }
  },
});

/** Une tentative de parole, jugée au serveur après transcription. */
export const recordServerAttempt = internalMutation({
  args: {
    studentId: v.id("profiles"),
    lessonKey: v.string(),
    activity: v.union(v.literal("hello"), v.literal("repeat"), v.literal("answer"), v.literal("spell")),
    itemKey: v.string(),
    score: v.number(),
    verdict: v.union(v.literal("ok"), v.literal("close"), v.literal("retry")),
  },
  handler: async (ctx, args) => {
    const student = await ctx.db.get(args.studentId);
    const lesson = getLesson(args.lessonKey);
    if (!student || !lesson) return null;
    await assertUnlocked(ctx, student, lesson);
    await insertAttempt(ctx, args.studentId, {
      lessonKey: args.lessonKey,
      activity: args.activity,
      itemKey: args.itemKey,
      // « Presque » compte pour avancer ; la note garde la nuance (étoiles).
      correct: args.verdict !== "retry",
      score: args.score,
      verdict: args.verdict,
      source: "server",
    });
    return null;
  },
});
