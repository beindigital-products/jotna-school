import { describe, expect, it } from "vitest";
import {
  PLAN_SCENARIOS,
  bestSchedule,
  brokenEdges,
  connected,
  countOrders,
  duoColumns,
  generatePlan,
  judgeSchedule,
  orderOk,
  reduceEdges,
  scheduleOk,
  topoOrder,
  type PlanChallenge,
} from "@/lib/coding/logic/plan";
import { PLAN_STEPS } from "@/lib/coding/logic/plan.content";
import { PLAN_LINES } from "@/lib/coding/logic/plan.voix";
import { ITEM_IMAGES } from "@/lib/item-images";
import { existsSync } from "node:fs";
import { join } from "node:path";

const SEEDS = Array.from({ length: 60 }, (_, k) => `graine-${k}`);
const CATALOGUE = new Set(ITEM_IMAGES.map((image) => image.id));

/** Toutes les permutations (petites listes). */
function permutations<T>(values: readonly T[]): T[][] {
  if (values.length <= 1) return [[...values]];
  return values.flatMap((value, rank) => permutations([...values.slice(0, rank), ...values.slice(rank + 1)]).map((rest) => [value, ...rest]));
}

/** Un défi est jouable et a la propriété de son mode. */
function checkChallenge(challenge: PlanChallenge, ci = false) {
  const ids = challenge.tasks.map((task) => task.id);
  expect(new Set(ids).size).toBe(ids.length);
  expect(challenge.consigne in PLAN_LINES).toBe(true);
  for (const task of challenge.tasks) {
    expect(task.voice in PLAN_LINES).toBe(true);
    expect(task.image !== undefined || task.emoji !== undefined).toBe(true);
    if (task.image) {
      expect(CATALOGUE.has(task.image)).toBe(true);
      expect(existsSync(join(process.cwd(), "public/objets", `${task.image}.webp`))).toBe(true);
    }
    // La règle du CI : une image du catalogue ET son nom, avec l'article.
    if (ci) {
      expect(task.image).toBeDefined();
      expect(task.emoji).toBeUndefined();
      expect(task.name).toMatch(/^(le |la |l'|les )/);
    }
  }
  for (const [a, b] of challenge.edges) {
    expect(ids).toContain(a);
    expect(ids).toContain(b);
  }
  // Pas de raccourci inutile, un seul morceau, et au moins un ordre juste.
  expect(reduceEdges(challenge.edges)).toHaveLength(challenge.edges.length);
  expect(connected(challenge.tasks, challenge.edges)).toBe(true);
  const order = topoOrder(challenge.tasks, challenge.edges)!;
  expect(order).not.toBeNull();
  expect(orderOk(challenge, order)).toBe(true);
  // L'ordre d'affichage n'est pas déjà la réponse (sauf s'il y a beaucoup d'ordres justes).
  if (countOrders(challenge.tasks, challenge.edges) <= 2) expect(orderOk(challenge, ids)).toBe(false);
  if (challenge.mode === "duo") {
    const best = bestSchedule(challenge.tasks, challenge.edges);
    expect(challenge.best).toBe(best.turns);
    expect(challenge.columns).toBe(duoColumns(best.turns));
    expect(scheduleOk(challenge, best.placement)).toBe(true);
    // Deux aides finissent plus tôt qu'une seule.
    const alone = challenge.tasks.reduce((sum, task) => sum + (task.turns ?? 1), 0);
    expect(best.turns).toBeLessThan(alone);
    expect(best.turns).toBeLessThanOrEqual(6);
  }
}

describe("la logique de l'attaya", () => {
  const tasks = ["a", "b", "c", "d"].map((id) => ({ id, name: id, voice: "plan.help" as const }));
  const edges = [
    ["a", "b"],
    ["a", "c"],
    ["b", "d"],
    ["c", "d"],
  ] as const;

  it("compte les ordres justes, comme toutes les permutations", () => {
    const right = permutations(["a", "b", "c", "d"]).filter((order) => brokenEdges(order, edges).length === 0);
    expect(countOrders(tasks, edges)).toBe(right.length);
    expect(right).toHaveLength(2);
  });

  it("dit quelles flèches un ordre casse", () => {
    expect(brokenEdges(["b", "a", "c", "d"], edges)).toEqual([["a", "b"]]);
    expect(brokenEdges(["a"], edges)).toEqual([]);
  });

  it("enlève les raccourcis et voit les cycles", () => {
    expect(reduceEdges([["a", "b"], ["b", "c"], ["a", "c"]])).toEqual([
      ["a", "b"],
      ["b", "c"],
    ]);
    expect(topoOrder(tasks.slice(0, 2), [["a", "b"], ["b", "a"]])).toBeNull();
  });

  it("trouve le plan le plus court à deux aides, et le vérifie", () => {
    const challenge: PlanChallenge = { kind: "plan", id: "t", consigne: "plan.duo", mode: "duo", tasks, edges, best: 3 };
    const best = bestSchedule(tasks, edges);
    expect(best.turns).toBe(3);
    expect(scheduleOk(challenge, best.placement)).toBe(true);
    // b commence avant la fin de a : la flèche a→b casse.
    const early = { a: { lane: 0, start: 0 }, b: { lane: 1, start: 0 }, c: { lane: 0, start: 1 }, d: { lane: 0, start: 2 } };
    expect(judgeSchedule(challenge, early).broken).toEqual([["a", "b"]]);
    // Tout à la suite sur une aide : juste, mais trop lent.
    const slow = { a: { lane: 0, start: 0 }, b: { lane: 0, start: 1 }, c: { lane: 0, start: 2 }, d: { lane: 0, start: 3 } };
    expect(judgeSchedule(challenge, slow)).toMatchObject({ broken: [], makespan: 4, overlap: false });
    expect(scheduleOk(challenge, slow)).toBe(false);
  });

  it("compte les tâches de deux tours", () => {
    const long = tasks.map((task) => (task.id === "b" ? { ...task, turns: 2 } : task));
    expect(bestSchedule(long, edges).turns).toBe(4);
  });

  it("les histoires : chaque tâche a sa voix, les flèches suivent la vie (sans cycle)", () => {
    for (const scenario of PLAN_SCENARIOS) {
      expect(topoOrder(scenario.tasks, scenario.edges)).not.toBeNull();
      for (const task of scenario.tasks) expect(task.voice in PLAN_LINES).toBe(true);
      if (scenario.ci) for (const task of scenario.tasks) expect(CATALOGUE.has(task.image!)).toBe(true);
    }
  });
});

describe("le générateur de l'attaya", () => {
  for (const tier of [0, 1, 2, 3]) {
    it(`palier ${tier} : 60 défis jouables, toujours les mêmes pour une graine`, () => {
      for (const seed of SEEDS) {
        const challenge = generatePlan(seed, tier);
        expect(generatePlan(seed, tier)).toEqual(challenge);
        checkChallenge(challenge, tier === 0);
        const orders = countOrders(challenge.tasks, challenge.edges);
        if (tier === 0) {
          expect(challenge.tasks).toHaveLength(3);
          expect(orders).toBe(1);
        }
        if (tier === 1) expect(orders).toBeLessThanOrEqual(3);
        if (tier === 2) expect(orders).toBeGreaterThanOrEqual(2);
        if (tier === 3) expect(challenge.mode).toBe("duo");
      }
    });
  }
});

describe("le contenu figé de l'attaya", () => {
  const challenges = PLAN_STEPS.flatMap((step) => step.challenges);

  it("chaque défi est jouable (et le CI ne montre que des choses du catalogue, nommées)", () => {
    for (const step of PLAN_STEPS) step.challenges.forEach((challenge) => checkChallenge(challenge, step.level === 1));
  });

  it("une étape par classe, du CI au CM2, de 3 à 4 défis", () => {
    expect(PLAN_STEPS.map((step) => step.level)).toEqual([1, 2, 3, 4, 5, 6]);
    for (const step of PLAN_STEPS) {
      expect(step.id).toMatch(new RegExp(`^lg-plan-n${step.level}-[a-z]$`));
      expect(step.challenges.length).toBeGreaterThanOrEqual(3);
      expect(step.challenges.length).toBeLessThanOrEqual(4);
      step.challenges.forEach((challenge, rank) => expect(challenge.id).toBe(`${step.id}-${rank + 1}`));
    }
  });

  it("le CI est une chaîne de 3 images ; le CE2 a plusieurs ordres justes ; le CM a deux aides", () => {
    const step = (level: number) => PLAN_STEPS.find((s) => s.level === level)!;
    for (const challenge of step(1).challenges) {
      expect(challenge.tasks).toHaveLength(3);
      expect(countOrders(challenge.tasks, challenge.edges)).toBe(1);
    }
    for (const challenge of step(4).challenges) expect(countOrders(challenge.tasks, challenge.edges)).toBeGreaterThan(1);
    for (const level of [5, 6]) for (const challenge of step(level).challenges) expect(challenge.mode).toBe("duo");
    expect(step(6).challenges.some((challenge) => challenge.tasks.some((task) => task.turns === 2))).toBe(true);
  });

  it("les ids sont uniques et chaque voix existe", () => {
    const ids = [...PLAN_STEPS.map((step) => step.id), ...challenges.map((challenge) => challenge.id)];
    expect(new Set(ids).size).toBe(ids.length);
    for (const step of PLAN_STEPS) expect(step.story in PLAN_LINES).toBe(true);
  });

  it("les phrases restent courtes, sans « faux », « raté » ni « erreur »", () => {
    for (const [key, text] of Object.entries(PLAN_LINES)) {
      expect(key.startsWith("plan.")).toBe(true);
      expect(text).not.toMatch(/\b(faux|fausse|raté|erreur)\b/i);
      expect(text).not.toMatch(/[^,…] pile[ .!?]*$/);
    }
  });
});
