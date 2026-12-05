/**
 * LE PARCOURS D'UN ÉLÈVE DANS LE MODULE « ANGLAIS ».
 *
 * Aucun contenu ne passe ici : le programme est du code (`curriculum.ts`),
 * déjà dans le paquet de l'écran. La base garde la PROGRESSION : leçons
 * finies, tentatives, mots à revoir.
 *
 * LES GARDES : identité, accès (`access.ts`), puis, pour écrire, le rôle
 * « student » et une leçon OUVERTE (`progressRules.isLessonUnlocked`, la même
 * règle que l'écran). Une requête ne lève jamais ; une mutation lève une
 * `ConvexError` avec une phrase que l'écran peut afficher.
 */

import { ConvexError, v } from "convex/values";
import { mutation, query, type MutationCtx, type QueryCtx } from "../_generated/server";
import type { Doc, Id } from "../_generated/dataModel";
import { callerProfile } from "../access";
import { creditCauris } from "../economy";
import { DAILY_PALIER_CAP, caurisForPalier } from "../economyRules";
import { lessonScore, starsFor } from "../arabic/progressRules";
import { englishAccessForProfile } from "./access";
import { chosenLevelFor } from "./level";
import { effectiveLevel, stageOfLevel, type EnglishLevel } from "./levels";
import { LESSON_ORDER, firstIndexOfStage, getLesson, lessonItem, type EnglishLesson } from "./curriculum";
import { isLessonUnlocked, nextReview } from "./progressRules";

/** 165 leçons : 200 laisse de la marge sans lecture sans fin. */
const PROGRESS_LIMIT = 200;
/** Une leçon compte au plus une soixantaine de tentatives. */
const ATTEMPTS_LIMIT = 400;
/** Le dictionnaire compte quelque 300 mots. */
const WORDS_LIMIT = 400;

export const activityValidator = v.union(
  v.literal("hello"),
  v.literal("listen"),
  v.literal("balloon"),
  v.literal("repeat"),
  v.literal("answer"),
  v.literal("spell"),
  v.literal("tap"),
  v.literal("pioSays"),
  v.literal("challenge"),
);

export type Activity =
  | "hello" | "listen" | "balloon" | "repeat" | "answer" | "spell" | "tap" | "pioSays" | "challenge";

/** Le niveau et le plancher d'un élève : ce que le chemin lui ouvre. */
export async function levelAndFloor(
  ctx: QueryCtx | MutationCtx,
  student: Doc<"profiles">,
): Promise<{ level: EnglishLevel; chosen: boolean; floor: number }> {
  const chosen = await chosenLevelFor(ctx, student._id);
  const level = effectiveLevel({ chosen: chosen?.level ?? null, klass: student.class });
  return { level, chosen: chosen !== null, floor: firstIndexOfStage(stageOfLevel(level)) };
}

async function completedKeys(ctx: QueryCtx | MutationCtx, studentId: Id<"profiles">): Promise<Set<string>> {
  const rows = await ctx.db
    .query("englishLessonProgress")
    .withIndex("by_student", (q) => q.eq("studentId", studentId))
    .take(PROGRESS_LIMIT);
  return new Set(rows.filter((row) => row.status === "completed").map((row) => row.lessonKey));
}

/** L'élève de la session s'il peut écrire dans le module, sinon `null`. */
async function writingStudent(ctx: MutationCtx): Promise<Doc<"profiles"> | null> {
  const profile = await callerProfile(ctx);
  if (!profile || profile.role !== "student") return null;
  const access = await englishAccessForProfile(ctx, profile);
  return access.enabled ? profile : null;
}

/** Lève si la leçon est fermée pour cet élève. Partagée avec `db.recordServerAttempt`. */
export async function assertUnlocked(
  ctx: QueryCtx | MutationCtx,
  student: Doc<"profiles">,
  lesson: EnglishLesson,
): Promise<void> {
  const { floor } = await levelAndFloor(ctx, student);
  const done = await completedKeys(ctx, student._id);
  if (!isLessonUnlocked({ order: LESSON_ORDER, index: lesson.index, completed: done, floor })) {
    throw new ConvexError("Cette étape n'est pas encore ouverte : termine celle d'avant.");
  }
}

