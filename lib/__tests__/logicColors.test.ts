import { describe, expect, it } from "vitest";
import {
  COLORS_TIER_COUNT,
  POTS,
  SENEGAL_REGIONS,
  checkColors,
  chromaticNumber,
  colorGraph,
  conflicts,
  generateColors,
  mapBorders,
  mapEdges,
  senegalMap,
  solveColors,
  type ColorsChallenge,
  type ColorsRegion,
} from "@/lib/coding/logic/colors";
import { COLORS_STEPS } from "@/lib/coding/logic/colors.content";
import { COLORS_LINES } from "@/lib/coding/logic/colors.voix";

const LINES: Record<string, string> = COLORS_LINES;

/** Ce que toute carte doit tenir : voisins justes, coloriable avec ce qu'on donne, phrases présentes. */
function expectSound(challenge: ColorsChallenge) {
  const n = challenge.regions.length;
  expect(n).toBeGreaterThanOrEqual(3);
  expect(n).toBeLessThanOrEqual(16);
  expect(new Set(challenge.regions.map((region) => region.id)).size).toBe(n);
  for (const [a, b] of challenge.edges) {
    expect(a).toBeLessThan(b);
    expect(b).toBeLessThan(n);
  }
  if (challenge.theme !== "salles") {
    // Les voisins sont exactement ceux que dessinent les polygones.
    expect(challenge.edges).toEqual(mapEdges(challenge.regions));
    for (const region of challenge.regions) expect(region.polys?.length).toBeGreaterThan(0);
  }
  expect(challenge.pots).toBeGreaterThanOrEqual(3);
  expect(challenge.pots).toBeLessThanOrEqual(POTS.length);
  const limit = challenge.target ?? challenge.pots;
  const chi = chromaticNumber(n, challenge.edges);
  expect(chi).toBeLessThanOrEqual(limit);
  if (challenge.target) expect(challenge.target).toBe(chi);
  // Ce qui est peint au départ se garde, et la carte se finit.
  if (challenge.fixed) {
    expect(challenge.fixed).toHaveLength(n);
    expect(conflicts(challenge.edges, challenge.fixed)).toEqual([]);
  }
  const solution = colorGraph(n, challenge.edges, limit, challenge.fixed ?? []);
  expect(solution).not.toBeNull();
  expect(checkColors(challenge, solution!).won).toBe(true);
  expect(LINES[challenge.consigne]).toBeTruthy();
  expect(LINES[challenge.bravo]).toBeTruthy();
  for (const region of challenge.regions) if (region.voice) expect(LINES[region.voice]).toBeTruthy();
  for (const decor of challenge.decor ?? []) expect(LINES[decor.voice]).toBeTruthy();
}

const square = (x: number, y: number) => [[x, y], [x + 1, y], [x + 1, y + 1], [x, y + 1]] as const;

