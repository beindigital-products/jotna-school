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

  // Essai du 5 décembre 2026 : « M. O. R. N. I. N. G. » transcrit « M-O-N-I-N-G ».
  // Comparées place par place, toutes les lettres après le R tombaient fausses.
  it("aligne les lettres : une lettre perdue au milieu ne décale pas toute la suite", () => {
    const result = judgeSpelling({ word: "MORNING", transcript: "M-O-N-I-N-G" });
    expect(result.verdict).toBe("close");
    expect(result.firstWrong).toBe(2);
    expect(result.letters[2]).toEqual({ expected: "R", heard: null, status: "missing" });
    expect(result.letters.filter((l) => l.status === "ok")).toHaveLength(6);
  });

  it("ne pénalise pas une lettre redite pour se corriger (section 7)", () => {
    const result = judgeSpelling({ word: "MORNING", transcript: "M O R R N I N G" });
    expect(result.verdict).toBe("ok");
    expect(result.extra).toBe(0);
  });

  it("aligne les lettres : une lettre en trop au milieu ne fausse pas la suite, et Pio montre la lettre qui devait venir", () => {
    const result = judgeSpelling({ word: "MORNING", transcript: "M O R X N I N G" });
    expect(result.verdict).toBe("close");
    expect(result.extra).toBe(1);
    expect(result.letters.every((l) => l.status === "ok")).toBe(true);
    expect(result.firstWrong).toBe(3);
  });

  it("reste strict : des lettres justes noyées dans des lettres parasites ne valent pas « presque »", () => {
    expect(judgeSpelling({ word: "BOY", transcript: "ABCDEFGHIJKLMNOPQRSTUVWXYZ".split("").join(" ") }).verdict).toBe("retry");
    expect(judgeSpelling({ word: "MORNING", transcript: "M A O B R C N D I E N F G" }).verdict).toBe("retry");
    expect(judgeSpelling({ word: "CAT", transcript: "T A C" }).verdict).toBe("retry");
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
