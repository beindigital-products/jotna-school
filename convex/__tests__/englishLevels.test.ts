import { describe, expect, it } from "vitest";
import {
  effectiveLevel,
  mayChooseLevel,
  stageOfLevel,
} from "../english/levels";
import { isLessonUnlocked, nextReview, REVIEW_INTERVAL_DAYS } from "../english/progressRules";

describe("le niveau d'anglais : par la classe, ou choisi", () => {
  it("prend la classe quand personne n'a choisi", () => {
    expect(effectiveLevel({ chosen: null, klass: "CI" })).toBe("decouverte");
    expect(effectiveLevel({ chosen: null, klass: "CE2" })).toBe("debrouille");
    expect(effectiveLevel({ chosen: null, klass: "CM1" })).toBe("parle");
    expect(effectiveLevel({ chosen: null, klass: undefined })).toBe("decouverte");
  });

  it("le choix d'un adulte passe avant la classe, dans les deux sens", () => {
    expect(effectiveLevel({ chosen: "parle", klass: "CP" })).toBe("parle");
    expect(effectiveLevel({ chosen: "decouverte", klass: "CM2" })).toBe("decouverte");
    expect(stageOfLevel("debrouille")).toBe(2);
  });

  it("un parent, le maître de la classe, le directeur ou l'admin choisissent ; jamais l'élève", () => {
    const base = { isGuardian: false, teachesStudent: false, directsSchool: false };
    expect(mayChooseLevel({ ...base, role: "parent", isGuardian: true })).toBe(true);
    expect(mayChooseLevel({ ...base, role: "professeur", teachesStudent: true })).toBe(true);
    expect(mayChooseLevel({ ...base, role: "directeur", directsSchool: true })).toBe(true);
    expect(mayChooseLevel({ ...base, role: "admin" })).toBe(true);
    expect(mayChooseLevel({ ...base, role: "parent" })).toBe(false);
    expect(mayChooseLevel({ ...base, role: "professeur" })).toBe(false);
    expect(mayChooseLevel({ ...base, role: "student", isGuardian: true })).toBe(false);
  });
});

describe("l'ouverture des leçons sur le chemin", () => {
  const completed = new Set(["l0", "l1"]);
  const order = ["l0", "l1", "l2", "l3", "l4", "l5"];

  it("ouvre tout jusqu'au début du niveau choisi, puis leçon après leçon", () => {
    // Le niveau choisi commence à l'indice 3 : l0 à l3 sont ouvertes.
    expect(isLessonUnlocked({ order, index: 3, completed: new Set(), floor: 3 })).toBe(true);
    expect(isLessonUnlocked({ order, index: 1, completed: new Set(), floor: 3 })).toBe(true);
    expect(isLessonUnlocked({ order, index: 4, completed: new Set(), floor: 3 })).toBe(false);
    expect(isLessonUnlocked({ order, index: 2, completed, floor: 0 })).toBe(true);
    expect(isLessonUnlocked({ order, index: 3, completed, floor: 0 })).toBe(false);
  });
});

describe("la révision des mots", () => {
  const now = Date.UTC(2026, 11, 4);
  const day = 24 * 60 * 60 * 1000;

  it("monte d'un cran sur une réussite, ne bouge pas sur un presque, descend sans passer sous zéro", () => {
    expect(nextReview({ strength: 1, verdict: "ok", now })).toEqual({ strength: 2, dueAt: now + REVIEW_INTERVAL_DAYS[2] * day });
    expect(nextReview({ strength: 2, verdict: "close", now }).strength).toBe(2);
    expect(nextReview({ strength: 2, verdict: "retry", now }).strength).toBe(1);
    expect(nextReview({ strength: 0, verdict: "retry", now })).toEqual({ strength: 0, dueAt: now + REVIEW_INTERVAL_DAYS[0] * day });
  });

  it("plafonne au dernier intervalle", () => {
    const last = REVIEW_INTERVAL_DAYS.length - 1;
    expect(nextReview({ strength: last, verdict: "ok", now }).strength).toBe(last);
  });
});
