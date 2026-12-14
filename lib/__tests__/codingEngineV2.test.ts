import { describe, expect, it } from "vitest";
import {
  countBlocks,
  runProgram,
  shortestLength,
  type Block,
  type Level,
} from "@/lib/coding/engine";

/**
 * LE MOTEUR, DU NIVEAU 2 AU NIVEAU 6 : Bitou qui a un avant (avancer, tourner,
 * sauter), les boucles avec un nombre et « jusqu'à », les conditions, les
 * blocs qu'on nomme soi-même, le compteur de boulons. Les valeurs attendues
 * sont écrites à la main, case par case.
 */

const forward: Block = { kind: "forward" };
const left: Block = { kind: "turn", side: "left" };
const right: Block = { kind: "turn", side: "right" };
const jump: Block = { kind: "jump" };
const pick: Block = { kind: "pick" };
const repeat = (times: number, ...body: Block[]): Block => ({ kind: "repeat", times, body });

describe("Bitou a un avant", () => {
  // Il part vers la droite, sauf si le niveau dit autre chose.
  const corner: Level = { id: "coin", rows: ["B..", "..P"], maxBlocks: 8 };

  it("avance dans la direction où il regarde, et tourne sur place", () => {
    const result = runProgram(corner, [forward, forward, right, forward]);

    expect(result.outcome).toBe("success");
    expect(result.steps.map((step) => [step.kind, step.pos, step.heading])).toEqual([
      ["move", { row: 0, col: 1 }, "right"],
      ["move", { row: 0, col: 2 }, "right"],
      ["turn", { row: 0, col: 2 }, "down"],
      ["move", { row: 1, col: 2 }, "down"],
    ]);
  });

  it("part dans la direction donnée par le niveau", () => {
    const facingDown: Level = { id: "bas", rows: ["B", "P"], maxBlocks: 2, heading: "down" };
    expect(runProgram(facingDown, [forward]).outcome).toBe("success");
  });

  it("tourner à gauche quatre fois le ramène où il regardait", () => {
    const result = runProgram(corner, [repeat(4, left)]);
    expect(result.steps.at(-1)?.heading).toBe("right");
    expect(result.outcome).toBe("incomplete");
  });

  it("se cogne au bord en avançant", () => {
    const result = runProgram(corner, [left, forward]);
    expect(result.outcome).toBe("bump");
    expect(result.steps.at(-1)).toMatchObject({ kind: "bump", pos: { row: 0, col: 0 }, heading: "up" });
  });

  it("le plus court chemin compte aussi les virages", () => {
    // Avancer, avancer, tourner, avancer : quatre cartes.
    expect(shortestLength(corner, ["forward", "turn"])).toBe(4);
  });
});

describe("le saut", () => {
  const rock: Level = { id: "rocher", rows: ["BSP"], maxBlocks: 2 };

  it("passe par-dessus une pierre et retombe deux cases plus loin", () => {
    const result = runProgram(rock, [jump]);
    expect(result.outcome).toBe("success");
    expect(result.steps[0]).toMatchObject({ kind: "jump", pos: { row: 0, col: 2 } });
  });

  it("se cogne quand la case d'arrivée est prise", () => {
    const wall: Level = { id: "mur", rows: ["BSS.P"], maxBlocks: 3 };
    const result = runProgram(wall, [jump]);
    expect(result.outcome).toBe("bump");
    expect(result.steps[0].pos).toEqual({ row: 0, col: 0 });
  });
});

describe("répète jusqu'à", () => {
  it("avance jusqu'à la pile, quelle que soit la longueur du chemin", () => {
    const program: Block[] = [{ kind: "until", cond: { kind: "atGoal" }, body: [forward] }];
    for (const rows of [["B.P"], ["B......P"], ["BP"]]) {
      const result = runProgram({ id: rows[0], rows, maxBlocks: 2 }, program);
      expect(result.outcome).toBe("success");
    }
  });

  it("une boucle qui ne finit jamais s'arrête à la borne", () => {
    const spin: Level = { id: "toupie", rows: ["B.", ".P"], maxBlocks: 2 };
    const program: Block[] = [{ kind: "until", cond: { kind: "atGoal" }, body: [left] }];
    expect(runProgram(spin, program).outcome).toBe("limit");
  });
});

