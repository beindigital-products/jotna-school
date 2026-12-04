import { describe, expect, it } from "vitest";
import {
  MAX_STEPS,
  countBlocks,
  runProgram,
  shortestLength,
  type Block,
  type Level,
} from "@/lib/coding/engine";

/**
 * Le moteur du module « Code avec Pio », vu par son interface publique :
 * un niveau et un programme entrent, la suite des pas de Bitou et un verdict
 * sortent. Les valeurs attendues sont écrites à la main, case par case.
 */

const up: Block = { kind: "move", dir: "up" };
const down: Block = { kind: "move", dir: "down" };
const left: Block = { kind: "move", dir: "left" };
const right: Block = { kind: "move", dir: "right" };
const pick: Block = { kind: "pick" };
const repeat = (times: number, ...body: Block[]): Block => ({
  kind: "repeat",
  times,
  body,
});

/** La grille de la leçon 3 : Bitou en bas à gauche, la pile en haut au milieu. */
const lesson3: Level = {
  id: "test-fleches",
  rows: [".P.", ".S.", "B.."],
  maxBlocks: 6,
};

/** Une allée : cinq pas à droite jusqu'à la pile. */
const alley: Level = { id: "test-allee", rows: ["B....P"], maxBlocks: 4 };

/** Deux boulons sur le chemin de la pile. */
const bolts: Level = {
  id: "test-boulons",
  rows: ["o.P", "...", "Bo."],
  maxBlocks: 8,
};

describe("runProgram", () => {
  it("mène Bitou à la pile quand les flèches sont justes", () => {
    const result = runProgram(lesson3, [up, up, right]);

    expect(result.outcome).toBe("success");
    expect(result.steps.map((step) => step.pos)).toEqual([
      { row: 1, col: 0 },
      { row: 0, col: 0 },
      { row: 0, col: 1 },
    ]);
  });

  it("arrête Bitou contre une pierre, sans le déplacer, et dit quelle carte est en cause", () => {
    const result = runProgram(lesson3, [right, up, up]);

    expect(result.outcome).toBe("bump");
    expect(result.steps).toHaveLength(2);
    expect(result.steps[1]).toMatchObject({
      index: 1,
      kind: "bump",
      pos: { row: 2, col: 1 },
    });
  });

  it("arrête Bitou au bord de la grille", () => {
    const result = runProgram(lesson3, [left]);

    expect(result.outcome).toBe("bump");
    expect(result.steps[0].pos).toEqual({ row: 2, col: 0 });
  });

  it("dit que le programme est trop court quand Bitou n'est pas arrivé", () => {
    expect(runProgram(lesson3, [up, up]).outcome).toBe("incomplete");
    expect(runProgram(lesson3, []).outcome).toBe("incomplete");
  });

  it("s'arrête dès la pile atteinte, même s'il reste des cartes", () => {
    const result = runProgram(lesson3, [up, up, right, right, down]);

    expect(result.outcome).toBe("success");
    expect(result.steps).toHaveLength(3);
  });

  it("répète une carte, et garde le rang de la boucle pour chaque pas", () => {
    const result = runProgram(alley, [repeat(5, right)]);

    expect(result.outcome).toBe("success");
    expect(result.steps.map((step) => step.pos.col)).toEqual([1, 2, 3, 4, 5]);
    expect(result.steps.every((step) => step.index === 0)).toBe(true);
  });

  it("répète un groupe de cartes dans l'ordre", () => {
    const stairs: Level = {
      id: "test-escalier",
      rows: ["..P", ".#.", "B.."].map((row) => row.replace("#", ".")),
      maxBlocks: 4,
    };

    const result = runProgram(stairs, [repeat(2, up, right)]);

    expect(result.outcome).toBe("success");
    expect(result.steps.map((step) => step.pos)).toEqual([
      { row: 1, col: 0 },
      { row: 1, col: 1 },
      { row: 0, col: 1 },
      { row: 0, col: 2 },
    ]);
  });

  it("ne réussit qu'avec tous les boulons ramassés", () => {
    const withoutBolts = runProgram(bolts, [up, up, right, right]);
    expect(withoutBolts.outcome).toBe("incomplete");
    expect(withoutBolts.bolts).toBe(0);
    expect(withoutBolts.boltsTotal).toBe(2);

    const withBolts = runProgram(bolts, [
      right,
      pick,
      left,
      up,
      up,
      pick,
      right,
      right,
    ]);
    expect(withBolts.outcome).toBe("success");
    expect(withBolts.bolts).toBe(2);
  });

  it("ne gronde pas un « ramasse » posé sur une case vide", () => {
    const result = runProgram(lesson3, [pick, up, up, right]);

    expect(result.outcome).toBe("success");
    expect(result.steps[0]).toMatchObject({ kind: "pick-miss", bolts: 0 });
  });

  it("coupe une boucle qui tourne à vide", () => {
    const result = runProgram(lesson3, [repeat(5000, pick)]);

    expect(result.outcome).toBe("limit");
    expect(result.steps).toHaveLength(MAX_STEPS);
  });

  it("refuse un programme de plus de 200 cartes sans faire bouger Bitou", () => {
    const huge = Array.from({ length: 201 }, () => pick);

    const result = runProgram(lesson3, huge);

    expect(result.outcome).toBe("limit");
    expect(result.steps).toHaveLength(0);
  });
});

describe("countBlocks", () => {
  it("compte la boucle et les cartes qu'elle contient", () => {
    expect(countBlocks([up, up, right])).toBe(3);
    expect(countBlocks([repeat(5, right), pick])).toBe(3);
    expect(countBlocks([repeat(2, up, repeat(3, right))])).toBe(4);
  });
});

describe("shortestLength", () => {
  it("donne le nombre minimal de cartes sans boucle", () => {
    expect(shortestLength(lesson3)).toBe(3);
    expect(shortestLength(alley)).toBe(5);
    // deux boulons : droite, ramasse, gauche, haut, haut, ramasse, droite, droite
    expect(shortestLength(bolts)).toBe(8);
  });

  it("rend null pour un niveau sans solution", () => {
    const walled: Level = { id: "test-mur", rows: ["BSP"], maxBlocks: 3 };

    expect(shortestLength(walled)).toBeNull();
  });
});
