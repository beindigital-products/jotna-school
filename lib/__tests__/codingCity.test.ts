import { describe, expect, it } from "vitest";
import {
  binaryDigits,
  binaryValue,
  drawTurtle,
  isSortedLightToHeavy,
  sameDrawing,
  swapBags,
} from "@/lib/coding/city";

/** Les outils de la ville (niveau 5) : la tortue, le binaire, la balance. */

const square = { times: 4, body: [{ kind: "forward", steps: 50 }, { kind: "turn", angle: 90 }] } as const;

describe("la tortue qui dessine", () => {
  it("dessine un carré de quatre côtés qui revient au départ", () => {
    const segments = drawTurtle(square);
    expect(segments).toHaveLength(4);
    const [, , x, y] = segments[3];
    expect(Math.abs(x) + Math.abs(y)).toBeLessThan(1e-9);
  });

  it("reconnaît le même dessin fait autrement, et refuse un autre dessin", () => {
    const sameSquareOtherWay = {
      times: 1,
      body: [
        { kind: "forward", steps: 50 },
        { kind: "turn", angle: 90 },
        { kind: "forward", steps: 50 },
        { kind: "turn", angle: 90 },
        { kind: "forward", steps: 50 },
        { kind: "turn", angle: 90 },
        { kind: "forward", steps: 50 },
      ],
    } as const;
    expect(sameDrawing(drawTurtle(square), drawTurtle(sameSquareOtherWay))).toBe(true);
    const triangle = { times: 3, body: [{ kind: "forward", steps: 50 }, { kind: "turn", angle: 120 }] } as const;
    expect(sameDrawing(drawTurtle(square), drawTurtle(triangle))).toBe(false);
  });

  it("un tour de plus ne change pas un carré déjà fermé, mais un côté de trop si", () => {
    const fiveTurns = { ...square, times: 5 };
    expect(sameDrawing(drawTurtle(square), drawTurtle(fiveTurns))).toBe(true);
    const longer = { times: 4, body: [{ kind: "forward", steps: 100 }, { kind: "turn", angle: 90 }] } as const;
    expect(sameDrawing(drawTurtle(square), drawTurtle(longer))).toBe(false);
  });
});

describe("le langage des 0 et des 1", () => {
  it("additionne les cartes retournées : 8, 4, 2, 1", () => {
    expect(binaryValue([false, true, false, true])).toBe(5);
    expect(binaryValue([true, false, true, true])).toBe(11);
    expect(binaryDigits([false, true, false, true])).toBe("0101");
  });
});

describe("ranger les sacs", () => {
  it("sait dire si les sacs sont rangés, et échange deux places", () => {
    expect(isSortedLightToHeavy([1, 2, 3])).toBe(true);
    expect(isSortedLightToHeavy([2, 1, 3])).toBe(false);
    expect(swapBags(["a", "b", "c"], 0, 2)).toEqual(["c", "b", "a"]);
  });
});
