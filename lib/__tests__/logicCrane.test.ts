import { describe, expect, it } from "vitest";
import { CONSIGNES } from "@/lib/coding/consignes";
import {
  CRANE_STEP_CAP,
  cardAllowed,
  cardCount,
  craneChallengeOk,
  generateCrane,
  generateCraneFamily,
  programFits,
  referencePrefix,
  runCrane,
  type CraneChallenge,
  type CraneFamily,
  type CraneProgram,
} from "@/lib/coding/logic/crane";
import { CRANE_STEPS } from "@/lib/coding/logic/crane.content";
import { CRANE_LINES } from "@/lib/coding/logic/crane.voix";

const L = { op: "left" } as const;
const R = { op: "right" } as const;
const D = { op: "down" } as const;
const F1 = { op: "f1" } as const;

const yard = (over: Partial<CraneChallenge> = {}): CraneChallenge => ({
  kind: "crane",
  id: "t",
  consigne: "crane.c.move1",
  family: "move1",
  stacks: [["r"], [], []],
  goal: [[], ["r"], []],
  start: 0,
  slots: { main: 6 },
  flags: [],
  recursion: false,
  reference: { main: [D, R, D] },
  help: "crane.aide.move",
  ...over,
});

describe("le simulateur de la grue", () => {
  it("attrape, déplace, pose, et gagne dès que le but est atteint", () => {
    const run = runCrane(yard(), { main: [D, R, D, R, R, R] });
    expect(run.outcome).toBe("win");
    expect(run.frames.map((f) => f.action.kind)).toEqual(["pick", "move", "drop"]);
  });

  it("s'arrête au bord du port", () => {
    expect(runCrane(yard(), { main: [L] }).outcome).toBe("wall");
  });

  it("dit « fin » quand les cartes sont jouées sans le but", () => {
    expect(runCrane(yard(), { main: [D, R] }).outcome).toBe("end");
  });

  it("descendre à vide sur une colonne vide n'attrape rien", () => {
    const run = runCrane(yard({ start: 1 }), { main: [D] });
    expect(run.frames[0].action.kind).toBe("grabNothing");
    expect(run.final.held).toBeNull();
  });

  it("refuse une pile trop haute", () => {
    const c = yard({ stacks: [["r"], ["b", "b", "b", "b", "b", "b"], []], goal: [[], [], ["r"]] });
    expect(runCrane(c, { main: [D, R, D] }).outcome).toBe("tooHigh");
  });

  it("une carte à drapeau ne joue que si la pince tient sa couleur", () => {
    const run = runCrane(yard(), { main: [D, { op: "right", flag: "b" }, { op: "right", flag: "r" }, D] });
    expect(run.frames.map((f) => f.action.kind)).toEqual(["pick", "skip", "move", "drop"]);
    expect(run.outcome).toBe("win");
    const empty = runCrane(yard(), { main: [{ op: "down", flag: "empty" }, { op: "down", flag: "empty" }] });
    expect(empty.frames.map((f) => f.action.kind)).toEqual(["pick", "skip"]);
  });

  it("une fonction s'appelle et revient ; la récursion s'arrête au but", () => {
    const c = yard({ stacks: [["r", "b", "y"], [], []], goal: [[], ["y", "b", "r"], []] });
    expect(runCrane(c, { main: [F1, F1, F1], f1: [D, R, D, L] }).outcome).toBe("win");
    expect(runCrane(c, { main: [F1], f1: [D, R, D, L, F1] }).outcome).toBe("win");
  });

  it("une récursion sans but tourne en rond jusqu'au plafond", () => {
    const run = runCrane(yard(), { main: [F1], f1: [R, L, F1] });
    expect(run.outcome).toBe("loop");
    expect(run.frames).toHaveLength(CRANE_STEP_CAP);
  });

  it("sans récursion, une fonction n'appelle que les suivantes", () => {
    const c = yard({ slots: { main: 3, f1: 3, f2: 3 } });
    expect(cardAllowed(c, "f1", "f1")).toBe(false);
    expect(cardAllowed(c, "f1", "f2")).toBe(true);
    expect(cardAllowed(c, "f2", "f1")).toBe(false);
    expect(cardAllowed(c, "main", "f2")).toBe(true);
    expect(cardAllowed(c, "main", "f3")).toBe(false);
    expect(cardAllowed({ ...c, recursion: true }, "f1", "f1")).toBe(true);
  });

  it("l'aide pose les cartes de la référence, ligne après ligne", () => {
    const ref: CraneProgram = { main: [F1, F1], f1: [D, R, D, L] };
    expect(referencePrefix(ref, 1)).toEqual({ main: [F1], f1: [] });
    expect(referencePrefix(ref, 3)).toEqual({ main: [F1, F1], f1: [D] });
    expect(cardCount(referencePrefix(ref, 99))).toBe(6);
  });
});

