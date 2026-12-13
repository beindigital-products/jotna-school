import { describe, expect, it } from "vitest";
import {
  INSTRUMENTS,
  barSequence,
  cardCount,
  emptyRows,
  firstDifference,
  generateRhythm,
  judgeSong,
  mergeRows,
  noteCount,
  rowsLength,
  sameMusic,
  shortestTrack,
  toggle,
  unfoldProgram,
  unfoldTrack,
  type RhythmChallenge,
  type RhythmProgram,
} from "@/lib/coding/logic/rhythm";
import { RHYTHM_STEPS } from "@/lib/coding/logic/rhythm.content";
import { RHYTHM_LINES } from "@/lib/coding/logic/rhythm.voix";

const SEEDS = Array.from({ length: 60 }, (_, k) => `graine-${k}`);

/** Un défi est jouable et a la propriété de son mode. */
function checkChallenge(challenge: RhythmChallenge) {
  expect(challenge.instruments.length).toBeGreaterThanOrEqual(2);
  expect(challenge.instruments.length).toBeLessThanOrEqual(4);
  expect(challenge.instruments.every((instrument) => INSTRUMENTS.includes(instrument))).toBe(true);
  expect(new Set(challenge.instruments).size).toBe(challenge.instruments.length);
  expect(challenge.consigne in RHYTHM_LINES).toBe(true);
  if (challenge.mode === "compose") {
    expect(challenge.length! % challenge.beats).toBe(0);
    expect(challenge.minNotes).toBeGreaterThanOrEqual(4);
    return;
  }
  const target = challenge.target!;
  expect(target).toHaveLength(challenge.instruments.length);
  expect(new Set(target.map((row) => row.length)).size).toBe(1);
  expect(rowsLength(target) % challenge.beats).toBe(0);
  expect(target.every((row) => /^[x.]+$/.test(row))).toBe(true);
  // Chaque instrument du défi joue.
  expect(target.every((row) => row.includes("x"))).toBe(true);
  if (challenge.mode === "echo") {
    // Un motif qui se répète (ABAB) : la deuxième moitié redit la première.
    const half = rowsLength(target) / 2;
    if (challenge.id.startsWith("rhythm-")) expect(target.every((row) => row.slice(0, half) === row.slice(half))).toBe(true);
    // La grille vide ne gagne pas ; la grille recopiée gagne.
    expect(sameMusic(emptyRows(target.length, rowsLength(target)), target)).toBe(false);
    return;
  }
  const solution = challenge.solution!;
  expect(judgeSong(challenge, solution).verdict).toBe("won");
  expect(cardCount(solution)).toBe(challenge.maxCards);
  // Sans boucle, il y a trop de cartes : la boucle paie.
  const plain: RhythmProgram = solution.map((track) => barSequence(track).map((bar) => ({ kind: "bar" as const, bar })));
  expect(judgeSong(challenge, plain).verdict).toBe("long");
  // Chaque mesure se pose sur sa piste, et deux mesures ne sonnent jamais pareil.
  const bars = challenge.bars!;
  bars.forEach((bar, rank) => {
    expect(bar.rows).toHaveLength(challenge.instruments.length);
    bars.slice(rank + 1).forEach((other) => expect(sameMusic(bar.rows, other.rows)).toBe(false));
  });
  if (challenge.mode === "duo") {
    expect(solution).toHaveLength(2);
    // Les deux pistes ont la même longueur et ne frappent pas le même instrument.
    const tracks = solution.map((track) => unfoldTrack(track, bars, challenge.instruments.length));
    expect(rowsLength(tracks[0])).toBe(rowsLength(tracks[1]));
    tracks[0].forEach((row, line) => expect(row.includes("x") && tracks[1][line].includes("x")).toBe(false));
  }
}

