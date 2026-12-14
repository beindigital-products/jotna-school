import { describe, expect, it } from "vitest";
import { BRIDGES, findLesson, guardianOf, lessonCountry, lessonLabel, levelByNumber, type Challenge } from "@/lib/coding/curriculum";
import { CONSIGNE_KEYS } from "@/lib/coding/consignes";
import {
  activeBridge,
  bitouStage,
  bridgeRepairPending,
  completeLesson,
  initialProgress,
  isUnlocked,
  markSeen,
  nextLesson,
  pathLessons,
  type CodingProgress,
} from "@/lib/coding/progress";
import { applyCompletion, applySeen, isSeenKey, withPlacement, type ChallengeEvidence } from "@/convex/coding/rules";

/**
 * LES PASSERELLES (§4) : un élève placé au fleuve ou plus haut, sans avoir
 * traversé les pays d'avant, passe d'abord par quelques étapes qui les résument.
 */

const honest = (challenge: Challenge): ChallengeEvidence => {
  if (challenge.kind === "grid") return { attempts: 1, hints: 0, program: challenge.solution };
  if (challenge.kind === "code") return { attempts: 1, hints: 0, lines: challenge.solution };
  return { attempts: 1, hints: 0 };
};
const runsOf = (id: string) => findLesson(id)!.challenges.map(honest);
const started = markSeen(markSeen(initialProgress, "discovery"), "firstPile");
const placed = (level: number) => withPlacement(started, level);

/** Joue toutes les étapes d'une passerelle, par la règle du serveur. */
function playBridge(progress: CodingProgress, id: "p12" | "p14"): CodingProgress {
  let state = progress;
  for (const lesson of BRIDGES.find((bridge) => bridge.id === id)!.lessons) {
    const done = applyCompletion(state, lesson.id, runsOf(lesson.id));
    if (!done.ok) throw new Error(`${lesson.id} : ${done.reason}`);
    state = done.progress;
  }
  return state;
}

describe("quelle passerelle", () => {
  it("aucune au camp ni au marché : le parcours tel quel", () => {
    expect(activeBridge(started)).toBeNull();
    expect(activeBridge(placed(2))).toBeNull();
  });

  it("1-2 pour un élève placé au fleuve ou à la forêt, 1-4 à la ville ou à la station", () => {
    expect(activeBridge(placed(3))).toEqual({ bridge: BRIDGES[0], level: 3 });
    expect(activeBridge(placed(4))).toEqual({ bridge: BRIDGES[0], level: 4 });
    expect(activeBridge(placed(5))).toEqual({ bridge: BRIDGES[1], level: 5 });
    expect(activeBridge(placed(6))).toEqual({ bridge: BRIDGES[1], level: 6 });
  });

  it("aucune pour l'élève arrivé par le Gardien d'avant : il a fait le voyage", () => {
    const beaten = { ...placed(3), lessons: { [guardianOf(levelByNumber(2)!).id]: { stars: 2 } } };
    expect(activeBridge(beaten)).toBeNull();
  });
});

describe("le chemin", () => {
  it("la passerelle vient avant la première leçon du pays d'entrée, et seulement là", () => {
    const progress = placed(5);
    const city = pathLessons(progress, levelByNumber(5)!);
    expect(city.slice(0, 6).map((lesson) => lesson.id)).toEqual(BRIDGES[1].lessons.map((lesson) => lesson.id));
    expect(city[6].id).toBe("n5-l1");
    expect(pathLessons(progress, levelByNumber(4)!)).toBe(levelByNumber(4)!.lessons);
    expect(nextLesson(progress, levelByNumber(5)!)?.id).toBe("p14-l1");
  });

  it("la leçon 1 du pays attend la fin de la passerelle ; les pays d'avant restent ouverts", () => {
    const progress = placed(5);
    expect(isUnlocked(progress, "p14-l1")).toBe(true);
    expect(isUnlocked(progress, "p14-l2")).toBe(false);
    expect(isUnlocked(progress, "n5-l1")).toBe(false);
    expect(isUnlocked(progress, "n1-l1")).toBe(true);
    expect(isUnlocked(progress, "n4-l1")).toBe(true);
    const after = playBridge(progress, "p14");
    expect(isUnlocked(after, "n5-l1")).toBe(true);
    expect(nextLesson(after, levelByNumber(5)!)?.id).toBe("n5-l1");
  });

  it("placement baissé après coup : ce qui est déjà fait reste rejouable", () => {
    const city = playBridge(placed(5), "p14");
    const done = applyCompletion(city, "n5-l1", runsOf("n5-l1"));
    if (!done.ok) throw new Error(done.reason);
    // Le maître le replace au fleuve : la passerelle 1-2 s'ouvre, rien de fait ne se referme.
    const lowered = { ...done.progress, placed: 3 };
    expect(activeBridge(lowered)?.bridge.id).toBe("p12");
    expect(isUnlocked(lowered, "p14-l1")).toBe(true);
    expect(applyCompletion(lowered, "p14-l1", runsOf("p14-l1")).ok).toBe(true);
  });

  it("une passerelle qui n'est pas la sienne reste fermée", () => {
    expect(isUnlocked(placed(5), "p12-l1")).toBe(false);
    expect(isUnlocked(started, "p12-l1")).toBe(false);
    expect(applyCompletion(placed(3), "p14-l1", runsOf("p14-l1"))).toEqual({ ok: false, reason: "locked" });
  });
});

