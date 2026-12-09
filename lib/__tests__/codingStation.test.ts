import { describe, expect, it } from "vitest";
import { runProgram } from "@/lib/coding/engine";
import {
  applyListOp,
  guessClue,
  halvingBound,
  lineText,
  linesToBlocks,
  nearestLabel,
  pathLength,
  sameList,
  shortestDistance,
  shortestPath,
} from "@/lib/coding/station";

/** Les outils de la station (niveau 6). */

const roads = [
  { from: "A", to: "B", length: 4 },
  { from: "B", to: "D", length: 4 },
  { from: "A", to: "C", length: 2 },
  { from: "C", to: "D", length: 3 },
];

describe("le plus court chemin", () => {
  it("trouve la plus courte distance, et mesure un trajet", () => {
    expect(shortestDistance(roads, "A", "D")).toBe(5);
    expect(pathLength(roads, ["A", "C", "D"])).toBe(5);
    expect(pathLength(roads, ["A", "B", "D"])).toBe(8);
    expect(pathLength(roads, ["A", "D"])).toBeNull();
    expect(shortestPath(roads, "A", "D")).toEqual(["A", "C", "D"]);
    expect(shortestPath(roads, "A", "Z")).toBeNull();
  });
});

describe("devine le nombre", () => {
  it("dit plus, moins ou trouvé ; sept essais suffisent pour 1 à 100", () => {
    expect(guessClue(37, 50)).toBe("moins");
    expect(guessClue(37, 25)).toBe("plus");
    expect(guessClue(37, 37)).toBe("trouve");
    expect(halvingBound(100)).toBe(7);
  });
});

describe("les listes", () => {
  it("ajoute à la fin, retire le premier ou le dernier", () => {
    let list = applyListOp([], { kind: "add", item: "eau" });
    list = applyListOp(list, { kind: "add", item: "lampe" });
    expect(sameList(list, ["eau", "lampe"])).toBe(true);
    expect(applyListOp(list, { kind: "removeLast" })).toEqual(["eau"]);
    expect(applyListOp(list, { kind: "removeFirst" })).toEqual(["lampe"]);
  });
});

describe("apprendre à une machine", () => {
  it("range une photo comme l'exemple le plus proche, et se trompe avec de mauvais exemples", () => {
    const good = [
      { id: "chat", features: [1, 1], label: "chat" },
      { id: "chien", features: [0, 1], label: "pas chat" },
    ];
    expect(nearestLabel(good, [1, 0.9])).toBe("chat");
    const bad = good.map((example) => ({ ...example, label: example.id === "chat" ? "pas chat" : "chat" }));
    expect(nearestLabel(bad, [1, 0.9])).toBe("pas chat");
  });
});

describe("des blocs au texte", () => {
  it("écrit chaque ligne, et la traduit en blocs que le moteur joue", () => {
    const lines = [{ kind: "avance", n: 2 }, { kind: "tourne", side: "gauche" }, { kind: "avance", n: 2 }] as const;
    expect(lines.map(lineText)).toEqual(["avance(2)", "tourne(gauche)", "avance(2)"]);
    const level = { id: "t", rows: ["..P", "...", "B.."], maxBlocks: 99 };
    expect(runProgram(level, linesToBlocks(lines)).outcome).toBe("success");
  });
});