/** Écrit une tentative et ouvre la ligne de progression si elle n'existe pas. */
export async function insertAttempt(
  ctx: MutationCtx,
  studentId: Id<"profiles">,
  attempt: {
    lessonKey: string;
    activity: Activity;
    itemKey: string;
    correct: boolean;
    score?: number;
    verdict?: "ok" | "close" | "retry";
    source: "device" | "server";
  },
): Promise<void> {
  const now = Date.now();
  await ctx.db.insert("englishAttempts", {
    studentId,
    lessonKey: attempt.lessonKey,
    activity: attempt.activity,
    itemKey: attempt.itemKey,
    correct: attempt.correct,
    ...(attempt.score !== undefined ? { score: Math.min(1, Math.max(0, attempt.score)) } : {}),
    ...(attempt.verdict ? { verdict: attempt.verdict } : {}),
    source: attempt.source,
    at: now,
  });
  const row = await ctx.db
    .query("englishLessonProgress")
    .withIndex("by_student_lesson", (q) => q.eq("studentId", studentId).eq("lessonKey", attempt.lessonKey))
    .unique();
  if (!row) {
    await ctx.db.insert("englishLessonProgress", {
      studentId,
      lessonKey: attempt.lessonKey,
      status: "in_progress",
      stars: 0,
      bestScore: 0,
      startedAt: now,
      updatedAt: now,
    });
  } else {
    await ctx.db.patch(row._id, { updatedAt: now });
  }
}

// ---------------------------------------------------------------------------
// Requêtes
// ---------------------------------------------------------------------------

/** L'état du voyage : accès, niveau, leçons finies, mots à revoir. */
export const getPath = query({
  args: {},
  handler: async (ctx) => {
    const profile = await callerProfile(ctx);
    const access = await englishAccessForProfile(ctx, profile);
    const empty = {
      enabled: access.enabled,
      reason: access.reason,
      isStudent: profile?.role === "student",
      name: profile?.name ?? null,
      level: "decouverte" as EnglishLevel,
      levelChosen: false,
      floor: 0,
      progress: [] as { lessonKey: string; status: "in_progress" | "completed"; stars: number }[],
      wordsLearned: 0,
      wordsGolden: 0,
      wordsDue: 0,
      dueWordKeys: [] as string[],
    };
    if (!access.enabled || !profile) return empty;
    if (profile.role !== "student") {
      // Le personnel parcourt tout le chemin, ouvert, sans progression.
      return { ...empty, floor: LESSON_ORDER.length - 1 };
    }

    const { level, chosen, floor } = await levelAndFloor(ctx, profile);
    const rows = await ctx.db
      .query("englishLessonProgress")
      .withIndex("by_student", (q) => q.eq("studentId", profile._id))
      .take(PROGRESS_LIMIT);
    const now = Date.now();
    const words = await ctx.db
      .query("englishWords")
      .withIndex("by_student_due", (q) => q.eq("studentId", profile._id))
      .take(WORDS_LIMIT);

    return {
      ...empty,
      level,
      levelChosen: chosen,
      floor,
      progress: rows.map((row) => ({ lessonKey: row.lessonKey, status: row.status, stars: row.stars })),
      wordsLearned: words.length,
      wordsGolden: words.filter((w) => w.golden).length,
      wordsDue: words.filter((w) => w.dueAt <= now).length,
      // Les plus en retard d'abord : la révision du jour ouvre la prochaine leçon.
      dueWordKeys: words
        .filter((w) => w.dueAt <= now)
        .sort((a, b) => a.dueAt - b.dueAt)
        .slice(0, 8)
        .map((w) => w.wordKey),
    };
  },
});

/** L'album : chaque mot appris, son échelon, sa prochaine date, s'il est doré. */
export const getWordBook = query({
  args: {},
  handler: async (ctx) => {
    const profile = await callerProfile(ctx);
    const access = await englishAccessForProfile(ctx, profile);
    if (!access.enabled || !profile || profile.role !== "student") return [];
    const rows = await ctx.db
      .query("englishWords")
      .withIndex("by_student_due", (q) => q.eq("studentId", profile._id))
      .take(WORDS_LIMIT);
    return rows.map((row) => ({
      wordKey: row.wordKey,
      strength: row.strength,
      dueAt: row.dueAt,
      golden: row.golden,
      learnedAt: row.learnedAt,
    }));
  },
});