describe("la logique des couleurs", () => {
  it("trouve les voisins d'après les côtés partagés, pas les coins", () => {
    const regions: ColorsRegion[] = [
      { id: "a", polys: [square(0, 0)], at: [0.5, 0.5] },
      { id: "b", polys: [square(1, 0), square(1, 1)], at: [1.5, 1] },
      { id: "c", polys: [square(0, 1)], at: [0.5, 1.5] },
      { id: "d", polys: [square(2, 2)], at: [2.5, 2.5] },
    ];
    // d ne touche b que par un coin.
    expect(mapEdges(regions)).toEqual([
      [0, 1],
      [0, 2],
      [1, 2],
    ]);
    // Le côté entre les deux cases de b n'est pas une frontière.
    const inner = (border: { p: readonly number[]; q: readonly number[] }) => border.p[1] === 1 && border.q[1] === 1 && Math.min(border.p[0], border.q[0]) === 1;
    expect(mapBorders(regions).some(inner)).toBe(false);
    // Le bord extérieur de la carte reste une frontière (vers le dehors).
    expect(mapBorders(regions).filter((border) => border.b === -1).length).toBeGreaterThan(0);
  });

  it("compte les couleurs nécessaires", () => {
    expect(chromaticNumber(3, [[0, 1], [1, 2], [0, 2]])).toBe(3);
    expect(chromaticNumber(4, [[0, 1], [1, 2], [2, 3], [0, 3]])).toBe(2);
    expect(chromaticNumber(4, [[0, 1], [0, 2], [0, 3], [1, 2], [1, 3], [2, 3]])).toBe(4);
    expect(colorGraph(3, [[0, 1], [1, 2], [0, 2]], 2)).toBeNull();
    expect(colorGraph(3, [[0, 1]], 2, [1, null, null])![0]).toBe(1);
  });

  it("juge la carte : conflit, trop de couleurs, gagné", () => {
    const base: ColorsChallenge = {
      kind: "colors",
      id: "t",
      consigne: "colors.consigne",
      theme: "salles",
      width: 10,
      height: 10,
      regions: [0, 1, 2, 3].map((i) => ({ id: `n${i}`, at: [i, i] as const })),
      edges: [
        [0, 1],
        [1, 2],
        [2, 3],
        [0, 3],
      ],
      pots: 4,
      target: 2,
      bravo: "colors.bravo",
    };
    expect(checkColors(base, [0, 0, null, null]).conflicts).toEqual([[0, 1]]);
    expect(checkColors(base, [0, 1, 2, 1])).toMatchObject({ complete: true, tooMany: true, won: false, used: 3 });
    expect(checkColors(base, [0, 1, 0, 1])).toMatchObject({ won: true, used: 2 });
    // L'aide efface les conflits et finit la carte.
    const help = solveColors(base, [0, 0, null, null])!;
    expect(checkColors(base, help).won).toBe(true);
  });
});

describe("le générateur des couleurs", () => {
  const seeds = Array.from({ length: 60 }, (_, i) => `graine-${i}`);
  const sizes: Record<number, [number, number]> = { 0: [3, 4], 1: [5, 5], 2: [6, 6], 3: [8, 8], 4: [14, 14], 5: [6, 8] };

  it.each([...Array(COLORS_TIER_COUNT).keys()])("palier %i : une carte juste et coloriable", (tier) => {
    for (const seed of seeds) {
      const challenge = generateColors(seed, tier);
      expectSound(challenge);
      const [low, high] = sizes[tier];
      expect(challenge.regions.length).toBeGreaterThanOrEqual(low);
      expect(challenge.regions.length).toBeLessThanOrEqual(high);
      const chi = chromaticNumber(challenge.regions.length, challenge.edges);
      if (tier <= 3) {
        expect(challenge.pots).toBe(3);
        // Les trois pots servent tous : jamais une carte à deux couleurs.
        expect(chi).toBe(3);
        for (const region of challenge.regions) expect(region.name).toBeUndefined();
      }
      if (tier === 4) expect(challenge.fixed?.filter((color) => color !== null).length).toBeGreaterThanOrEqual(3);
      if (tier === 5) {
        expect(challenge.target).toBe(3);
        expect(challenge.pots).toBe(4);
      }
    }
  });

  it("rend la même carte pour la même graine", () => {
    expect(generateColors("abc", 2)).toEqual(generateColors("abc", 2));
    expect(generateColors("abc", 3)).not.toEqual(generateColors("abd", 3));
  });

  it("la carte du Sénégal a ses 14 régions, et Dakar touche Thiès", () => {
    const map = senegalMap("x");
    expect(map.regions.map((region) => region.name)).toEqual(SENEGAL_REGIONS.map((region) => region.name));
    const at = (id: string) => map.regions.findIndex((region) => region.id === id);
    expect(map.edges).toContainEqual([at("dakar"), at("thies")]);
    expect(map.edges).toContainEqual([at("tambacounda"), at("kedougou")]);
    // La Gambie sépare le nord de la Casamance : Fatick ne touche pas Ziguinchor.
    expect(map.edges).not.toContainEqual([at("fatick"), at("ziguinchor")]);
    expect(map.decor).toHaveLength(1);
  });
});

