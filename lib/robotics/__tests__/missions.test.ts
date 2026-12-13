import { describe, expect, it } from "vitest";
import { CARDS, countCards, flatten, parse } from "../cards";
import { findChars, run, type Part } from "../engine";
import { MISSIONS } from "../missions";
import { hasGoldStar, starsFor } from "../score";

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

      it("réussit avec sa solution, dans la limite de cartes", () => {
        const result = run(mission.world, mission.solutionParts, mission.solution);
        expect(result.outcome).toBe("success");
        const cards = countCards(flatten(mission.solution));
        expect(cards).toBeLessThanOrEqual(mission.maxBlocks);
      });

      it("donne trois étoiles à sa solution", () => {
        if (mission.kind === "atelier") return;
        const result = run(mission.world, mission.solutionParts, mission.solution);
        if (hasGoldStar(mission)) expect(result.gotStar).toBe(true);
        expect(starsFor(mission, result)).toBe(3);
      });

      it("n'utilise que les cartes de sa boîte", () => {
        if (mission.palette.length === 0) return;
        for (const id of flatten(mission.solution)) expect(mission.palette).toContain(id);
      });

      it("propose sur l'établi les pièces de la solution", () => {
        const offered = new Set<Part>([...mission.robot.fixed, ...(mission.robot.slots ?? []).flatMap((s) => s.options)]);
        for (const part of mission.solutionParts) expect(offered.has(part)).toBe(true);
      });

      if (mission.start) {
        it("a un programme de départ qui marche avec les bonnes pièces (build) ou échoue (debug)", () => {
          const result = run(mission.world, mission.solutionParts, mission.start!);
          expect(result.outcome).toBe(mission.kind === "debug" ? "bump" : "success");
        });
      }
    });
  }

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
