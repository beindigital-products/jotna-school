import { describe, expect, it } from "vitest";
import { ENGLISH_STORIES, getStory, storiesOfStage, storyLine, storyOpen } from "@/convex/english/stories";
import { ENGLISH_CURRICULUM, firstIndexOfStage, getLesson } from "@/convex/english/curriculum";
import { getWord } from "@/convex/english/words";
import { friendStageOf } from "@/convex/english/speakers";
import { choiceOfWord, visualOf } from "../session";

describe("les histoires de Pio", () => {
  it("a une histoire par thème et par étape, chacune ouverte par une leçon de son étape", () => {
    const keys = new Set<string>();
    for (const story of ENGLISH_STORIES) {
      expect(keys.has(story.key)).toBe(false);
      keys.add(story.key);
      const lesson = getLesson(story.unlockAfter);
      expect(lesson, story.unlockAfter).not.toBeNull();
      expect(lesson!.stage).toBe(story.stage);
      expect(lesson!.tour).toBe(1);
      expect(lesson!.themeKey).toBe(story.themeKey);
      expect(story.pages.length).toBeGreaterThanOrEqual(3);
    }
    for (const stage of [1, 2, 3] as const) {
      const stories = storiesOfStage(stage);
      const themes = new Set(stories.map((s) => s.themeKey));
      expect(themes.size).toBe(stories.length);
      // Chaque thème du premier tour de l'étape a son histoire.
      const lessonThemes = new Set(
        ENGLISH_CURRICULUM.filter((l) => l.stage === stage && l.tour === 1 && !l.party).map((l) => l.themeKey),
      );
      expect([...themes].sort()).toEqual([...lessonThemes].sort());
    }
  });

  it("montre en image chaque chose nommée, et la nomme dans la phrase", () => {
    for (const story of ENGLISH_STORIES) {
      for (const page of story.pages) {
        // Une page courte au CI, plus longue en montant (règle de l'en-tête).
        expect(page.en.length, page.en).toBeLessThanOrEqual(story.stage === 1 ? 60 : story.stage === 2 ? 60 : 70);
        for (const key of page.pictures) {
          const word = getWord(key);
          expect(word, `${story.key} : ${key}`).toBeTruthy();
          expect(word!.pic || word!.color || word!.symbol, key).toBeTruthy();
          // Le mot montré est dit dans la phrase (le pluriel compte : bananas, ears).
          expect(page.en.toLowerCase(), `${story.key} : ${key}`).toContain(word!.en.toLowerCase().replace(/s$/, ""));
        }
      }
    }
  });

  it("pose une question à trois images différentes, toutes des mots que l'histoire ou le thème montre", () => {
    for (const story of ENGLISH_STORIES) {
      const keys = [story.question.answer, ...story.question.others];
      const words = keys.map((k) => getWord(k));
      for (const [i, word] of words.entries()) {
        expect(word, `${story.key} : ${keys[i]}`).toBeTruthy();
        // Règle du CI : une réponse qui nomme une chose a son image.
        expect(word!.pic || word!.color, keys[i]).toBeTruthy();
      }
      expect(new Set(words.map((w) => visualOf(choiceOfWord(w!)))).size).toBe(3);
      const shown = new Set(story.pages.flatMap((p) => p.pictures));
      expect(shown.has(story.question.answer), story.key).toBe(true);
    }
  });

  it("ne lit que son catalogue, et donne sa voix à l'ami de l'étape", () => {
    const story = getStory("story-lamin-house")!;
    expect(storyLine(story.key, 0)).toEqual({ text: story.pages[0].en, speaker: "F" });
    expect(storyLine(story.key, story.pages.length)?.text).toBe(story.question.en);
    expect(storyLine(story.key, story.pages.length + 1)).toBeNull();
    expect(storyLine("inconnue", 0)).toBeNull();
    expect(friendStageOf({ kind: "story", storyKey: story.key, index: 0 })).toBe(1);
    expect(friendStageOf({ kind: "story", storyKey: story.key, index: 3 })).toBeNull();
    expect(friendStageOf({ kind: "story", storyKey: "story-ama-family", index: 0 })).toBe(2);
    expect(friendStageOf({ kind: "story", storyKey: "story-tunde-family", index: 0 })).toBe(3);
  });

  it("s'ouvre quand la leçon de son thème est finie", () => {
    const story = getStory("story-touch-head")!;
    expect(storyOpen(story, new Set())).toBe(false);
    expect(storyOpen(story, new Set([story.unlockAfter]))).toBe(true);
    expect(ENGLISH_CURRICULUM.some((l) => l.key === story.unlockAfter)).toBe(true);
  });

  it("ouvre les histoires des étapes d'avant à qui commence plus haut", () => {
    const lamin = getStory("story-lamin-house")!;
    const ama = getStory("story-ama-family")!;
    const tunde = getStory("story-tunde-family")!;
    const floor = firstIndexOfStage(3);
    expect(storyOpen(lamin, new Set(), floor)).toBe(true);
    expect(storyOpen(ama, new Set(), floor)).toBe(true);
    expect(storyOpen(tunde, new Set(), floor)).toBe(false);
    expect(storyOpen(tunde, new Set([tunde.unlockAfter]), floor)).toBe(true);
  });
});
