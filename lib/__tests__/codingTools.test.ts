import { describe, expect, it } from "vitest";
import { condOf, isContainerTool, toBlock, toolLabel, toolOf, type Tool } from "@/lib/coding/tools";

/**
 * LES CARTES DE L'ÉCRAN ET LES BLOCS DU MOTEUR : une carte touchée donne un
 * bloc, un bloc de la solution redonne sa carte (l'aide de Pio la fait
 * briller), et chaque carte a un nom dit à l'enfant qui ne lit pas.
 */

const ALL: Tool[] = [
  "up",
  "down",
  "left",
  "right",
  "pick",
  "forward",
  "turnLeft",
  "turnRight",
  "jump",
  "repeat",
  "until:goal",
  "if:stone",
  "ifelse:red",
  "call:contourne",
];

describe("les cartes", () => {
  it("chaque carte donne un bloc, et ce bloc redonne la même carte", () => {
    for (const tool of ALL) expect(toolOf(toBlock(tool))).toBe(tool);
  });

  it("les boucles et les conditions sont des conteneurs, vides à la pose", () => {
    expect(isContainerTool("repeat")).toBe(true);
    expect(isContainerTool("until:goal")).toBe(true);
    expect(isContainerTool("if:stone")).toBe(true);
    expect(isContainerTool("forward")).toBe(false);
    expect(toBlock("repeat")).toEqual({ kind: "repeat", times: 2, body: [] });
    expect(toBlock("ifelse:red")).toEqual({ kind: "if", cond: { kind: "onColor", color: "r" }, then: [], else: [] });
  });

  it("les conditions se lisent depuis leur clé", () => {
    expect(condOf("goal")).toEqual({ kind: "atGoal" });
    expect(condOf("count3")).toEqual({ kind: "count", atLeast: 3 });
    expect(condOf("green")).toEqual({ kind: "onColor", color: "g" });
  });

  it("chaque carte a un nom pour le lecteur d'écran", () => {
    for (const tool of ALL) expect(toolLabel(tool).length).toBeGreaterThan(3);
    expect(toolLabel("call:contourne")).toContain("contourne");
  });
});
