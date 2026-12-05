import { describe, expect, it } from "vitest";
import { ENGLISH_CURRICULUM } from "@/convex/english/curriculum";
import { journeyState } from "@/lib/english/journey";
import { coverPoint, spotPosition } from "@/components/english/camp-scene";

describe("journeyState", () => {
  it("met l'enfant tout neuf sur la première étape, sans étoiles", () => {
    const state = journeyState([], 0);
    expect(state.current.key).toBe(ENGLISH_CURRICULUM[0].key);
    expect(state.done).toBe(0);
    expect(state.totalStars).toBe(0);
  });

  it("part du niveau choisi : l'étape du jour est la première non faite à partir du plancher", () => {
    const floor = ENGLISH_CURRICULUM.findIndex((lesson) => lesson.stage === 2);
    const state = journeyState([], floor);
    expect(state.current.stage).toBe(2);
    expect(state.current.index).toBe(floor);
  });

  it("saute ce qui est fait et compte les étoiles des leçons finies", () => {
    const [a, b] = ENGLISH_CURRICULUM;
    const state = journeyState(
      [
        { lessonKey: a.key, status: "completed", stars: 3 },
        { lessonKey: b.key, status: "in_progress", stars: 0 },
      ],
      0,
    );
    expect(state.current.key).toBe(b.key);
    expect(state.done).toBe(1);
    expect(state.totalStars).toBe(3);
    expect(state.stars.get(a.key)).toBe(3);
  });

  it("garde la dernière étape quand tout est fait", () => {
    const all = ENGLISH_CURRICULUM.map((lesson) => ({ lessonKey: lesson.key, status: "completed" as const, stars: 1 }));
    const state = journeyState(all, 0);
    expect(state.allDone).toBe(true);
    expect(state.current.key).toBe(ENGLISH_CURRICULUM[ENGLISH_CURRICULUM.length - 1].key);
  });
});

describe("coverPoint", () => {
  it("pose un point de la peinture là où object-cover l'a dessiné", () => {
    // Image 100 × 200 dans un cadre 100 × 100 : rognée en haut et en bas de 50.
    expect(coverPoint({ w: 100, h: 100 }, { w: 100, h: 200 }, { x: 0.5, y: 0.5 })).toEqual({ left: 50, top: 50 });
    expect(coverPoint({ w: 100, h: 100 }, { w: 100, h: 200 }, { x: 0, y: 0.25 })).toEqual({ left: 0, top: 0 });
  });

  it("garde un lieu rogné dans l'écran", () => {
    const p = spotPosition({ w: 390, h: 844 }, "journey");
    expect(p.left).toBeGreaterThanOrEqual(52);
    expect(p.left).toBeLessThanOrEqual(390 - 52);
  });
});
