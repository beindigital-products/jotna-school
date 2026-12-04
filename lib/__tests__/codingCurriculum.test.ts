import { describe, expect, it } from "vitest";
import { CONSIGNES } from "@/lib/coding/consignes";
import { BOLT_LESSONS, LEVEL_1 } from "@/lib/coding/curriculum";
import { runProgram, shortestLength } from "@/lib/coding/engine";
import {
  bitouStage,
  boltsCount,
  challengeStars,
  completeLesson,
  givePile,
  initialProgress,
  isUnlocked,
  lessonStars,
  markSeen,
  nextLesson,
  parseProgress,
  repairPending,
} from "@/lib/coding/progress";

const challenges = LEVEL_1.flatMap((lesson) =>
  lesson.challenges.map((challenge) => ({ lesson, challenge })),
);

describe("les défis du niveau 1", () => {
  it.each(challenges)(
    "$challenge.level.id a une solution, et elle est la plus courte",
    ({ challenge }) => {
      const result = runProgram(challenge.level, challenge.solution);

      expect(result.outcome).toBe("success");
      expect(shortestLength(challenge.level)).toBe(challenge.par);
      expect(challenge.par).toBeLessThanOrEqual(challenge.level.maxBlocks);
    },
  );

  it("un programme à corriger échoue vraiment avant d'être corrigé", () => {
    const debug = challenges.filter(({ challenge }) => challenge.prefill);

    expect(debug).toHaveLength(3);
    for (const { challenge } of debug) {
      expect(runProgram(challenge.level, challenge.prefill!).outcome).not.toBe(
        "success",
      );
    }
  });

  it("chaque énoncé et chaque histoire est une phrase du catalogue parlé", () => {
    for (const lesson of LEVEL_1) {
      if (lesson.story) expect(CONSIGNES[lesson.story]).toBeTruthy();
      for (const challenge of lesson.challenges) {
        expect(CONSIGNES[challenge.consigne]).toBeTruthy();
      }
    }
  });

  it("une leçon jouable a des défis, une leçon à venir n'en a pas", () => {
    for (const lesson of LEVEL_1) {
      expect(lesson.challenges.length > 0).toBe(!lesson.soon);
    }
    expect(BOLT_LESSONS.map((lesson) => lesson.number)).toEqual([1, 2, 3, 5, 6, 7]);
  });
});

describe("la progression", () => {
  const afterLesson1 = completeLesson(initialProgress, "n1-l1", 3);

  it("n'ouvre que la première leçon au départ", () => {
    expect(isUnlocked(initialProgress, "n1-l1")).toBe(true);
    expect(isUnlocked(initialProgress, "n1-l2")).toBe(false);
    expect(nextLesson(initialProgress)?.id).toBe("n1-l1");
  });

  it("ouvre la leçon suivante quand celle d'avant est finie", () => {
    expect(isUnlocked(afterLesson1.progress, "n1-l2")).toBe(true);
    expect(isUnlocked(afterLesson1.progress, "n1-l3")).toBe(false);
  });

  it("saute une leçon à venir sans la demander", () => {
    let progress = initialProgress;
    for (const id of ["n1-l1", "n1-l2", "n1-l3"]) {
      progress = completeLesson(progress, id, 2).progress;
    }

    expect(isUnlocked(progress, "n1-l4")).toBe(false);
    expect(isUnlocked(progress, "n1-l5")).toBe(true);
    expect(nextLesson(progress)?.id).toBe("n1-l5");
  });

  it("paie une leçon la première fois : étoiles, bonus, boulon, pile", () => {
    expect(afterLesson1.reward).toEqual({
      starsGained: 3,
      cauris: 8,
      bolt: true,
      pile: true,
    });
    expect(afterLesson1.progress.cauris).toBe(8);
    expect(afterLesson1.progress.piles).toBe(2);
    expect(boltsCount(afterLesson1.progress)).toBe(1);
  });

  it("ne paie pas deux fois une leçon rejouée", () => {
    const replay = completeLesson(afterLesson1.progress, "n1-l1", 3);

    expect(replay.reward).toEqual({
      starsGained: 0,
      cauris: 0,
      bolt: false,
      pile: false,
    });
    expect(replay.progress.cauris).toBe(8);
  });

  it("ne paie que les étoiles gagnées en plus, et ne les fait jamais redescendre", () => {
    const first = completeLesson(initialProgress, "n1-l1", 1);
    const better = completeLesson(first.progress, "n1-l1", 3);
    const worse = completeLesson(better.progress, "n1-l1", 1);

    expect(better.reward.cauris).toBe(2);
    expect(worse.progress.lessons["n1-l1"].stars).toBe(3);
  });

  it("le Gardien ne donne pas de boulon, mais il répare Bitou", () => {
    let progress = markSeen(initialProgress, "firstPile");
    expect(bitouStage(initialProgress)).toBe(0);
    expect(bitouStage(progress)).toBe(1);

    for (const lesson of BOLT_LESSONS) {
      progress = completeLesson(progress, lesson.id, 3).progress;
    }
    expect(isUnlocked(progress, "n1-gardien")).toBe(true);

    const guardian = completeLesson(progress, "n1-gardien", 3);
    expect(guardian.reward.bolt).toBe(false);
    expect(boltsCount(guardian.progress)).toBe(6);
    // C'est la cinématique « Debout ! » qui répare Bitou, pas la fin du défi.
    expect(bitouStage(guardian.progress)).toBe(1);
    expect(repairPending(guardian.progress)).toBe(true);
    const repaired = markSeen(guardian.progress, "guardian1");
    expect(bitouStage(repaired)).toBe(2);
    expect(repairPending(repaired)).toBe(false);
    expect(nextLesson(guardian.progress)).toBeNull();
  });

  it("donne une pile à Bitou, sans jamais dépasser cinq ni passer sous zéro", () => {
    const fed = givePile(initialProgress);
    expect(fed).toMatchObject({ piles: 0, energy: 2 });
    expect(givePile(fed)).toBe(fed);

    const full = { ...initialProgress, piles: 3, energy: 5 };
    expect(givePile(full)).toBe(full);
  });

  it("note un défi de CI sans regarder le nombre de cartes", () => {
    expect(challengeStars({ hints: 0, attempts: 1 })).toBe(3);
    expect(challengeStars({ hints: 0, attempts: 3 })).toBe(3);
    expect(challengeStars({ hints: 0, attempts: 4 })).toBe(2);
    expect(challengeStars({ hints: 1, attempts: 1 })).toBe(1);
    expect(lessonStars([3, 3, 2])).toBe(2);
    expect(lessonStars([1, 1, 1])).toBe(1);
  });

  it("repart de zéro quand l'état gardé est illisible", () => {
    expect(parseProgress(null)).toEqual(initialProgress);
    expect(parseProgress("pas du json")).toEqual(initialProgress);
    expect(parseProgress('{"v":7}')).toEqual(initialProgress);
    expect(
      parseProgress(JSON.stringify(afterLesson1.progress)).lessons["n1-l1"],
    ).toEqual({ stars: 3 });
  });
});
