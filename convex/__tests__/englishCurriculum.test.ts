import { describe, expect, it } from "vitest";
import { ENGLISH_CURRICULUM, firstIndexOfStage, getLesson, lessonItem, partyWords } from "../english/curriculum";
import { getWord } from "../english/words";
import { ITEM_IMAGES } from "../../lib/item-images";

describe("le programme du module d'anglais", () => {
  it("compte 165 leçons : 53, 58 et 54 par étape", () => {
    expect(ENGLISH_CURRICULUM).toHaveLength(165);
    const byStage = [1, 2, 3].map((s) => ENGLISH_CURRICULUM.filter((l) => l.stage === s).length);
    expect(byStage).toEqual([53, 58, 54]);
  });

  it("a des clés uniques et un rang continu", () => {
    const keys = new Set(ENGLISH_CURRICULUM.map((l) => l.key));
    expect(keys.size).toBe(165);
    ENGLISH_CURRICULUM.forEach((lesson, i) => expect(lesson.index).toBe(i));
    expect(firstIndexOfStage(2)).toBe(53);
    expect(firstIndexOfStage(3)).toBe(111);
  });

  it("ouvre l'étape 1 par bonjour, puis l'alphabet avant l'école", () => {
    const stage1 = ENGLISH_CURRICULUM.filter((l) => l.stage === 1 && l.tour === 1).map((l) => l.themeKey);
    expect(stage1[0]).toBe("contact");
    expect(stage1.indexOf("alphabet")).toBeLessThan(stage1.indexOf("ecole"));
  });

  it("ne montre jamais plus de cinq mots nouveaux, sauf les jours de la semaine", () => {
    for (const lesson of ENGLISH_CURRICULUM) {
      if (lesson.party) continue;
      const days = lesson.words.every((w) => w.kind === "time");
      if (!days) expect(lesson.words.length, lesson.key).toBeLessThanOrEqual(5);
    }
  });

  it("donne une image du catalogue à chaque chose nommée en CI-CP (règle du projet)", () => {
    const ids = new Set(ITEM_IMAGES.map((image) => image.id));
    for (const lesson of ENGLISH_CURRICULUM.filter((l) => l.stage === 1)) {
      for (const word of lesson.words) {
        if (word.kind !== "thing") continue;
        expect(word.pic, `${lesson.key} : ${word.key}`).toBeDefined();
        expect(ids.has(word.pic as string), `${lesson.key} : image ${word.pic}`).toBe(true);
      }
    }
  });

  it("donne à chaque leçon une réplique pour l'enfant et sa traduction", () => {
    for (const lesson of ENGLISH_CURRICULUM) {
      expect(lesson.items.some((i) => i.kind === "answer"), lesson.key).toBe(true);
      for (const line of lesson.scene) expect(line[2].length, `${lesson.key} : ${line[1]}`).toBeGreaterThan(0);
    }
  });

  it("épelle à partir de l'étape 2, jamais avant", () => {
    expect(ENGLISH_CURRICULUM.filter((l) => l.stage === 1).some((l) => l.spell)).toBe(false);
    expect(ENGLISH_CURRICULUM.filter((l) => l.stage > 1 && !l.party).every((l) => l.spell)).toBe(true);
  });

  it("ne laisse noter que les items de la leçon", () => {
    const lesson = getLesson("en1-1-hello");
    expect(lesson).not.toBeNull();
    expect(lessonItem("en1-1-hello", "w:hello")?.expected).toBe("hello");
    expect(lessonItem("en1-1-hello", "w:pizza")).toBeNull();
    expect(lessonItem("en1-1-hello", "y:3")?.expected).toBe("Goodbye, Lamin!");
  });

  it("fait réviser à la fête un mot de chaque leçon du bloc, pas seulement de la dernière", () => {
    const lessonsBefore = (party: number) => {
      const out = [];
      for (let i = party - 1; i >= 0 && !ENGLISH_CURRICULUM[i].party && ENGLISH_CURRICULUM[i].tour === ENGLISH_CURRICULUM[party].tour; i--) out.unshift(ENGLISH_CURRICULUM[i]);
      return out;
    };
    for (const party of ENGLISH_CURRICULUM.filter((l) => l.party)) {
      const keys = new Set(party.words.map((w) => w.key));
      expect(keys.size, party.key).toBe(party.words.length);
      for (const lesson of lessonsBefore(party.index)) {
        if (lesson.words.length === 0) continue;
        expect(lesson.words.some((w) => keys.has(w.key)), `${party.key} oublie ${lesson.key}`).toBe(true);
      }
    }
  });

  it("prend les mots de fête à tour de rôle dans chaque leçon, huit au plus", () => {
    const w = (...keys: string[]) => keys.map((k) => getWord(k)!);
    const picked = partyWords([w("head", "arms", "legs"), w("mother", "father"), w("head", "sister")], 5).map((x) => x.key);
    expect(picked).toEqual(["head", "mother", "arms", "father", "sister"]);
  });
});
