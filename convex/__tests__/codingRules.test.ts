import { describe, expect, it } from "vitest";
import {
  applyCompletion,
  applySeen,
  asBlocks,
  asLines,
  caurisTarget,
  placementForClass,
  storedProgress,
  verifyLesson,
  withPlacement,
  type ChallengeEvidence,
} from "../coding/rules";
import { ALL_LESSONS, findLesson, type Challenge } from "../../lib/coding/curriculum";
import { solveHanoi } from "../../lib/coding/logic/hanoi";
import { initialProgress, isUnlocked, markSeen, type CodingProgress } from "../../lib/coding/progress";

/** « Code avec Pio » côté serveur : il rejoue ce que l'appareil dit avoir gagné. */

/** Ce qu'un appareil honnête envoie : la solution du défi, un essai, aucune aide. */
const honest = (challenge: Challenge): ChallengeEvidence => {
  if (challenge.kind === "grid") return { attempts: 1, hints: 0, program: challenge.solution };
  if (challenge.kind === "code") return { attempts: 1, hints: 0, lines: challenge.solution };
  if (challenge.kind === "crane") return { attempts: 1, hints: 0, proof: challenge.reference };
  if (challenge.kind === "hanoi" && challenge.mode === "play") return { attempts: 1, hints: 0, proof: solveHanoi(challenge.n, challenge.from, challenge.to) };
  return { attempts: 1, hints: 0 };
};
const honestRuns = (lessonId: string) => findLesson(lessonId)!.challenges.map(honest);

describe("le placement", () => {
  it("ouvre le pays de la classe, le camp sinon", () => {
    expect(["CI", "CP", "CE1", "CE2", "CM1", "CM2"].map(placementForClass)).toEqual([1, 2, 3, 4, 5, 6]);
    expect(placementForClass("6e")).toBe(1);
    expect(placementForClass(undefined)).toBe(1);
  });

  it("ouvre sans rien valider, et ne referme jamais un pays déjà ouvert", () => {
    const placed = withPlacement(initialProgress, 4);
    expect(placed.placed).toBe(4);
    expect(placed.lessons).toEqual({});
    // Le pays 4 s'ouvre par sa passerelle ; le pays d'avant est ouvert aussi.
    expect(isUnlocked(placed, "p12-l1")).toBe(true);
    expect(isUnlocked(placed, "n3-l1")).toBe(true);
    expect(withPlacement(placed, 2).placed).toBe(4);
    expect(withPlacement(initialProgress, 99).placed ?? 1).toBe(1);
  });
});

describe("relire ce que l'appareil envoie", () => {
  it("garde un programme bien formé", () => {
    const program = [{ kind: "repeat", times: 3, body: [{ kind: "move", dir: "right" }] }, { kind: "pick" }];
    expect(asBlocks(program)).toEqual(program);
    expect(asLines([{ kind: "avance", n: 3 }, { kind: "tourne", side: "gauche" }])).toEqual([
      { kind: "avance", n: 3 },
      { kind: "tourne", side: "gauche" },
    ]);
  });

  it("refuse un genre inconnu, un champ faux, trop de cartes ou trop de profondeur", () => {
    expect(asBlocks([{ kind: "teleport" }])).toBeNull();
    expect(asBlocks([{ kind: "move", dir: "north" }])).toBeNull();
    expect(asBlocks([{ kind: "repeat", times: 1e6, body: [] }])).toBeNull();
    expect(asBlocks(Array.from({ length: 200 }, () => ({ kind: "forward" })))).toBeNull();
    let deep: unknown = [{ kind: "forward" }];
    for (let n = 0; n < 8; n++) deep = [{ kind: "repeat", times: 2, body: deep }];
    expect(asBlocks(deep)).toBeNull();
    expect(asBlocks("avance")).toBeNull();
    expect(asLines([{ kind: "avance", n: 1000 }])).toBeNull();
  });
});

