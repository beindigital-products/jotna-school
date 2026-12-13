import { describe, expect, it } from "vitest";
import {
  SORTERS,
  addComparator,
  applyNetwork,
  binaryInputs,
  canAdd,
  countSwaps,
  firstFailure,
  fixes,
  generateSortnet,
  isSorted,
  judgeRun,
  maxSwaps,
  predictMisses,
  predictOk,
  runSolution,
  sortsAll,
  traceNetwork,
  type SortnetChallenge,
} from "@/lib/coding/logic/sortnet";
import { SORTNET_STEPS } from "@/lib/coding/logic/sortnet.content";
import { SORTNET_LINES } from "@/lib/coding/logic/sortnet.voix";

const SEEDS = Array.from({ length: 60 }, (_, k) => `graine-${k}`);

/** Toutes les permutations (petites listes). */
function permutations(values: readonly number[]): number[][] {
  if (values.length <= 1) return [[...values]];
  return values.flatMap((value, rank) => permutations([...values.slice(0, rank), ...values.slice(rank + 1)]).map((rest) => [value, ...rest]));
}

/** Chaque étape d'un réseau garde ses barres sur des couloirs distincts. */
const disjoint = (challenge: SortnetChallenge) =>
  challenge.network.every((layer) => {
    const lanes = layer.flat();
    return new Set(lanes).size === lanes.length && lanes.every((lane) => lane >= 0 && lane < challenge.lanes) && layer.every(([a, b]) => a < b);
  });

/** Un défi est jouable et a la propriété de son mode. */
function checkChallenge(challenge: SortnetChallenge) {
  expect(disjoint(challenge)).toBe(true);
  if (challenge.mode === "predict") {
    expect(challenge.values).toHaveLength(challenge.lanes);
    expect(new Set(challenge.values).size).toBe(challenge.lanes);
    const out = applyNetwork(challenge.values, challenge.network);
    const guess = out.map((value) => challenge.values.indexOf(value));
    expect(predictOk(challenge, guess)).toBe(true);
    // La prédiction juste est unique (valeurs toutes différentes).
    const wrong = permutations(challenge.values.map((_, lane) => lane)).filter((order) => predictOk(challenge, order));
    expect(wrong).toHaveLength(1);
  }
  if (challenge.mode === "run") {
    expect(challenge.lanes).toBe(6);
    expect(sortsAll(challenge.lanes, challenge.network)).toBe(true);
    expect(challenge.values).toHaveLength(challenge.lanes);
    const solution = runSolution(challenge);
    expect([...solution].sort()).toEqual([...challenge.values].sort());
    const goal = challenge.goal!;
    if (goal.kind === "runs") {
      // Deux ordres différents suffisent, quels qu'ils soient.
      expect(judgeRun(challenge, solution, []).verdict).toBe(goal.count > 1 ? "progress" : "won");
      expect(judgeRun(challenge, solution, [solution.join(",")]).verdict).toBe("seen");
      expect(judgeRun(challenge, [...solution].reverse(), [solution.join(",")]).verdict).toBe("won");
    } else {
      expect(judgeRun(challenge, solution, []).verdict).toBe("won");
      if (goal.kind === "busy") expect(goal.atLeast).toBeLessThanOrEqual(maxSwaps(challenge.values, challenge.network));
      // Un ordre ordinaire ne suffit pas toujours : le but demande de réfléchir.
      expect(judgeRun(challenge, goal.kind === "calm" ? [...solution].reverse() : [...solution].sort((x, y) => x - y), []).verdict).toBe("short");
    }
  }
  if (challenge.mode === "fix") {
    expect(sortsAll(challenge.lanes, challenge.network)).toBe(false);
    const answer = challenge.answer!;
    expect(canAdd(challenge.network, challenge.lanes, answer.step, answer.pair[0], answer.pair[1])).toBe(true);
    expect(sortsAll(challenge.lanes, addComparator(challenge.network, answer.step, answer.pair[0], answer.pair[1]))).toBe(true);
  }
}

