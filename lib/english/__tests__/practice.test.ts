import { describe, expect, it } from "vitest";
import { buildPractice, practiceTotal } from "../practice";
import { visualOf } from "../session";
import { ENGLISH_CURRICULUM, getLesson } from "@/convex/english/curriculum";
import {
  dailyFitsDay,
  dailyIdOf,
  fireSize,
  practiceStars,
  weekOf,
} from "@/convex/english/dailyRules";
import { browserPitchFor, friendStageOf } from "@/convex/english/speakers";

/** Les mots des `n` premières leçons, comme l'album d'un enfant qui les a finies. */
function albumAfter(n: number) {
  const lessons = ENGLISH_CURRICULUM.slice(0, n);
  return {
    completedLessonKeys: lessons.map((l) => l.key),
    learnedWordKeys: [...new Set(lessons.flatMap((l) => l.words.map((w) => w.key)))],
  };
}

describe("une manche d'entraînement d'anglais", () => {
  it("ne se joue pas sans mots ni leçon finie", () => {
    expect(buildPractice({ learnedWordKeys: [], dueWordKeys: [], completedLessonKeys: [], seed: "s" })).toBeNull();
    const words = albumAfter(1).learnedWordKeys;
    expect(buildPractice({ learnedWordKeys: words, dueWordKeys: [], completedLessonKeys: [], seed: "s" })).toBeNull();
  });

  it("fait rejouer cinq mots de l'album, la bonne réponse parmi trois ballons sans doublon de dessin", () => {
    for (const n of [2, 10, 40, 90, 165]) {
      const album = albumAfter(n);
      const set = buildPractice({ ...album, dueWordKeys: [], seed: `t${n}` });
      expect(set).not.toBeNull();
      expect(set!.balloons).toHaveLength(5);
      const learned = new Set(album.learnedWordKeys);
      for (const round of [...set!.balloons, ...set!.listen]) {
        expect(learned.has(round.target.word!.key)).toBe(true);
        expect(round.options.map((o) => o.itemKey)).toContain(round.target.itemKey);
        expect(new Set(round.options.map(visualOf)).size).toBe(round.options.length);
      }
    }
  });

  it("met les mots dus en premier", () => {
    const album = albumAfter(20);
    const due = album.learnedWordKeys.slice(-2);
    const set = buildPractice({ ...album, dueWordKeys: due, seed: "due" })!;
    const firstTwo = set.balloons.slice(0, 2).map((r) => r.target.word!.key);
    expect(new Set(firstTwo)).toEqual(new Set(due));
  });

  it("garde la même manche pour une même graine (le défi du jour), une autre sinon", () => {
    const album = albumAfter(30);
    const a = buildPractice({ ...album, dueWordKeys: [], seed: "daily:2026-12-10" })!;
    const b = buildPractice({ ...album, dueWordKeys: [], seed: "daily:2026-12-10" })!;
    const c = buildPractice({ ...album, dueWordKeys: [], seed: "daily:2026-12-11" })!;
    const keys = (s: typeof a) => s.balloons.map((r) => r.target.itemKey).join();
    expect(keys(a)).toBe(keys(b));
    expect(keys(a)).not.toBe(keys(c));
  });

  it("n'épelle qu'à partir du CE1, et nomme au micro une chose d'une leçon finie", () => {
    const ci = buildPractice({ ...albumAfter(10), dueWordKeys: [], seed: "ci" })!;
    expect(ci.lesson.stage).toBe(1);
    expect(ci.listen).toHaveLength(0);

    const firstCe1 = ENGLISH_CURRICULUM.findIndex((l) => l.stage === 2);
    const ce = buildPractice({ ...albumAfter(firstCe1 + 6), dueWordKeys: [], seed: "ce" })!;
    expect(ce.lesson.stage).toBe(2);
    expect(ce.listen.length).toBeGreaterThan(0);
    expect(practiceTotal(ce)).toBe(ce.balloons.length + ce.listen.length);

    for (const n of [5, 20, 60]) {
      const album = albumAfter(n);
      const set = buildPractice({ ...album, dueWordKeys: [], seed: `speak${n}` })!;
      if (!set.speak) continue;
      expect(album.completedLessonKeys).toContain(set.speak.lesson.key);
      expect(set.speak.item.key).toBe(`w:${set.speak.word.key}`);
      expect(set.speak.word.pic || set.speak.word.color).toBeTruthy();
    }
  });
});

