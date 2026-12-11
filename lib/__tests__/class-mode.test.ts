import { beforeEach, describe, expect, it } from "vitest";
import {
  readClassMode,
  setTurn,
  startClassMode,
  stopClassMode,
  turnMinutes,
} from "../class-mode";

beforeEach(() => window.localStorage.clear());

describe("le mode classe", () => {
  it("garde la classe triée et sans élève sans code", () => {
    startClassMode("c1", "CE1 A", [
      { studentId: "2", name: "Moussa", code: "ELV-B" },
      { studentId: "1", name: "Awa", code: "ELV-A" },
      { studentId: "3", name: "Fatou", code: "" },
    ]);
    const state = readClassMode();
    expect(state?.students.map((s) => s.name)).toEqual(["Awa", "Moussa"]);
    expect(state?.turn).toBeNull();
  });

  it("suit le tour d'un élève et le rend", () => {
    startClassMode("c1", "CE1 A", [{ studentId: "1", name: "Awa", code: "ELV-A" }], 0);
    setTurn({ studentId: "1", name: "Awa", code: "ELV-A" }, 1000);
    expect(readClassMode()?.turn?.name).toBe("Awa");
    expect(turnMinutes(readClassMode(), 1000 + 5 * 60000)).toBe(5);
    setTurn(null);
    expect(readClassMode()?.turn).toBeNull();
  });

  it("s'efface entièrement en sortant", () => {
    startClassMode("c1", "CE1 A", [{ studentId: "1", name: "Awa", code: "ELV-A" }]);
    stopClassMode();
    expect(readClassMode()).toBeNull();
  });

  it("ignore une valeur abîmée", () => {
    window.localStorage.setItem("jotna.classMode.v1", "{pas du json");
    expect(readClassMode()).toBeNull();
  });
});
