import { describe, expect, it } from "vitest";
import {
  and,
  challengeTable,
  dependsOn,
  evaluate,
  generateValves,
  isConstant,
  isPipeable,
  lever,
  leversRow,
  not,
  or,
  pipeWidth,
  rowLevers,
  solvable,
  solveBuild,
  solveWater,
  tableMistakes,
  templateSlots,
  templateToExpr,
  truthTable,
  twoFieldsGood,
  waterOk,
  buildOk,
  type ValvesChallenge,
} from "@/lib/coding/logic/valves";
import { VALVES_STEPS } from "@/lib/coding/logic/valves.content";
import { VALVES_LINES } from "@/lib/coding/logic/valves.voix";

const A = lever(0);
const B = lever(1);
const C = lever(2);

describe("la logique des vannes", () => {
  it("évalue ET, OU, NON", () => {
    expect(truthTable(and(A, B), 2)).toEqual([false, false, false, true]);
    expect(truthTable(or(A, B), 2)).toEqual([false, true, true, true]);
    expect(truthTable(not(A), 1)).toEqual([true, false]);
    expect(truthTable(or(and(A, not(B)), and(not(A), B)), 2)).toEqual([false, true, true, false]);
    expect(evaluate(and(A, B, C), [true, true, true])).toBe(true);
  });

  it("numérote les lignes : la ligne 0 baisse tous les leviers", () => {
    expect(rowLevers(0, 3)).toEqual([false, false, false]);
    expect(rowLevers(4, 3)).toEqual([true, false, false]);
    for (let row = 0; row < 8; row++) expect(leversRow(rowLevers(row, 3))).toBe(row);
  });

  it("sait si un circuit se dessine en tuyaux, et ce dont il dépend", () => {
    expect(isPipeable(and(not(A), B))).toBe(true);
    expect(isPipeable(not(and(A, B)))).toBe(false);
    expect(dependsOn(or(A, and(A, B)), 2, 1)).toBe(false);
    expect(pipeWidth(or(and(A, B), or(C, A)))).toBe(3);
  });

  it("arrose le champ sans la chèvre, et trouve la solution la plus proche", () => {
    const challenge: ValvesChallenge = {
      kind: "valves",
      id: "t",
      consigne: "valves.consigne.deux",
      mode: "twoFields",
      inputs: 2,
      circuit: or(A, B),
      goat: A,
      start: [true, false],
    };
    expect(waterOk(challenge, [true, false])).toBe(false);
    expect(waterOk(challenge, [false, true])).toBe(true);
    expect(solveWater(challenge)).toEqual([false, true]);
    expect(twoFieldsGood(challenge)).toBe(true);
  });

  it("corrige une table ligne par ligne", () => {
    const challenge: ValvesChallenge = { kind: "valves", id: "t", consigne: "valves.consigne.table", mode: "table", inputs: 2, circuit: and(A, B) };
    expect(tableMistakes(challenge, [false, false, false, true])).toEqual([]);
    expect(tableMistakes(challenge, [false, null, true, true])).toEqual([1, 2]);
  });

  it("remplit un gabarit : un OU exclusif avec des tuiles", () => {
    const template = {
      op: "gate" as const,
      id: "g1",
      a: { op: "gate" as const, id: "g2", a: { op: "leaf" as const, id: "f1", v: 0 }, b: { op: "leaf" as const, id: "f2", v: 1 } },
      b: { op: "gate" as const, id: "g3", a: { op: "leaf" as const, id: "f3", v: 0 }, b: { op: "leaf" as const, id: "f4", v: 1 } },
    };
    const challenge: ValvesChallenge = {
      kind: "valves",
      id: "t",
      consigne: "valves.consigne.construis",
      mode: "build",
      inputs: 2,
      template,
      target: [false, true, true, false],
    };
    expect(templateToExpr(template, { f1: "plain", f2: "plain", f3: "plain", f4: "plain" })).toBeNull();
    expect(buildOk(challenge, { g1: "or", g2: "and", g3: "and", f1: "plain", f2: "not", f3: "not", f4: "plain" })).toBe(true);
    const solution = solveBuild(challenge);
    expect(solution).not.toBeNull();
    expect(buildOk(challenge, solution!)).toBe(true);
  });
});