describe("le générateur", () => {
  for (const tier of [0, 1, 2, 3]) {
    it(`palier ${tier} : 60 graines, chaque défi est résoluble dans ses cases`, () => {
      const ids = new Set<string>();
      for (let i = 0; i < 60; i++) {
        const c = generateCrane(`graine-${i}`, tier);
        expect(craneChallengeOk(c), c.id).toBe(true);
        expect(programFits(c, c.reference)).toBe(true);
        expect(runCrane(c, c.reference).outcome).toBe("win");
        expect(CONSIGNES[c.consigne]).toBeTruthy();
        expect(CONSIGNES[c.help]).toBeTruthy();
        if (tier === 0) expect(c.slots.f1).toBeUndefined();
        if (tier === 1) expect(c.slots.f2).toBeUndefined();
        if (tier === 3) expect(c.recursion).toBe(true);
        ids.add(JSON.stringify([c.stacks, c.goal, c.start]));
      }
      expect(ids.size).toBeGreaterThan(5);
    });
  }

  it("est déterministe", () => {
    expect(generateCrane("x", 2)).toEqual(generateCrane("x", 2));
  });

  it("chaque famille rend un défi juste", () => {
    const families: CraneFamily[] = ["move1", "move2", "stack", "row", "double", "sort", "recStack", "recRow", "recSort"];
    for (const family of families) for (let i = 0; i < 20; i++) expect(craneChallengeOk(generateCraneFamily(`f${i}`, family))).toBe(true);
  });

  it("avec une fonction, le programme à plat ne tient pas dans la ligne principale", () => {
    for (let i = 0; i < 30; i++) {
      const c = generateCrane(`plat-${i}`, 1);
      const flat = runCrane(c, c.reference).frames.filter((f) => f.action.kind !== "call").length;
      expect(flat).toBeGreaterThan(c.slots.main);
    }
  });

  it("en CM2, la récursion sert : la ligne principale n'a qu'une case", () => {
    for (let i = 0; i < 30; i++) expect(generateCrane(`rec-${i}`, 3).slots.main).toBe(1);
  });
});

describe("le contenu figé", () => {
  const all = CRANE_STEPS.flatMap((step) => step.challenges);

  it("des étapes de 3 à 4 défis, du CE1 au CM2, aux ids uniques et bien formés", () => {
    const ids = new Set<string>();
    for (const step of CRANE_STEPS) {
      expect(step.level).toBeGreaterThanOrEqual(3);
      expect(step.level).toBeLessThanOrEqual(6);
      expect(step.id).toMatch(new RegExp(`^lg-crane-n${step.level}-[a-z]$`));
      expect(step.challenges.length).toBeGreaterThanOrEqual(3);
      expect(step.challenges.length).toBeLessThanOrEqual(4);
      expect(ids.has(step.id)).toBe(false);
      ids.add(step.id);
      step.challenges.forEach((c, i) => {
        expect(c.id).toBe(`${step.id}-${i + 1}`);
        expect(ids.has(c.id)).toBe(false);
        ids.add(c.id);
      });
    }
    expect(new Set(CRANE_STEPS.map((s) => s.level))).toEqual(new Set([3, 4, 5, 6]));
  });

  it("chaque défi tient debout et sa référence gagne", () => {
    for (const c of all) expect(craneChallengeOk(c), c.id).toBe(true);
  });

  it("CE1 sans fonction, CE2 avec F1 seule, CM1 avec F2, CM2 avec récursion", () => {
    for (const step of CRANE_STEPS) {
      for (const c of step.challenges) {
        if (step.level === 3) expect(c.slots.f1).toBeUndefined();
        if (step.level === 4) expect([c.slots.f1 !== undefined, c.slots.f2]).toEqual([true, undefined]);
        if (step.level === 5) expect(c.slots.f2).toBeDefined();
        if (step.level === 6) expect(c.recursion).toBe(true);
      }
    }
  });

  it("chaque phrase dite a sa clé dans CRANE_LINES", () => {
    const keys = new Set(Object.keys(CRANE_LINES));
    for (const step of CRANE_STEPS) {
      expect(keys.has(step.story)).toBe(true);
      for (const c of step.challenges) {
        expect(keys.has(c.consigne)).toBe(true);
        expect(keys.has(c.help)).toBe(true);
      }
    }
    for (const key of Object.keys(CRANE_LINES)) expect(key.startsWith("crane.")).toBe(true);
  });

  it("aucune phrase ne dit « faux », « raté » ou « erreur », et « pile » en fin de phrase a sa virgule", () => {
    for (const text of Object.values(CRANE_LINES)) {
      expect(text).not.toMatch(/(^|[^a-zà-ÿ])(faux|fausse|raté|erreur)(?![a-zà-ÿ])/i);
      expect(text).not.toMatch(/[^,…] pile[.!?]/);
    }
  });
});
