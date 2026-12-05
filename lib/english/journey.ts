/**
 * OÙ EN EST L'ENFANT DANS LE VOYAGE — partagé par le camp et le chemin.
 *
 * Le serveur (`english/lessons.getPath`) ne rend que la progression et le
 * plancher du niveau ; le programme est du code. D'eux on tire l'étape du
 * jour : la première non faite à partir du plancher. Le niveau ouvre le
 * chemin, il ne le remplit pas (`convex/english/progressRules.ts`).
 */

import { ENGLISH_CURRICULUM, type EnglishLesson } from "@/convex/english/curriculum";

export interface ProgressRow {
  lessonKey: string;
  status: "in_progress" | "completed";
  stars: number;
}

export interface JourneyState {
  completed: Set<string>;
  stars: Map<string, number>;
  current: EnglishLesson;
  done: number;
  totalStars: number;
  allDone: boolean;
}

export function journeyState(progress: readonly ProgressRow[], floor: number): JourneyState {
  const completed = new Set(progress.filter((row) => row.status === "completed").map((row) => row.lessonKey));
  const stars = new Map(progress.map((row) => [row.lessonKey, row.stars]));
  const start = Math.min(Math.max(0, floor), ENGLISH_CURRICULUM.length - 1);
  const current =
    ENGLISH_CURRICULUM.slice(start).find((lesson) => !completed.has(lesson.key)) ??
    ENGLISH_CURRICULUM[ENGLISH_CURRICULUM.length - 1];
  let totalStars = 0;
  for (const row of progress) if (row.status === "completed") totalStars += row.stars;
  return {
    completed,
    stars,
    current,
    done: completed.size,
    totalStars,
    allDone: ENGLISH_CURRICULUM.every((lesson) => completed.has(lesson.key)),
  };
}
