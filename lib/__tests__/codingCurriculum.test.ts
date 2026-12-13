import { describe, expect, it } from "vitest";
import { CONSIGNES } from "@/lib/coding/consignes";
import { ALL_LESSONS, BOLT_LESSONS, LEVEL_1, LEVELS, boltLessons, guardianOf } from "@/lib/coding/curriculum";
import { STRANDS, YEAR } from "@/lib/coding/levels/strands";
import { LOGIC } from "@/lib/coding/levels/logique";
import { countBlocks, runProgram, shortestLength } from "@/lib/coding/engine";
import { pixelTarget } from "@/lib/coding/pixel";
import { duoLevel, predictRun } from "@/lib/coding/games";
import { workshopLevel } from "@/lib/coding/workshop";
import {
  bitouStage,
  boltsCount,
  challengeStars,
  completeLesson,
  givePile,
  initialProgress,
  currentLevel,
  isDone,
  isLevelOpen,
  isUnlocked,
  lessonStars,
  markSeen,
  nextLesson,
  parseProgress,
  repairPending,
} from "@/lib/coding/progress";

const challenges = ALL_LESSONS.flatMap((lesson) =>
  lesson.challenges.flatMap((challenge) =>
    challenge.kind === "grid" && !challenge.workshop ? [{ lesson, challenge }] : [],
  ),
);
const others = ALL_LESSONS.flatMap((lesson) => lesson.challenges.filter((challenge) => challenge.kind !== "grid"));
/** Un défi à boucles : son `par` est le compte de sa solution, pas un plus court chemin à plat. */
const loops = (tools: readonly string[]) =>
  tools.some((tool) => tool === "repeat" || tool.startsWith("until:") || tool.startsWith("if") || tool.startsWith("call:"));

