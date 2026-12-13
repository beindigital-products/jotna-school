import { describe, expect, it } from "vitest";
import { CONSIGNES } from "@/lib/coding/consignes";
import { findLesson, lessonCountry } from "@/lib/coding/curriculum";
import { countBlocks, runProgram, shortestLength } from "@/lib/coding/engine";
import {
  NOTIONS,
  PRACTICE,
  dailyFitsTime,
  dailyId,
  dailyLesson,
  generateChallenge,
  nextTier,
  parseDailyId,
  seeded,
  shortestProgram,
  todayKey,
  type Tier,
} from "@/lib/coding/generator";
import { completeLesson, initialProgress, isDone, isUnlocked, DAILY_KEPT, type CodingProgress } from "@/lib/coding/progress";
import { applyCompletion, caurisTargetFor, verifyLesson } from "@/convex/coding/rules";

const TIERS: readonly Tier[] = [0, 1, 2];
const SEEDS = Array.from({ length: 60 }, (_, rank) => `graine-${rank}`);
const LOOPS = new Set(["repeat", "turnsRepeat", "until"]);

// Ces tests font une recherche exhaustive de chemins sur toutes les graines :
// environ 5 s en local, jusqu'à 6 s sur les machines de la CI, d'où un délai
// plus long que les 5 s par défaut (même vérification, rien de sauté).
const SLOW_SEARCH_MS = 20_000;

describe("le générateur de défis", () => {
  it("rend la même suite pour la même graine", () => {
    const a = seeded("x");
    const b = seeded("x");
    expect([a.next(), a.next(), a.int(1, 9)]).toEqual([b.next(), b.next(), b.int(1, 9)]);
    expect(seeded("y").next()).not.toBe(seeded("x").next());
  });

  it("rend la même grille pour le même identifiant", () => {
    for (const notion of NOTIONS) {
      expect(generateChallenge(notion, "abc", 1)).toEqual(generateChallenge(notion, "abc", 1));
    }
  });

  for (const notion of NOTIONS) {
    for (const tier of TIERS) {
      it(`${notion}, palier ${tier} : chaque grille a une solution juste`, () => {
        const rows = new Set<string>();
        for (const seed of SEEDS) {
          const challenge = generateChallenge(notion, seed, tier);
          rows.add(challenge.level.rows.join("/"));
          const { level, solution, variants } = challenge;
          expect(CONSIGNES[challenge.consigne]).toBeTruthy();
          // La solution réussit, sur la grille et sur chaque forêt de plus.
          expect(runProgram(level, solution).outcome).toBe("success");
          for (const forest of variants ?? []) {
            expect(runProgram({ ...level, rows: forest }, solution).outcome).toBe("success");
            expect(forest.length).toBe(level.rows.length);
          }
          expect(challenge.par).toBe(countBlocks(solution));
          expect(challenge.par).toBeLessThanOrEqual(level.maxBlocks);
          // Les cartes de la solution sont toutes sur le socle.
          for (const block of solution.flatMap(function flatten(item): typeof solution {
            return [item, ...(item.kind === "repeat" || item.kind === "until" ? item.body.flatMap(flatten) : item.kind === "if" ? [...item.then, ...(item.else ?? [])].flatMap(flatten) : [])];
          })) {
            const tool = block.kind === "move" ? block.dir : block.kind === "turn" ? (block.side === "left" ? "turnLeft" : "turnRight") : block.kind === "until" ? "until:goal" : block.kind === "if" ? "ifelse:stone" : block.kind;
            expect(challenge.tools).toContain(tool);
          }
          if (!LOOPS.has(notion)) {
            // À plat, la solution est le plus court chemin : la troisième étoile est juste.
            expect(shortestLength(level, challenge.pathTools)).toBe(challenge.par);
          } else if (notion !== "until") {
            // Une notion de boucle : à plat, il faut plus de cartes que la solution.
            const flat = shortestLength(level, notion === "repeat" ? ["arrows"] : ["forward", "turn"]);
            expect(flat).not.toBeNull();
            expect(flat!).toBeGreaterThan(challenge.par);
          }
          if (notion === "turnsRepeat") expect(shortestLength(level, ["forward", "turn"])!).toBeGreaterThan(level.maxBlocks);
          if (notion === "debug") {
            expect(challenge.prefill).toBeDefined();
            expect(runProgram(level, challenge.prefill!).outcome).not.toBe("success");
            expect(challenge.prefill!.length).toBe(solution.length);
          }
        }
        // Des grilles variées, pas la grille de secours à chaque fois.
        expect(rows.size).toBeGreaterThan(notion === "until" && tier < 2 ? 4 : 10);
      }, SLOW_SEARCH_MS);
    }
  }

  it("en CI, six flèches au plus, huit avec la carte ramasse", () => {
    for (const seed of SEEDS) {
      for (const tier of TIERS) {
        expect(generateChallenge("arrows", seed, tier).level.maxBlocks).toBeLessThanOrEqual(6);
        expect(generateChallenge("arrowsPick", seed, tier).level.maxBlocks).toBeLessThanOrEqual(8);
      }
    }
  }, SLOW_SEARCH_MS);

  it("le plus court programme a la longueur du plus court chemin", () => {
    const level = { id: "t", rows: ["B.S", ".oP", "..."], maxBlocks: 9 };
    const program = shortestProgram(level, ["arrows", "pick"]);
    expect(program).not.toBeNull();
    expect(program!.length).toBe(shortestLength(level, ["arrows", "pick"]));
    expect(runProgram(level, program!).outcome).toBe("success");
  });

  it("chaque leçon d'entraînement existe, et le palier suit l'enfant", () => {
    for (const id of Object.keys(PRACTICE)) expect(findLesson(id)).not.toBeNull();
    expect(nextTier(0, { attempts: 1, hints: 0 })).toBe(1);
    expect(nextTier(2, { attempts: 1, hints: 0 })).toBe(2);
    expect(nextTier(1, { attempts: 2, hints: 1 })).toBe(1);
    expect(nextTier(1, { attempts: 5, hints: 0 })).toBe(0);
    expect(nextTier(0, { attempts: 1, hints: 3 })).toBe(0);
  });
});

