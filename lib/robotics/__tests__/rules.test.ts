import { describe, expect, it } from "vitest";
import { depths, flatten, looseCards, openBlocks, parse, type CardId } from "../cards";
import { run, type Part, type World } from "../engine";
import { solve } from "../solver";

const BOAT: Part[] = ["roues", "pile", "capteur-obstacle", "capteur-couleur", "capteur-lumiere", "lampe"];
const reach = (rows: string[], extra: Partial<World> = {}): World => ({ rows, goals: [{ kind: "reach" }], ...extra });
const go = (cards: CardId[], world: World, parts: Part[] = BOAT) => run(world, parts, parse(cards));

describe("cartes « quand… alors »", () => {
  it("une règle ferme la précédente : pas de carte « fin »", () => {
    const blocks = parse(["when-button", "go", "when-obstacle", "stop"]);
    expect(blocks.map((b) => b.kind)).toEqual(["when", "when"]);
    expect(flatten(blocks)).toEqual(["when-button", "go", "when-obstacle", "stop"]);
    expect(depths(["when-button", "go", "turn-left", "when-obstacle", "stop"])).toEqual([0, 1, 1, 0, 1]);
    expect(openBlocks(["when-button", "go", "when-obstacle", "stop"])).toBe(1);
  });

  it("une boucle restée ouverte se ferme avant la règle suivante", () => {
    const blocks = parse(["when-button", "repeat-2", "turn-left", "when-obstacle", "stop"]);
    expect(blocks).toHaveLength(2);
  });

  it("compte les cartes posées avant la première règle", () => {
    expect(looseCards(["go", "when-button", "go"])).toBe(1);
    expect(looseCards(["when-button", "go"])).toBe(0);
    expect(looseCards(["forward", "forward"])).toBe(0);
  });
});

describe("le mode règles", () => {
  it("démarre au bouton et s'arrête devant l'obstacle", () => {
    const result = go(["when-button", "go", "when-obstacle", "stop"], reach(["R..GS"]));
    expect(result.outcome).toBe("success");
    expect(result.steps.filter((s) => s.kind === "move")).toHaveLength(3);
  });

  it("sans règle pour s'arrêter, la pirogue se cogne", () => {
    expect(go(["when-button", "go"], reach(["R..GS"])).outcome).toBe("bump");
  });

  it("une carte hors règle ne fait rien", () => {
    expect(go(["go", "when-obstacle", "stop"], reach(["R..GS"])).outcome).toBe("unfinished");
  });

  it("attend qu'on touche le bouton", () => {
    const result = go(["when-button", "go", "when-obstacle", "stop"], reach(["R..GS"], { taps: [3] }));
    expect(result.outcome).toBe("success");
    expect(result.steps.slice(0, 3).map((s) => s.kind)).toEqual(["wait", "wait", "wait"]);
  });

  it("la première règle vraie joue, et elle seule", () => {
    // Les deux règles voient l'obstacle : celle du haut gagne.
    const turnFirst = go(["when-button", "go", "when-obstacle", "turn-right", "when-obstacle", "stop"], reach(["R.S", "..G"]));
    const stopFirst = go(["when-button", "go", "when-obstacle", "stop", "when-obstacle", "turn-right"], reach(["R.S", "..G"]));
    expect(stopFirst.outcome).toBe("unfinished");
    expect(turnFirst.steps.some((s) => s.kind === "rule" && s.index === 2)).toBe(false);
  });

  it("tourne à chaque obstacle et s'arrête sur le vert", () => {
    const world: World = { rows: ["R..", "SS.", "v.."], goals: [{ kind: "reachColor", color: "v" }] };
    const cards: CardId[] = ["when-button", "go", "when-green", "stop", "when-obstacle", "turn-right"];
    expect(go(cards, world).outcome).toBe("success");
  });

  it("la nuit tombe une fois : la règle joue à ce moment-là", () => {
    const world = reach(["R...GS"], { darkFrom: 2, goals: [{ kind: "reach" }, { kind: "lightOn" }] });
    const result = go(["when-button", "go", "when-dark", "light-on", "when-obstacle", "stop"], world);
    expect(result.outcome).toBe("success");
    expect(result.steps.filter((s) => s.kind === "rule" && s.index === 1)).toHaveLength(1);
    expect(result.steps.at(-1)?.dark).toBe(true);
  });

  it("sans capteur de lumière, la règle de la nuit arrête tout", () => {
    const parts = BOAT.filter((p) => p !== "capteur-lumiere");
    const world = reach(["R...GS"], { darkFrom: 2 });
    expect(go(["when-button", "go", "when-dark", "light-on"], world, parts).outcome).toBe("no-part");
  });

  it("un robot qui tourne en rond ne s'arrête jamais", () => {
    const world = reach(["R.", ".."], { goals: [{ kind: "reach" }] });
    expect(go(["when-button", "go", "when-obstacle", "turn-right"], world).outcome).toBe("endless");
  });

  it("le solveur trouve le plus court programme de règles", () => {
    const world = reach(["R...GS"]);
    const palette: CardId[] = ["when-button", "when-obstacle", "go", "stop"];
    expect(solve(world, BOAT, palette, 6, true).optimum).toBe(4);
  });
});
