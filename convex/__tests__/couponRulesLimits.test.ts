/**
 * Coupons : valeurs limites et propriétés, en complément de couponRules.test.ts.
 * Ajouté par la campagne QA du 24 novembre 2026 (testeur fonctionnel).
 */
import { describe, expect, it } from "vitest";

import {
  buildCouponCode,
  cleanCouponDraft,
  COUPON_LIMITS,
  COUPON_REFUSALS,
  couponStatus,
  decideCouponRedemption,
  freeAccessUntil,
  normalizeCouponCode,
  printableCouponCode,
  redemptionState,
} from "../couponRules";

const NOW = Date.UTC(2026, 10, 24, 12);
const DAY = 24 * 60 * 60 * 1000;
const base = {
  label: "QA limites",
  audience: "all",
  benefitKind: "free_access",
  benefitValue: 30,
  maxUses: 10,
};

/** Générateur pseudo-aléatoire déterministe (LCG), pour des tirages répétables. */
function lcg(seed: number) {
  let state = seed >>> 0;
  return (min: number, max: number) => {
    state = (Math.imul(state, 1664525) + 1013904223) >>> 0;
    return min + (state % (max - min + 1));
  };
}

describe("code tiré au sort : propriétés", () => {
  it("garde toujours la forme PROMO-XXXX-XXXX sans symbole ambigu, et survit au stockage", () => {
    for (let seed = 1; seed <= 500; seed++) {
      const code = buildCouponCode(lcg(seed));
      expect(code).toMatch(/^PROMO-[34679ABCDEFGHJKMNPQRTUVWXY]{4}-[34679ABCDEFGHJKMNPQRTUVWXY]{4}$/);
      const stored = normalizeCouponCode(code);
      expect(stored).toHaveLength(13);
      expect(printableCouponCode(stored)).toBe(code);
      // Saisie recopiée en minuscules, sans tirets, avec des espaces.
      expect(normalizeCouponCode(` ${code.toLowerCase().replace(/-/g, " ")} `)).toBe(stored);
    }
  });
});

describe("normalizeCouponCode : valeurs limites", () => {
  it("rend une chaîne vide pour le vide, les espaces, la ponctuation et null", () => {
    expect(normalizeCouponCode("")).toBe("");
    expect(normalizeCouponCode("   ")).toBe("");
    expect(normalizeCouponCode("----")).toBe("");
    expect(normalizeCouponCode(null)).toBe("");
    expect(normalizeCouponCode(undefined)).toBe("");
  });

  it("accepte 64 caractères bruts, refuse le 65e", () => {
    expect(normalizeCouponCode("a".repeat(64))).toBe("a".repeat(64));
    expect(normalizeCouponCode("a".repeat(65))).toBe("");
  });

  it("retire emoji et balises, garde lettres et chiffres", () => {
    expect(normalizeCouponCode("🎉RENTRÉE🎉")).toBe("rentree");
    expect(normalizeCouponCode("<script>alert(1)</script>")).toBe("scriptalert1script");
  });
});

