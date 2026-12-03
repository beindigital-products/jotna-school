/**
 * Le frein d'essais ratés, côté base : lire, compter, effacer.
 *
 * Les décisions vivent dans `attemptLimitRules.ts`. Ce fichier sert deux
 * sortes d'appelants :
 *
 * - une MUTATION (`coupons.redeem`) appelle directement `attemptStatus`,
 *   `recordAttemptFailure` et `clearAttempts`. Elle doit RENDRE son refus au
 *   lieu de lever : une mutation qui lève annule ses écritures, compteur
 *   compris ;
 * - une ACTION (`parentLink.signUpWithCode`) n'a pas de base : elle compte ses
 *   échecs dans sa propre mutation (`parentLink.claimForSignup`) et efface le
 *   compteur par la fonction interne `clear`.
 */
import { v } from "convex/values";

import type { Doc } from "./_generated/dataModel";
import {
  internalMutation,
  type MutationCtx,
  type QueryCtx,
} from "./_generated/server";
import {
  ATTEMPT_POLICIES,
  checkAttempt,
  registerFailure,
  type AttemptScope,
} from "./attemptLimitRules";

const scopeValidator = v.union(
  v.literal("coupon"),
  v.literal("parentTicket"),
  v.literal("parentTicketLinked"),
);

function keyOf(scope: AttemptScope, subject: string): string {
  return `${scope}:${subject}`;
}

async function rowFor(
  ctx: QueryCtx,
  scope: AttemptScope,
  subject: string,
): Promise<Doc<"attemptLimits"> | null> {
  return await ctx.db
    .query("attemptLimits")
    .withIndex("by_key", (q) => q.eq("key", keyOf(scope, subject)))
    .unique();
}

/** La clé est-elle bloquée maintenant ? `retryAt` dit jusqu'à quand. */
export async function attemptStatus(
  ctx: QueryCtx,
  scope: AttemptScope,
  subject: string,
  now: number,
): Promise<{ allowed: true } | { allowed: false; retryAt: number }> {
  return checkAttempt(await rowFor(ctx, scope, subject), now);
}

/** Compte un échec ; rend la fin du blocage s'il vient d'être posé. */
export async function recordAttemptFailure(
  ctx: MutationCtx,
  scope: AttemptScope,
  subject: string,
  now: number,
): Promise<{ lockedUntil: number | null }> {
  const row = await rowFor(ctx, scope, subject);
  const next = registerFailure(row, now, ATTEMPT_POLICIES[scope]);
  if (row === null) {
    await ctx.db.insert("attemptLimits", { key: keyOf(scope, subject), ...next });
  } else {
    await ctx.db.replace("attemptLimits", row._id, { key: row.key, ...next });
  }
  return { lockedUntil: next.lockedUntil ?? null };
}

/** Un succès efface le compteur. */
export async function clearAttempts(
  ctx: MutationCtx,
  scope: AttemptScope,
  subject: string,
): Promise<void> {
  const row = await rowFor(ctx, scope, subject);
  if (row !== null) await ctx.db.delete("attemptLimits", row._id);
}

// ── Pour les actions ────────────────────────────────────────────────────────

export const clear = internalMutation({
  args: { scope: scopeValidator, subject: v.string() },
  handler: async (ctx, args): Promise<null> => {
    await clearAttempts(ctx, args.scope, args.subject);
    return null;
  },
});
