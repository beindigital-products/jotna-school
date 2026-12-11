import { describe, expect, it } from "vitest";
import { buildWeeklySummary } from "../../convex/weeklyRules";
import { generateWeeklyEmailHtml, weeklyEmailSubject } from "../weekly-email-template";

const NOW = Date.UTC(2026, 11, 13, 18);

describe("le courriel du dimanche", () => {
  it("nomme les enfants dans l'objet", () => {
    expect(weeklyEmailSubject([{ name: "Awa Diallo" }])).toBe("[Jotna School] La semaine de Awa");
    expect(weeklyEmailSubject([{ name: "Awa" }, { name: "Moussa" }, { name: "Fatou" }])).toBe(
      "[Jotna School] La semaine de Awa, Moussa et Fatou",
    );
  });

  it("échappe les noms et garde le lien de désabonnement", () => {
    const week = buildWeeklySummary(
      {
        now: NOW,
        answers: [{ module: "school", at: NOW - 3600_000, correct: true }],
        topicsCompleted: [],
        badges: [],
        lessonsCompleted: [],
      },
      "<b>Awa</b>",
    );
    const html = generateWeeklyEmailHtml({
      parentName: "Mariama Ndiaye",
      children: [{ name: "<b>Awa</b>", week }],
      dashboardUrl: "https://jotnaschool.com/parent/dashboard",
      settingsUrl: "https://jotnaschool.com/parent/settings",
    });
    expect(html).not.toContain("<b>Awa</b>");
    expect(html).toContain("&lt;b&gt;Awa&lt;/b&gt;");
    expect(html).toContain("Bonjour Mariama");
    expect(html).toContain("https://jotnaschool.com/parent/settings");
    expect(html).toContain("Ce soir :");
  });
});
