import { describe, expect, it } from "vitest";
import { CONSIGNES } from "@/lib/coding/consignes";
import {
  applyMove,
  checkRecipe,
  generateHanoi,
  hanoiChallengeOk,
  isGoal,
  legalMove,
  minMoves,
  nextBestMove,
  playMoves,
  recipeAnswer,
  recipeLines,
  solveHanoi,
  startPegs,
  unfoldRecipe,
  type Peg,
} from "@/lib/coding/logic/hanoi";
import { HANOI_STEPS } from "@/lib/coding/logic/hanoi.content";
import { HANOI_LINES } from "@/lib/coding/logic/hanoi.voix";

describe("les règles des tours", () => {
  it("une grande ne va jamais sur une petite", () => {
    const pegs = applyMove(startPegs(3, 0), { from: 0, to: 2 });
    expect(legalMove(pegs, { from: 0, to: 2 })).toBe(false);
    expect(legalMove(pegs, { from: 0, to: 1 })).toBe(true);
    expect(legalMove(pegs, { from: 1, to: 0 })).toBe(false);
    expect(legalMove(pegs, { from: 2, to: 2 })).toBe(false);
  });

  it("la solution optimale fait 2^n − 1 coups et arrive au but", () => {
    for (let n = 1; n <= 6; n++) {
      for (const from of [0, 1, 2] as Peg[]) {
        for (const to of [0, 1, 2] as Peg[]) {
          if (from === to) continue;
          const moves = solveHanoi(n, from, to);
          expect(moves).toHaveLength(minMoves(n));
          const run = playMoves(startPegs(n, from), moves);
          expect(run.illegalAt).toBeNull();
          expect(isGoal(run.pegs, n, to)).toBe(true);
        }
      }
    }
  });

  it("le meilleur coup suivant mène au but par le plus court chemin, d'où qu'on parte", () => {
    let pegs = startPegs(3, 0);
    pegs = applyMove(pegs, { from: 0, to: 1 }); // un premier coup pas optimal
    let count = 0;
    for (let move = nextBestMove(pegs, 3, 2); move; move = nextBestMove(pegs, 3, 2)) {
      expect(legalMove(pegs, move)).toBe(true);
      pegs = applyMove(pegs, move);
      count++;
    }
    expect(isGoal(pegs, 3, 2)).toBe(true);
    expect(count).toBeLessThanOrEqual(7);
    expect(nextBestMove(startPegs(3, 0), 3, 2)).toEqual(solveHanoi(3, 0, 2)[0]);
  });
});

describe("la recette", () => {
  it("dit ce qui cloche en premier", () => {
    expect(checkRecipe(0, 2, { first: null, last: 2 })).toBe("missing");
    expect(checkRecipe(0, 2, { first: 0, last: 2 })).toBe("firstStays");
    expect(checkRecipe(0, 2, { first: 2, last: 2 })).toBe("firstOnTarget");
    expect(checkRecipe(0, 2, { first: 1, last: 0 })).toBe("lastWrong");
    expect(checkRecipe(0, 2, { first: 1, last: 2 })).toBe("ok");
    expect(recipeAnswer(2, 1)).toEqual({ first: 0, last: 1 });
  });

  it("dépliée, elle redonne la solution optimale, carte par carte", () => {
    for (let n = 2; n <= 5; n++) {
      const unfolded = unfoldRecipe(n, 0, 2);
      expect(unfolded.map((s) => s.move)).toEqual(solveHanoi(n, 0, 2));
      expect(unfolded.filter((s) => s.card === 1)).toHaveLength(1);
      expect(unfolded.filter((s) => s.card === 0)).toHaveLength(minMoves(n - 1));
    }
  });

  it("chaque carte « déplace les petites » s'ouvre sur la même recette, une calebasse de moins", () => {
    const [first, big, last] = recipeLines(4, 0, 2);
    expect([first.count, first.from, first.to]).toEqual([3, 0, 1]);
    expect([big.count, big.big, big.to]).toEqual([1, true, 2]);
    expect([last.from, last.to]).toEqual([1, 2]);
    const zoom = recipeLines(first.count, first.from, first.to);
    expect(zoom.map((l) => [l.count, l.from, l.to])).toEqual([
      [2, 0, 2],
      [1, 0, 1],
      [2, 2, 1],
    ]);
  });
});

describe("le générateur", () => {
  for (const tier of [0, 1, 2, 3]) {
    it(`palier ${tier} : 60 graines, chaque défi est juste`, () => {
      for (let i = 0; i < 60; i++) {
        const c = generateHanoi(`g-${i}`, tier);
        expect(hanoiChallengeOk(c), c.id).toBe(true);
        expect(CONSIGNES[c.consigne]).toBeTruthy();
        expect(CONSIGNES[c.bravo]).toBeTruthy();
        expect(c.mode).toBe(tier === 3 ? "recipe" : "play");
        if (tier === 0) expect(c.n).toBeLessThanOrEqual(3);
        if (tier === 2) expect(c.n).toBe(4);
      }
    });
  }

  it("est déterministe", () => {
    expect(generateHanoi("abc", 1)).toEqual(generateHanoi("abc", 1));
  });
});

describe("le contenu figé", () => {
  it("des étapes de 3 défis, du CE2 au CM2, aux ids uniques", () => {
    const ids = new Set<string>();
    for (const step of HANOI_STEPS) {
      expect(step.id).toMatch(new RegExp(`^lg-hanoi-n${step.level}-[a-z]$`));
      expect(step.challenges.length).toBeGreaterThanOrEqual(3);
      expect(ids.has(step.id)).toBe(false);
      ids.add(step.id);
      step.challenges.forEach((c, i) => {
        expect(c.id).toBe(`${step.id}-${i + 1}`);
        expect(ids.has(c.id)).toBe(false);
        ids.add(c.id);
        expect(hanoiChallengeOk(c), c.id).toBe(true);
      });
    }
    expect(HANOI_STEPS.map((s) => s.level)).toEqual([4, 5, 6]);
    expect(HANOI_STEPS[2].challenges.map((c) => [c.mode, c.n])).toEqual([
      ["recipe", 3],
      ["recipe", 4],
      ["recipe", 5],
    ]);
  });

  it("chaque clé dite est dans HANOI_LINES", () => {
    const keys = new Set(Object.keys(HANOI_LINES));
    for (const step of HANOI_STEPS) {
      expect(keys.has(step.story)).toBe(true);
      for (const c of step.challenges) {
        expect(keys.has(c.consigne)).toBe(true);
        expect(keys.has(c.bravo)).toBe(true);
      }
    }
    for (const n of [2, 3, 4, 5]) expect(keys.has(`hanoi.plus.${n}`)).toBe(true);
    for (const key of keys) expect(key.startsWith("hanoi.")).toBe(true);
  });

  it("aucune phrase ne dit « faux », « raté » ou « erreur »", () => {
    for (const text of Object.values(HANOI_LINES)) expect(text).not.toMatch(/(^|[^a-zà-ÿ])(faux|fausse|raté|erreur)(?![a-zà-ÿ])/i);
  });
});
