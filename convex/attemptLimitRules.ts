/**
 * Le FREIN D'ESSAIS RATÉS — règles PURES, sans aucun import Convex.
 *
 * Plusieurs portes du dépôt répondent à qui tape un code : un coupon
 * (`coupons.redeem`), un billet parent (`parentLink.signUpWithCode`). Sans
 * frein, un script en essaie des centaines par seconde jusqu'à tomber sur un
 * code valide (campagne QA du 24 novembre 2026, SEC-001 et SEC-001@1853).
 *
 * LE PRINCIPE : on compte les échecs d'une CLÉ (un compte, un code
 * d'invitation) dans une fenêtre de temps. Au-delà du plafond, la clé est
 * bloquée un moment, et la porte refuse sans même regarder le code. Un succès
 * remet le compteur à zéro.
 *
 * Le compteur vit dans la table `attemptLimits` ; `attemptLimits.ts` le lit et
 * l'écrit, ce fichier décide.
 */

export type AttemptPolicy = {
  /** Échecs permis dans la fenêtre ; le dernier déclenche le blocage. */
  maxFailures: number;
  /** Durée de la fenêtre où les échecs se cumulent. */
  windowMs: number;
  /** Durée du blocage. */
  lockMs: number;
};

const MINUTE = 60 * 1000;

/** Les portes freinées, et leurs réglages. */
export const ATTEMPT_POLICIES = {
  /** Un compte qui saisit des codes promo. */
  coupon: { maxFailures: 5, windowMs: 15 * MINUTE, lockMs: 15 * MINUTE },
  /** Un code d'invitation qui sert à essayer des billets parent, sans compte. */
  parentTicket: { maxFailures: 5, windowMs: 15 * MINUTE, lockMs: 15 * MINUTE },
  /** Un compte parent connecté qui saisit des billets (`parentLink.checkCode`, `redeemCode`). */
  parentTicketLinked: { maxFailures: 5, windowMs: 15 * MINUTE, lockMs: 30 * MINUTE },
} as const satisfies Record<string, AttemptPolicy>;

export type AttemptScope = keyof typeof ATTEMPT_POLICIES;

/** L'état d'une clé, tel que la table le garde. */
export type AttemptState = {
  failures: number;
  windowStartedAt: number;
  lockedUntil?: number;
};

/** Cette clé peut-elle tenter maintenant ? */
export function checkAttempt(
  state: AttemptState | null,
  now: number,
): { allowed: true } | { allowed: false; retryAt: number } {
  if (state?.lockedUntil !== undefined && now < state.lockedUntil) {
    return { allowed: false, retryAt: state.lockedUntil };
  }
  return { allowed: true };
}

/**
 * L'état après un échec. Une fenêtre passée ou un blocage fini repartent de
 * zéro ; l'échec qui atteint le plafond pose le blocage.
 */
export function registerFailure(
  state: AttemptState | null,
  now: number,
  policy: AttemptPolicy,
): AttemptState {
  const expired =
    state === null ||
    now - state.windowStartedAt >= policy.windowMs ||
    (state.lockedUntil !== undefined && now >= state.lockedUntil);
  const failures = expired ? 1 : state.failures + 1;
  return {
    failures,
    windowStartedAt: expired ? now : state.windowStartedAt,
    lockedUntil: failures >= policy.maxFailures ? now + policy.lockMs : undefined,
  };
}

/** « Trop d'essais. Réessayez dans 15 minutes. » */
export function lockMessage(retryAt: number, now: number): string {
  const minutes = Math.max(1, Math.ceil((retryAt - now) / MINUTE));
  return `Trop d'essais. Réessayez dans ${minutes} minute${minutes > 1 ? "s" : ""}.`;
}
