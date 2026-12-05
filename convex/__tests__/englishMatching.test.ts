import { describe, expect, it } from "vitest";
import { judgeSpeech } from "../english/matching";

describe("judgeSpeech : ce que l'enfant a dit au micro", () => {
  it("accepte une phrase dite juste, ponctuation et majuscules ignorées", () => {
    const result = judgeSpeech({ expected: "Hello, Lamin!", transcript: "hello lamin", stage: 1 });
    expect(result.verdict).toBe("ok");
    expect(result.marks.map((m) => m.status)).toEqual(["ok", "ok"]);
  });

  it("rend « presque » pour hello sans le h, avec le conseil du h", () => {
    const result = judgeSpeech({ expected: "Hello, Lamin!", transcript: "Ello Lamin.", stage: 1 });
    expect(result.verdict).toBe("close");
    expect(result.tip).toBe("h");
    expect(result.marks).toEqual([
      { word: "hello", status: "close" },
      { word: "lamin", status: "ok" },
    ]);
  });

  it("rend « pas encore » quand le mot dit change le sens", () => {
    const result = judgeSpeech({ expected: "This is my brother.", transcript: "this is my sister", stage: 2 });
    expect(result.verdict).toBe("retry");
  });

  it("accepte n'importe quel prénom dans la case libre, et les formes courtes", () => {
    const result = judgeSpeech({ expected: "My name is {name}.", transcript: "My name's Fatou", stage: 2 });
    expect(result.verdict).toBe("ok");
    expect(result.marks.at(-1)).toEqual({ word: "{name}", status: "ok" });
  });

  it("lit un âge en chiffres comme en lettres, mais refuse un âge impossible", () => {
    expect(judgeSpeech({ expected: "I am {age}.", transcript: "I'm 7", stage: 1 }).verdict).toBe("ok");
    expect(judgeSpeech({ expected: "I am {age}.", transcript: "I am seven", stage: 1 }).verdict).toBe("ok");
    expect(judgeSpeech({ expected: "I am {age}.", transcript: "I am ninety", stage: 3 }).verdict).not.toBe("ok");
  });

  it("ne corrige le th qu'en CM : « tree » pour « three » est un presque sans conseil avant", () => {
    const ce = judgeSpeech({ expected: "Three mangoes.", transcript: "tree mangoes", stage: 2 });
    expect(ce.verdict).toBe("close");
    expect(ce.tip).toBeNull();
    const cm = judgeSpeech({ expected: "Three mangoes.", transcript: "tree mangoes", stage: 3 });
    expect(cm.tip).toBe("th");
  });

  it("est plus exigeant en CM : la phrase entière compte", () => {
    const transcript = "I like mangoes";
    expect(judgeSpeech({ expected: "I like the mangoes.", transcript, stage: 2 }).verdict).toBe("ok");
    expect(judgeSpeech({ expected: "Do you like the red mangoes?", transcript, stage: 3 }).verdict).toBe("retry");
  });

  it("ne confond pas l'anglais américain et britannique, ni « mom » et « mum »", () => {
    expect(judgeSpeech({ expected: "I love my mum.", transcript: "I love my mom", stage: 3 }).verdict).toBe("ok");
    expect(judgeSpeech({ expected: "What colour is it?", transcript: "what color is it", stage: 3 }).verdict).toBe("ok");
  });

  it("rend « pas encore » sur une transcription vide", () => {
    expect(judgeSpeech({ expected: "Good morning!", transcript: "", stage: 1 }).verdict).toBe("retry");
  });

  it("recolle un prénom coupé en deux par la transcription : « la main » pour Lamin", () => {
    const result = judgeSpeech({ expected: "Good morning, Lamin!", transcript: "Good morning, la main", stage: 1 });
    expect(result.verdict).not.toBe("retry");
    expect(result.marks.at(-1)?.status).not.toBe("missing");
  });

  it("lit une transcription aux accents français (« Très mango ») comme un presque, pas un échec", () => {
    expect(judgeSpeech({ expected: "Three mangoes.", transcript: "Très mango", stage: 3 }).verdict).toBe("close");
  });

  // Essai au micro du 4 décembre 2026 : « See you, Lamin! » jugé trois fois « presque »,
  // la transcription écrivant mal le prénom. Un prénom inventé ne se note pas.
  it("ne note pas le prénom d'un personnage : « la main » ou « Lemon » pour Lamin valent Bravo", () => {
    expect(judgeSpeech({ expected: "See you, Lamin!", transcript: "See you, la main.", stage: 1 }).verdict).toBe("ok");
    expect(judgeSpeech({ expected: "See you, Lamin!", transcript: "See you, Lemon!", stage: 1 }).verdict).toBe("ok");
    expect(judgeSpeech({ expected: "Good morning, Lamin!", transcript: "Good morning", stage: 1 }).verdict).toBe("ok");
  });

  it("note toujours un vrai mot écrit avec une majuscule en début de phrase", () => {
    expect(judgeSpeech({ expected: "Goodbye, Lamin!", transcript: "Hello, Lamin", stage: 2 }).verdict).toBe("retry");
  });

  it("juge un petit mot répété seul : « in » ou « on » se réussissent, et ne se confondent pas", () => {
    for (const stage of [1, 2, 3] as const) {
      expect(judgeSpeech({ expected: "in", transcript: "In.", stage }).verdict).toBe("ok");
      expect(judgeSpeech({ expected: "on", transcript: "on", stage }).verdict).toBe("ok");
      expect(judgeSpeech({ expected: "in", transcript: "on", stage }).verdict).toBe("retry");
    }
  });
});
