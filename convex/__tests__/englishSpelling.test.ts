import { describe, expect, it } from "vitest";
import { judgeSpelling, parseSpelledLetters } from "../english/matching";

describe("parseSpelledLetters : les lettres qu'a rendues la transcription", () => {
  it("lit les lettres seules, les noms anglais et les tirets", () => {
    expect(parseSpelledLetters("L-A-M-I-N")).toEqual(["L", "A", "M", "I", "N"]);
    expect(parseSpelledLetters("el, ay, em, eye, en")).toEqual(["L", "A", "M", "I", "N"]);
    expect(parseSpelledLetters("double you, why, zed")).toEqual(["W", "Y", "Z"]);
    expect(parseSpelledLetters("capital C, A, T")).toEqual(["C", "A", "T"]);
  });
});

describe("judgeSpelling : stricte sur les lettres, souple sur la façon", () => {
  it("accepte un mot bien épelé", () => {
    const result = judgeSpelling({ word: "Lamin", transcript: "L. A. M. I. N." });
    expect(result.verdict).toBe("ok");
    expect(result.firstWrong).toBeNull();
  });

  it("rend « presque » et montre la première lettre à reprendre", () => {
    const result = judgeSpelling({ word: "Lamin", transcript: "L A M E N" });
    expect(result.verdict).toBe("close");
    expect(result.firstWrong).toBe(3);
    expect(result.letters[3]).toEqual({ expected: "I", heard: "E", status: "wrong" });
  });

  it("rend « pas encore » quand l'enfant a dit le mot au lieu de l'épeler", () => {
    const result = judgeSpelling({ word: "cat", transcript: "cat" });
    expect(result.verdict).toBe("retry");
    expect(result.saidWord).toBe(true);
  });

  it("compte une lettre qui manque à la fin", () => {
    const result = judgeSpelling({ word: "milk", transcript: "M I L" });
    expect(result.verdict).toBe("close");
    expect(result.letters[3]).toEqual({ expected: "K", heard: null, status: "missing" });
  });

  // Mesuré le 4 décembre 2026 sur la vraie transcription ElevenLabs (scribe_v2, anglais).
  it("accepte une lettre seule bien dite : « B » n'est pas « avoir dit le mot »", () => {
    expect(judgeSpelling({ word: "B", transcript: "B" }).verdict).toBe("ok");
    expect(judgeSpelling({ word: "W", transcript: "W" }).verdict).toBe("ok");
  });

  it("lit « Age » comme la lettre H, telle que la transcription l'écrit", () => {
    expect(judgeSpelling({ word: "H", transcript: "Age" }).verdict).toBe("ok");
  });

  it("reconnaît un mot dit d'un bloc, même mal transcrit, comme « dit au lieu d'épeler »", () => {
    const result = judgeSpelling({ word: "Lamin", transcript: "Lemon" });
    expect(result.verdict).toBe("retry");
    expect(result.saidWord).toBe(true);
  });
});