describe("la logique du réseau de tri", () => {
  it("les réseaux connus rangent toutes les entrées (principe des 0 et des 1, et vraies permutations)", () => {
    for (const lanes of [2, 3, 4, 5, 6]) {
      expect(sortsAll(lanes, SORTERS[lanes])).toBe(true);
      for (const order of permutations(Array.from({ length: lanes }, (_, k) => k + 1))) {
        expect(isSorted(applyNetwork(order, SORTERS[lanes]))).toBe(true);
      }
    }
    expect(SORTERS[3].flat()).toHaveLength(3);
    expect(SORTERS[4].flat()).toHaveLength(5);
    expect(SORTERS[5].flat()).toHaveLength(9);
    expect(SORTERS[6].flat()).toHaveLength(12);
  });

  it("enlever n'importe quelle barre d'un réseau minimal le casse", () => {
    for (const lanes of [3, 4, 5, 6]) {
      SORTERS[lanes].forEach((layer, step) =>
        layer.forEach((_, rank) => {
          const broken = SORTERS[lanes].map((l, s) => (s === step ? l.filter((__, r) => r !== rank) : l));
          expect(firstFailure(lanes, broken)).not.toBeNull();
          expect(fixes(broken, lanes).length).toBeGreaterThan(0);
        }),
      );
    }
  });

  it("suit chaque mangue d'étape en étape", () => {
    const { lanes, swaps } = traceNetwork([3, 1, 2], SORTERS[3]);
    // La mangue 3 (départ couloir 0) finit à droite.
    expect(lanes[0]).toEqual([0, 1, 2]);
    expect(lanes.at(-1)).toEqual([2, 0, 1]);
    expect(swaps).toEqual([[true], [true], [false]]);
    expect(countSwaps([3, 1, 2], SORTERS[3])).toBe(2);
    expect(countSwaps([1, 2, 3], SORTERS[3])).toBe(0);
  });

  it("donne toutes les entrées binaires", () => {
    expect(binaryInputs(3)).toHaveLength(8);
    expect(binaryInputs(3)[5]).toEqual([1, 0, 1]);
  });

  it("refuse une barre sur un couloir déjà pris à cette étape", () => {
    expect(canAdd(SORTERS[4], 4, 2, 0, 3)).toBe(true);
    expect(canAdd(SORTERS[4], 4, 2, 1, 3)).toBe(false);
    expect(canAdd(SORTERS[4], 4, 0, 1, 1)).toBe(false);
  });

  it("dit quelles cases de la prédiction ne collent pas", () => {
    const challenge = SORTNET_STEPS[0].challenges[0];
    expect(predictMisses(challenge, [1, 0, 2])).toEqual([1, 2]);
    expect(predictMisses(challenge, [1, 2, 0])).toEqual([]);
  });
});

describe("le générateur du réseau de tri", () => {
  for (const tier of [0, 1, 2, 3]) {
    it(`palier ${tier} : 60 défis jouables, toujours les mêmes pour une graine`, () => {
      for (const seed of SEEDS) {
        const challenge = generateSortnet(seed, tier);
        expect(generateSortnet(seed, tier)).toEqual(challenge);
        expect(challenge.consigne in SORTNET_LINES).toBe(true);
        checkChallenge(challenge);
      }
    });
  }

  it("palier 0 : trois couloirs, des tailles, et la machine complète", () => {
    for (const seed of SEEDS) {
      const challenge = generateSortnet(seed, 0);
      expect(challenge).toMatchObject({ mode: "predict", lanes: 3, sizes: true });
      expect(isSorted(challenge.values)).toBe(false);
    }
  });

  it("palier 1 : la machine est incomplète, et deux échanges au moins font suivre", () => {
    for (const seed of SEEDS) {
      const challenge = generateSortnet(seed, 1);
      expect(sortsAll(challenge.lanes, challenge.network)).toBe(challenge.network.flat().length === SORTERS[challenge.lanes].flat().length);
      expect(countSwaps(challenge.values, challenge.network)).toBeGreaterThanOrEqual(2);
    }
  });

  it("palier 2 : les trois buts sortent", () => {
    const goals = new Set(SEEDS.map((seed) => generateSortnet(seed, 2).goal!.kind));
    expect(goals).toEqual(new Set(["runs", "calm", "busy"]));
  });
});

describe("le contenu figé du réseau de tri", () => {
  const challenges = SORTNET_STEPS.flatMap((step) => step.challenges);

  it("chaque défi est jouable", () => {
    challenges.forEach(checkChallenge);
  });

  it("une étape par classe, du CE1 au CM2, de 3 à 4 défis", () => {
    expect(SORTNET_STEPS.map((step) => step.level)).toEqual([3, 4, 5, 6]);
    for (const step of SORTNET_STEPS) {
      expect(step.id).toMatch(new RegExp(`^lg-sortnet-n${step.level}-[a-z]$`));
      expect(step.challenges.length).toBeGreaterThanOrEqual(3);
      expect(step.challenges.length).toBeLessThanOrEqual(4);
      step.challenges.forEach((challenge, rank) => expect(challenge.id).toBe(`${step.id}-${rank + 1}`));
    }
  });

  it("les ids sont uniques et chaque voix existe", () => {
    const ids = [...SORTNET_STEPS.map((step) => step.id), ...challenges.map((challenge) => challenge.id)];
    expect(new Set(ids).size).toBe(ids.length);
    for (const step of SORTNET_STEPS) expect(step.story in SORTNET_LINES).toBe(true);
    for (const challenge of challenges) expect(challenge.consigne in SORTNET_LINES).toBe(true);
  });

  it("les phrases restent courtes, sans « faux », « raté » ni « erreur »", () => {
    for (const [key, text] of Object.entries(SORTNET_LINES)) {
      expect(key.startsWith("sortnet.")).toBe(true);
      expect(text).not.toMatch(/\b(faux|fausse|raté|erreur)\b/i);
      expect(text).not.toMatch(/[^,…] pile[ .!?]*$/);
    }
  });
});
