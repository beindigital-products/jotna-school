import { describe, expect, it } from "vitest";
import { run, type Block, type Part, type World } from "../engine";

const F: Block = { kind: "forward" };
const CHARGE: Block = { kind: "charge" };
const SUN: Part[] = ["roues", "batterie", "panneau-solaire"];
const row = (extra: Partial<World>): World => ({ rows: ["R.....G"], goals: [{ kind: "reach" }], ...extra });

describe("la chaîne d'énergie (CE2)", () => {
  it("une batterie se vide case par case", () => {
    const result = run(row({ energy: 3 }), SUN, [F, F, F, F]);
    expect(result.outcome).toBe("empty");
    expect(result.steps.filter((s) => s.kind === "move")).toHaveLength(3);
    expect(result.steps.at(-1)?.energy).toBe(0);
  });

  it("le panneau solaire la remplit au soleil, pas la nuit", () => {
    const program = [F, F, F, CHARGE, F, F, F];
    expect(run(row({ energy: 3 }), SUN, program).outcome).toBe("success");
    expect(run(row({ energy: 3, night: true }), SUN, program).outcome).toBe("empty");
    expect(run(row({ energy: 3 }), ["roues", "batterie"], program).outcome).toBe("no-part");
  });

  it("la batterie donne la force, comme la pile", () => {
    expect(run(row({}), ["roues", "batterie"], [F, F, F, F, F, F]).outcome).toBe("success");
  });

  it("sans moteur ou sans courroie, les roues ne tournent pas", () => {
    const world = row({ chain: true });
    const program = [F, F, F, F, F, F];
    expect(run(world, ["roues", "batterie", "moteur", "courroie"], program).outcome).toBe("success");
    expect(run(world, ["roues", "batterie", "courroie"], program).outcome).toBe("no-part");
    expect(run(world, ["roues", "batterie", "moteur", "elastique"], program).outcome).toBe("no-part");
  });

  it("le seau plein demande le cadre en triangle", () => {
    const world: World = { rows: ["RuK"], goals: [{ kind: "deliver" }], chain: true };
    const program: Block[] = [F, { kind: "pick" }, F, { kind: "drop" }];
    const parts: Part[] = ["roues", "batterie", "moteur", "courroie", "pince"];
    expect(run(world, [...parts, "cadre-triangle"], program).outcome).toBe("success");
    expect(run(world, [...parts, "cadre-carre"], program).outcome).toBe("no-part");
  });
});