describe("rejouer une leçon", () => {
  it.each(ALL_LESSONS.map((lesson) => lesson.id))("%s : la solution honnête est acceptée", (lessonId) => {
    const verdict = verifyLesson(lessonId, honestRuns(lessonId));
    expect(verdict.ok).toBe(true);
  });

  it("refuse un programme qui n'arrive pas, ou qui ne passe pas toutes les forêts", () => {
    const runs = honestRuns("n1-l1");
    // Un programme vide n'amène Bitou nulle part.
    const wrong = runs.map((run, rank) => (rank === 0 ? { ...run, program: [] } : run));
    expect(verifyLesson("n1-l1", wrong)).toEqual({ ok: false, reason: "not_solved" });

    // La forêt : un programme à plat ne traverse pas les autres forêts.
    const forest = findLesson("n4-l2")!;
    const grid = forest.challenges.find((challenge) => challenge.kind === "grid" && (challenge.variants?.length ?? 0) > 0);
    if (!grid) throw new Error("une forêt à plusieurs grilles");
    const flat = [{ kind: "move", dir: "right" }];
    const forged = forest.challenges.map((challenge) => (challenge === grid ? { attempts: 1, hints: 0, program: flat } : honest(challenge)));
    expect(verifyLesson("n4-l2", forged).ok).toBe(false);
  });

  it("rejoue la grue et les tours : programme trop long, coups de trop, preuve absente ou fausse", () => {
    const crane = findLesson("lg-crane-n4-a")!;
    const first = crane.challenges[0];
    if (first.kind !== "crane") throw new Error("une grue");
    const runs = honestRuns("lg-crane-n4-a");
    expect(verifyLesson("lg-crane-n4-a", runs)).toEqual({ ok: true, stars: 3 });
    // Sans preuve, ou avec un programme qui ne fait rien, rien n'est compté.
    expect(verifyLesson("lg-crane-n4-a", runs.map((run, rank) => (rank === 0 ? { attempts: 1, hints: 0 } : run))).ok).toBe(false);
    expect(verifyLesson("lg-crane-n4-a", runs.map((run, rank) => (rank === 0 ? { ...run, proof: { main: [] } } : run))).ok).toBe(false);
    expect(verifyLesson("lg-crane-n4-a", runs.map((run, rank) => (rank === 0 ? { ...run, proof: { main: [{ op: "vole" }] } } : run))).ok).toBe(false);

    const hanoi = findLesson("lg-hanoi-n4-a")!;
    const play = hanoi.challenges.find((challenge) => challenge.kind === "hanoi" && challenge.mode === "play");
    if (!play || play.kind !== "hanoi") throw new Error("des tours");
    const best = solveHanoi(play.n, play.from, play.to);
    // Deux coups de plus (aller-retour d'une petite calebasse) : réussi, mais pas la troisième étoile.
    const detour = [{ from: best[0].from, to: best[0].to }, { from: best[0].to, to: best[0].from }, ...best];
    const hanoiRuns = hanoi.challenges.map((challenge) => (challenge === play ? { attempts: 1, hints: 0, proof: detour } : honest(challenge)));
    const verdict = verifyLesson("lg-hanoi-n4-a", hanoiRuns);
    expect(verdict.ok).toBe(true);
    // Une grande calebasse sur une petite : refusé.
    const illegal = hanoi.challenges.map((challenge) =>
      challenge === play ? { attempts: 1, hints: 0, proof: [best[0], { from: best[1].from, to: best[0].to }] } : honest(challenge),
    );
    expect(verifyLesson("lg-hanoi-n4-a", illegal).ok).toBe(false);
  });

  it("accepte les flèches telles que l'enfant les a jouées en contrôle direct (ce que l'appareil envoie)", () => {
    const up = { kind: "move", dir: "up" };
    const right = { kind: "move", dir: "right" };
    const left = { kind: "move", dir: "left" };
    const runs = [
      { attempts: 1, hints: 0, program: [up] },
      { attempts: 1, hints: 0, program: [right, right] },
      { attempts: 1, hints: 0, program: [left, left, up, up] },
    ];
    expect(verifyLesson("n1-l1", runs)).toEqual({ ok: true, stars: 3 });
  });

  it("refuse une leçon au mauvais nombre de défis, ou des essais impossibles", () => {
    expect(verifyLesson("n1-l1", [])).toEqual({ ok: false, reason: "wrong_count" });
    const runs = honestRuns("n1-l1").map((run) => ({ ...run, attempts: -1 }));
    expect(verifyLesson("n1-l1", runs)).toEqual({ ok: false, reason: "bad_counts" });
    expect(verifyLesson("n9-l1", [])).toEqual({ ok: false, reason: "unknown_lesson" });
  });

  it("compte les étoiles par la règle du jeu : une aide en coûte", () => {
    const helped = honestRuns("n2-l1").map((run) => ({ ...run, hints: 1 }));
    expect(verifyLesson("n2-l1", helped)).toEqual({ ok: true, stars: 1 });
    expect(verifyLesson("n2-l1", honestRuns("n2-l1"))).toEqual({ ok: true, stars: 3 });
  });
});

describe("ce qui change la progression", () => {
  const start = markSeen(markSeen(initialProgress, "discovery"), "firstPile");

  it("refuse une leçon fermée ; compte une leçon ouverte et dit les cauris dus", () => {
    expect(applyCompletion(start, "n1-l2", honestRuns("n1-l2"))).toEqual({ ok: false, reason: "locked" });
    const done = applyCompletion(start, "n1-l1", honestRuns("n1-l1"));
    if (!done.ok) throw new Error(done.reason);
    expect(done.progress.lessons["n1-l1"].stars).toBe(done.stars);
    expect(done.reward.bolt).toBe(true);
    expect(caurisTarget(done.stars)).toBe(done.stars + 5);
  });

  it("une réparation ne se voit qu'une fois son Gardien battu", () => {
    expect(applySeen(initialProgress, "firstPile")).toBeNull();
    expect(applySeen(start, "guardian1")).toBeNull();
    const beaten: CodingProgress = { ...start, lessons: { ...start.lessons, "n1-gardien": { stars: 3 } } };
    expect(applySeen(beaten, "guardian1")?.seen.guardian1).toBe(true);
    expect(applySeen(initialProgress, "discovery")?.seen.discovery).toBe(true);
  });

  it("relit une progression abîmée comme un départ", () => {
    expect(storedProgress(null)).toEqual(initialProgress);
    expect(storedProgress({ v: 2 })).toEqual(initialProgress);
    expect(storedProgress({ ...start, seen: { discovery: true } }).seen.firstPile).toBe(false);
  });
});
