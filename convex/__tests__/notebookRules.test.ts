import { describe, expect, it } from "vitest";
import {
  buildNotebookSubject,
  classTopicCoverage,
  competenceStatus,
  helpReasons,
  sortForHelp,
  type ClassStudentSignal,
  type CompetenceStatus,
} from "../notebookRules";

describe("l'état d'une compétence", () => {
  it("rien n'est pas commencé", () => {
    expect(competenceStatus(null)).toBe("not_started");
    expect(competenceStatus({ completedExercises: 0, correctExercises: 0 })).toBe("not_started");
  });
  it("une thématique franchie est acquise, même avec des erreurs", () => {
    expect(
      competenceStatus({ completedExercises: 30, correctExercises: 5, completedAt: 1 }),
    ).toBe("acquired");
  });
  it("on ne dit pas qu'un enfant bute avant dix réponses", () => {
    expect(competenceStatus({ completedExercises: 9, correctExercises: 0 })).toBe("in_progress");
    expect(competenceStatus({ completedExercises: 10, correctExercises: 4 })).toBe("struggling");
    expect(competenceStatus({ completedExercises: 10, correctExercises: 5 })).toBe("in_progress");
  });
});

describe("une matière du carnet", () => {
  it("compte les états dans l'ordre des thématiques", () => {
    const subject = buildNotebookSubject(
      { _id: "s", name: "Mathématiques", color: "#000" },
      [
        { _id: "a", name: "Compter" },
        { _id: "b", name: "Additionner" },
        { _id: "c", name: "Soustraire" },
      ],
      new Map([
        ["a", { completedExercises: 30, correctExercises: 28, completedAt: 5, starsEarned: 8 }],
        ["b", { completedExercises: 12, correctExercises: 3 }],
      ]),
    );
    expect(subject.topics.map((t) => t.status)).toEqual(["acquired", "struggling", "not_started"]);
    expect(subject.counts).toEqual({ acquired: 1, in_progress: 0, struggling: 1, not_started: 1 });
    expect(subject.topics[0].stars).toBe(8);
    expect(subject.topics[2].correctRate).toBeNull();
  });
});

const signal = (over: Partial<ClassStudentSignal>): ClassStudentSignal => ({
  studentId: over.name ?? "x",
  name: "x",
  activeDays: 3,
  answers: 20,
  correctRate: 0.8,
  acquired: 2,
  struggling: [],
  ...over,
});

describe("le tableau de la classe", () => {
  it("dit pourquoi aider un élève", () => {
    expect(helpReasons(signal({}))).toEqual([]);
    expect(helpReasons(signal({ activeDays: 0, answers: 0, correctRate: null }))).toEqual(["inactive"]);
    expect(helpReasons(signal({ correctRate: 0.3 }))).toEqual(["low_accuracy"]);
    expect(helpReasons(signal({ answers: 4, correctRate: 0.1 }))).toEqual([]);
    expect(helpReasons(signal({ struggling: ["Compter"] }))).toEqual(["struggling_topic"]);
  });

  it("met d'abord l'élève qui cumule les raisons", () => {
    const list = sortForHelp([
      signal({ name: "Awa" }),
      signal({ name: "Binta", activeDays: 0, answers: 0, correctRate: null }),
      signal({ name: "Cheikh", activeDays: 1, correctRate: 0.2, struggling: ["Lire"] }),
    ]);
    expect(list.map((s) => s.name)).toEqual(["Cheikh", "Binta"]);
  });

  it("compte la classe thématique par thématique", () => {
    const statuses = new Map<string, Map<string, CompetenceStatus>>([
      ["s1", new Map([["a", "acquired" as const]])],
      ["s2", new Map([["a", "struggling" as const]])],
      ["s3", new Map()],
    ]);
    const [a] = classTopicCoverage([{ _id: "a", name: "Compter" }], statuses);
    expect(a.counts).toEqual({ acquired: 1, in_progress: 0, struggling: 1, not_started: 1 });
  });
});