describe("le générateur des vannes", () => {
  const seeds = Array.from({ length: 60 }, (_, i) => `graine-${i}`);
  for (const tier of [0, 1, 2, 3]) {
    it(`palier ${tier} : 60 défis résolubles, jamais constants, qui tiennent dans l'écran`, () => {
      for (const seed of seeds) {
        const challenge = generateValves(seed, tier);
        expect(challenge.kind).toBe("valves");
        expect(challenge.consigne in VALVES_LINES).toBe(true);
        expect(solvable(challenge)).toBe(true);
        expect(challenge.inputs).toBeGreaterThanOrEqual(1);
        expect(challenge.inputs).toBeLessThanOrEqual(4);
        const table = challengeTable(challenge);
        expect(isConstant(table)).toBe(false);
        if (challenge.circuit) {
          expect(isPipeable(challenge.circuit)).toBe(true);
          expect(pipeWidth(challenge.circuit)).toBeLessThanOrEqual(4);
          for (let v = 0; v < challenge.inputs; v++) expect(dependsOn(challenge.circuit, challenge.inputs, v)).toBe(true);
        }
        if (challenge.mode === "water" || challenge.mode === "twoFields") {
          // Le départ laisse le champ sec : l'enfant doit agir.
          expect(waterOk(challenge, challenge.start!)).toBe(false);
        }
        if (challenge.mode === "twoFields") expect(twoFieldsGood(challenge)).toBe(true);
        if (challenge.mode === "build") expect(templateSlots(challenge.template!).gates.length).toBeGreaterThan(0);
      }
    });
  }

  it("est déterministe, et varie d'une graine à l'autre", () => {
    expect(generateValves("abc", 1)).toEqual(generateValves("abc", 1));
    const tables = new Set(seeds.map((seed) => JSON.stringify(challengeTable(generateValves(seed, 2)))));
    expect(tables.size).toBeGreaterThan(5);
  });

  it("donne un mode par palier", () => {
    expect(generateValves("x", 0).mode).toBe("water");
    expect(["water", "twoFields"]).toContain(generateValves("x", 1).mode);
    expect(generateValves("x", 2).mode).toBe("table");
    expect(generateValves("x", 3).mode).toBe("build");
  });
});

describe("les étapes des vannes", () => {
  const all = VALVES_STEPS.flatMap((step) => step.challenges);

  it("ont des ids uniques, bien formés, et 3 à 4 défis", () => {
    const ids = [...VALVES_STEPS.map((step) => step.id), ...all.map((c) => c.id)];
    expect(new Set(ids).size).toBe(ids.length);
    for (const step of VALVES_STEPS) {
      expect(step.id).toMatch(new RegExp(`^lg-valves-n${step.level}-[a-z]$`));
      expect(step.challenges.length).toBeGreaterThanOrEqual(3);
      expect(step.challenges.length).toBeLessThanOrEqual(4);
      step.challenges.forEach((challenge, rank) => expect(challenge.id).toBe(`${step.id}-${rank + 1}`));
      expect(step.story in VALVES_LINES).toBe(true);
    }
  });

  it("couvrent le CE1 au CM2", () => {
    expect(new Set(VALVES_STEPS.map((step) => step.level))).toEqual(new Set([3, 4, 5, 6]));
    // Le CE1 : des vannes en série seulement.
    for (const challenge of VALVES_STEPS.filter((step) => step.level === 3).flatMap((step) => step.challenges)) {
      expect(challenge.mode).toBe("water");
    }
  });

  it("chaque défi se résout, part d'un champ sec, et dit des phrases du catalogue", () => {
    for (const challenge of all) {
      expect(challenge.consigne in VALVES_LINES).toBe(true);
      expect(solvable(challenge)).toBe(true);
      if (challenge.circuit) expect(isPipeable(challenge.circuit)).toBe(true);
      if (challenge.goat) expect(isPipeable(challenge.goat)).toBe(true);
      if (challenge.mode === "water" || challenge.mode === "twoFields") {
        expect(challenge.start).toHaveLength(challenge.inputs);
        expect(waterOk(challenge, challenge.start!)).toBe(false);
      }
      if (challenge.mode === "twoFields") expect(twoFieldsGood(challenge)).toBe(true);
      if (challenge.mode === "build") expect(challenge.target).toHaveLength(2 ** challenge.inputs);
    }
  });
});