describe("les règles du défi du jour et du feu de camp", () => {
  it("nomme le défi par son jour et ne l'accepte qu'à un jour près", () => {
    expect(dailyIdOf("2026-12-10")).toBe("jour-2026-12-10");
    expect(dailyFitsDay("2026-12-10", "2026-12-10")).toBe(true);
    expect(dailyFitsDay("2026-12-09", "2026-12-10")).toBe(true);
    expect(dailyFitsDay("2026-12-11", "2026-12-10")).toBe(true);
    expect(dailyFitsDay("2026-12-08", "2026-12-10")).toBe(false);
    expect(dailyFitsDay("pas une date", "2026-12-10")).toBe(false);
  });

  it("donne toujours au moins une étoile, et borne les réponses envoyées", () => {
    expect(practiceStars(0, 7)).toBe(1);
    expect(practiceStars(5, 7)).toBe(2);
    expect(practiceStars(7, 7)).toBe(3);
    expect(practiceStars(99, 7)).toBe(3);
    expect(practiceStars(-3, 7)).toBe(1);
    expect(practiceStars(3, 0)).toBe(1);
  });

  it("montre les sept derniers jours, aujourd'hui en dernier, et fait grandir le feu", () => {
    const week = weekOf(["2026-12-10", "2026-12-08", "2026-12-01"], "2026-12-10");
    expect(week.map((d) => d.day)).toEqual([
      "2026-12-04",
      "2026-12-05",
      "2026-12-06",
      "2026-12-07",
      "2026-12-08",
      "2026-12-09",
      "2026-12-10",
    ]);
    expect(week.filter((d) => d.played).map((d) => d.day)).toEqual(["2026-12-08", "2026-12-10"]);
    expect(fireSize(week)).toBe(1);
    expect(fireSize(weekOf([], "2026-12-10"))).toBe(0);
    const five = ["2026-12-06", "2026-12-07", "2026-12-08", "2026-12-09", "2026-12-10"];
    expect(fireSize(weekOf(five, "2026-12-10"))).toBe(3);
  });
});

describe("la voix de l'ami du pays", () => {
  it("donne les répliques « F » d'une scène à l'ami de l'étape, le reste à Pio", () => {
    const lesson = getLesson("en1-1-hello")!;
    const friendLine = lesson.scene.findIndex((line) => line[0] === "F");
    const pioLine = lesson.scene.findIndex((line) => line[0] !== "F");
    expect(friendStageOf({ kind: "line", lessonKey: lesson.key, index: friendLine })).toBe(1);
    expect(friendStageOf({ kind: "line", lessonKey: lesson.key, index: pioLine })).toBeNull();
    expect(friendStageOf({ kind: "word", wordKey: "hello" })).toBeNull();
    expect(friendStageOf({ kind: "line", lessonKey: "inconnue", index: 0 })).toBeNull();
  });

  it("fait parler chaque ami avec sa voix au camp, et change la hauteur de la voix de secours", () => {
    expect(friendStageOf({ kind: "coach", key: "friend_lamin" })).toBe(1);
    expect(friendStageOf({ kind: "coach", key: "friend_ama" })).toBe(2);
    expect(friendStageOf({ kind: "coach", key: "friend_tunde" })).toBe(3);
    expect(friendStageOf({ kind: "coach", key: "bravo1" })).toBeNull();
    expect(browserPitchFor({ kind: "coach", key: "bravo1" })).toBe(1);
    expect(browserPitchFor({ kind: "coach", key: "friend_ama" })).not.toBe(1);
  });
});