describe("cleanCouponDraft : bornes", () => {
  it("accepte les bornes exactes de chaque avantage", () => {
    expect(cleanCouponDraft({ ...base, benefitValue: 1 }, NOW).ok).toBe(true);
    expect(cleanCouponDraft({ ...base, benefitValue: COUPON_LIMITS.maxDays }, NOW).ok).toBe(true);
    expect(cleanCouponDraft({ ...base, benefitKind: "percent", benefitValue: 1 }, NOW).ok).toBe(true);
    expect(cleanCouponDraft({ ...base, benefitKind: "percent", benefitValue: 100 }, NOW).ok).toBe(true);
    expect(
      cleanCouponDraft({ ...base, benefitKind: "amount", benefitValue: COUPON_LIMITS.minAmountFcfa }, NOW).ok,
    ).toBe(true);
    expect(
      cleanCouponDraft({ ...base, benefitKind: "amount", benefitValue: COUPON_LIMITS.maxAmountFcfa }, NOW).ok,
    ).toBe(true);
    expect(cleanCouponDraft({ ...base, maxUses: 1 }, NOW).ok).toBe(true);
    expect(cleanCouponDraft({ ...base, maxUses: COUPON_LIMITS.maxUses }, NOW).ok).toBe(true);
  });

  it("refuse juste au-delà des bornes, et les valeurs non entières", () => {
    const refused = [
      { ...base, benefitValue: 0 },
      { ...base, benefitValue: COUPON_LIMITS.maxDays + 1 },
      { ...base, benefitValue: 2.5 },
      { ...base, benefitValue: Number.NaN },
      { ...base, benefitValue: Number.POSITIVE_INFINITY },
      { ...base, benefitKind: "percent", benefitValue: 101 },
      { ...base, benefitKind: "amount", benefitValue: COUPON_LIMITS.minAmountFcfa - 1 },
      { ...base, benefitKind: "amount", benefitValue: COUPON_LIMITS.maxAmountFcfa + 1 },
      { ...base, maxUses: 0 },
      { ...base, maxUses: -1 },
      { ...base, maxUses: COUPON_LIMITS.maxUses + 1 },
      { ...base, benefitKind: "cadeau" },
      { ...base, audience: "student" },
      { ...base, audience: "admin" },
    ];
    for (const input of refused) {
      expect(cleanCouponDraft(input, NOW).ok, JSON.stringify(input)).toBe(false);
    }
  });

  it("dit la fourchette d'une remise en FCFA", () => {
    const result = cleanCouponDraft({ ...base, benefitKind: "amount", benefitValue: 99 }, NOW);
    expect(result.ok).toBe(false);
    if (!result.ok) expect(result.message).toMatch(/^La remise va de 100.FCFA à 10.000.000.FCFA\.$/);
  });

  it("borne le nom : 80 caractères après réduction des espaces", () => {
    expect(cleanCouponDraft({ ...base, label: "a".repeat(80) }, NOW).ok).toBe(true);
    expect(cleanCouponDraft({ ...base, label: "a".repeat(81) }, NOW).ok).toBe(false);
    const spaced = cleanCouponDraft({ ...base, label: "  Rentrée \n\t parents  " }, NOW);
    expect(spaced.ok && spaced.draft.label).toBe("Rentrée parents");
    expect(cleanCouponDraft({ ...base, label: " \n\t " }, NOW).ok).toBe(false);
  });

  it("borne le code choisi à 8..24 lettres ou chiffres, après normalisation", () => {
    expect(cleanCouponDraft({ ...base, customCode: "a-b-c-d-e-f-g-h" }, NOW).ok).toBe(true);
    expect(cleanCouponDraft({ ...base, customCode: "a-b-c-d-e-f-g" }, NOW).ok).toBe(false);
    expect(cleanCouponDraft({ ...base, customCode: "x".repeat(24) }, NOW).ok).toBe(true);
    expect(cleanCouponDraft({ ...base, customCode: "x".repeat(25) }, NOW).ok).toBe(false);
    expect(cleanCouponDraft({ ...base, customCode: "🎉🎉🎉🎉" }, NOW).ok).toBe(false);
    // Un code vide ou fait d'espaces veut dire « tirer au sort ».
    const blank = cleanCouponDraft({ ...base, customCode: "   " }, NOW);
    expect(blank.ok && blank.draft.customCode).toBe(null);
  });

  it("refuse une fin égale à maintenant ou au début", () => {
    expect(cleanCouponDraft({ ...base, expiresAt: NOW }, NOW).ok).toBe(false);
    expect(cleanCouponDraft({ ...base, expiresAt: NOW + 1 }, NOW).ok).toBe(true);
    expect(
      cleanCouponDraft({ ...base, startsAt: NOW + DAY, expiresAt: NOW + DAY }, NOW).ok,
    ).toBe(false);
    // Un début seul, même passé, est accepté.
    expect(cleanCouponDraft({ ...base, startsAt: NOW - DAY }, NOW).ok).toBe(true);
  });
});

describe("couponStatus : instants limites", () => {
  const coupon = { audience: "all" as const, maxUses: 2, useCount: 0 };
  it("devient actif à l'instant exact du début, expiré à l'instant exact de la fin", () => {
    expect(couponStatus({ ...coupon, startsAt: NOW }, NOW - 1)).toBe("scheduled");
    expect(couponStatus({ ...coupon, startsAt: NOW }, NOW)).toBe("active");
    expect(couponStatus({ ...coupon, expiresAt: NOW }, NOW - 1)).toBe("active");
    expect(couponStatus({ ...coupon, expiresAt: NOW }, NOW)).toBe("expired");
  });
  it("épuisé dès que le compteur atteint le maximum", () => {
    expect(couponStatus({ ...coupon, useCount: 1 }, NOW)).toBe("active");
    expect(couponStatus({ ...coupon, useCount: 2 }, NOW)).toBe("exhausted");
    expect(couponStatus({ ...coupon, useCount: 3 }, NOW)).toBe("exhausted");
  });
});

describe("decideCouponRedemption : chaque rôle", () => {
  const coupon = { audience: "all" as const, maxUses: 5, useCount: 0 };
  it("ouvre le coupon « tout le monde » aux trois rôles adultes seulement", () => {
    for (const role of ["parent", "professeur", "directeur"]) {
      expect(decideCouponRedemption({ coupon, role, alreadyRedeemed: false, now: NOW })).toEqual({ ok: true });
    }
    for (const role of ["student", "admin", "", null]) {
      expect(decideCouponRedemption({ coupon, role, alreadyRedeemed: false, now: NOW })).toEqual({
        ok: false,
        reason: "not_eligible",
      });
    }
  });
  it("a une phrase pour chaque refus", () => {
    for (const message of Object.values(COUPON_REFUSALS)) {
      expect(message.length).toBeGreaterThan(5);
      expect(message.endsWith(".")).toBe(true);
    }
  });
});

describe("accès gratuit : durée", () => {
  it("compte les jours pleins depuis la saisie", () => {
    expect(freeAccessUntil({ kind: "free_access", days: 1 }, NOW)).toBe(NOW + DAY);
    expect(freeAccessUntil({ kind: "free_access", days: 548 }, NOW)).toBe(NOW + 548 * DAY);
  });
  it("se termine à l'instant exact de la fin", () => {
    const redemption = { benefit: { kind: "free_access" as const, days: 1 }, accessUntil: NOW };
    expect(redemptionState(redemption, NOW - 1)).toBe("access_running");
    expect(redemptionState(redemption, NOW)).toBe("access_ended");
    expect(redemptionState({ benefit: { kind: "free_access", days: 1 } }, NOW)).toBe("access_ended");
  });
});
