import { existsSync } from "fs";
import path from "path";
import { describe, expect, it } from "vitest";
import {
  ATTR_VALUES,
  DEDUCE_TIERS,
  VALUE_ATTR,
  cellKey,
  checkDeduce,
  clueHolds,
  clueKey,
  clueText,
  generateDeduce,
  genericClueKey,
  nextYesCell,
  solveDeduce,
  valueImage,
  type DeduceChallenge,
  type DeduceMark,
} from "@/lib/coding/logic/deduce";
import { DEDUCE_STEPS } from "@/lib/coding/logic/deduce.content";
import { DEDUCE_LINES } from "@/lib/coding/logic/deduce.voix";

const LINES: Record<string, string> = DEDUCE_LINES;

/** Toutes les bonnes cases cochées « oui ». */
const solvedMarks = (challenge: DeduceChallenge) => {
  const marks: Record<string, DeduceMark> = {};
  challenge.solution.forEach((row, a) => row.forEach((value, k) => (marks[cellKey(a, k, value)] = "yes")));
  return marks;
};

/** Le puzzle a une seule solution, la sienne, et aucun indice n'est de trop. */
function expectSound(challenge: DeduceChallenge) {
  const solutions = solveDeduce(challenge, 3);
  expect(solutions).toHaveLength(1);
  expect(solutions[0]).toEqual(challenge.solution);
  for (const clue of challenge.clues) expect(clueHolds(challenge, challenge.solution, clue)).toBe(true);
  // Chaque sorte a autant de choses que d'enfants, toutes de la bonne sorte.
  for (const { attr, values } of challenge.attrs) {
    expect(values).toHaveLength(challenge.kids.length);
    for (const value of values) expect(VALUE_ATTR[value]).toBe(attr);
  }
  expect(new Set(challenge.kids).size).toBe(challenge.kids.length);
}

describe("la logique de « Qui est qui ? »", () => {
  const base: DeduceChallenge = {
    kind: "deduce",
    id: "t",
    consigne: "deduce.consigne",
    kids: ["awa", "moussa", "fatou"],
    attrs: [{ attr: "fruit", values: ["mangue", "banane", "orange"] }],
    clues: [],
    solution: [["mangue", "banane", "orange"]],
    bravo: "deduce.bravo",
  };
  const world = base.solution;

  it("lit chaque type d'indice", () => {
    expect(clueHolds(base, world, { type: "is", kid: "awa", value: "mangue" })).toBe(true);
    expect(clueHolds(base, world, { type: "not", kid: "awa", value: "mangue" })).toBe(false);
    expect(clueHolds(base, world, { type: "left", kid: "fatou", value: "mangue" })).toBe(true);
    expect(clueHolds(base, world, { type: "left", kid: "awa", value: "orange" })).toBe(false);
    expect(clueHolds(base, world, { type: "next", kid: "moussa", value: "orange" })).toBe(true);
    expect(clueHolds(base, world, { type: "next", kid: "awa", value: "orange" })).toBe(false);
    // Si … alors : faux seulement quand la première moitié est vraie et la seconde fausse.
    const ifClue = { type: "if", kid: "awa", value: "mangue", then: { kid: "moussa", value: "orange" } } as const;
    expect(clueHolds(base, world, ifClue)).toBe(false);
    expect(clueHolds(base, [["banane", "mangue", "orange"]], ifClue)).toBe(true);
  });

  it("trouve toutes les répartitions possibles, puis une seule avec assez d'indices", () => {
    expect(solveDeduce(base)).toHaveLength(6);
    const clues = [
      { type: "is", kid: "awa", value: "mangue" },
      { type: "not", kid: "fatou", value: "banane" },
    ] as const;
    expect(solveDeduce({ ...base, clues })).toEqual([world]);
  });

  it("dit les indices en français simple", () => {
    expect(clueText({ type: "not", kid: "ibou", value: "orange" })).toBe("Ibou ne mange pas l'orange.");
    expect(clueText({ type: "next", kid: "awa", value: "chat" })).toBe("L'enfant qui garde le chat est assis à côté d'Awa.");
    expect(clueText({ type: "is", kid: "fatou", value: "bleu" })).toBe("Fatou porte le boubou bleu.");
    expect(clueText({ type: "if", kid: "awa", value: "mangue", then: { kid: "ibou", value: "poule" } })).toBe(
      "Si Awa mange la mangue, alors Ibou garde la poule.",
    );
  });

  it("juge la grille : gagné, case de trop, pas fini", () => {
    const challenge = DEDUCE_STEPS[3].challenges[0];
    expect(checkDeduce(challenge, solvedMarks(challenge)).won).toBe(true);
    expect(checkDeduce(challenge, {})).toEqual({ complete: false, wrong: [], won: false });
    const [first] = challenge.attrs[0].values.filter((value) => value !== challenge.solution[0][0]);
    const bad = { ...solvedMarks(challenge), [cellKey(0, 0, first)]: "yes" as const };
    expect(checkDeduce(challenge, bad).wrong).toEqual([cellKey(0, 0, first)]);
    expect(checkDeduce(challenge, bad).won).toBe(false);
    const no = { [cellKey(0, 0, challenge.solution[0][0])]: "no" as const };
    expect(checkDeduce(challenge, no).wrong).toHaveLength(1);
  });

  it("l'aide montre une bonne case pas encore cochée, jusqu'à la dernière", () => {
    const challenge = DEDUCE_STEPS[4].challenges[0];
    const marks: Record<string, DeduceMark> = {};
    for (let i = 0; i < 20; i++) {
      const key = nextYesCell(challenge, marks);
      if (!key) break;
      expect(solvedMarks(challenge)[key]).toBe("yes");
      marks[key] = "yes";
    }
    expect(checkDeduce(challenge, marks).won).toBe(true);
  });
});

