import { describe, expect, it } from "vitest";
import {
  FAMILY_CHALLENGES,
  bandForClass,
  familyWeekKey,
  pickFamilyChallenge,
} from "../family-challenges";

describe("le défi famille", () => {
  it("a des clés uniques et des textes complets", () => {
    const keys = FAMILY_CHALLENGES.map((c) => c.key);
    expect(new Set(keys).size).toBe(keys.length);
    for (const c of FAMILY_CHALLENGES) {
      expect(c.howTo.length).toBeGreaterThan(40);
      expect(c.kidLine.length).toBeLessThan(70);
      expect(c.minutes).toBeGreaterThanOrEqual(5);
      expect(c.minutes).toBeLessThanOrEqual(15);
    }
  });

  it("couvre chaque thème dans chaque tranche d'âge", () => {
    for (const band of ["petits", "moyens", "grands"] as const) {
      const themes = new Set(FAMILY_CHALLENGES.filter((c) => c.band === band).map((c) => c.theme));
      expect(themes.size).toBe(6);
    }
  });

  it("range les classes en trois tranches", () => {
    expect(bandForClass("CI")).toBe("petits");
    expect(bandForClass("CP")).toBe("petits");
    expect(bandForClass("CE2")).toBe("moyens");
    expect(bandForClass("CM2")).toBe("grands");
    expect(bandForClass(null)).toBe("petits");
  });

  it("prend le lundi comme clé de semaine", () => {
    expect(familyWeekKey(Date.UTC(2026, 11, 13, 20))).toBe("2026-12-07"); // dimanche
    expect(familyWeekKey(Date.UTC(2026, 11, 7, 0))).toBe("2026-12-07"); // lundi
    expect(familyWeekKey(Date.UTC(2026, 11, 14, 1))).toBe("2026-12-14");
  });

  it("donne le même défi toute la semaine, à la bonne tranche", () => {
    const a = pickFamilyChallenge("kid1", "CE1", "2026-12-07");
    expect(pickFamilyChallenge("kid1", "CE1", "2026-12-07")).toBe(a);
    expect(a.band).toBe("moyens");
  });

  it("change de thème d'une semaine à l'autre", () => {
    const weeks = ["2026-12-07", "2026-12-14", "2026-12-21", "2026-12-28"];
    const themes = weeks.map((w) => pickFamilyChallenge("kid1", "CM1", w).theme);
    for (let i = 1; i < themes.length; i++) expect(themes[i]).not.toBe(themes[i - 1]);
  });
});
