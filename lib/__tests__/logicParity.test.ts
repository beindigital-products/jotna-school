import { describe, expect, it } from "vitest";
import {
  afterGoat,
  allEven,
  completeOk,
  findOk,
  flipCells,
  generateParity,
  gridText,
  locateFlip,
  oddLines,
  pairExplanations,
  parseGrid,
  suspects,
  trickWorks,
  withParity,
} from "@/lib/coding/logic/parity";
import { PARITY_STEPS } from "@/lib/coding/logic/parity.content";
import { PARITY_LINES } from "@/lib/coding/logic/parity.voix";

describe("la logique de la parité", () => {
  it("ajoute une ligne et une colonne qui rendent tout pair", () => {
    const full = withParity(parseGrid(["#.", "##"]));
    expect(gridText(full)).toEqual(["#.#", "##.", ".##"]);
    expect(allEven(full)).toBe(true);
  });

  it("retrouve un disque retourné au croisement des impairs", () => {
    const full = withParity(parseGrid(["#..", ".#.", "##."]));
    for (let row = 0; row < 4; row++) {
      for (let col = 0; col < 4; col++) {
        expect(locateFlip(flipCells(full, [{ row, col }]))).toEqual({ row, col });
      }
    }
  });

  it("vérifie la ligne et la colonne posées par l'enfant", () => {
    const data = parseGrid(["##.", "#..", ".#."]);
    // Lignes : 2, 1, 1 sombres ; colonnes : 2, 2, 0.
    expect(completeOk(data, [false, false, false, false], [false, true, true])).toBe(true);
    expect(completeOk(data, [false, false, false, false], [false, false, false])).toBe(false);
  });

  it("ne peut plus être sûr avec deux disques retournés", () => {
    const full = withParity(parseGrid(["#.#.", ".##.", "#..#", "..#."]));
    const diagonal = flipCells(full, [
      { row: 0, col: 0 },
      { row: 2, col: 3 },
    ]);
    expect(oddLines(diagonal)).toEqual({ rows: [0, 2], cols: [0, 3] });
    expect(pairExplanations(diagonal)).toHaveLength(2);
    expect(suspects(diagonal)).toHaveLength(4);
    const sameRow = flipCells(full, [
      { row: 1, col: 0 },
      { row: 1, col: 2 },
    ]);
    expect(oddLines(sameRow).rows).toEqual([]);
    expect(pairExplanations(sameRow).length).toBe(5);
    expect(suspects(sameRow)).toHaveLength(10);
  });
});

describe("le générateur de la parité", () => {
  const seeds = Array.from({ length: 60 }, (_, i) => `graine-${i}`);
  for (const tier of [0, 1, 2, 3]) {
    it(`palier ${tier} : 60 tours qui marchent`, () => {
      for (const seed of seeds) {
        const challenge = generateParity(seed, tier);
        const data = parseGrid(challenge.data);
        const n = data.length;
        expect(challenge.consigne in PARITY_LINES).toBe(true);
        expect(n).toBeGreaterThanOrEqual(3);
        expect(n).toBeLessThanOrEqual(5);
        data.forEach((line) => expect(line).toHaveLength(n));
        const dark = data.flat().filter(Boolean).length;
        expect(dark).toBeGreaterThanOrEqual(2);
        expect(dark).toBeLessThan(n * n);
        for (const cell of challenge.flips) {
          expect(cell.row).toBeLessThanOrEqual(n);
          expect(cell.col).toBeLessThanOrEqual(n);
        }
        expect(trickWorks(challenge)).toBe(true);
        if (challenge.mode === "double") {
          expect(challenge.flips).toHaveLength(2);
          expect(pairExplanations(afterGoat(challenge)).length).toBeGreaterThan(1);
        } else {
          expect(challenge.flips).toHaveLength(1);
          const found = locateFlip(afterGoat(challenge))!;
          expect(findOk(challenge, found)).toBe(true);
        }
        if (challenge.mode === "complete") {
          // L'enfant a quelque chose à poser : la parité n'est pas toute claire.
          const full = withParity(data);
          expect(full.some((line) => line[n]) || full[n].some(Boolean)).toBe(true);
        }
      }
    });
  }

  it("est déterministe", () => {
    expect(generateParity("abc", 2)).toEqual(generateParity("abc", 2));
    expect(new Set(seeds.map((seed) => generateParity(seed, 0).data.join("/"))).size).toBeGreaterThan(20);
  });
});

describe("les étapes de la parité", () => {
  const all = PARITY_STEPS.flatMap((step) => step.challenges);

  it("ont des ids uniques, bien formés, et 3 à 4 défis", () => {
    const ids = [...PARITY_STEPS.map((step) => step.id), ...all.map((c) => c.id)];
    expect(new Set(ids).size).toBe(ids.length);
    for (const step of PARITY_STEPS) {
      expect(step.id).toMatch(new RegExp(`^lg-parity-n${step.level}-[a-z]$`));
      expect(step.challenges.length).toBeGreaterThanOrEqual(3);
      expect(step.challenges.length).toBeLessThanOrEqual(4);
      step.challenges.forEach((challenge, rank) => expect(challenge.id).toBe(`${step.id}-${rank + 1}`));
      expect(step.story in PARITY_LINES).toBe(true);
    }
    expect(new Set(PARITY_STEPS.map((step) => step.level))).toEqual(new Set([4, 5, 6]));
  });

  it("chaque tour marche, sur une grille carrée, avec des phrases du catalogue", () => {
    for (const challenge of all) {
      const data = parseGrid(challenge.data);
      data.forEach((line) => expect(line).toHaveLength(data.length));
      expect(challenge.consigne in PARITY_LINES).toBe(true);
      expect(trickWorks(challenge)).toBe(true);
      for (const cell of challenge.flips) {
        expect(cell.row).toBeLessThanOrEqual(data.length);
        expect(cell.col).toBeLessThanOrEqual(data.length);
      }
    }
  });

  it("le CE2 retrouve, le CM1 pose la parité, le CM2 retourne deux disques", () => {
    const modes = (level: number) => new Set(PARITY_STEPS.filter((s) => s.level === level).flatMap((s) => s.challenges.map((c) => c.mode)));
    expect(modes(4)).toEqual(new Set(["find"]));
    expect(modes(5).has("complete")).toBe(true);
    expect(modes(6).has("double")).toBe(true);
  });
});
