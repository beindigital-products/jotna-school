import { describe, expect, it } from "vitest";

import {
  ATTEMPT_POLICIES,
  checkAttempt,
  lockMessage,
  registerFailure,
  type AttemptPolicy,
} from "../attemptLimitRules";

const NOW = Date.UTC(2026, 10, 24, 20);
const MIN = 60 * 1000;
const policy: AttemptPolicy = { maxFailures: 3, windowMs: 15 * MIN, lockMs: 15 * MIN };

describe("checkAttempt", () => {
  it("laisse passer sans historique, ou quand le blocage est fini", () => {
    expect(checkAttempt(null, NOW)).toEqual({ allowed: true });
    expect(
      checkAttempt({ failures: 3, windowStartedAt: NOW - 20 * MIN, lockedUntil: NOW - 1 }, NOW),
    ).toEqual({ allowed: true });
  });

  it("refuse pendant le blocage et dit jusqu'à quand", () => {
    expect(
      checkAttempt({ failures: 3, windowStartedAt: NOW, lockedUntil: NOW + 5 * MIN }, NOW),
    ).toEqual({ allowed: false, retryAt: NOW + 5 * MIN });
  });
});

describe("registerFailure", () => {
  it("compte les échecs dans la fenêtre, puis bloque au dernier permis", () => {
    const first = registerFailure(null, NOW, policy);
    expect(first).toEqual({ failures: 1, windowStartedAt: NOW, lockedUntil: undefined });
    const second = registerFailure(first, NOW + MIN, policy);
    expect(second.failures).toBe(2);
    expect(second.lockedUntil).toBeUndefined();
    const third = registerFailure(second, NOW + 2 * MIN, policy);
    expect(third.failures).toBe(3);
    expect(third.lockedUntil).toBe(NOW + 2 * MIN + 15 * MIN);
  });

  it("repart de zéro quand la fenêtre est passée", () => {
    const old = { failures: 2, windowStartedAt: NOW - 16 * MIN, lockedUntil: undefined };
    expect(registerFailure(old, NOW, policy)).toEqual({
      failures: 1,
      windowStartedAt: NOW,
      lockedUntil: undefined,
    });
  });

  it("repart de zéro après un blocage fini", () => {
    const locked = { failures: 3, windowStartedAt: NOW - 10 * MIN, lockedUntil: NOW - 1 };
    expect(registerFailure(locked, NOW, policy).failures).toBe(1);
  });
});

describe("politiques", () => {
  it("bornent les codes promo et les billets parent à quelques essais", () => {
    for (const p of Object.values(ATTEMPT_POLICIES)) {
      expect(p.maxFailures).toBeGreaterThan(0);
      expect(p.maxFailures).toBeLessThanOrEqual(10);
      expect(p.lockMs).toBeGreaterThanOrEqual(5 * MIN);
    }
  });

  it("dit en minutes quand réessayer", () => {
    expect(lockMessage(NOW + 14 * MIN + 1, NOW)).toBe(
      "Trop d'essais. Réessayez dans 15 minutes.",
    );
    expect(lockMessage(NOW + 30 * 1000, NOW)).toBe("Trop d'essais. Réessayez dans 1 minute.");
  });
});
