import { describe, expect, it } from "vitest";
import { runProgram } from "@/lib/coding/engine";
import { cycleCell, workshopLevel } from "@/lib/coding/workshop";

/** L'atelier : l'enfant pose ses objets sur la grille, puis fait danser Bitou. */

const EMPTY = [".....", ".....", ".....", ".....", "B...."];
const base = { id: "atelier", rows: EMPTY, maxBlocks: 12 };

describe("poser un objet dans l'atelier", () => {
  it("fait tourner une case : vide, boulon, pierre, pile, puis vide", () => {
    let rows: readonly string[] = EMPTY;
    const seen: string[] = [];
    for (let n = 0; n < 4; n++) {
      rows = cycleCell(rows, 0, 2);
      seen.push(rows[0][2]);
    }
    expect(seen).toEqual(["o", "S", "P", "."]);
  });

  it("ne touche jamais la case de Bitou", () => {
    expect(cycleCell(EMPTY, 4, 0)).toBe(EMPTY);
  });

  it("garde une seule pile : la nouvelle remplace l'ancienne", () => {
    let rows: readonly string[] = EMPTY;
    for (let n = 0; n < 3; n++) rows = cycleCell(rows, 0, 0);
    for (let n = 0; n < 3; n++) rows = cycleCell(rows, 2, 3);
    expect(rows.join("").split("P")).toHaveLength(2);
    expect(rows[2][3]).toBe("P");
    expect(rows[0][0]).toBe(".");
  });
});

describe("la danse de Bitou dans l'atelier", () => {
  it("sans pile, réussit quand Bitou a ramassé tous les boulons, où qu'il soit", () => {
    const rows = cycleCell(EMPTY, 4, 2);
    const level = workshopLevel(base, rows);
    expect(level.goalCount).toBe(1);
    const right = { kind: "move", dir: "right" } as const;
    expect(runProgram(level, [right, right, { kind: "pick" }]).outcome).toBe("success");
    expect(runProgram(level, [right]).outcome).not.toBe("success");
  });

  it("avec une pile, réussit quand Bitou l'atteint avec tous les boulons", () => {
    let rows: readonly string[] = cycleCell(EMPTY, 4, 1);
    for (let n = 0; n < 3; n++) rows = cycleCell(rows, 4, 2);
    const level = workshopLevel(base, rows);
    expect(level.goalCount).toBeUndefined();
    const right = { kind: "move", dir: "right" } as const;
    expect(runProgram(level, [right, { kind: "pick" }, right]).outcome).toBe("success");
    expect(runProgram(level, [right, right]).outcome).not.toBe("success");
  });

  it("une grille vide se joue sans erreur", () => {
    const level = workshopLevel(base, EMPTY);
    const up = { kind: "move", dir: "up" } as const;
    expect(runProgram(level, [up, up]).steps).toHaveLength(2);
  });
});
