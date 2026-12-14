import { describe, expect, it } from "vitest";
import { flatten } from "../cards";
import { run } from "../engine";
import {
  GARAGE_ROBOTS,
  MAX_STICKERS,
  allStickers,
  breakMission,
  cleanGarage,
  dayKey,
  earnedStickers,
  garageRobots,
  panneDuJour,
  toggleSticker,
  withRepair,
} from "../garage";
import { MISSIONS, pathOfChantier } from "../missions";

const ALL_DEFIS = Object.fromEntries(MISSIONS.filter((m) => m.defi).map((m) => [m.id, 1]));

describe("le garage", () => {
  it("accueille un robot quand le premier défi de son niveau est réussi", () => {
    expect(garageRobots({})).toEqual([]);
    expect(garageRobots({ "ci-1-7": 2 }).map((r) => r.chantier)).toEqual(["ci"]);
    expect(garageRobots(ALL_DEFIS)).toHaveLength(GARAGE_ROBOTS.length);
  });

  it("donne un autocollant par défi réussi, et pour les pannes réparées", () => {
    expect(allStickers().filter((s) => !s.id.startsWith("panne"))).toHaveLength(18);
    expect(new Set(allStickers().map((s) => s.id)).size).toBe(allStickers().length);
    expect(earnedStickers({ "ci-1-7": 1 }, 0).map((s) => s.id)).toEqual(["ci-1-7"]);
    expect(earnedStickers({}, 5).map((s) => s.id)).toEqual(["panne-1", "panne-5"]);
  });

  it("pose trois autocollants au plus, et une panne compte une fois par jour", () => {
    let state = cleanGarage(null);
    for (const id of ["a", "b", "c", "d"]) state = toggleSticker(state, "ci", id);
    expect(state.stickers.ci).toEqual(["b", "c", "d"]);
    expect(toggleSticker(state, "ci", "c").stickers.ci).toEqual(["b", "d"]);
    expect(state.stickers.ci).toHaveLength(MAX_STICKERS);
    state = withRepair(withRepair(state, "2026-12-14"), "2026-12-14");
    expect(state.repaired).toBe(1);
    expect(withRepair(state, "2026-12-15").repaired).toBe(2);
  });

  it("ne garde du stockage que ce qui a la bonne forme", () => {
    const state = cleanGarage({ paint: { ci: "#e53935", cp: "red", zz: "#e53935" }, stickers: { ci: ["x", 3, "y", "z", "w"] }, repaired: -2 });
    expect(state.paint).toEqual({ ci: "#e53935" });
    expect(state.stickers.ci).toEqual(["x", "y", "z"]);
    expect(state.repaired).toBe(0);
  });
});

describe("la panne du jour", () => {
  it("n'existe pas tant que le garage est vide", () => {
    expect(panneDuJour({}, "2026-12-14")).toBeNull();
  });

  it("est la même tout le jour, et change d'un jour à l'autre", () => {
    const a = panneDuJour(ALL_DEFIS, "2026-12-14");
    expect(panneDuJour(ALL_DEFIS, "2026-12-14")).toEqual(a);
    const days = Array.from({ length: 14 }, (_, i) => dayKey(new Date(2026, 11, 1 + i)));
    const robots = new Set(days.map((d) => panneDuJour(ALL_DEFIS, d)?.robot.chantier));
    expect(robots.size).toBeGreaterThan(2);
  });

  it("casse une seule carte, échoue cassée et réussit réparée, pour chaque robot", () => {
    for (const robot of GARAGE_ROBOTS) {
      const stars = { [`${robot.chantier}-1-7`]: 1 };
      for (const day of ["2026-12-14", "2026-12-15", "2026-12-16"]) {
        const panne = panneDuJour(stars, day);
        expect(panne, `${robot.chantier} ${day}`).not.toBeNull();
        const { mission } = panne!;
        expect(mission.kind).toBe("debug");
        expect(mission.robot.slots).toBeUndefined();
        expect(run(mission.world, mission.solutionParts, mission.start!).outcome).not.toBe("success");
        expect(run(mission.world, mission.solutionParts, mission.solution).outcome).toBe("success");
        const a = flatten(mission.start!);
        const b = flatten(mission.solution);
        expect(a).toHaveLength(b.length);
        expect(a.filter((card, i) => card !== b[i])).toHaveLength(1);
        for (const card of a) expect(mission.palette).toContain(card);
      }
    }
  });

  it("chaque mission de programme de chaque niveau peut tomber en panne", () => {
    for (const robot of GARAGE_ROBOTS) {
      for (const mission of pathOfChantier(robot.chantier).filter((m) => m.kind === "program" && m.palette.length > 1)) {
        const panne = breakMission(mission, robot, 7);
        if (!panne) continue;
        expect(run(panne.mission.world, mission.solutionParts, panne.mission.start!).outcome).not.toBe("success");
      }
    }
  });
});
