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
import { recordStreakActivity } from "../streak";
import { timestampToYmd } from "../streakRules";
import { readStudentPreferences } from "../students";
import {
  DAILY_CAURIS,
  PRACTICE_MIN_WORDS,
  WEEK_DAYS,
  dailyFitsDay,
  dailyIdOf,
  fireSize,
  practiceStars,
  weekOf,
  type PlayKind,
} from "./dailyRules";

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
// Les jours joués (le feu de camp, le défi du jour, le coffre)
// ---------------------------------------------------------------------------

/**
 * Note qu'un élève a joué en anglais à l'instant `at` : la ligne du jour
 * (`englishDays`), et la série de l'espace élève (`streak.ts`, que le parent
 * peut couper). Rend la ligne du jour, à jour.
 */
export async function markEnglishDay(
  ctx: MutationCtx,
  studentId: Id<"profiles">,
  kind: PlayKind,
  at: number,
  dailyStars?: number,
): Promise<{ firstDaily: boolean; dailyStars: number | null }> {
  // Jamais dans le futur : une horloge en avance ne crée pas de jour joué.
  const when = Math.min(at, Date.now());
  const dayKey = timestampToYmd(when);
  const row = await ctx.db
    .query("englishDays")
    .withIndex("by_student_day", (q) => q.eq("studentId", studentId).eq("dayKey", dayKey))
    .unique();
  const lessons = kind === "lesson" ? 1 : 0;
  const practices = kind === "lesson" ? 0 : 1;
  let firstDaily = false;
  let best: number | null = null;
  if (!row) {
    firstDaily = kind === "daily";
    best = kind === "daily" && dailyStars !== undefined ? dailyStars : null;
    await ctx.db.insert("englishDays", {
      studentId,
      dayKey,
      lessons,
      practices,
      ...(best !== null ? { dailyStars: best } : {}),
      updatedAt: when,
    });
  } else {
    firstDaily = kind === "daily" && row.dailyStars === undefined;
    best = kind === "daily" && dailyStars !== undefined ? Math.max(row.dailyStars ?? 0, dailyStars) : (row.dailyStars ?? null);
    await ctx.db.patch(row._id, {
      lessons: row.lessons + lessons,
      practices: row.practices + practices,
      ...(best !== null ? { dailyStars: best } : {}),
      updatedAt: when,
    });
  }
  await recordStreakActivity(ctx, studentId, when);
  return { firstDaily, dailyStars: best };
}

/** Les jours joués de la semaine, et le défi du jour : ce que montre le camp. */
async function weekState(ctx: QueryCtx, student: Doc<"profiles">, now: number) {
  const today = timestampToYmd(now);
  const rows = await ctx.db
    .query("englishDays")
    .withIndex("by_student_day", (q) => q.eq("studentId", student._id))
    .order("desc")
    .take(WEEK_DAYS);
  const week = weekOf(
    rows.map((r) => r.dayKey),
    today,
  );
  const todayRow = rows.find((r) => r.dayKey === today);

  // La série de l'espace élève, sauf si un parent l'a coupée (D7, `students.getMyStats`).
  const parentSettings = await ctx.db
    .query("parentSettings")
    .withIndex("by_kid", (q) => q.eq("kidId", student._id))
    .take(10);
  const streakEnabled = !parentSettings.some((s) => s.streaksEnabled === false);
  const streak = readStudentPreferences(student).streak;
  return {
    today,
    dailyId: dailyIdOf(today),
    dailyStars: todayRow?.dailyStars ?? null,
    playedToday: todayRow !== undefined,
    week,
    fire: fireSize(week),
    streak: streakEnabled ? { enabled: true, current: streak?.current ?? 0 } : { enabled: false, current: 0 },
  };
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
      /** Tous les mots de l'album : ce que l'entraînement et le défi du jour font rejouer. */
      learnedWordKeys: [] as string[],
      days: null as Awaited<ReturnType<typeof weekState>> | null,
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
      learnedWordKeys: words.map((w) => w.wordKey),
      days: await weekState(ctx, profile, now),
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

    // Une leçon finie allume le feu de camp du jour et fait avancer la série.
    await markEnglishDay(ctx, student._id, "lesson", now);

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

/**
 * La fin d'une manche d'entraînement ou du défi du jour.
 *
 * L'entraînement ne paie pas : il allume le feu du jour et fait avancer la
 * série. Le défi du jour donne des étoiles et, une fois par jour, quelques
 * cauris (`DAILY_CAURIS`). Le nombre de bonnes réponses vient de l'écran :
 * le défi ne rapporte au plus que ces deux cauris par jour, ce qui ne vaut
 * pas une vérification au serveur.
 */
export const finishPractice = mutation({
  args: {
    /**
     * « story » : une histoire de la bibliothèque lue jusqu'au bout ; « talk » :
     * une conversation du CM menée jusqu'au bout. Ni l'une ni l'autre ne paie.
     */
    mode: v.union(v.literal("practice"), v.literal("daily"), v.literal("story"), v.literal("talk")),
    /** Le jour du défi (`2026-12-10`), pour le mode « daily ». */
    dayKey: v.optional(v.string()),
    correct: v.number(),
    total: v.number(),
  },
  handler: async (ctx, args) => {
    const student = await writingStudent(ctx);
    if (!student) throw new ConvexError("Module non disponible");
    if (args.total <= 0 || args.total > 50) throw new ConvexError("Manche invalide");
    const words = await ctx.db
      .query("englishWords")
      .withIndex("by_student_due", (q) => q.eq("studentId", student._id))
      .take(PRACTICE_MIN_WORDS);
    if (words.length < PRACTICE_MIN_WORDS) {
      throw new ConvexError("Finis d'abord une leçon : ton album a besoin de mots.");
    }
    const now = Date.now();
    const stars = practiceStars(args.correct, args.total);

    if (args.mode !== "daily") {
      await markEnglishDay(ctx, student._id, "practice", now);
      return { stars, cauris: 0, dailyStars: null };
    }

    const today = timestampToYmd(now);
    const dayKey = args.dayKey ?? today;
    if (!dailyFitsDay(dayKey, today)) throw new ConvexError("Ce défi n'est plus celui du jour.");
    const day = await markEnglishDay(ctx, student._id, "daily", now, stars);
    const cauris = await creditCauris(ctx, student._id, {
      refKey: `english:${dailyIdOf(dayKey)}`,
      target: DAILY_CAURIS,
      reason: "palier",
      at: now,
      dailyCap: DAILY_PALIER_CAP,
    });
    return { stars, cauris, dailyStars: day.dailyStars };
  },
});
