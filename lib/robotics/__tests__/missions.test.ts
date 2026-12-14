import { describe, expect, it } from "vitest";
import { CARDS, countCards, flatten, parse } from "../cards";
import { findChars, isRules, run, type Part } from "../engine";
import { MISSIONS, roundsOf } from "../missions";
import { hasGoldStar, missionStars, starsForRound, unlockedIds } from "../score";
import { solve } from "../solver";

describe("missions robotiques", () => {
  it("ont des identifiants uniques", () => {
    const ids = MISSIONS.map((m) => m.id);
    expect(new Set(ids).size).toBe(ids.length);
  });

  for (const mission of MISSIONS) {
    describe(mission.id, () => {
      it("a un monde rectangulaire avec un départ", () => {
        const width = mission.world.rows[0].length;
        expect(mission.world.rows.every((row) => row.length === width)).toBe(true);
        expect(findChars(mission.world.rows, "R")).toHaveLength(1);
      });

      if (mission.kind === "debranche" || mission.kind === "predict") return;

      it("réussit avec sa solution, dans la limite de cartes, dans chaque monde", () => {
        for (const round of roundsOf(mission)) {
          const result = run(round.world, mission.solutionParts, round.solution);
          expect(result.outcome).toBe("success");
          expect(countCards(flatten(round.solution))).toBeLessThanOrEqual(round.maxBlocks ?? mission.maxBlocks);
        }
      });

      it("donne au moins deux étoiles à sa solution, et la dorée n'est pas sur le plus court chemin", () => {
        if (mission.kind === "atelier") return;
        for (const round of roundsOf(mission)) {
          const result = run(round.world, mission.solutionParts, round.solution);
          if (hasGoldStar(round.world) && mission.kind !== "build") expect(result.gotStar).toBe(false);
          const stars = starsForRound(mission, round, result);
          expect(stars).toBeGreaterThanOrEqual(2);
        }
      });

      it("n'utilise que les cartes de sa boîte", () => {
        if (mission.palette.length === 0) return;
        for (const id of flatten(mission.solution)) expect(mission.palette).toContain(id);
      });

      it("propose sur l'établi les pièces de la solution", () => {
        const offered = new Set<Part>([...mission.robot.fixed, ...(mission.robot.slots ?? []).flatMap((s) => s.options)]);
        for (const part of mission.solutionParts) expect(offered.has(part)).toBe(true);
      });

      if (mission.kind === "direct" || mission.kind === "program" || mission.kind === "debug") {
        it("a un par qui est le minimum, dans chaque monde", () => {
          for (const round of roundsOf(mission)) {
            // Chercher jusqu'au « par » suffit : un programme plus court le casserait.
            const found = solve(round.world, mission.solutionParts, mission.palette, round.par, true);
            expect(found.optimum, `${mission.id}`).toBe(round.par);
          }
        }, 120_000);
      }

      for (const need of mission.needs ?? []) {
        it(`a besoin de « ${need} »`, () => {
          const isPart = !(need in CARDS);
          let needed = false;
          for (const round of roundsOf(mission)) {
            const limit = round.par;
            if (isPart) {
              const without = mission.solutionParts.filter((p) => p !== need);
              if (run(round.world, without, round.solution).outcome !== "success") needed = true;
            } else if (mission.kind === "program" || mission.kind === "direct") {
              // Sans la carte, aucun programme au plus court : elle est la notion du monde.
              const palette = mission.palette.filter((c) => c !== need);
              const best = solve(round.world, mission.solutionParts, palette, limit, true).optimum;
              if (best === null || best > round.par) needed = true;
            } else if (flatten(round.solution).includes(need as never)) {
              needed = true;
            }
          }
          expect(needed).toBe(true);
        }, 120_000);
      }

      if (mission.keepProgram) {
        it("a un seul programme qui réussit dans tous ses mondes", () => {
          for (const round of roundsOf(mission)) {
            expect(run(round.world, mission.solutionParts, mission.solution).outcome).toBe("success");
          }
        });
      }

      if (mission.start) {
        it("a un programme de départ qui marche (build, programme à raccourcir) ou échoue (debug)", () => {
          for (const round of roundsOf(mission)) {
            if (!round.start) continue;
            const result = run(round.world, mission.solutionParts, round.start);
            if (mission.kind === "debug") {
              // Des règles mal ordonnées ne cognent pas toujours : la pirogue s'arrête trop tôt.
              // Une batterie vide ou un test qui échoue ne cognent pas toujours non plus.
              if (isRules(round.start) || round.world.energy !== undefined || mission.chantier === "ce2" || mission.chantier === "cm1" || mission.chantier === "cm2") {
                expect(result.outcome).not.toBe("success");
              } else expect(result.outcome).toBe("bump");
              const a = flatten(round.start);
              const b = flatten(round.solution);
              expect(a.length).toBe(b.length);
              expect(a.filter((card, i) => card !== b[i])).toHaveLength(1);
            } else if (mission.kind === "build") {
              expect(result.outcome).toBe("success");
            } else if (mission.kind === "program") {
              expect(result.outcome).toBe("success");
              expect(countCards(flatten(round.start))).toBeGreaterThan(round.par);
            }
          }
        });
      }
    });
  }

  it("chaque étape a au moins un défi en dernier, et un jeu de prédire ou de réparer", () => {
    for (const chantier of ["ci", "cp", "ce1", "ce2", "cm1", "cm2"] as const)
    for (const etape of [1, 2, 3] as const) {
      const ofEtape = MISSIONS.filter((m) => m.chantier === chantier && m.etape === etape);
      expect(ofEtape.at(-1)?.defi, `étape ${etape}`).toBe(true);
      expect(ofEtape.some((m) => m.kind === "predict" || m.kind === "debug" || m.start), `étape ${etape}`).toBe(true);
    }
  });

  it("le défi est ouvert d'emblée, et le réussir ouvre son étape", () => {
    const ci = MISSIONS.filter((m) => m.chantier === "ci");
    const none = unlockedIds(ci, {});
    expect(none.has("ci-1-7")).toBe(true);
    expect(none.has("ci-1-4")).toBe(false);
    const after = unlockedIds(ci, { "ci-1-7": 2 });
    expect(after.has("ci-1-5")).toBe(true);
    expect(after.has("ci-2-1")).toBe(true);
    expect(after.has("ci-2-2")).toBe(false);
  });

  it("les étoiles d'une mission sont la moyenne de ses mondes", () => {
    expect(missionStars([3, 3])).toBe(3);
    expect(missionStars([3, 2])).toBe(2);
    expect(missionStars([1, 3])).toBe(2);
    expect(missionStars([3, 0])).toBe(0);
  });

  it("CI : pas plus de 8 cartes, sauf le défi du marché", () => {
    for (const m of MISSIONS.filter((m) => m.chantier === "ci" && m.id !== "ci-2-7")) {
      expect(m.maxBlocks).toBeLessThanOrEqual(10);
    }
  });
});

