import { existsSync } from "node:fs";
import path from "node:path";
import { describe, expect, it } from "vitest";
import { consigneText } from "@/lib/coding/consignes";
import { LEVELS, findLesson, lessonLabel, type Challenge, type Thing } from "@/lib/coding/curriculum";
import { classifyQueue, extremeColumn, tallyCounts, wrongBars } from "@/lib/coding/games";
import { STRANDS } from "@/lib/coding/levels/strands";
import { completeLesson, initialProgress, isUnlocked, type CodingProgress } from "@/lib/coding/progress";
import { verifyLesson } from "@/convex/coding/rules";
import { matchTile } from "@/lib/item-pictures";

const STEPS = Object.entries(STRANDS).flatMap(([level, steps]) => steps.map((step) => ({ level: Number(level), ...step })));
const publicFile = (src: string) => path.join(process.cwd(), "public", src);

/** Les choses montrées par un défi : paniers, choses à ranger, colonnes. */
function thingsOf(challenge: Challenge): readonly Thing[] {
  if (challenge.kind === "classify") return [...challenge.bins, ...challenge.items];
  if (challenge.kind === "tally") return challenge.categories;
  return [];
}

describe("les nouveaux fils : la place sur le chemin", () => {
  it.each(STEPS)("$lesson.id est posée après $after, dans son pays", ({ level, after, lesson }) => {
    const lessons = LEVELS[level - 1].lessons;
    const rank = lessons.findIndex((step) => step.id === lesson.id);
    expect(rank).toBeGreaterThan(0);
    const before = lessons.slice(0, rank).map((step) => step.id);
    expect(before).toContain(after);
    expect(findLesson(lesson.id)).toBe(lesson);
    expect(lesson.kind).toBe("strand");
    expect(lessonLabel(lesson)).toMatch(/données|machines|IA/);
  });

  it("chaque pays du CI au CE1 a ses trois fils", () => {
    for (const level of [1, 2, 3]) {
      expect(STRANDS[level].map((step) => step.lesson.strand).sort()).toEqual(["donnees", "ia", "machines"]);
    }
  });

  it("une étape de fil s'ouvre avec les leçons d'avant, ne bloque rien, et donne une pile sans boulon", () => {
    let progress: CodingProgress = initialProgress;
    expect(isUnlocked(progress, "n1-donnees")).toBe(false);
    for (const id of ["n1-l1", "n1-l2", "n1-l3", "n1-l4"]) progress = completeLesson(progress, id, 3).progress;
    expect(isUnlocked(progress, "n1-donnees")).toBe(true);
    expect(isUnlocked(progress, "n1-machines")).toBe(true);
    // La leçon 5 s'ouvre sans que les fils soient faits.
    expect(isUnlocked(progress, "n1-l5")).toBe(true);
    const done = completeLesson(progress, "n1-donnees", 3);
    expect(done.reward.bolt).toBe(false);
    expect(done.reward.pile).toBe(true);
  });

  it("le serveur compte les étoiles d'une étape de fil", () => {
    for (const { lesson } of STEPS) {
      const verdict = verifyLesson(lesson.id, lesson.challenges.map(() => ({ attempts: 1, hints: 0 })));
      expect(verdict).toEqual({ ok: true, stars: 3 });
    }
  });
});

describe("les nouveaux fils : le contenu", () => {
  const challenges = STEPS.flatMap(({ level, lesson }) => lesson.challenges.map((challenge) => ({ level, challenge })));

  it.each(challenges.map(({ level, challenge }) => ({ level, challenge, id: "id" in challenge ? challenge.id : "" })))(
    "$id : chaque chose a son image ou son émoji, son nom et sa voix",
    ({ level, challenge }) => {
      for (const thing of thingsOf(challenge)) {
        expect(thing.name.length).toBeGreaterThan(1);
        expect(consigneText(thing.voice).length).toBeGreaterThan(3);
        expect(thing.image || thing.emoji, `${thing.id} sans image`).toBeTruthy();
        if (thing.image) expect(existsSync(publicFile(thing.image)), `${thing.image} manque`).toBe(true);
      }
      // En CI, une chose à ranger ou à compter montre une image du catalogue, et son nom en est un mot.
      if (level === 1) {
        const tiles = challenge.kind === "classify" ? challenge.items : challenge.kind === "tally" ? challenge.categories : [];
        for (const thing of tiles) {
          expect(thing.image, `${thing.id} : pas d'image en CI`).toMatch(/^\/objets\//);
          expect(matchTile(thing.name)?.image.id, `« ${thing.name} » hors catalogue`).toBe(thing.id);
        }
      }
    },
  );

  it.each(challenges.filter(({ challenge }) => challenge.kind === "classify").map(({ challenge }) => challenge))(
    "$id : chaque chose va dans un panier qui existe, et il reste à ranger",
    (challenge) => {
      if (challenge.kind !== "classify") return;
      const bins = new Set(challenge.bins.map((bin) => bin.id));
      for (const item of challenge.items) expect(bins.has(item.bin)).toBe(true);
      expect(new Set(challenge.items.map((item) => item.id)).size).toBe(challenge.items.length);
      for (const example of challenge.examples ?? []) {
        expect(challenge.items.some((item) => item.id === example)).toBe(true);
      }
      // Chaque panier a un exemple quand la machine apprend d'exemples.
      if (challenge.examples) {
        for (const bin of bins) {
          expect(challenge.items.some((item) => item.bin === bin && challenge.examples?.includes(item.id))).toBe(true);
        }
      }
      const queue = classifyQueue(challenge.items, challenge.examples);
      expect(queue.length).toBeGreaterThanOrEqual(4);
      // Pas deux fois de suite le même panier au début : deviner ne suffit pas.
      expect(new Set(queue.slice(0, 3).map((item) => item.bin)).size).toBeGreaterThan(1);
    },
  );

  it.each(challenges.filter(({ challenge }) => challenge.kind === "tally").map(({ challenge }) => challenge))(
    "$id : la question a une seule bonne colonne",
    (challenge) => {
      if (challenge.kind !== "tally") return;
      const counts = tallyCounts(challenge.categories, challenge.items);
      for (const id of challenge.items) expect(id in counts).toBe(true);
      for (const category of challenge.categories) expect(counts[category.id]).toBeGreaterThan(0);
      const which = challenge.question.consigne === "question.plus" ? "most" : "least";
      expect(extremeColumn(counts, which)).toBe(challenge.question.answer);
    },
  );
});

describe("les fonctions des graphiques", () => {
  it("compte, juge les barres, trouve la colonne la plus haute ou la plus basse", () => {
    const counts = tallyCounts([{ id: "a" }, { id: "b" }, { id: "c" }], ["a", "b", "a", "c", "a", "x"]);
    expect(counts).toEqual({ a: 3, b: 1, c: 1 });
    expect(wrongBars({ a: 3, b: 1, c: 1 }, counts)).toEqual([]);
    expect(wrongBars({ a: 2, b: 1 }, counts)).toEqual(["a", "c"]);
    expect(extremeColumn(counts, "most")).toBe("a");
    expect(extremeColumn(counts, "least")).toBeNull();
  });

  it("garde les exemples de la machine hors de la file", () => {
    expect(classifyQueue([{ id: "a" }, { id: "b" }, { id: "c" }], ["b"]).map((item) => item.id)).toEqual(["a", "c"]);
  });
});
