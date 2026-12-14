import { describe, expect, it } from "vitest";
import { CODE_LABEL, flatten, parse, type CardId } from "../cards";
import { run, type Block, type Part, type World } from "../engine";
import { solve } from "../solver";

const F: Block = { kind: "forward" };
const TR: Block = { kind: "turn", side: "right" };
const OP: Block = { kind: "operate" };
const untilNear = (cells: number, twice = false): Block => ({ kind: "until", cond: { kind: "near", cells, ...(twice ? { twice } : {}) }, body: [F] });
const BASE: Part[] = ["roues", "pile"];
const DISTANCE: Part[] = [...BASE, "capteur-distance"];

describe("le robot autonome (CM2)", () => {
  it("le capteur de ligne voit la ligne noire à côté de lui", () => {
    const world: World = { rows: ["Rkk", "SSk", "SSv"], goals: [{ kind: "reachColor", color: "v" }] };
    const follow: Block = { kind: "until", cond: { kind: "onColor", color: "v" }, body: [{ kind: "if", cond: { kind: "line", side: "right" }, then: [TR] }, F] };
    expect(run(world, [...BASE, "capteur-ligne", "capteur-couleur"], [follow]).outcome).toBe("success");
    const blind = run(world, [...BASE, "capteur-couleur"], [follow]);
    expect(blind.outcome).toBe("no-part");
    expect(blind.steps.at(-1)?.part).toBe("capteur-ligne");
  });

  it("un capteur mal réglé (offset) s'arrête trop près : il faut régler le seuil", () => {
    const world: World = { rows: ["R....S"], goals: [{ kind: "nearObstacle" }], offset: 1 };
    expect(run(world, DISTANCE, [untilNear(1)]).outcome).toBe("bump");
    expect(run(world, DISTANCE, [untilNear(2)]).outcome).toBe("success");
  });

  it("un faux écho (noise) arrête le robot trop tôt ; mesurer deux fois le corrige", () => {
    const world: World = { rows: ["R...G.S"], goals: [{ kind: "reach" }], noise: [1] };
    const early = run(world, DISTANCE, [untilNear(2)]);
    expect(early.outcome).toBe("unfinished");
    expect(early.steps.at(-1)?.at).toEqual({ row: 0, col: 1 });
    expect(early.steps.filter((s) => s.reading !== undefined).map((s) => s.reading)).toEqual([5, 0]);
    expect(run(world, DISTANCE, [untilNear(2, true)]).outcome).toBe("success");
  });

  it("le solveur distingue deux chemins qui ne diffèrent que par le nombre de mesures", () => {
    const world: World = { rows: ["R...G.S"], goals: [{ kind: "reach" }], noise: [1] };
    const found = solve(world, DISTANCE, ["forward", "until-near-2", "until-near-2-twice", "end"], 2, true);
    expect(found.optimum).toBe(2);
    expect(found.example).toContain("until-near-2-twice");
  });
});

describe("les mécanismes (CM2)", () => {
  const machines: World = { rows: ["R.BC", "SS.Q"], goals: [{ kind: "operate" }] };
  const program: Block[] = [F, OP, F, OP, TR, F, { kind: "turn", side: "left" }, OP];
  const all: Part[] = [...BASE, "cremaillere", "bielle", "came"];

  it("chaque machine a son mécanisme ; la barrière levée laisse passer", () => {
    const result = run(machines, all, program);
    expect(result.outcome).toBe("success");
    expect(result.steps.filter((s) => s.kind === "operate").map((s) => s.target)).toEqual([
      { row: 0, col: 2 },
      { row: 0, col: 3 },
      { row: 1, col: 3 },
    ]);
    for (const missing of ["cremaillere", "bielle", "came"] as const) {
      const result = run(machines, all.filter((p) => p !== missing), program);
      expect(result.outcome).toBe("no-part");
      expect(result.steps.at(-1)?.part).toBe(missing);
    }
  });

  it("une barrière fermée est un obstacle ; actionner dans le vide arrête le robot", () => {
    expect(run(machines, all, [F, F]).outcome).toBe("bump");
    const miss = run(machines, all, [OP]);
    expect(miss.outcome).toBe("miss");
    expect(miss.steps.at(-1)?.kind).toBe("operate-miss");
  });

  it("une charge lourde demande le renfort, pas le ruban", () => {
    const world: World = { rows: ["RuK"], goals: [{ kind: "deliver" }], heavy: true };
    const carry: Block[] = [F, { kind: "pick" }, F, { kind: "drop" }];
    expect(run(world, [...BASE, "pince", "renfort"], carry).outcome).toBe("success");
    const weak = run(world, [...BASE, "pince", "ruban"], carry);
    expect(weak.outcome).toBe("no-part");
    expect(weak.steps.at(-1)?.part).toBe("renfort");
  });

  it("« avance 3 » fait trois pas avec une seule carte", () => {
    const result = run({ rows: ["R..G"], goals: [{ kind: "reach" }] }, BASE, [{ kind: "forward", n: 3 }]);
    expect(result.outcome).toBe("success");
    expect(result.blockCount).toBe(1);
  });
});

describe("le trieur qui apprend (CM2)", () => {
  const tapis: World = { rows: ["R..", "bcj"], goals: [{ kind: "sort" }], sort: true };
  const ex = (item: "bouteille" | "canette" | "journal" | "sac", bin: "plastique" | "metal" | "papier" | "verre"): Block => ({ kind: "example", item, bin });
  const sorter: Part[] = [...BASE, "camera"];

  it("range chaque déchet comme l'exemple qui lui ressemble le plus", () => {
    const result = run(tapis, sorter, [ex("bouteille", "plastique"), ex("canette", "metal"), ex("journal", "papier")]);
    expect(result.outcome).toBe("success");
    expect(result.steps.map((s) => s.bin)).toEqual(["plastique", "metal", "papier"]);
  });

  it("avec un mauvais exemple, il se trompe et s'arrête sur le déchet mal rangé", () => {
    const result = run(tapis, sorter, [ex("bouteille", "plastique"), ex("canette", "plastique"), ex("journal", "papier")]);
    expect(result.outcome).toBe("wrong");
    expect(result.steps.at(-1)?.at).toEqual({ row: 1, col: 1 });
  });

  it("à égalité, il suit le premier exemple", () => {
    // Le sac ressemble autant à la bouteille qu'à la canette (deux différences chacune).
    const world: World = { rows: ["R", "d"], goals: [{ kind: "sort" }], sort: true };
    expect(run(world, sorter, [ex("bouteille", "plastique"), ex("canette", "metal")]).outcome).toBe("success");
    expect(run(world, sorter, [ex("canette", "metal"), ex("bouteille", "plastique")]).outcome).toBe("wrong");
  });

  it("sans caméra, pas d'exemple ; sans but (l'atelier), il range tout", () => {
    expect(run(tapis, BASE, [ex("bouteille", "plastique")]).outcome).toBe("no-part");
    expect(run({ ...tapis, goals: [] }, sorter, [ex("bouteille", "plastique")]).outcome).toBe("success");
  });
});

describe("les cartes du CM2", () => {
  it("parse et flatten s'inversent", () => {
    const cards: CardId[] = ["forward-3", "operate", "until-near-2-twice", "forward", "end", "if-line-left", "turn-right", "end", "ex-canette-metal"];
    expect(flatten(parse(cards))).toEqual(cards);
  });

  it("ont une étiquette en texte pour « du bloc au texte »", () => {
    for (const id of ["forward", "forward-2", "forward-3", "turn-left", "turn-right", "operate"] as const) expect(CODE_LABEL[id]).toBeTruthy();
  });
});