// ---------------------------------------------------------------------------
// Mutations
// ---------------------------------------------------------------------------

/**
 * Une tentative jugée SUR L'APPAREIL (un ballon, un toucher, Pio says).
 * La parole, elle, est jugée par le serveur (`voice.ts`) et s'écrit par une
 * fonction interne : un client ne peut pas se donner un « Bravo » au micro.
 */
export const recordAttempt = mutation({
  args: {
    lessonKey: v.string(),
    activity: activityValidator,
    itemKey: v.string(),
    correct: v.boolean(),
  },
  handler: async (ctx, args) => {
    const student = await writingStudent(ctx);
    if (!student) throw new ConvexError("Module non disponible");
    const lesson = getLesson(args.lessonKey);
    if (!lesson) throw new ConvexError("Leçon introuvable");
    const item = lessonItem(args.lessonKey, args.itemKey);
    if (!item) throw new ConvexError("Exercice introuvable dans cette leçon");
    // Un jeu ne note que ce qu'il montre : un ballon, un « Pio says » ou un
    // toucher portent sur un mot, une lettre ou un nombre ; un toucher de
    // lettres, sur un mot à épeler. Jamais sur une réplique à dire au micro.
    const gameKinds: Record<string, readonly string[]> = {
      balloon: ["word", "letter", "number"],
      challenge: ["word", "letter", "number"],
      pioSays: ["word"],
      listen: ["word", "letter", "number"],
      tap: ["spell", "letter"],
    };
    const allowed = gameKinds[args.activity];
    if (allowed && !allowed.includes(item.kind)) throw new ConvexError("Ce jeu ne note pas cet exercice.");
    if (args.activity === "repeat" || args.activity === "answer" || args.activity === "spell" || args.activity === "hello") {
      // La parole se juge au serveur ; l'appareil n'en écrit qu'un entraînement
      // sans note (pas de micro, pas de réseau), qui ne vaut jamais « réussi ».
      if (args.correct) throw new ConvexError("La parole se juge au micro.");
    }
    await assertUnlocked(ctx, student, lesson);
    await insertAttempt(ctx, student._id, { ...args, source: "device" });
    return null;
  },
});

/**
 * Clôt une leçon : étoiles depuis les tentatives écrites (jamais depuis un
 * score envoyé), mots ajoutés à l'album et à la révision, cauris versés une
 * fois par leçon. Refaire une leçon ne fait jamais redescendre ses étoiles.
 */
