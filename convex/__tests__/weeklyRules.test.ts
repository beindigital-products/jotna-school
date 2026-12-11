import { describe, expect, it } from "vitest";
import {
  DAY_MS,
  buildWeeklySummary,
  headlineFor,
  shouldSendWeeklyEmail,
  wantsWeeklySummary,
  weekStart,
  type WeeklyInput,
} from "../weeklyRules";

// Dimanche 13 décembre 2026, 18 h UTC : l'heure du courriel.
const NOW = Date.UTC(2026, 11, 13, 18, 0, 0);
const day = (offset: number, hour = 17) =>
  Date.UTC(2026, 11, 13 + offset, hour, 0, 0);

function input(partial: Partial<WeeklyInput>): WeeklyInput {
  return {
    now: NOW,
    answers: [],
    codingLastLessonAt: null,
    topicsCompleted: [],
    badges: [],
    lessonsCompleted: [],
    ...partial,
  };
}

describe("la semaine d'un enfant", () => {
  it("compte sept jours qui finissent aujourd'hui", () => {
    const week = buildWeeklySummary(input({}), "Awa Diallo");
    expect(week.days).toHaveLength(7);
    expect(week.days[0].dayKey).toBe("2026-12-07");
    expect(week.days[0].weekday).toBe("lun");
    expect(week.days[6].dayKey).toBe("2026-12-13");
    expect(week.since).toBe(weekStart(NOW));
  });

  it("dit qu'un enfant n'a pas joué, sans reproche, et propose dix minutes", () => {
    const week = buildWeeklySummary(input({}), "Awa Diallo");
    expect(week.activeDays).toBe(0);
    expect(week.headline).toBe("Awa n'a pas joué cette semaine.");
    expect(week.tip).toMatch(/dix minutes/);
  });

  it("ignore ce qui est plus vieux que la semaine", () => {
    const week = buildWeeklySummary(
      input({
        answers: [{ module: "school", at: day(-7), correct: true }],
        badges: [{ name: "Vieux badge", at: day(-10) }],
      }),
      "Awa",
    );
    expect(week.answers).toBe(0);
    expect(week.badges).toEqual([]);
  });

  it("additionne les modules et marque les jours joués", () => {
    const week = buildWeeklySummary(
      input({
        answers: [
          { module: "school", at: day(-1), correct: true, timeSpentMs: 60_000 },
          { module: "school", at: day(-1), correct: false, timeSpentMs: 60_000 },
          { module: "english", at: day(-3), correct: true },
        ],
        codingLastLessonAt: day(0),
        topicsCompleted: [{ name: "Les nombres jusqu'à 20", at: day(-1) }],
      }),
      "Awa",
    );
    expect(week.activeDays).toBe(3);
    expect(week.answers).toBe(3);
    expect(week.minutes).toBe(2);
    expect(week.modules.map((m) => m.key)).toEqual(["school", "english", "coding"]);
    expect(week.modules[0].correctRate).toBe(0.5);
    expect(week.headline).toBe(
      "Awa a joué 3 jours sur 7, répondu à 3 questions et terminé 1 thématique.",
    );
  });

  it("borne une réponse restée ouverte à dix minutes", () => {
    const week = buildWeeklySummary(
      input({
        answers: [
          { module: "school", at: day(-1), correct: true, timeSpentMs: 3 * 60 * 60_000 },
        ],
      }),
      "Awa",
    );
    expect(week.minutes).toBe(10);
  });

  it("pointe le module fragile quand il y a assez de réponses", () => {
    const answers = Array.from({ length: 12 }, (_, i) => ({
      module: "english" as const,
      at: day(-(i % 5)),
      correct: i < 4,
    }));
    const week = buildWeeklySummary(input({ answers }), "Awa");
    expect(week.tip).toMatch(/^En anglais/);
  });

  it("conseille la régularité à un enfant qui joue peu", () => {
    const week = buildWeeklySummary(
      input({ answers: [{ module: "school", at: day(-2), correct: true }] }),
      "Awa",
    );
    expect(week.tip).toMatch(/Trois petites séances/);
  });

  it("félicite un enfant régulier", () => {
    const answers = [0, -1, -2, -3].map((o) => ({
      module: "school" as const,
      at: day(o),
      correct: true,
    }));
    const week = buildWeeklySummary(input({ answers }), "Awa");
    expect(week.tip).toMatch(/^Belle régularité/);
  });

  it("ne compte pas l'avenir", () => {
    const week = buildWeeklySummary(
      input({ answers: [{ module: "school", at: NOW + DAY_MS, correct: true }] }),
      "Awa",
    );
    expect(week.answers).toBe(0);
  });
});

describe("la phrase de la semaine", () => {
  it("accorde le singulier", () => {
    expect(headlineFor("Awa", 1, 1, 0)).toBe("Awa a joué 1 jour sur 7 et répondu à 1 question.");
  });
  it("reste simple sans réponse", () => {
    expect(headlineFor("Awa", 2, 0, 0)).toBe("Awa a joué 2 jours sur 7.");
  });
});

describe("le courriel du dimanche", () => {
  it("part par défaut, se coupe sur un false explicite", () => {
    expect(wantsWeeklySummary(undefined)).toBe(true);
    expect(wantsWeeklySummary({})).toBe(true);
    expect(wantsWeeklySummary("abîmé")).toBe(true);
    expect(wantsWeeklySummary({ receiveWeeklySummary: false })).toBe(false);
  });

  it("se tait après deux semaines sans jeu", () => {
    expect(shouldSendWeeklyEmail([])).toBe(false);
    expect(
      shouldSendWeeklyEmail([{ thisWeekActiveDays: 0, lastWeekActive: false }]),
    ).toBe(false);
    expect(
      shouldSendWeeklyEmail([{ thisWeekActiveDays: 0, lastWeekActive: true }]),
    ).toBe(true);
    expect(
      shouldSendWeeklyEmail([{ thisWeekActiveDays: 2, lastWeekActive: false }]),
    ).toBe(true);
  });
});