describe("les défis de tous les pays", () => {
  it.each(challenges)(
    "$challenge.level.id a une solution, et elle est la plus courte",
    ({ challenge }) => {
      const result = runProgram(challenge.level, challenge.solution, { functions: challenge.functions });

      expect(result.outcome).toBe("success");
      expect(countBlocks(challenge.solution)).toBe(challenge.par);
      if (!loops(challenge.tools)) {
        expect(shortestLength(challenge.level, challenge.pathTools)).toBe(challenge.par);
      }
      expect(challenge.par).toBeLessThanOrEqual(challenge.level.maxBlocks);
      for (const rows of challenge.variants ?? []) {
        expect(runProgram({ ...challenge.level, rows }, challenge.solution, { functions: challenge.functions }).outcome).toBe("success");
      }
    },
  );

  it("une grille à boucle ne se résout pas à plat dans ses cartes, sauf quand c'est le but", () => {
    // Un défi à plusieurs forêts force déjà la généralité : une grille seule peut s'y faire à plat.
    const forced = challenges.filter(
      ({ challenge }) => loops(challenge.tools) && challenge.consigne !== "defi.n2.court" && !challenge.variants,
    );
    expect(forced.length).toBeGreaterThan(0);
    for (const { challenge } of forced) {
      const flat = shortestLength(challenge.level, challenge.pathTools);
      expect(flat === null || flat > challenge.level.maxBlocks).toBe(true);
    }
  });

  it("chaque personnage d'un duo a sa solution, la plus courte, dans ses cartes", () => {
    const duos = others.filter((challenge) => challenge.kind === "duo");
    expect(duos.length).toBeGreaterThan(0);
    for (const duo of duos) {
      if (duo.kind !== "duo") continue;
      for (const actor of duo.actors) {
        const level = duoLevel(duo.rows, actor, duo.maxBlocks);
        expect(runProgram(level, actor.solution).outcome).toBe("success");
        expect(shortestLength(level, ["forward", "turn"])).toBe(actor.solution.length);
        expect(actor.solution.length).toBeLessThanOrEqual(duo.maxBlocks);
      }
    }
  });

  it("une prédiction a un vrai déplacement, et un énoncé, des réactions et des voix connues", () => {
    for (const challenge of others) {
      if (challenge.kind === "predict") {
        const { steps } = predictRun(challenge.rows, challenge.program, challenge.heading);
        expect(steps.length).toBeGreaterThan(1);
        // L'enfant suit chaque carte au doigt : aucune ne doit rester sans être jouée
        // parce que Bitou s'est cogné en route.
        expect(steps.some((step) => step.kind === "bump"), challenge.id).toBe(false);
      }
      if (challenge.kind === "event") {
        for (const actor of challenge.actors) expect(CONSIGNES[actor.voice]).toBeTruthy();
        for (const reaction of Object.values(challenge.goal ?? {})) expect(challenge.reactions).toContain(reaction);
      }
      if (challenge.kind === "quiz") {
        for (const choice of challenge.choices) expect(choice.image ?? choice.label).toBeTruthy();
      }
    }
  });

  it("une forêt de plus ne se traverse pas avec le programme à plat de la première", () => {
    for (const { challenge } of challenges) {
      if (!challenge.variants) continue;
      const flat = shortestLength(challenge.level, challenge.pathTools ?? ["forward", "turn", "jump", "pick", "arrows"]);
      expect(flat).not.toBeNull();
      expect(challenge.variants.length).toBeGreaterThan(0);
    }
  });

  it("chaque dessin secret est carré, et a des cases à colorier", () => {
    for (const challenge of others) {
      if (challenge.kind !== "pixel") continue;
      expect(challenge.target.every((line) => line.length === challenge.target.length)).toBe(true);
      expect(pixelTarget(challenge.target).size).toBeGreaterThan(2);
    }
  });

  it("chaque pays a huit leçons à boulon, un Gardien, un atelier et (sauf la station) une capsule", () => {
    for (const level of LEVELS) {
      expect(boltLessons(level).map((lesson) => lesson.number)).toEqual([1, 2, 3, 4, 5, 6, 7, 8]);
      expect(guardianOf(level).kind).toBe("guardian");
      expect(level.lessons.filter((lesson) => lesson.kind === "workshop")).toHaveLength(1);
      // À la station (CM2), la leçon 8 « Vrai ou faux sur Internet » tient lieu de capsule.
      expect(level.lessons.filter((lesson) => lesson.kind === "citizen")).toHaveLength(level.number === 6 ? 0 : 1);
      for (const lesson of level.lessons) {
        // Les jeux de logique : `lg-<jeu>-n<pays>-<lettre>`.
        const own = lesson.id.startsWith(`n${level.number}-`) || (lesson.id.startsWith("lg-") && lesson.id.includes(`-n${level.number}-`));
        expect(own).toBe(true);
      }
    }
    expect(new Set(ALL_LESSONS.map((lesson) => lesson.id)).size).toBe(ALL_LESSONS.length);
  });

  it("un programme à corriger échoue vraiment avant d'être corrigé", () => {
    const debug = challenges.filter(({ challenge }) => challenge.prefill);

    expect(debug.length).toBeGreaterThanOrEqual(5);
    for (const { challenge } of debug) {
      expect(runProgram(challenge.level, challenge.prefill!).outcome).not.toBe(
        "success",
      );
    }
  });

  it("chaque énoncé et chaque histoire est une phrase du catalogue parlé", () => {
    for (const lesson of ALL_LESSONS) {
      if (lesson.story) expect(CONSIGNES[lesson.story]).toBeTruthy();
      for (const challenge of lesson.challenges) {
        expect(CONSIGNES[challenge.consigne]).toBeTruthy();
      }
    }
  });

  it("chaque image d'un défi sans grille est dite à voix haute", () => {
    for (const challenge of others) {
      if (challenge.kind === "order") {
        expect(challenge.items.length).toBeGreaterThanOrEqual(3);
        for (const item of challenge.items) expect(CONSIGNES[item.voice]).toBeTruthy();
      }
      if (challenge.kind === "quiz") {
        const answers = typeof challenge.answer === "string" ? [challenge.answer] : challenge.answer;
        for (const answer of answers) expect(challenge.choices.map((choice) => choice.id)).toContain(answer);
        for (const choice of challenge.choices) expect(CONSIGNES[choice.voice]).toBeTruthy();
        expect(CONSIGNES[challenge.right] && CONSIGNES[challenge.wrong]).toBeTruthy();
      }
    }
  });

  it("une frise a autant de perles à trouver que de trous, toutes proposées", () => {
    for (const challenge of others) {
      if (challenge.kind !== "pattern") continue;
      expect(challenge.answer).toHaveLength(challenge.sequence.filter((bead) => bead === null).length);
      for (const bead of challenge.answer) expect(challenge.options).toContain(bead);
    }
  });

  it("chaque leçon a des défis ; l'atelier a une seule grille libre, à remplir", () => {
    for (const lesson of LEVEL_1) expect(lesson.challenges.length).toBeGreaterThan(0);
    const atelier = LEVEL_1.find((lesson) => lesson.kind === "workshop");
    expect(atelier?.challenges).toHaveLength(1);
    const [grid] = atelier!.challenges;
    expect(grid.kind === "grid" && grid.workshop).toBe(true);
    if (grid.kind !== "grid") return;
    // La grille de départ n'a que Bitou : une danse libre, jouée jusqu'au bout.
    const level = workshopLevel(grid.level, grid.level.rows);
    const up = { kind: "move", dir: "up" } as const;
    expect(runProgram(level, [up, up]).steps).toHaveLength(2);
    expect(BOLT_LESSONS.map((lesson) => lesson.number)).toEqual([1, 2, 3, 4, 5, 6, 7, 8]);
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

  it("ouvre l'atelier et la capsule après le Gardien, sans que l'un bloque l'autre", () => {
    let progress = initialProgress;
    for (const lesson of BOLT_LESSONS) {
      progress = completeLesson(progress, lesson.id, 2).progress;
    }
    expect(isUnlocked(progress, "n1-atelier")).toBe(false);

    progress = completeLesson(progress, "n1-gardien", 2).progress;
    // Les étapes des nouveaux fils, posées plus tôt sur le chemin, passent avant l'atelier.
    expect(nextLesson(progress, LEVELS[0])?.kind).toBe("strand");
    for (const step of [...STRANDS[1], ...YEAR[1], ...LOGIC[1]]) progress = completeLesson(progress, step.lesson.id, 2).progress;
    expect(isUnlocked(progress, "n1-atelier")).toBe(true);
    expect(isUnlocked(progress, "n1-citoyen")).toBe(true);
    expect(nextLesson(progress, LEVELS[0])?.id).toBe("n1-atelier");

    const afterQuiz = completeLesson(progress, "n1-citoyen", 3);
    expect(afterQuiz.reward.bolt).toBe(false);
    expect(nextLesson(afterQuiz.progress, LEVELS[0])?.id).toBe("n1-atelier");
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
    expect(boltsCount(guardian.progress, LEVELS[0])).toBe(8);
    // C'est la cinématique « Debout ! » qui répare Bitou, pas la fin du défi.
    expect(bitouStage(guardian.progress)).toBe(1);
    expect(repairPending(guardian.progress)?.number).toBe(1);
    const repaired = markSeen(guardian.progress, "guardian1");
    expect(bitouStage(repaired)).toBe(2);
    expect(repairPending(repaired)).toBeNull();
    let withStrands = guardian.progress;
    for (const step of [...STRANDS[1], ...YEAR[1], ...LOGIC[1]]) withStrands = completeLesson(withStrands, step.lesson.id, 3).progress;
    expect(nextLesson(withStrands, LEVELS[0])?.id).toBe("n1-atelier");
  });

  it("ouvre le marché quand le Gardien du camp est battu, et Bitou change d'état pays après pays", () => {
    const finish = (progress: typeof initialProgress, level: (typeof LEVELS)[number]) => {
      let next = progress;
      for (const lesson of boltLessons(level)) next = completeLesson(next, lesson.id, 3).progress;
      return completeLesson(next, guardianOf(level).id, 3).progress;
    };
    let progress = markSeen(markSeen(initialProgress, "discovery"), "firstPile");
    expect(isLevelOpen(progress, 2)).toBe(false);
    expect(isUnlocked(progress, "n2-l1")).toBe(false);
    expect(currentLevel(progress).number).toBe(1);

    progress = finish(progress, LEVELS[0]);
    expect(isLevelOpen(progress, 2)).toBe(true);
    expect(isUnlocked(progress, "n2-l1")).toBe(true);
    expect(isUnlocked(progress, "n2-l2")).toBe(false);
    expect(currentLevel(progress).number).toBe(2);
    expect(nextLesson(progress)?.id).toBe("n2-l1");

    progress = markSeen(progress, "guardian1");
    progress = finish(progress, LEVELS[1]);
    expect(repairPending(progress)?.number).toBe(2);
    expect(bitouStage(progress)).toBe(2);
    progress = markSeen(progress, "guardian2");
    expect(bitouStage(progress)).toBe(3);
    expect(repairPending(progress)).toBeNull();
  });

  it("placer un élève ouvre son pays et ceux d'avant, sans valider de leçon", () => {
    const placed = { ...initialProgress, placed: 2 };
    expect(isLevelOpen(placed, 2)).toBe(true);
    expect(isUnlocked(placed, "n2-l1")).toBe(true);
    expect(isUnlocked(placed, "n1-l1")).toBe(true);
    expect(isDone(placed, "n1-gardien")).toBe(false);
    expect(isLevelOpen(placed, 3)).toBe(false);
  });

  it("du CP au CM2, la troisième étoile va au programme le plus court", () => {
    expect(challengeStars({ hints: 0, attempts: 9, blocks: 3, par: 3 })).toBe(3);
    expect(challengeStars({ hints: 0, attempts: 1, blocks: 5, par: 3 })).toBe(2);
    expect(challengeStars({ hints: 1, attempts: 1, blocks: 3, par: 3 })).toBe(1);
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