describe("le générateur de « Qui est qui ? »", () => {
  const seeds = Array.from({ length: 60 }, (_, i) => `graine-${i}`);

  it.each(DEDUCE_TIERS.map((spec, tier) => [tier, spec] as const))("palier %i : solution unique, indices utiles, types voulus", (tier, spec) => {
    for (const seed of seeds) {
      const challenge = generateDeduce(seed, tier);
      expectSound(challenge);
      expect(challenge.kids).toHaveLength(spec.kids);
      expect(challenge.attrs.map((entry) => entry.attr)).toEqual(spec.attrs);
      expect(challenge.clues.length).toBeLessThanOrEqual(spec.max);
      for (const clue of challenge.clues) expect(Object.keys(spec.weights)).toContain(clue.type);
      for (const type of spec.must) expect(challenge.clues.some((clue) => clue.type === type)).toBe(true);
      for (const [type, most] of Object.entries(spec.cap ?? {})) {
        expect(challenge.clues.filter((clue) => clue.type === type).length).toBeLessThanOrEqual(most!);
      }
      // Aucun indice de trop : sans lui, plusieurs répartitions restent.
      for (let i = 0; i < challenge.clues.length; i++) {
        const without = { ...challenge, clues: challenge.clues.filter((_, j) => j !== i) };
        expect(solveDeduce(without, 2).length).toBe(2);
      }
      // Chaque indice se dit : sa phrase propre ou celle de son type.
      for (const clue of challenge.clues) expect(LINES[clueKey(clue)] ?? LINES[genericClueKey(clue)]).toBeTruthy();
      expect(LINES[challenge.consigne]).toBeTruthy();
    }
  });

  it("rend le même puzzle pour la même graine", () => {
    expect(generateDeduce("abc", 4)).toEqual(generateDeduce("abc", 4));
    expect(generateDeduce("abc", 5)).not.toEqual(generateDeduce("abd", 5));
  });
});

