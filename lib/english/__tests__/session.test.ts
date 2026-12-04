import { describe, expect, it } from "vitest";
import { buildSession, reviewRounds, spellTiles } from "../session";
import { CHANTS } from "@/convex/english/chants";
import { ENGLISH_CURRICULUM, getLesson } from "@/convex/english/curriculum";

describe("le déroulé d'une leçon d'anglais", () => {
  it("suit la séance type : bonjour, scène, mots, écoute, parole, défi, album", () => {
    const steps = buildSession(getLesson("en1-1-hello")!).map((s) => s.kind);
    expect(steps).toEqual(["hello", "scene", "words", "balloons", "repeat", "answer", "challenge", "album"]);
  });

  it("ajoute « Pio says » aux leçons du corps et des consignes, et épelle à partir du CE1", () => {
    expect(buildSession(getLesson("en1-1-body")!).map((s) => s.kind)).toContain("pioSays");
    expect(buildSession(getLesson("en2-1-school-things")!).map((s) => s.kind)).toContain("spell");
    expect(buildSession(getLesson("en1-1-body")!).map((s) => s.kind)).not.toContain("spell");
  });

  it("met toujours la bonne réponse parmi trois ballons, sans doublon", () => {
    for (const lesson of ENGLISH_CURRICULUM) {
      for (const step of buildSession(lesson)) {
        if (step.kind !== "balloons" && step.kind !== "challenge") continue;
        for (const round of step.rounds) {
          const keys = round.options.map((o) => o.itemKey);
          expect(keys, lesson.key).toContain(round.target.itemKey);
          expect(new Set(keys).size, lesson.key).toBe(keys.length);
          expect(keys.length, lesson.key).toBeGreaterThanOrEqual(2);
        }
      }
    }
  });

  it("rejoue la même leçon dans le même ordre", () => {
    const lesson = getLesson("en1-1-colours")!;
    expect(JSON.stringify(buildSession(lesson))).toBe(JSON.stringify(buildSession(lesson)));
  });

  it("donne un petit défi à chaque leçon : la fin de leçon l'exige", () => {
    for (const lesson of ENGLISH_CURRICULUM) {
      expect(buildSession(lesson).some((s) => s.kind === "challenge"), lesson.key).toBe(true);
    }
  });

  it("fait écouter puis toucher l'épellation à partir du CE1, avant de la dire au micro", () => {
    const kinds = buildSession(getLesson("en2-1-school-things")!).map((s) => s.kind);
    expect(kinds).toContain("listenSpell");
    expect(kinds.indexOf("tapSpell")).toBeGreaterThan(-1);
    expect(kinds.indexOf("tapSpell")).toBeLessThan(kinds.indexOf("spell"));
    expect(buildSession(getLesson("en1-1-hello")!).map((s) => s.kind)).not.toContain("tapSpell");
  });

  it("épelle à l'écoute des mots de lettres seulement, avec la bonne réponse parmi trois", () => {
    for (const lesson of ENGLISH_CURRICULUM) {
      for (const step of buildSession(lesson)) {
        if (step.kind !== "listenSpell") continue;
        for (const round of step.rounds) {
          expect(round.target.word?.en, lesson.key).toMatch(/^[a-z]{2,10}$/i);
          expect(round.options.map((o) => o.itemKey), lesson.key).toContain(round.target.itemKey);
          expect(new Set(round.options.map((o) => o.label.toLowerCase())).size, lesson.key).toBe(round.options.length);
        }
      }
    }
  });

  it("donne au toucher les lettres du mot et quelques leurres, sans en oublier une", () => {
    const tiles = spellTiles("LAMIN", "seed");
    for (const letter of "LAMIN") expect(tiles.filter((t) => t === letter).length).toBeGreaterThanOrEqual("LAMIN".split(letter).length - 1);
    expect(tiles.length).toBe(8);
    expect(spellTiles("LAMIN", "seed")).toEqual(tiles);
  });

  it("mêle la parole au petit défi : « What is it? » sur une chose qui a son image", () => {
    const challenge = buildSession(getLesson("en1-1-classroom")!).find((s) => s.kind === "challenge");
    expect(challenge?.kind === "challenge" && challenge.speak?.key.startsWith("w:")).toBe(true);
    for (const lesson of ENGLISH_CURRICULUM) {
      const step = buildSession(lesson).find((s) => s.kind === "challenge");
      if (step?.kind !== "challenge" || !step.speak) continue;
      const word = lesson.words.find((w) => `w:${w.key}` === step.speak?.key);
      expect(word?.pic ?? word?.color, `${lesson.key} ${step.speak.key}`).toBeTruthy();
    }
  });

  it("ouvre la révision du jour sur les mots dus : quatre au plus, la bonne réponse parmi trois", () => {
    const rounds = reviewRounds(["mango", "red", "door", "nose", "blue"], "seed");
    expect(rounds.length).toBe(4);
    for (const round of rounds) {
      expect(round.options.length).toBe(3);
      expect(round.options.map((o) => o.itemKey)).toContain(round.target.itemKey);
      expect(round.options.every((o) => o.word?.kind === round.target.word?.kind)).toBe(true);
    }
    expect(reviewRounds([], "seed")).toEqual([]);
    expect(reviewRounds(["not-a-word"], "seed")).toEqual([]);
  });

  it("ne met jamais deux ballons au même dessin : un enfant de CI qui ne lit pas doit pouvoir choisir à l'image", () => {
    const visual = (o: { letter: string | null; digit: number | null; label: string; word: { pic?: string; color?: string; symbol?: string } | null }) =>
      o.letter ?? (o.digit !== null ? `d${o.digit}` : (o.word?.pic ?? o.word?.color ?? o.word?.symbol ?? o.label));
    for (const lesson of ENGLISH_CURRICULUM) {
      for (const step of buildSession(lesson)) {
        if (step.kind !== "balloons" && step.kind !== "challenge" && step.kind !== "listenSpell") continue;
        for (const round of step.rounds) {
          const visuals = round.options.map(visual);
          expect(new Set(visuals).size, `${lesson.key} : ${round.options.map((o) => o.label).join(", ")}`).toBe(visuals.length);
        }
      }
    }
  });

  it("fait remettre trois répliques dans l'ordre (jeu 4) dans les fêtes et au CM, jamais déjà rangées", () => {
    let seen = 0;
    for (const lesson of ENGLISH_CURRICULUM) {
      const story = buildSession(lesson).find((s) => s.kind === "story");
      if (!story || story.kind !== "story") continue;
      seen += 1;
      expect(lesson.party || lesson.stage === 3, lesson.key).toBe(true);
      expect(story.lines.length, lesson.key).toBe(3);
      expect([...story.lines].sort((a, b) => a - b), lesson.key).toEqual(story.lines);
      expect(story.shown, lesson.key).not.toEqual(story.lines);
      expect([...story.shown].sort((a, b) => a - b), lesson.key).toEqual(story.lines);
      for (const i of story.lines) expect(lesson.scene[i][0], lesson.key).not.toBe("Y");
    }
    expect(seen).toBeGreaterThan(30);
  });

  it("fait jouer l'ami du pays au micro dans les fêtes à partir du CE (jeu 8)", () => {
    const party = ENGLISH_CURRICULUM.find((l) => l.party && l.stage === 2 && l.scene.some((x) => x[0] === "F"))!;
    const role = buildSession(party).find((s) => s.kind === "rolePlay");
    expect(role?.kind === "rolePlay" && role.items.length > 0).toBe(true);
    if (role?.kind === "rolePlay") for (const item of role.items) expect(party.scene[Number(item.key.slice(2))][0]).toBe("F");
    const ci = ENGLISH_CURRICULUM.find((l) => l.party && l.stage === 1)!;
    expect(buildSession(ci).some((s) => s.kind === "rolePlay")).toBe(false);
  });

  it("donne une comptine dite (jeu 9) à l'alphabet, au corps, aux nombres et aux jours", () => {
    const keys = new Set<string>();
    for (const lesson of ENGLISH_CURRICULUM) {
      const chant = buildSession(lesson).find((s) => s.kind === "chant");
      if (chant?.kind === "chant") {
        expect(CHANTS[chant.chantKey], lesson.key).toBeDefined();
        keys.add(chant.chantKey);
      }
    }
    expect([...keys].sort()).toEqual(["alphabet", "body", "days", "numbers"]);
  });

  it("fait ranger les mots dans deux paniers (jeu 3) quand la leçon mêle deux familles", () => {
    let seen = 0;
    for (const lesson of ENGLISH_CURRICULUM) {
      const sort = buildSession(lesson).find((s) => s.kind === "sort");
      if (sort?.kind !== "sort") continue;
      seen += 1;
      expect(sort.baskets.length, lesson.key).toBe(2);
      expect(sort.rounds.length, lesson.key).toBe(4);
      for (const round of sort.rounds) expect(sort.baskets, lesson.key).toContain(round.word?.kind);
      for (const basket of sort.baskets) expect(sort.rounds.filter((r) => r.word?.kind === basket).length, lesson.key).toBe(2);
    }
    expect(seen).toBeGreaterThan(15);
  });
});