describe("ce qu'elle rapporte", () => {
  it("une pile et des cauris, jamais de boulon", () => {
    const { reward } = completeLesson(placed(3), "p12-l1", 3);
    expect(reward).toEqual({ starsGained: 3, cauris: 8, bolt: false, pile: true });
  });

  it("le serveur rejoue chaque étape, et refuse un programme qui n'arrive pas", () => {
    const forged = runsOf("p12-l1").map((run, rank) => (rank === 0 ? { ...run, program: [] } : run));
    expect(applyCompletion(placed(3), "p12-l1", forged).ok).toBe(false);
  });

  it("une étape de passerelle compte les étoiles comme le pays de ses défis", () => {
    expect(lessonCountry("p12-l1")).toBe(2);
    expect(lessonCountry("p14-l6")).toBe(4);
    expect(lessonCountry("n3-l1")).toBe(3);
  });
});

describe("Bitou", () => {
  it("la passerelle finie, sa réparation attend ; vue, Bitou est au niveau du pays d'entrée", () => {
    const progress = placed(5);
    expect(bitouStage(progress)).toBe(1);
    expect(bridgeRepairPending(progress)).toBeNull();
    const done = playBridge(progress, "p14");
    expect(bridgeRepairPending(done)).toBe(5);
    expect(bitouStage(done)).toBe(1);
    expect(applySeen(progress, "bridge5")).toBeNull();
    const repaired = applySeen(done, "bridge5")!;
    expect(bitouStage(repaired)).toBe(5);
    expect(bridgeRepairPending(repaired)).toBeNull();
  });

  it("puis chaque Gardien battu le répare encore, jusqu'à l'état 7", () => {
    let progress = applySeen(playBridge(placed(6), "p14"), "bridge6")!;
    expect(bitouStage(progress)).toBe(6);
    progress = { ...progress, lessons: { ...progress.lessons, "n6-gardien": { stars: 3 } } };
    progress = applySeen(progress, "guardian6")!;
    expect(bitouStage(progress)).toBe(7);
  });

  it("le serveur ne marque pas la réparation d'une autre passerelle", () => {
    const done = playBridge(placed(3), "p12");
    expect(applySeen(done, "bridge3")).not.toBeNull();
    expect(applySeen(done, "bridge5")).toBeNull();
    expect(isSeenKey("bridge4")).toBe(true);
    expect(isSeenKey("bridge9")).toBe(false);
  });
});

describe("le contenu", () => {
  it("1-2 a quatre étapes, 1-4 en a six, chacune avec son histoire dite", () => {
    expect(BRIDGES.map((bridge) => bridge.lessons.length)).toEqual([4, 6]);
    for (const lesson of BRIDGES.flatMap((bridge) => bridge.lessons)) {
      expect(lesson.kind).toBe("bridge");
      expect(lesson.story !== null && (CONSIGNE_KEYS as readonly string[]).includes(lesson.story)).toBe(true);
      expect(lessonLabel(lesson)).toBe(`Passerelle ${lesson.number}`);
    }
  });
});