describe("les étapes figées des couleurs", () => {
  const all = COLORS_STEPS.flatMap((step) => step.challenges);

  it("couvrent le CI au CM2, avec des identifiants uniques et bien formés", () => {
    expect(COLORS_STEPS.map((step) => step.level)).toEqual([1, 2, 3, 4, 5, 6]);
    const ids = [...COLORS_STEPS.map((step) => step.id), ...all.map((challenge) => challenge.id)];
    expect(new Set(ids).size).toBe(ids.length);
    for (const step of COLORS_STEPS) {
      expect(step.id).toMatch(new RegExp(`^lg-colors-n${step.level}-[a-z]$`));
      expect(step.challenges.length).toBeGreaterThanOrEqual(3);
      expect(step.challenges.length).toBeLessThanOrEqual(4);
      step.challenges.forEach((challenge, i) => expect(challenge.id).toBe(`${step.id}-${i + 1}`));
      expect(LINES[step.story]).toBeTruthy();
    }
  });

  it("chaque carte est juste et se colorie avec ses pots", () => {
    for (const challenge of all) {
      expect(challenge.kind).toBe("colors");
      expectSound(challenge);
    }
  });

  it("suit le programme : CI 3-4 zones sans nom, CP 5, CE1 6, CE2 8 avec 3 pots, CM1 le Sénégal, CM2 le moins de couleurs", () => {
    const of = (level: number) => COLORS_STEPS.find((step) => step.level === level)!.challenges;
    for (const challenge of of(1)) {
      expect(challenge.regions.length).toBeGreaterThanOrEqual(3);
      expect(challenge.regions.length).toBeLessThanOrEqual(4);
      expect(challenge.pots).toBe(3);
      for (const region of challenge.regions) expect(region.name).toBeUndefined();
    }
    for (const challenge of of(2)) expect(challenge.regions).toHaveLength(5);
    for (const challenge of of(3)) expect(challenge.regions).toHaveLength(6);
    for (const challenge of of(4)) {
      expect(challenge.regions).toHaveLength(8);
      expect(challenge.pots).toBe(3);
    }
    for (const challenge of of(5)) {
      expect(challenge.regions).toHaveLength(14);
      expect(challenge.decor?.[0].name).toBe("Gambie");
    }
    expect(of(5).at(-1)!.pots).toBe(3);
    for (const challenge of of(6)) {
      expect(challenge.theme).toBe("salles");
      expect(challenge.target).toBe(chromaticNumber(challenge.regions.length, challenge.edges));
    }
  });

  it("la carte figée du Sénégal est bien la sortie de `senegalMap`", () => {
    const map = senegalMap("x");
    for (const challenge of COLORS_STEPS.find((step) => step.level === 5)!.challenges) {
      expect(challenge.regions).toEqual(map.regions);
      expect(challenge.edges).toEqual(map.edges);
      expect(challenge.decor).toEqual(map.decor);
    }
  });

  it("dit chaque pot et chaque « moins de couleurs » possible", () => {
    for (const pot of POTS) expect(LINES[`colors.pot.${pot.id}`]).toBeTruthy();
    for (const challenge of all) if (challenge.target) expect(LINES[`colors.moins.${challenge.target}`]).toBeTruthy();
  });
});

describe("les phrases des couleurs", () => {
  it("sont préfixées, non vides, sans « faux » ni « erreur », et un « pile » final a sa virgule", () => {
    for (const [key, text] of Object.entries(LINES)) {
      expect(key.startsWith("colors.")).toBe(true);
      expect(text.trim().length).toBeGreaterThan(0);
      expect(text).not.toMatch(/\b(faux|fausse|raté|erreur)\b/i);
      expect(text).not.toMatch(/[^,] pile[.!?]*$/);
    }
  });
});
