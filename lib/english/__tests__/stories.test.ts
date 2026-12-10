import { describe, expect, it } from "vitest";
import { ENGLISH_STORIES, getStory, storyLine, storyOpen } from "@/convex/english/stories";
import { ENGLISH_CURRICULUM, getLesson } from "@/convex/english/curriculum";
import { getWord } from "@/convex/english/words";
import { friendStageOf } from "@/convex/english/speakers";
import { choiceOfWord, visualOf } from "../session";

describe("les histoires de Pio", () => {
  it("a une histoire par thème de la première étape, chacune ouverte par une leçon du CI", () => {
    const keys = new Set<string>();
    for (const story of ENGLISH_STORIES) {
      expect(keys.has(story.key)).toBe(false);
      keys.add(story.key);
      const lesson = getLesson(story.unlockAfter);
      expect(lesson, story.unlockAfter).not.toBeNull();
      expect(lesson!.stage).toBe(1);
      expect(lesson!.themeKey).toBe(story.themeKey);
      expect(story.pages.length).toBeGreaterThanOrEqual(3);
    }
    expect(new Set(ENGLISH_STORIES.map((s) => s.themeKey)).size).toBe(ENGLISH_STORIES.length);
  });

  it("montre en image chaque chose nommée, et la nomme dans la phrase", () => {
    for (const story of ENGLISH_STORIES) {
      for (const page of story.pages) {
        expect(page.en.length).toBeLessThanOrEqual(60);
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

  it("ne lit que son catalogue, et donne sa voix à Lamin", () => {
    const story = getStory("story-lamin-house")!;
    expect(storyLine(story.key, 0)).toEqual({ text: story.pages[0].en, speaker: "F" });
    expect(storyLine(story.key, story.pages.length)?.text).toBe(story.question.en);
    expect(storyLine(story.key, story.pages.length + 1)).toBeNull();
    expect(storyLine("inconnue", 0)).toBeNull();
    expect(friendStageOf({ kind: "story", storyKey: story.key, index: 0 })).toBe(1);
    expect(friendStageOf({ kind: "story", storyKey: story.key, index: 3 })).toBeNull();
  });

  it("s'ouvre quand la leçon de son thème est finie", () => {
    const story = getStory("story-touch-head")!;
    expect(storyOpen(story, new Set())).toBe(false);
    expect(storyOpen(story, new Set([story.unlockAfter]))).toBe(true);
    expect(ENGLISH_CURRICULUM.some((l) => l.key === story.unlockAfter)).toBe(true);
  });
});