describe("les étapes figées de « Qui est qui ? »", () => {
  const all = DEDUCE_STEPS.flatMap((step) => step.challenges);

  it("couvrent le CI au CM2, avec des identifiants uniques et bien formés", () => {
    expect(DEDUCE_STEPS.map((step) => step.level)).toEqual([1, 2, 3, 4, 5, 6]);
    const ids = [...DEDUCE_STEPS.map((step) => step.id), ...all.map((challenge) => challenge.id)];
    expect(new Set(ids).size).toBe(ids.length);
    for (const step of DEDUCE_STEPS) {
      expect(step.id).toMatch(new RegExp(`^lg-deduce-n${step.level}-[a-z]$`));
      expect(step.challenges.length).toBeGreaterThanOrEqual(3);
      expect(step.challenges.length).toBeLessThanOrEqual(4);
      step.challenges.forEach((challenge, i) => expect(challenge.id).toBe(`${step.id}-${i + 1}`));
      expect(LINES[step.story]).toBeTruthy();
      expect(step.title.length).toBeGreaterThan(0);
    }
  });

  it("chaque défi a une seule solution, la sienne", () => {
    for (const challenge of all) {
      expect(challenge.kind).toBe("deduce");
      expectSound(challenge);
    }
  });

  it("chaque phrase existe : consigne, bravo, indices (texte exact), enfants, choses", () => {
    for (const challenge of all) {
      expect(LINES[challenge.consigne]).toBeTruthy();
      expect(LINES[challenge.bravo]).toBeTruthy();
      for (const clue of challenge.clues) expect(LINES[clueKey(clue)]).toBe(clueText(clue));
      for (const kid of challenge.kids) expect(LINES[`deduce.enfant.${kid}`]).toBeTruthy();
      for (const { values } of challenge.attrs) for (const value of values) expect(LINES[`deduce.valeur.${value}`]).toBeTruthy();
    }
  });

  it("suit le programme : CI 2×1 en images, CE2 avec « n'est pas », CM2 4×2 avec voisins et si… alors", () => {
    const shape = (level: number) => DEDUCE_STEPS.find((step) => step.level === level)!.challenges;
    for (const challenge of shape(1)) {
      expect([challenge.kids.length, challenge.attrs.length]).toEqual([2, 1]);
    }
    for (const challenge of shape(2)) expect([challenge.kids.length, challenge.attrs.length]).toEqual([2, 2]);
    for (const challenge of shape(3)) expect([challenge.kids.length, challenge.attrs.length]).toEqual([3, 1]);
    for (const challenge of shape(4)) {
      expect([challenge.kids.length, challenge.attrs.length]).toEqual([3, 2]);
      expect(challenge.clues.some((clue) => clue.type === "not")).toBe(true);
    }
    for (const challenge of shape(5)) expect([challenge.kids.length, challenge.attrs.length]).toEqual([3, 3]);
    for (const challenge of shape(6)) {
      expect([challenge.kids.length, challenge.attrs.length]).toEqual([4, 2]);
      expect(challenge.clues.some((clue) => clue.type === "next")).toBe(true);
      expect(challenge.clues.some((clue) => clue.type === "if")).toBe(true);
    }
  });

  it("en CI et CP, chaque chose nommée a son image dans le catalogue", () => {
    for (const step of DEDUCE_STEPS.filter((entry) => entry.level <= 2)) {
      for (const challenge of step.challenges) {
        for (const { values } of challenge.attrs) {
          for (const value of values) {
            const image = valueImage(value);
            expect(image).toBeTruthy();
            expect(existsSync(path.join(process.cwd(), "public", image!))).toBe(true);
          }
        }
      }
    }
    // Toutes les choses du jeu, d'ailleurs, sauf les couleurs de boubou.
    for (const value of [...ATTR_VALUES.fruit, ...ATTR_VALUES.animal]) {
      expect(existsSync(path.join(process.cwd(), "public", valueImage(value)!))).toBe(true);
    }
  });
});

describe("les phrases de « Qui est qui ? »", () => {
  it("sont préfixées, non vides, sans « faux » ni « erreur », et un « pile » final a sa virgule", () => {
    for (const [key, text] of Object.entries(LINES)) {
      expect(key.startsWith("deduce.")).toBe(true);
      expect(text.trim().length).toBeGreaterThan(0);
      expect(text).not.toMatch(/\b(faux|fausse|raté|erreur)\b/i);
      expect(text).not.toMatch(/[^,] pile[.!?]*$/);
    }
  });
});
