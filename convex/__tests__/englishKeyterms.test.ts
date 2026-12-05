import { describe, expect, it } from "vitest";
import { ENGLISH_CURRICULUM, getLesson, lessonItem } from "../english/curriculum";
import { combineHearings, sttKeyterms } from "../english/keyterms";
import { judgeSpeech } from "../english/matching";

describe("les mots-indices donnés à la transcription", () => {
  it("donne tout le vocabulaire de la leçon, pas seulement la réponse : un autre mot dit reste un autre mot", () => {
    const lesson = ENGLISH_CURRICULUM.find((l) => l.words.some((w) => w.key === "door"));
    expect(lesson).toBeDefined();
    if (!lesson) return;
    const terms = sttKeyterms(lesson, lessonItem(lesson.key, "w:door"));
    expect(terms).toContain("door");
    for (const word of lesson.words) expect(terms).toContain(word.en.toLowerCase());
  });

  it("ajoute les mots de la réplique attendue, sans ses cases libres", () => {
    const lesson = getLesson("en1-1-my-name");
    expect(lesson).not.toBeNull();
    if (!lesson) return;
    const answer = lesson.items.find((item) => item.kind === "answer") ?? null;
    const terms = sttKeyterms(lesson, answer);
    expect(terms).toContain("name");
    expect(terms.some((term) => term.includes("{"))).toBe(false);
  });

  // Essai du 5 décembre 2026, voix d'enfant francophone simulée : « fifteen »
  // seul, sans indice, transcrit « Fifth song ». La case libre accepte tout
  // nombre, donc les nombres en indice ne transforment aucune erreur en réussite.
  it("donne les nombres quand la réponse est un nombre libre", () => {
    const lesson = getLesson("en1-2-how-many");
    expect(lesson).not.toBeNull();
    if (!lesson) return;
    const terms = sttKeyterms(lesson, lessonItem(lesson.key, "y:3"));
    expect(terms).toEqual(expect.arrayContaining(["fifteen", "fifty", "twenty", "hundred"]));
  });

  it("donne les âges d'enfant, et seulement eux, quand la réponse est un âge", () => {
    const lesson = getLesson("en1-1-how-old");
    expect(lesson).not.toBeNull();
    if (!lesson) return;
    const terms = sttKeyterms(lesson, lessonItem(lesson.key, "y:3"));
    expect(terms).toEqual(expect.arrayContaining(["three", "six", "sixteen"]));
    expect(terms).not.toContain("two");
    expect(terms).not.toContain("seventeen");
  });

  it("donne les villes et les pays du voyage quand la réponse nomme un lieu", () => {
    const lesson = getLesson("en2-1-my-friend");
    expect(lesson).not.toBeNull();
    if (!lesson) return;
    const terms = sttKeyterms(lesson, lessonItem(lesson.key, "y:3"));
    expect(terms).toEqual(expect.arrayContaining(["live", "thies", "dakar", "ziguinchor"]));
    expect(terms.length).toBeLessThanOrEqual(50);
  });

  it("ne donne rien pour une épellation : des lettres ne s'indicent pas", () => {
    const lesson = ENGLISH_CURRICULUM.find((l) => l.spell);
    expect(lesson).toBeDefined();
    if (!lesson) return;
    const spell = lesson.items.find((item) => item.kind === "spell") ?? null;
    expect(sttKeyterms(lesson, spell)).toEqual([]);
  });

  it("reste dans les limites du service pour toutes les leçons : 50 indices au plus, 20 caractères chacun", () => {
    for (const lesson of ENGLISH_CURRICULUM) {
      for (const item of lesson.items) {
        const terms = sttKeyterms(lesson, item);
        expect(terms.length, lesson.key).toBeLessThanOrEqual(50);
        for (const term of terms) expect(term.length, `${lesson.key} ${term}`).toBeLessThanOrEqual(20);
        expect(new Set(terms).size, lesson.key).toBe(terms.length);
      }
    }
  });
});

describe("deux écoutes : sans indices, puis avec", () => {
  const judge = (transcript: string) => judgeSpeech({ expected: "door", transcript, stage: 1 });

  it("garde « bravo » quand l'écoute sans indices l'a déjà entendu", () => {
    const result = combineHearings(judge("door"), judge("door"));
    expect(result.verdict).toBe("ok");
  });

  it("ne donne que « presque » quand seuls les indices ont trouvé le mot : un son flou ne vaut pas un bravo", () => {
    const result = combineHearings(judge("No"), judge("door"));
    expect(result.verdict).toBe("close");
    expect(result.heard).toBe("door");
    expect(result.score).toBeLessThanOrEqual(0.8);
  });

  it("garde la meilleure des deux écoutes quand aucune ne réussit", () => {
    expect(combineHearings(judge("banana"), judge("pineapple")).verdict).toBe("retry");
    const plain = judgeSpeech({ expected: "My pencil is red.", transcript: "banana", stage: 3 });
    const biased = judgeSpeech({ expected: "My pencil is red.", transcript: "My pencil", stage: 3 });
    expect(biased.verdict).not.toBe("ok");
    expect(combineHearings(plain, biased).score).toBe(biased.score);
  });
});