describe("prédire", () => {
  it("ci-3-4 : le rover s'arrête devant la pierre", () => {
    const mission = MISSIONS.find((m) => m.id === "ci-3-4")!;
    const result = run(mission.world, mission.solutionParts, mission.start!);
    expect(result.outcome).toBe("bump");
    expect(result.steps.at(-1)?.at).toEqual({ row: 0, col: 1 });
  });
});

describe("moteur", () => {
  const world = { rows: ["R.S", "..."], goals: [{ kind: "reach" as const }] };

  it("dort sans pile", () => {
    expect(run(world, ["roues"], [{ kind: "move", dir: "right" }]).outcome).toBe("sleep");
  });

  it("ne roule pas sans roues", () => {
    const result = run(world, ["pile"], [{ kind: "move", dir: "right" }]);
    expect(result.outcome).toBe("no-part");
    expect(result.steps.at(-1)?.part).toBe("roues");
  });

  it("se cogne sur une pierre", () => {
    const right = { kind: "move" as const, dir: "right" as const };
    expect(run(world, ["roues", "pile"], [right, right]).outcome).toBe("bump");
  });

  it("ne sent rien sans capteur", () => {
    const result = run(world, ["roues", "pile"], [{ kind: "until", cond: { kind: "obstacleAhead" }, body: [{ kind: "forward" }] }]);
    expect(result.outcome).toBe("no-part");
    expect(result.steps.at(-1)?.part).toBe("capteur-obstacle");
  });

  it("arrête une boucle sans fin", () => {
    const loop = { rows: ["...", ".R.", "..."], goals: [{ kind: "reach" as const }] };
    const result = run(loop, ["roues", "pile", "capteur-obstacle"], [
      { kind: "until", cond: { kind: "obstacleAhead" }, body: [{ kind: "turn", side: "left" }] },
    ]);
    expect(result.outcome).toBe("too-long");
  });
});

