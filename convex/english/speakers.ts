/**
 * QUI PARLE ? — Pio, ou l'ami du pays (Lamin, Ama, Tunde).
 *
 * Si l'enfant n'entend que Pio, il ne comprendra que Pio
 * (docs/module-anglais.md, section 13, point 7). Chaque ami a donc sa propre
 * voix : ses répliques dans les scènes, et ce qu'il dit quand on le touche au
 * camp. Tout le reste (les mots, les consignes, les modèles à répéter) reste
 * la voix de Pio, pour que l'enfant ait UN modèle de prononciation.
 *
 * Fonction pure, partagée par le serveur (`voice.speak` choisit la voix
 * ElevenLabs) et par l'écran (la synthèse du navigateur, en secours, change de
 * hauteur de voix).
 */

import { getLesson } from "./curriculum";
import { getStory, storyLine } from "./stories";
import type { Stage } from "./levels";

/** Une référence de son (`voice.ts`) : seuls `kind` et quelques champs servent ici. */
export type SpeakerRef = { kind: string; [field: string]: unknown };

/** Ce que l'ami dit quand on le touche, au camp (`coach.ts`). */
const FRIEND_COACH_LINES: Readonly<Record<string, Stage>> = {
  friend_lamin: 1,
  friend_ama: 2,
  friend_tunde: 3,
};

/** Les prénoms, dans l'ordre des étapes : le nom de la variable de voix en dérive. */
export const FRIEND_NAMES: Readonly<Record<Stage, string>> = { 1: "Lamin", 2: "Ama", 3: "Tunde" };

/**
 * L'étape de l'ami qui dit ce son, ou `null` quand c'est Pio. Une réplique de
 * scène marquée « F » est celle de l'ami du pays de la leçon.
 */
export function friendStageOf(ref: SpeakerRef): Stage | null {
  if (ref.kind === "line" && typeof ref.lessonKey === "string" && typeof ref.index === "number") {
    const lesson = getLesson(ref.lessonKey);
    const line = lesson?.scene[ref.index];
    return lesson && line && line[0] === "F" ? lesson.stage : null;
  }
  if (ref.kind === "coach" && typeof ref.key === "string") return FRIEND_COACH_LINES[ref.key] ?? null;
  // Une page d'histoire marquée « F » : l'ami de l'étape de l'histoire.
  if (ref.kind === "story" && typeof ref.storyKey === "string" && typeof ref.index === "number") {
    const story = getStory(ref.storyKey);
    return story && storyLine(ref.storyKey, ref.index)?.speaker === "F" ? story.stage : null;
  }
  return null;
}

/**
 * La hauteur de la voix du navigateur, quand la voix du serveur manque : un
 * ami ne parle pas avec la voix de Pio, même en secours. 1 = la voix normale.
 */
export function browserPitchFor(ref: SpeakerRef): number {
  const stage = friendStageOf(ref);
  if (stage === 1) return 1.35;
  if (stage === 2) return 1.2;
  if (stage === 3) return 0.85;
  return 1;
}
