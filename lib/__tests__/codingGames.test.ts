import { describe, expect, it } from "vitest";
import { isOrdered, orderTarget, patternAnswerOk, predictRun, shuffled } from "@/lib/coding/games";

/** Les mini-jeux sans grille : ranger des images, continuer une frise. */

describe("ranger dans l'ordre", () => {
  it("juste seulement quand chaque image est à sa place", () => {
    expect(isOrdered(["a", "b", "c"], ["a", "b", "c"])).toBe(true);
    expect(isOrdered(["b", "a", "c"], ["a", "b", "c"])).toBe(false);
    expect(isOrdered(["a", "b"], ["a", "b", "c"])).toBe(false);
  });

  it("dans un groupe libre, accepte chaque ordre des images du groupe, et seulement celles-là", () => {
    const correct = ["reveil", "pile", "toilette", "depart"];
    const free = [["pile", "toilette"]];
    const judge = (placed: string[]) => isOrdered(placed, orderTarget(placed, correct, free));
    expect(judge(["reveil", "pile", "toilette", "depart"])).toBe(true);
    expect(judge(["reveil", "toilette", "pile", "depart"])).toBe(true);
    expect(judge(["pile", "reveil", "toilette", "depart"])).toBe(false);
    expect(judge(["reveil", "toilette", "depart", "pile"])).toBe(false);
    // Sans groupe, un seul ordre.
    const swapped = ["reveil", "toilette", "pile", "depart"];
    expect(isOrdered(swapped, orderTarget(swapped, correct))).toBe(false);
  });

  it("le bon ordre suit le début posé par l'enfant, pour l'aide", () => {
    const correct = ["reveil", "pile", "toilette", "depart"];
    const free = [["pile", "toilette"]];
    expect(orderTarget(["reveil", "toilette"], correct, free)).toEqual(["reveil", "toilette", "pile", "depart"]);
    expect(orderTarget(["reveil"], correct, free)).toEqual(correct);
  });

  it("mélange toujours de la même façon pour une même graine, et jamais déjà rangé", () => {
    const items = ["a", "b", "c", "d"];
    expect(shuffled(items, 7)).toEqual(shuffled(items, 7));
    for (let seed = 0; seed < 40; seed++) {
      const mixed = shuffled(items, seed);
      expect([...mixed].sort()).toEqual(items);
      expect(isOrdered(mixed, items)).toBe(false);
    }
  });
});

describe("continuer la frise", () => {
  it("juste quand les perles posées sont celles qui manquent", () => {
    expect(patternAnswerOk(["r", "b"], ["r", "b"])).toBe(true);
    expect(patternAnswerOk(["b", "r"], ["r", "b"])).toBe(false);
    expect(patternAnswerOk(["r"], ["r", "b"])).toBe(false);
  });
});

describe("prédire l'arrivée", () => {
  const F = { kind: "forward" } as const;
  const TL = { kind: "turn", side: "left" } as const;

  it("donne la case où Bitou s'arrête, en tenant compte de ses virages", () => {
    const { arrival, steps } = predictRun(["...", "...", "B.."], [F, F, TL, F]);
    expect(arrival).toEqual({ row: 1, col: 2 });
    expect(steps).toHaveLength(4);
  });

  it("un choc arrête Bitou devant la case fermée", () => {
    expect(predictRun(["B.S"], [F, F, F]).arrival).toEqual({ row: 0, col: 1 });
  });
});