describe("le défi du jour", () => {
  const id = dailyId("2026-12-09", 3);
  const noon = Date.UTC(2026, 11, 9, 12);
  const proofs = (lessonId: string) =>
    findLesson(lessonId)!.challenges.map((challenge) => ({
      attempts: 1,
      hints: 0,
      program: challenge.kind === "grid" ? challenge.solution : undefined,
    }));
  const open: CodingProgress = { ...initialProgress, placed: 3 };

  it("se refabrique depuis son identifiant, le même partout", () => {
    expect(parseDailyId(id)).toEqual({ date: "2026-12-09", country: 3, day: Math.floor(noon / 86_400_000) });
    expect(parseDailyId("jour-2026-02-31-3")).toBeNull();
    expect(parseDailyId("jour-2026-12-09-7")).toBeNull();
    expect(findLesson(id)).toEqual(dailyLesson(id));
    expect(findLesson(id)!.kind).toBe("daily");
    expect(lessonCountry(id)).toBe(3);
    // Deux pays, deux défis différents le même jour.
    expect(dailyLesson(dailyId("2026-12-09", 2))!.challenges).not.toEqual(dailyLesson(id)!.challenges);
    expect(todayKey(new Date(2026, 0, 5))).toBe("2026-01-05");
  });

  it("ne se compte que le jour même, à un jour près", () => {
    expect(dailyFitsTime(id, noon)).toBe(true);
    expect(dailyFitsTime(id, noon + 86_400_000)).toBe(true);
    expect(dailyFitsTime(id, noon - 3 * 86_400_000)).toBe(false);
    expect(applyCompletion(open, id, proofs(id), noon + 5 * 86_400_000)).toEqual({ ok: false, reason: "wrong_day" });
  });

  it("s'ouvre dans un pays ouvert seulement", () => {
    expect(isUnlocked(initialProgress, id)).toBe(false);
    expect(isUnlocked(open, id)).toBe(true);
    expect(applyCompletion(initialProgress, id, proofs(id), noon)).toEqual({ ok: false, reason: "locked" });
  });

  it("est rejoué par le serveur, et paie une pile et des cauris une seule fois", () => {
    expect(verifyLesson(id, proofs(id))).toEqual({ ok: true, stars: 3 });
    const forged = proofs(id).map((run) => ({ ...run, program: [] }));
    expect(verifyLesson(id, forged).ok).toBe(false);

    const done = applyCompletion(open, id, proofs(id), noon);
    expect(done.ok).toBe(true);
    if (!done.ok) return;
    expect(done.reward).toEqual({ starsGained: 3, cauris: 5, bolt: false, pile: true });
    expect(caurisTargetFor(id, 3)).toBe(5);
    expect(isDone(done.progress, id)).toBe(true);
    // Gardé à part : ni étape du chemin, ni trophée.
    expect(done.progress.lessons[id]).toBeUndefined();
    const again = applyCompletion(done.progress, id, proofs(id), noon);
    expect(again.ok && again.reward).toEqual({ starsGained: 0, cauris: 0, bolt: false, pile: false });
  });

  it("ne garde que les deux dernières semaines", () => {
    let progress = open;
    for (let day = 1; day <= 20; day++) {
      progress = completeLesson(progress, dailyId(`2026-11-${String(day).padStart(2, "0")}`, 3), 2).progress;
    }
    const kept = Object.keys(progress.daily ?? {});
    expect(kept).toHaveLength(DAILY_KEPT);
    expect(kept).toContain(dailyId("2026-11-20", 3));
    expect(kept).not.toContain(dailyId("2026-11-01", 3));
  });
});
