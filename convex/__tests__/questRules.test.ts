import { describe, it, expect } from "vitest";
import {
  ALL_DONE_BONUS,
  QUESTS_PER_DAY,
  STAR_PER_QUEST,
  allDone,
  applyActivity,
  bonusStarsFor,
  completedCount,
  pickDailyQuests,
  seedFrom,
} from "../questRules";

const SUBJECTS = [
  { id: "s1", name: "Mathématiques" },
  { id: "s2", name: "Français" },
];

describe("pickDailyQuests", () => {
  it("tire toujours trois missions, la première facile", () => {
    const quests = pickDailyQuests({ seed: "eleve-a|2026-09-27", subjects: SUBJECTS });
    expect(quests).toHaveLength(QUESTS_PER_DAY);
    expect(quests[0].type).toBe("do_exercises");
    expect(quests[0].target).toBeLessThanOrEqual(5);
    for (const q of quests) {
      expect(q.target).toBeGreaterThan(0);
      expect(q.progress).toBe(0);
      expect(q.completedAt).toBeUndefined();
      expect(q.label.length).toBeGreaterThan(0);
    }
  });

  it("est déterministe pour une même graine", () => {
    const a = pickDailyQuests({ seed: "eleve-a|2026-09-27", subjects: SUBJECTS });
    const b = pickDailyQuests({ seed: "eleve-a|2026-09-27", subjects: SUBJECTS });
    expect(a).toEqual(b);
  });

  it("change avec le jour ou l'élève", () => {
    // Sur trente jours, deux tirages identiques d'affilée seraient suspects.
    const days = Array.from({ length: 30 }, (_, i) =>
      JSON.stringify(pickDailyQuests({ seed: `eleve-a|2026-09-${String(i + 1).padStart(2, "0")}`, subjects: SUBJECTS })),
    );
    expect(new Set(days).size).toBeGreaterThan(5);
    expect(seedFrom("a")).not.toBe(seedFrom("b"));
  });

  it("colore la troisième mission par une matière quand il y en a", () => {
    const quests = pickDailyQuests({ seed: "x|2026-01-01", subjects: SUBJECTS });
    expect(quests[2].type).toBe("play_subject");
    expect(SUBJECTS.map((s) => s.id)).toContain(quests[2].subjectId);
    expect(quests[2].label).toContain(quests[2].subjectName ?? "");
  });

  it("retombe sur des étoiles sans aucune matière", () => {
    const quests = pickDailyQuests({ seed: "x|2026-01-01", subjects: [] });
    expect(quests[2].type).toBe("earn_stars");
  });

  it("avec « Code avec Pio » allumé, la troisième mission est parfois une leçon avec Bitou", () => {
    const days = Array.from({ length: 40 }, (_, i) => `eleve-a|2026-10-${String(i + 1).padStart(2, "0")}`);
    const third = days.map((seed) => pickDailyQuests({ seed, subjects: SUBJECTS, codingEnabled: true })[2]);
    const coding = third.filter((quest) => quest.type === "code_lesson");
    expect(coding.length).toBeGreaterThan(5);
    expect(coding.length).toBeLessThan(40);
    expect(coding[0]).toMatchObject({ key: "q3", target: 1, label: "Fais une leçon avec Bitou" });
  });

  it("sans le module, aucune mission de code, et les jours déjà tirés ne changent pas", () => {
    for (let day = 1; day <= 40; day++) {
      const seed = `eleve-b|2026-10-${String(day).padStart(2, "0")}`;
      const off = pickDailyQuests({ seed, subjects: SUBJECTS });
      expect(off.some((quest) => quest.type === "code_lesson")).toBe(false);
      const on = pickDailyQuests({ seed, subjects: SUBJECTS, codingEnabled: true });
      // Les deux premières missions sont les mêmes, allumé ou non.
      expect(on.slice(0, 2)).toEqual(off.slice(0, 2));
      if (on[2].type !== "code_lesson") expect(on[2]).toEqual(off[2]);
    }
  });

  it("une leçon de code finie avance la mission de code, et seulement elle", () => {
    const quests = [
      { key: "q1", type: "do_exercises" as const, label: "", target: 3, progress: 0 },
      { key: "q3", type: "code_lesson" as const, label: "", target: 1, progress: 0 },
    ];
    const { quests: after, newlyCompleted } = applyActivity(
      quests,
      { exercises: 0, stars: 0, palierValidated: false, codingLessons: 1 },
      1000,
    );
    expect(after[0].progress).toBe(0);
    expect(after[1]).toMatchObject({ progress: 1, completedAt: 1000 });
    expect(newlyCompleted.map((quest) => quest.key)).toEqual(["q3"]);
    // Un palier ne la fait pas avancer.
    const palier = applyActivity(quests, { exercises: 5, stars: 3, palierValidated: true }, 1000);
    expect(palier.quests[1].progress).toBe(0);
  });
});

describe("applyActivity", () => {
  const base = pickDailyQuests({ seed: "t|2026-02-02", subjects: SUBJECTS });

  it("fait avancer les missions concernées, borne à la cible, date la fin une fois", () => {
    const easyTarget = base[0].target;
    const first = applyActivity(base, { exercises: easyTarget - 1, stars: 0, palierValidated: false }, 1000);
    expect(first.quests[0].progress).toBe(easyTarget - 1);
    expect(first.newlyCompleted).toHaveLength(0);

    const second = applyActivity(first.quests, { exercises: 50, stars: 0, palierValidated: false }, 2000);
    expect(second.quests[0].progress).toBe(easyTarget);
    expect(second.quests[0].completedAt).toBe(2000);
    expect(second.newlyCompleted.map((q) => q.key)).toContain("q1");

    // Une mission finie ne bouge plus, même avec de l'activité.
    const third = applyActivity(second.quests, { exercises: 99, stars: 0, palierValidated: false }, 3000);
    expect(third.quests[0].completedAt).toBe(2000);
    expect(third.newlyCompleted.find((q) => q.key === "q1")).toBeUndefined();
  });

  it("ne compte une matière que si c'est la bonne", () => {
    const subjectQuest = base[2];
    expect(subjectQuest.type).toBe("play_subject");
    const wrong = applyActivity(base, { exercises: 10, stars: 0, palierValidated: false, subjectId: "autre" }, 1);
    expect(wrong.quests[2].progress).toBe(0);
    const right = applyActivity(base, { exercises: 10, stars: 0, palierValidated: false, subjectId: subjectQuest.subjectId }, 1);
    expect(right.quests[2].completedAt).toBe(1);
  });
});

describe("récompense", () => {
  it("une étoile par mission, deux de plus quand tout est fait", () => {
    expect(bonusStarsFor(0, 3)).toBe(0);
    expect(bonusStarsFor(1, 3)).toBe(STAR_PER_QUEST);
    expect(bonusStarsFor(3, 3)).toBe(3 * STAR_PER_QUEST + ALL_DONE_BONUS);
  });

  it("allDone et completedCount se tiennent", () => {
    const quests = pickDailyQuests({ seed: "z|2026-03-03", subjects: SUBJECTS });
    expect(allDone(quests)).toBe(false);
    const done = applyActivity(quests, { exercises: 100, stars: 100, palierValidated: true, subjectId: quests[2].subjectId }, 5);
    expect(completedCount(done.quests)).toBe(3);
    expect(allDone(done.quests)).toBe(true);
  });
});