describe("la logique du tam-tam", () => {
  it("bascule une case, compte les notes, compare", () => {
    const grid = toggle(emptyRows(2, 4), 1, 2);
    expect(grid).toEqual(["....", "..x."]);
    expect(noteCount(grid)).toBe(1);
    expect(firstDifference(grid, ["....", "...."])).toBe(2);
    expect(firstDifference(grid, grid)).toBe(-1);
    expect(sameMusic(["x."], ["x.."])).toBe(false);
  });

  it("déplie boucles et refrains", () => {
    const bars = [
      { name: "A", track: 0, rows: ["x.", ".."] },
      { name: "B", track: 0, refrain: true, rows: ["..", ".x"] },
    ];
    const program: RhythmProgram = [[{ kind: "repeat", times: 2, body: ["A", "B"] }, { kind: "bar", bar: "A" }]];
    expect(barSequence(program[0])).toEqual(["A", "B", "A", "B", "A"]);
    expect(unfoldProgram(program, bars, 2)).toEqual(["x...x...x.", "...x...x.."]);
    expect(cardCount(program)).toBe(4);
  });

  it("superpose deux pistes", () => {
    expect(mergeRows(["x.", ".."], ["..", ".x"])).toEqual(["x.", ".x"]);
    expect(mergeRows(["x."], ["..x."])).toEqual(["x.x."]);
  });

  it("trouve le plus court programme", () => {
    expect(cardCount([shortestTrack(["A", "A", "A", "A"], [2, 3, 4])])).toBe(2);
    expect(cardCount([shortestTrack(["A", "B", "A", "B"], [2, 3, 4])])).toBe(3);
    expect(cardCount([shortestTrack(["A", "A", "B", "A", "A", "B"], [2, 3, 4])])).toBe(4);
    expect(cardCount([shortestTrack(["A", "B", "C"], [2, 3, 4])])).toBe(3);
    // Sans boucle permise, une carte par mesure.
    expect(cardCount([shortestTrack(["A", "A"], [])])).toBe(2);
  });

  it("juge une chanson : la musique d'abord, le nombre de cartes ensuite", () => {
    const challenge = RHYTHM_STEPS[2].challenges[0];
    expect(judgeSong(challenge, [[{ kind: "repeat", times: 4, body: ["A"] }]]).verdict).toBe("won");
    expect(judgeSong(challenge, [[{ kind: "repeat", times: 3, body: ["A"] }]])).toEqual({ verdict: "music", at: 12 });
    expect(judgeSong(challenge, [[{ kind: "repeat", times: 2, body: ["A"] }, { kind: "repeat", times: 2, body: ["A"] }]]).verdict).toBe("long");
  });
});

describe("le générateur du tam-tam", () => {
  for (const tier of [0, 1, 2, 3]) {
    it(`palier ${tier} : 60 défis jouables, toujours les mêmes pour une graine`, () => {
      for (const seed of SEEDS) {
        const challenge = generateRhythm(seed, tier);
        expect(generateRhythm(seed, tier)).toEqual(challenge);
        checkChallenge(challenge);
      }
    });
  }

  it("les paliers donnent l'écho, la chanson puis le duo", () => {
    expect(generateRhythm("x", 0)).toMatchObject({ mode: "echo", beats: 4 });
    expect(rowsLength(generateRhythm("x", 0).target!)).toBe(4);
    expect(rowsLength(generateRhythm("x", 1).target!)).toBe(8);
    expect(generateRhythm("x", 2).mode).toBe("song");
    expect(generateRhythm("x", 3).mode).toBe("duo");
  });
});

describe("le contenu figé du tam-tam", () => {
  const challenges = RHYTHM_STEPS.flatMap((step) => step.challenges);

  it("chaque défi est jouable", () => {
    challenges.forEach(checkChallenge);
  });

  it("une étape par classe, du CI au CM2, qui finit par une composition libre", () => {
    expect(RHYTHM_STEPS.map((step) => step.level)).toEqual([1, 2, 3, 4, 5, 6]);
    for (const step of RHYTHM_STEPS) {
      expect(step.id).toMatch(new RegExp(`^lg-rhythm-n${step.level}-[a-z]$`));
      expect(step.challenges.length).toBeGreaterThanOrEqual(3);
      expect(step.challenges.length).toBeLessThanOrEqual(4);
      expect(step.challenges.at(-1)!.mode).toBe("compose");
      step.challenges.forEach((challenge, rank) => expect(challenge.id).toBe(`${step.id}-${rank + 1}`));
    }
  });

  it("le CI et le CP refont un rythme ; les boucles viennent au CE1, les pistes au CM", () => {
    const modes = (level: number) => new Set(RHYTHM_STEPS.find((step) => step.level === level)!.challenges.map((challenge) => challenge.mode));
    expect(modes(1)).toEqual(new Set(["echo", "compose"]));
    expect(modes(2)).toEqual(new Set(["echo", "compose"]));
    expect(modes(3)).toEqual(new Set(["song", "compose"]));
    expect(modes(5)).toEqual(new Set(["duo", "compose"]));
  });

  it("les ids sont uniques et chaque voix existe", () => {
    const ids = [...RHYTHM_STEPS.map((step) => step.id), ...challenges.map((challenge) => challenge.id)];
    expect(new Set(ids).size).toBe(ids.length);
    for (const step of RHYTHM_STEPS) expect(step.story in RHYTHM_LINES).toBe(true);
  });

  it("les phrases restent courtes, sans « faux », « raté » ni « erreur »", () => {
    for (const [key, text] of Object.entries(RHYTHM_LINES)) {
      expect(key.startsWith("rhythm.")).toBe(true);
      expect(text).not.toMatch(/\b(faux|fausse|raté|erreur)\b/i);
      expect(text).not.toMatch(/[^,…] pile[ .!?]*$/);
    }
  });
});