describe("si… alors… sinon", () => {
  it("saute seulement quand une pierre est devant", () => {
    const path: Level = { id: "pierres", rows: ["B.S..S.P"], maxBlocks: 4 };
    const program: Block[] = [
      {
        kind: "until",
        cond: { kind: "atGoal" },
        body: [{ kind: "if", cond: { kind: "stoneAhead" }, then: [jump], else: [forward] }],
      },
    ];
    const result = runProgram(path, program);
    expect(result.outcome).toBe("success");
    expect(result.steps.map((step) => step.kind)).toEqual(["move", "jump", "move", "jump", "move"]);
  });

  it("lit la couleur de sa case", () => {
    // Rouge : tourne à droite. Sinon : avance.
    const mats: Level = { id: "tapis", rows: ["B.r", "..P"], maxBlocks: 4 };
    const program: Block[] = [
      {
        kind: "until",
        cond: { kind: "atGoal" },
        body: [{ kind: "if", cond: { kind: "onColor", color: "r" }, then: [right, forward], else: [forward] }],
      },
    ];
    expect(runProgram(mats, program).outcome).toBe("success");
  });
});

describe("mes propres blocs", () => {
  it("un bloc nommé rejoue son contenu à chaque appel, et ne compte qu'une carte dans le programme", () => {
    const stairs: Level = { id: "escalier", rows: ["B..", "...", "..P"], maxBlocks: 4 };
    const program: Block[] = [{ kind: "call", name: "marche" }, { kind: "call", name: "marche" }];
    const functions = { marche: [forward, right, forward, left] };
    const result = runProgram(stairs, program, { functions });
    expect(result.outcome).toBe("success");
    expect(countBlocks(program)).toBe(2);
  });

  it("un bloc qui s'appelle lui-même s'arrête à la borne", () => {
    const loop: Level = { id: "boucle", rows: ["B.P"], maxBlocks: 2 };
    const result = runProgram(loop, [{ kind: "call", name: "a" }], { functions: { a: [left, { kind: "call", name: "a" }] } });
    expect(result.outcome).toBe("limit");
  });

  it("un bloc inconnu ne fait rien", () => {
    const alley: Level = { id: "allee", rows: ["B.P"], maxBlocks: 2 };
    expect(runProgram(alley, [{ kind: "call", name: "rien" }]).outcome).toBe("incomplete");
  });

  it("un nom hérité d'Object (constructor, toString…) reste un bloc inconnu", () => {
    const alley: Level = { id: "allee", rows: ["B.P"], maxBlocks: 2 };
    for (const name of ["constructor", "toString", "__proto__", "hasOwnProperty"]) {
      expect(runProgram(alley, [{ kind: "call", name }], { functions: {} }).outcome).toBe("incomplete");
    }
  });
});

describe("le compteur", () => {
  it("compte les boulons ramassés, et « jusqu'à 3 » s'arrête au troisième", () => {
    const row: Level = { id: "cinq", rows: ["Booooo"], maxBlocks: 4, goalCount: 3 };
    const program: Block[] = [
      { kind: "until", cond: { kind: "count", atLeast: 3 }, body: [forward, pick] },
    ];
    const result = runProgram(row, program);
    expect(result.outcome).toBe("success");
    expect(result.bolts).toBe(3);
  });

  it("avec un compte à atteindre, ramasser un boulon de trop échoue", () => {
    const row: Level = { id: "trois", rows: ["Booooo"], maxBlocks: 4, goalCount: 3 };
    expect(runProgram(row, [repeat(3, forward, pick)]).outcome).toBe("success");
    // Le succès arrive au troisième : la suite du programme ne joue pas.
    expect(runProgram(row, [repeat(4, forward, pick)]).bolts).toBe(3);
  });
});

describe("compatibilité avec le niveau 1", () => {
  it("les flèches absolues marchent toujours, et Bitou garde son regard", () => {
    const level: Level = { id: "n1", rows: [".P", "B."], maxBlocks: 3 };
    const result = runProgram(level, [{ kind: "move", dir: "up" }, { kind: "move", dir: "right" }]);
    expect(result.outcome).toBe("success");
    expect(result.steps[0].heading).toBe("up");
  });
});
