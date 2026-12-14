import { describe, expect, it } from "vitest";
import { parse, flatten } from "../cards";
import { run, type Block, type Part, type World } from "../engine";
import { solve } from "../solver";

const F: Block = { kind: "forward" };
const TL: Block = { kind: "turn", side: "left" };
const WATER: Block = { kind: "water" };
const COUNT: Block = { kind: "count" };
const CALL: Block = { kind: "call" };
const near = (cells: number) => ({ kind: "near" as const, cells });
const untilNear = (cells: number, ...body: Block[]): Block => ({ kind: "until", cond: near(cells), body });
const POMPIER: Part[] = ["roues", "pile", "capteur-distance", "lance"];
const FIRE: World = { rows: ["R....x"], goals: [{ kind: "extinguish" }] };

describe("le robot pompier (CM1)", () => {
  it("s'arrête à la bonne distance et éteint le feu de loin", () => {
    const result = run(FIRE, POMPIER, [untilNear(2, F), WATER]);
    expect(result.outcome).toBe("success");
    expect(result.steps.find((s) => s.kind === "water")?.target).toEqual({ row: 0, col: 5 });
  });

  it("trop près d'un feu, il brûle", () => {
    expect(run(FIRE, POMPIER, [untilNear(1, F), WATER]).outcome).toBe("burn");
  });

  it("la lance ne porte qu'à trois cases", () => {
    expect(run(FIRE, POMPIER, [F, WATER]).outcome).not.toBe("success");
    expect(run(FIRE, POMPIER, [F, F, WATER]).outcome).toBe("success");
  });

  it("sans lance, pas d'eau ; sans capteur de distance, pas de seuil", () => {
    expect(run(FIRE, ["roues", "pile", "capteur-distance", "arrosoir"], [untilNear(2, F), WATER]).outcome).toBe("no-part");
    expect(run(FIRE, ["roues", "pile", "lance"], [untilNear(2, F), WATER]).outcome).toBe("no-part");
  });

  it("si… sinon choisit une des deux branches", () => {
    const program: Block[] = [{ kind: "if", cond: near(2), then: [WATER], else: [F] }];
    const far = run({ rows: ["R...x"], goals: [{ kind: "extinguish" }] }, POMPIER, program);
    expect(far.steps.some((s) => s.kind === "move")).toBe(true);
    const close = run({ rows: [".R.x"], goals: [{ kind: "extinguish" }] }, POMPIER, program);
    expect(close.outcome).toBe("success");
  });
});

describe("les cartes du CM1", () => {
  it("« sinon » ouvre la deuxième branche du si", () => {
    const blocks = parse(["if-near-2", "water", "else", "forward", "end"]);
    expect(blocks).toEqual([{ kind: "if", cond: near(2), then: [WATER], else: [F] }]);
    expect(flatten(blocks)).toEqual(["if-near-2", "water", "else", "forward", "end"]);
  });

  it("« sinon » hors d'un si ne fait rien", () => {
    expect(parse(["else", "forward"])).toEqual([F]);
  });

  it("le compteur compte, « répète compteur fois » le relit", () => {
    const world: World = { rows: ["....G", "R...."], goals: [{ kind: "reach" }] };
    const program: Block[] = [F, COUNT, F, COUNT, F, COUNT, F, COUNT, TL, F, { kind: "repeatCount", body: [] }];
    const result = run(world, ["roues", "pile"], program);
    expect(result.steps.filter((s) => s.kind === "count").at(-1)?.counter).toBe(4);
    const back: World = { rows: ["R...."], goals: [{ kind: "reach" }] };
    const there = [F, COUNT, F, COUNT, TL, TL, { kind: "repeatCount", body: [F] } as Block];
    const steps = run(back, ["roues", "pile"], there).steps;
    expect(steps.at(-1)?.at).toEqual({ row: 0, col: 0 });
  });

  it("« mon bloc » ne joue que quand on l'appelle, sans s'appeler lui-même", () => {
    const world: World = { rows: ["R...G"], goals: [{ kind: "reach" }] };
    const define: Block = { kind: "define", body: [F, F] };
    expect(run(world, ["roues", "pile"], [define]).outcome).toBe("unfinished");
    expect(run(world, ["roues", "pile"], [define, CALL, CALL]).outcome).toBe("success");
    expect(run(world, ["roues", "pile"], [{ kind: "define", body: [F, CALL] }, CALL]).steps.filter((s) => s.kind === "move")).toHaveLength(1);
    expect(parse(["define", "forward", "forward", "end", "call", "call"])).toEqual([define, CALL, CALL]);
  });
});

describe("les engrenages (CM1)", () => {
  const RAMP: World = { rows: ["R.h.G"], goals: [{ kind: "reach" }], gears: true };
  const STREET: World = { rows: ["R...G"], goals: [{ kind: "reach" }], gears: true, timeLimit: 5 };
  const run4 = [F, F, F, F];

  it("sans engrenage, les roues ne tournent pas", () => {
    expect(run(RAMP, ["roues", "pile"], run4).outcome).toBe("no-part");
  });

  it("l'engrenage fort monte la rampe, le rapide cale", () => {
    expect(run(RAMP, ["roues", "pile", "engrenage-fort"], run4).outcome).toBe("success");
    expect(run(RAMP, ["roues", "pile", "engrenage-rapide"], run4).outcome).toBe("stall");
  });

  it("le rapide arrive avant le feu rouge, le fort trop tard", () => {
    expect(run(STREET, ["roues", "pile", "engrenage-rapide"], run4).outcome).toBe("success");
    const slow = run(STREET, ["roues", "pile", "engrenage-fort"], run4);
    expect(slow.outcome).toBe("late");
  });

  it("la boîte de vitesses change en route", () => {
    const world: World = { rows: ["R.h...G"], goals: [{ kind: "reach" }], gears: true, timeLimit: 8 };
    const parts: Part[] = ["roues", "pile", "boite-vitesses"];
    const program: Block[] = [F, F, { kind: "gear", fast: true }, F, F, F, F];
    expect(run(world, parts, program).outcome).toBe("success");
    expect(run(world, parts, [F, F, F, F, F, F]).outcome).toBe("late");
    expect(run(world, ["roues", "pile", "engrenage-fort"], program).outcome).toBe("no-part");
  });

  it("le solveur trouve le changement de vitesse", () => {
    const world: World = { rows: ["R.h...G"], goals: [{ kind: "reach" }], gears: true, timeLimit: 8 };
    const sol = solve(world, ["roues", "pile", "boite-vitesses"], ["forward", "gear-slow", "gear-fast"], 9, true);
    expect(sol.optimum).toBe(7);
  });
});