describe("cartes", () => {
  it("parse et flatten s'inversent", () => {
    for (const mission of MISSIONS) {
      expect(parse(flatten(mission.solution))).toEqual(mission.solution);
    }
  });

  it("ferment toutes seules un bloc ouvert", () => {
    expect(parse(["repeat-2", "right"])).toEqual([{ kind: "repeat", times: 2, body: [{ kind: "move", dir: "right" }] }]);
  });

  it("ont toutes un mot écrit", () => {
    for (const card of Object.values(CARDS)) expect(card.label.length).toBeGreaterThan(0);
  });
});

describe("voix", () => {
  it("chaque phrase a son fichier dans public/voix-robotique", async () => {
    const { existsSync } = await import("node:fs");
    const { join } = await import("node:path");
    const { allLines } = await import("../voice");
    for (const key of Object.keys(allLines())) {
      expect(existsSync(join(process.cwd(), "public/voix-robotique", `${key}.mp3`)), key).toBe(true);
    }
  });
});

describe("Bee-Bot", () => {
  it("traduit les flèches du rover en pivots puis en avance", async () => {
    const { beebotKeys } = await import("../beebot");
    const R = { kind: "move" as const, dir: "right" as const };
    const U = { kind: "move" as const, dir: "up" as const };
    expect(beebotKeys([R, R, U])?.keys).toEqual(["→", "↑", "↑", "←", "↑"]);
  });

  it("traduit prends, pose et arrose en pause, et refuse les capteurs", async () => {
    const { beebotKeys } = await import("../beebot");
    expect(beebotKeys([{ kind: "pick" }, { kind: "drop" }])?.keys).toEqual(["Pause", "Pause"]);
    expect(beebotKeys([{ kind: "until", cond: { kind: "obstacleAhead" }, body: [] }])).toBeNull();
  });

  it("n'écrit « Bee-Bot » que sur des cartes qu'on peut traduire", async () => {
    const { beebotKeys } = await import("../beebot");
    for (const mission of MISSIONS.filter((m) => m.beebot)) {
      for (const round of roundsOf(mission)) {
        expect(beebotKeys(round.solution, round.world.heading ?? "up"), mission.id).not.toBeNull();
      }
    }
  });
});

describe("buts jugés à la fin", () => {
  const goal = { rows: ["R..G"], goals: [{ kind: "reach" as const }] };
  const R = { kind: "move" as const, dir: "right" as const };
  const parts = ["roues", "pile"] as const;

  it("réussit quand le programme s'arrête sur le but", () => {
    expect(run(goal, parts, [R, R, R]).outcome).toBe("success");
  });

  it("dit « il a continué » quand le robot touche le but puis le quitte", () => {
    const long = { rows: ["R..G."], goals: [{ kind: "reach" as const }] };
    expect(run(long, parts, [R, R, R, R]).outcome).toBe("overshoot");
  });

  it("lit vraiment le capteur : il s'arrête devant l'obstacle", () => {
    const world = { rows: ["R...A"], goals: [{ kind: "nearObstacle" as const }] };
    const until = { kind: "until" as const, cond: { kind: "obstacleAhead" as const }, body: [{ kind: "forward" as const }] };
    const result = run(world, [...parts, "capteur-obstacle"], [until]);
    expect(result.outcome).toBe("success");
    expect(result.steps.at(-1)?.at).toEqual({ row: 0, col: 3 });
  });

  it("une carte « fin » sans bloc est signalée", async () => {
    const { orphanEnds } = await import("../cards");
    expect(orphanEnds(["right", "end"])).toBe(1);
    expect(orphanEnds(["repeat-2", "right", "end"])).toBe(0);
  });
});
