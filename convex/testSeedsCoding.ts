import { v } from "convex/values";
import { internalMutation, internalQuery, type QueryCtx } from "./_generated/server";
import type { Id } from "./_generated/dataModel";
import { assertTargetedDeployment } from "./testSeedsSchool";
import { creditCauris } from "./economy";
import { ALL_LESSONS, LEVELS } from "../lib/coding/curriculum";
import { SEEN_KEYS, initialProgress } from "../lib/coding/progress";

// ---------------------------------------------------------------------------
// OUTILS D'ESSAI DE « CODE AVEC PIO » — développement seulement.
//
// Même statut que `testSeedsSchool.ts` : des fonctions internes, lancées par
// une personne devant un terminal, sur un déploiement qu'elle nomme
// (`assertTargetedDeployment`). Elles servent à essayer de bout en bout ce
// qu'un élève fictif mettrait des heures à atteindre : acheter un objet de
// Bitou au marché, voir le diplôme.
//
//     npx convex run testSeedsCoding:grantTestCauris '{"confirmDeployment":"<nom>","loginCode":"…","amount":300}'
//     npx convex run testSeedsCoding:seedFinishedJourney '{"confirmDeployment":"<nom>","loginCode":"…"}'
//     npx convex run testSeedsCoding:seedLessonsDone '{"confirmDeployment":"<nom>","loginCode":"…","lessonIds":["p14-l1"]}'
//
// Elles ne s'appellent jamais depuis un écran : `internal*`, hors de l'API publique.
// ---------------------------------------------------------------------------

/** Le profil d'un élève fictif, par son code de connexion (celui du billet). */
async function studentByLoginCode(ctx: QueryCtx, loginCode: string): Promise<Id<"profiles">> {
  // Les identifiants sont rangés en minuscules, comme la connexion les normalise.
  const id = loginCode.trim().toLowerCase();
  const account = await ctx.db
    .query("authAccounts")
    .withIndex("providerAndAccountId", (q) => q.eq("provider", "password").eq("providerAccountId", id))
    .unique();
  if (!account) throw new Error("Aucun compte pour ce code de connexion.");
  const profile = await ctx.db
    .query("profiles")
    .withIndex("by_userId", (q) => q.eq("userId", account.userId as string))
    .unique();
  if (!profile || profile.role !== "student") throw new Error("Ce compte n'est pas un élève.");
  return profile._id;
}

/** L'identifiant du profil d'un élève fictif (pour calculer ses missions du jour). */
export const studentIdForLoginCode = internalQuery({
  args: { confirmDeployment: v.string(), loginCode: v.string() },
  handler: async (ctx, args) => {
    assertTargetedDeployment(args.confirmDeployment);
    return await studentByLoginCode(ctx, args.loginCode);
  },
});

/** Des cauris d'essai, une fois par appel, passés par le vrai journal (`creditCauris`). */
export const grantTestCauris = internalMutation({
  args: { confirmDeployment: v.string(), loginCode: v.string(), amount: v.number() },
  handler: async (ctx, args) => {
    assertTargetedDeployment(args.confirmDeployment);
    if (!Number.isInteger(args.amount) || args.amount <= 0 || args.amount > 1000) throw new Error("Montant entre 1 et 1000.");
    const studentId = await studentByLoginCode(ctx, args.loginCode);
    const now = Date.now();
    return await creditCauris(ctx, studentId, { refKey: `seed:${now}`, target: args.amount, reason: "seed", at: now });
  },
});

/**
 * Des étapes faites (3 étoiles), et les deux cinématiques du début vues :
 * de quoi reprendre un essai juste avant l'étape à vérifier (la dernière
 * étape d'une passerelle, par exemple). Les étapes inconnues sont refusées.
 */
export const seedLessonsDone = internalMutation({
  args: { confirmDeployment: v.string(), loginCode: v.string(), lessonIds: v.array(v.string()) },
  handler: async (ctx, args) => {
    assertTargetedDeployment(args.confirmDeployment);
    const known = new Set(ALL_LESSONS.map((lesson) => lesson.id));
    const unknown = args.lessonIds.filter((id) => !known.has(id));
    if (unknown.length > 0) throw new Error(`Étapes inconnues : ${unknown.join(", ")}`);
    const studentId = await studentByLoginCode(ctx, args.loginCode);
    const row = await ctx.db
      .query("codingProgress")
      .withIndex("by_student", (q) => q.eq("studentId", studentId))
      .unique();
    const before = row?.progress ?? { ...initialProgress, v: 1 as const };
    const { placed: _placed, ...base } = before as typeof initialProgress;
    const stored = {
      ...base,
      v: 1 as const,
      seen: { ...base.seen, discovery: true, firstPile: true },
      lessons: { ...base.lessons, ...Object.fromEntries(args.lessonIds.map((id) => [id, { stars: 3 }])) },
    };
    if (row) await ctx.db.patch(row._id, { progress: stored, updatedAt: Date.now() });
    else await ctx.db.insert("codingProgress", { studentId, progress: stored, updatedAt: Date.now() });
    return { lessons: Object.keys(stored.lessons).length };
  },
});

/**
 * Le voyage fini : toutes les étapes des six pays faites, toutes les
 * réparations vues. Bitou est complet et le diplôme est gagné.
 */
export const seedFinishedJourney = internalMutation({
  args: { confirmDeployment: v.string(), loginCode: v.string() },
  handler: async (ctx, args) => {
    assertTargetedDeployment(args.confirmDeployment);
    const studentId = await studentByLoginCode(ctx, args.loginCode);
    const lessons = Object.fromEntries(
      LEVELS.flatMap((level) => level.lessons.filter((lesson) => !lesson.soon).map((lesson) => [lesson.id, { stars: 3 }])),
    );
    const progress = {
      ...initialProgress,
      v: 1 as const,
      seen: Object.fromEntries(SEEN_KEYS.map((key) => [key, !key.startsWith("bridge")])),
      lessons,
      energy: 5,
      piles: 2,
    };
    const { placed: _placed, ...stored } = progress;
    const row = await ctx.db
      .query("codingProgress")
      .withIndex("by_student", (q) => q.eq("studentId", studentId))
      .unique();
    if (row) await ctx.db.patch(row._id, { progress: stored, updatedAt: Date.now() });
    else await ctx.db.insert("codingProgress", { studentId, progress: stored, updatedAt: Date.now() });
    return { lessons: Object.keys(lessons).length };
  },
});