export const completeLesson = mutation({
  args: { lessonKey: v.string() },
  handler: async (ctx, args) => {
    const student = await writingStudent(ctx);
    if (!student) throw new ConvexError("Module non disponible");
    const lesson = getLesson(args.lessonKey);
    if (!lesson) throw new ConvexError("Leçon introuvable");
    await assertUnlocked(ctx, student, lesson);

    // Les tentatives les plus RÉCENTES : après vingt reprises, la nouvelle
    // séance compte encore. Rangées ensuite de la plus ancienne à la plus récente.
    const attempts = (
      await ctx.db
        .query("englishAttempts")
        .withIndex("by_student_lesson", (q) => q.eq("studentId", student._id).eq("lessonKey", args.lessonKey))
        .order("desc")
        .take(ATTEMPTS_LIMIT)
    ).reverse();
    if (!attempts.some((a) => a.activity === "challenge")) {
      throw new ConvexError("Joue le petit défi avant de finir la leçon.");
    }

    // LES ÉTOILES : le PREMIER essai de chaque exercice (section 7), pas le
    // meilleur. Au micro, le verdict compte, pas la note brute du juge : un
    // « Bravo » vaut 1, un « presque » 0,8 (il compte comme réussi), un « pas
    // encore » 0,5. Parler ne coûte donc jamais d'étoile à un enfant, par
    // rapport à celui qui n'a pas de micro.
    const firstTries = new Map<string, (typeof attempts)[number]>();
    for (const a of attempts) {
      const key = `${a.activity}:${a.itemKey}`;
      if (!firstTries.has(key)) firstTries.set(key, a);
    }
    const score = lessonScore(
      [...firstTries.values()].map((a) => ({
        drill: a.activity,
        itemKey: a.itemKey,
        correct: a.correct,
        ...(a.source === "server" && a.verdict
          ? { score: a.verdict === "ok" ? 1 : a.verdict === "close" ? 0.8 : 0.5 }
          : {}),
      })),
    );
    const stars = starsFor(score);
    const now = Date.now();

    const row = await ctx.db
      .query("englishLessonProgress")
      .withIndex("by_student_lesson", (q) => q.eq("studentId", student._id).eq("lessonKey", args.lessonKey))
      .unique();
    if (row) {
      await ctx.db.patch(row._id, {
        status: "completed",
        stars: Math.max(row.stars, stars),
        bestScore: Math.max(row.bestScore, score),
        completedAt: row.completedAt ?? now,
        updatedAt: now,
      });
    } else {
      await ctx.db.insert("englishLessonProgress", {
        studentId: student._id,
        lessonKey: args.lessonKey,
        status: "completed",
        stars,
        bestScore: score,
        startedAt: now,
        completedAt: now,
        updatedAt: now,
      });
    }

    // L'album et la révision : chaque mot de la leçon entre (ou monte d'un cran
    // s'il y était), selon la meilleure tentative faite sur lui.
    for (const word of lesson.words) {
      const mine = attempts.filter((a) => a.itemKey === `w:${word.key}`);
      const golden = mine.some((a) => a.source === "server" && a.verdict === "ok");
      const verdict = mine.some((a) => a.correct) ? "ok" : mine.length > 0 ? "retry" : "close";
      const existing = await ctx.db
        .query("englishWords")
        .withIndex("by_student_word", (q) => q.eq("studentId", student._id).eq("wordKey", word.key))
        .unique();
      if (existing) {
        const next = nextReview({ strength: existing.strength, verdict, now });
        await ctx.db.patch(existing._id, { ...next, golden: existing.golden || golden, updatedAt: now });
      } else {
        // Un mot neuf revient le lendemain, quel que soit le premier essai.
        const next = nextReview({ strength: 0, verdict: "close", now });
        await ctx.db.insert("englishWords", {
          studentId: student._id,
          wordKey: word.key,
          strength: next.strength,
          dueAt: next.dueAt,
          golden,
          learnedAt: now,
          updatedAt: now,
        });
      }
    }

    const cauris = await creditCauris(ctx, student._id, {
      refKey: `english:${args.lessonKey}`,
      target: caurisForPalier({ stars, validated: true }),
      reason: "palier",
      at: now,
      // Le même plafond quotidien que les paliers : rejouer en boucle ne paie pas.
      dailyCap: DAILY_PALIER_CAP,
    });
    return { stars, score, cauris };
  },
});

/** Une réponse de la révision du jour : le mot monte, reste, ou redescend d'un cran. */
export const recordReview = mutation({
  args: { wordKey: v.string(), correct: v.boolean() },
  handler: async (ctx, args) => {
    const student = await writingStudent(ctx);
    if (!student) throw new ConvexError("Module non disponible");
    const row = await ctx.db
      .query("englishWords")
      .withIndex("by_student_word", (q) => q.eq("studentId", student._id).eq("wordKey", args.wordKey))
      .unique();
    if (!row) throw new ConvexError("Ce mot n'est pas encore dans ton album.");
    const now = Date.now();
    // Un mot ne se révise qu'à son échéance : on ne le monte pas d'un coup au
    // sommet de l'échelle en répondant cinq fois de suite.
    if (row.dueAt > now) return { strength: row.strength, dueAt: row.dueAt };
    const next = nextReview({ strength: row.strength, verdict: args.correct ? "ok" : "retry", now });
    await ctx.db.patch(row._id, { ...next, updatedAt: now });
    return next;
  },
});
