import { describe, expect, it } from "vitest";
import { CHANTIERS, MISSIONS } from "../missions";
import { advisedLevelForClass, DEFAULT_LEVEL, isLevelNumber, LEVELS, levelOfChantier, mayChooseLevel } from "../levels";

describe("les six niveaux de robotique", () => {
  it("couvrent les six chantiers, dans l'ordre, avec trois étapes chacun", () => {
    expect(LEVELS.map((l) => l.number)).toEqual([1, 2, 3, 4, 5, 6]);
    expect(LEVELS.map((l) => l.chantier)).toEqual(Object.keys(CHANTIERS));
    for (const level of LEVELS) {
      expect(level.etapes.map((e) => e.title)).toEqual(CHANTIERS[level.chantier].etapes);
      expect(level.learns.length).toBeGreaterThanOrEqual(4);
    }
  });

  it("ne disent jouable qu'un niveau dont les 21 missions existent", () => {
    for (const level of LEVELS) {
      const count = MISSIONS.filter((m) => m.chantier === level.chantier).length;
      if (level.available) expect(count).toBe(21);
      else expect(count).toBeLessThan(21);
    }
    expect(levelOfChantier("ci").available).toBe(true);
  });

  it("commencent au niveau 1 sans choix, la classe ne fait que conseiller", () => {
    expect(DEFAULT_LEVEL).toBe(1);
    expect(advisedLevelForClass("CM2")).toBe(6);
    expect(advisedLevelForClass(undefined)).toBe(1);
    expect(isLevelNumber(0)).toBe(false);
    expect(isLevelNumber(2.5)).toBe(false);
    expect(isLevelNumber(6)).toBe(true);
  });
});

describe("qui choisit le niveau", () => {
  const base = { isGuardian: false, staffOfSchool: false, teachesStudent: false };

  it("l'école choisit pour un enfant inscrit ; le parent ne peut pas", () => {
    expect(mayChooseLevel({ ...base, role: "directeur", manager: "ecole", staffOfSchool: true })).toBe(true);
    expect(mayChooseLevel({ ...base, role: "professeur", manager: "ecole", teachesStudent: true })).toBe(true);
    expect(mayChooseLevel({ ...base, role: "professeur", manager: "ecole" })).toBe(false);
    expect(mayChooseLevel({ ...base, role: "parent", manager: "ecole", isGuardian: true })).toBe(false);
  });

  it("la famille choisit pour un enfant sans école", () => {
    expect(mayChooseLevel({ ...base, role: "parent", manager: "famille", isGuardian: true })).toBe(true);
    expect(mayChooseLevel({ ...base, role: "parent", manager: "famille" })).toBe(false);
    expect(mayChooseLevel({ ...base, role: "directeur", manager: "famille", staffOfSchool: true })).toBe(false);
  });

  it("l'admin peut toujours, l'enfant jamais", () => {
    expect(mayChooseLevel({ ...base, role: "admin", manager: "ecole" })).toBe(true);
    expect(mayChooseLevel({ ...base, role: "student", manager: "famille", isGuardian: true })).toBe(false);
  });
});

describe("le niveau monte avec les défis", async () => {
  const { effectiveLevel } = await import("../levels");
  it("le choix de l'adulte est un plancher ; les trois défis d'un niveau ouvrent le suivant", () => {
    expect(effectiveLevel(1, {})).toBe(1);
    expect(effectiveLevel(2, {})).toBe(2);
    expect(effectiveLevel(1, { "ci-1-7": 3, "ci-2-7": 3 })).toBe(1);
    expect(effectiveLevel(1, { "ci-1-7": 3, "ci-2-7": 3, "ci-3-7": 1 })).toBe(2);
    expect(effectiveLevel(1, { "ci-1-7": 3, "ci-2-7": 3, "ci-3-7": 1, "cp-1-7": 2, "cp-2-7": 2, "cp-3-7": 2 })).toBe(3);
    // Pas au-delà du dernier niveau construit.
    const all = { "ci-1-7": 3, "ci-2-7": 3, "ci-3-7": 1, "cp-1-7": 2, "cp-2-7": 2, "cp-3-7": 2, "ce1-1-7": 2, "ce1-2-7": 2, "ce1-3-7": 2 };
    expect(effectiveLevel(1, all)).toBe(4);
    const upToCe2 = { ...all, "ce2-1-7": 1, "ce2-2-7": 1, "ce2-3-7": 1 };
    expect(effectiveLevel(1, upToCe2)).toBe(5);
    const upToCm1 = { ...upToCe2, "cm1-1-7": 1, "cm1-2-7": 1, "cm1-3-7": 1 };
    expect(effectiveLevel(1, upToCm1)).toBe(6);
    expect(effectiveLevel(1, { ...upToCm1, "cm2-1-7": 1, "cm2-2-7": 1, "cm2-3-7": 1 })).toBe(6);
  });
});
