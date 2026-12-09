/**
 * L'AUDIT DES 165 LEÇONS D'ANGLAIS — chaque énoncé, chaque réponse attendue.
 *
 * Ce que l'enfant entend, lit et doit dire est du code (`convex/english/
 * stage*.ts`). Ce test rejoue tout le programme et vérifie qu'aucune leçon ne
 * piège l'enfant : ce que Pio fait répéter se réussit quand on le dit bien,
 * une réponse libre accepte un autre prénom, chaque épellation se réussit
 * lettre par lettre, chaque jeu a trois choix distincts et la bonne réponse,
 * chaque leçon a son petit défi (la fin de leçon l'exige).
 */

import { describe, expect, it } from "vitest";
import { ENGLISH_CURRICULUM } from "../english/curriculum";
import { COACH } from "../english/coach";
import { judgeSpeech, judgeSpelling } from "../english/matching";
import { pioSaysOrder } from "../english/pioSays";
import { buildSession } from "../../lib/english/session";

const FILLERS: Record<string, string> = {
  "{name}": "Moussa",
  "{age}": "eight",
  "{place}": "Dakar",
  "{number}": "twelve",
  "{word}": "mango",
};

function filled(expected: string): string {
  return expected.replace(/\{(name|age|place|number|word)\}/g, (slot) => FILLERS[slot]);
}

describe("audit du contenu : les énoncés", () => {
  it("donne à chaque réplique un texte anglais ponctué, sa traduction, et un locuteur connu", () => {
    for (const lesson of ENGLISH_CURRICULUM) {
      for (const [speaker, en, fr] of lesson.scene) {
        expect(["F", "P", "Y"], `${lesson.key}`).toContain(speaker);
        expect(en.trim(), `${lesson.key}`).toMatch(/[.!?]$/);
        expect(fr.trim().length, `${lesson.key} : traduction de « ${en} »`).toBeGreaterThan(0);
      }
    }
  });

  it("n'utilise dans une réponse libre que les cases connues", () => {
    for (const lesson of ENGLISH_CURRICULUM) {
      for (const item of lesson.items) {
        const slots = item.expected.match(/\{[^}]*\}/g) ?? [];
        for (const slot of slots) expect(Object.keys(FILLERS), `${lesson.key} ${item.key}`).toContain(slot);
      }
    }
  });

  it("donne une consigne française à chaque consigne de Pio, et l'anglais quand il existe", () => {
    for (const [key, line] of Object.entries(COACH)) {
      expect(line.fr.trim().length, key).toBeGreaterThan(0);
      if ("en" in line) expect(String(line.en).trim().length, key).toBeGreaterThan(0);
    }
  });
});

describe("audit du contenu : l'écoute", () => {
  it("réussit chaque chose à répéter quand l'enfant la dit exactement", () => {
    for (const lesson of ENGLISH_CURRICULUM) {
      for (const item of lesson.items) {
        if (item.kind === "spell" || item.kind === "letter") continue;
        const judged = judgeSpeech({ expected: item.expected, transcript: item.en, stage: lesson.stage });
        expect(judged.verdict, `${lesson.key} ${item.key} : « ${item.en} »`).toBe("ok");
      }
    }
  });

  it("accepte une réponse libre dite avec d'autres mots que l'exemple (un autre prénom, un autre âge)", () => {
    for (const lesson of ENGLISH_CURRICULUM) {
      for (const item of lesson.items) {
        if (!item.expected.includes("{")) continue;
        const said = filled(item.expected);
        const judged = judgeSpeech({ expected: item.expected, transcript: said, stage: lesson.stage });
        expect(judged.verdict, `${lesson.key} ${item.key} : « ${said} »`).toBe("ok");
      }
    }
  });

  it("ne donne pas « bravo » à une réponse qui dit autre chose", () => {
    for (const lesson of ENGLISH_CURRICULUM) {
      for (const item of lesson.items) {
        if (item.kind !== "word" || item.expected.split(" ").length > 1) continue;
        if (item.expected.toLowerCase() === "banana") continue;
        const judged = judgeSpeech({ expected: item.expected, transcript: "banana", stage: lesson.stage });
        expect(judged.verdict, `${lesson.key} ${item.key}`).not.toBe("ok");
      }
    }
  });

  it("réussit chaque épellation et chaque lettre dites lettre par lettre", () => {
    for (const lesson of ENGLISH_CURRICULUM) {
      for (const item of lesson.items) {
        if (item.kind !== "spell" && item.kind !== "letter") continue;
        const letters = item.expected.toUpperCase().replace(/[^A-Z]/g, "").split("").join(" ");
        const judged = judgeSpelling({ word: item.expected, transcript: letters });
        expect(judged.verdict, `${lesson.key} ${item.key}`).toBe("ok");
      }
    }
  });
});

describe("audit du contenu : les jeux", () => {
  it("donne à chaque leçon un petit défi, et trois ballons distincts avec la bonne réponse", () => {
    for (const lesson of ENGLISH_CURRICULUM) {
      const steps = buildSession(lesson);
      expect(steps.some((step) => step.kind === "challenge"), lesson.key).toBe(true);
      for (const step of steps) {
        if (step.kind !== "balloons" && step.kind !== "challenge") continue;
        for (const round of step.rounds) {
          const labels = round.options.map((option) => option.label.toLowerCase());
          expect(labels.length, lesson.key).toBe(3);
          expect(new Set(labels).size, `${lesson.key} : ${labels.join(", ")}`).toBe(3);
          expect(round.options.map((option) => option.itemKey), lesson.key).toContain(round.target.itemKey);
        }
      }
    }
  });

  it("ne fait toucher que des gestes ou des parties du corps dans « Pio says », et dit un ordre clair", () => {
    for (const lesson of ENGLISH_CURRICULUM) {
      for (const step of buildSession(lesson)) {
        if (step.kind !== "pioSays") continue;
        expect(step.rounds.some((round) => round.trap), lesson.key).toBe(true);
        for (const round of step.rounds) {
          const word = round.target.word;
          expect(word, lesson.key).not.toBeNull();
          if (!word) continue;
          expect(word.kind === "action" || word.kind === "thing", `${lesson.key} ${word.key}`).toBe(true);
          expect(round.options.map((option) => option.itemKey), lesson.key).toContain(round.target.itemKey);
          const order = pioSaysOrder(word, round.trap);
          expect(order.startsWith("Pio says") !== round.trap, lesson.key).toBe(true);
          // Un verbe qui demande un complément n'est jamais dit seul (« Open! »).
          if (["open", "close", "clean", "go", "look"].includes(word.en)) {
            expect(order.toLowerCase().replace(/^pio says: /, ""), `${lesson.key} ${word.key}`).not.toBe(`${word.en}!`);
          }
        }
      }
    }
  });

  it("met dans l'album les mots que la leçon a fait voir, sans doublon", () => {
    for (const lesson of ENGLISH_CURRICULUM) {
      const album = buildSession(lesson).find((step) => step.kind === "album");
      expect(album, lesson.key).toBeDefined();
      if (album?.kind !== "album") continue;
      const keys = album.choices.map((choice) => choice.itemKey);
      expect(new Set(keys).size, lesson.key).toBe(keys.length);
    }
  });
});
