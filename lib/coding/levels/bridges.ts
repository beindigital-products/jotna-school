/**
 * LES PASSERELLES (`docs/module-code.md`, §4).
 *
 * Une école peut allumer le module en milieu de cycle : un élève de CE2 ou de
 * CM1 arrive dans le pays de sa classe sans avoir fait ceux d'avant. Avant la
 * première leçon de ce pays, une passerelle résume en quelques étapes ce que
 * Bitou a appris en route :
 *
 * - la passerelle 1-2 (élève placé au fleuve ou à la forêt) : programmes
 *   longs, la carte « répète », le chemin le plus court, chasser le bug ;
 * - la passerelle 1-4 (élève placé à la ville ou à la station) : tourner,
 *   répéter, corriger, réagir à un événement, « si… alors », « répète
 *   jusqu'à ».
 *
 * Les défis sont ceux des pays d'avant, avec leurs consignes déjà dites par
 * Pio : seule l'histoire de chaque étape est propre à la passerelle. `from`
 * dit de quel pays vient le défi, pour son décor et pour la règle des étoiles.
 */

import type { Lesson } from "../curriculum";
import { LEVEL_2 } from "./n2";
import { LEVEL_3 } from "./n3";
import { LEVEL_4 } from "./n4";

function challengesOf(lessons: readonly Lesson[], id: string): Lesson["challenges"] {
  const lesson = lessons.find((entry) => entry.id === id);
  if (!lesson) throw new Error(`Passerelle : la leçon ${id} n'existe pas`);
  return lesson.challenges;
}

/** Une étape de passerelle : les défis d'une leçon d'un pays d'avant. */
function step(id: string, number: number, title: string, story: Lesson["story"], from: 2 | 3 | 4, source: string): Lesson {
  const lessons = from === 2 ? LEVEL_2 : from === 3 ? LEVEL_3 : LEVEL_4;
  return { id, number, title, kind: "bridge", story, from, challenges: challengesOf(lessons, source) };
}

export interface BridgeInfo {
  id: "p12" | "p14";
  title: string;
  /** Les pays où l'élève peut être placé pour que cette passerelle s'ouvre. */
  entries: readonly number[];
  lessons: readonly Lesson[];
}

export const BRIDGES: readonly BridgeInfo[] = [
  {
    id: "p12",
    title: "La passerelle du marché",
    entries: [3, 4],
    lessons: [
      step("p12-l1", 1, "Des programmes plus longs", "histoire.p12.l1", 2, "n2-l1"),
      step("p12-l2", 2, "La carte « répète »", "histoire.p12.l2", 2, "n2-l3"),
      step("p12-l3", 3, "Le chemin le plus court", "histoire.p12.l3", 2, "n2-l6"),
      step("p12-l4", 4, "La chasse aux bugs", "histoire.p12.l4", 2, "n2-l5"),
    ],
  },
  {
    id: "p14",
    title: "La passerelle de la forêt",
    entries: [5, 6],
    lessons: [
      step("p14-l1", 1, "Bitou tourne", "histoire.p14.l1", 3, "n3-l1"),
      step("p14-l2", 2, "Répète, encore", "histoire.p14.l2", 3, "n3-l3"),
      step("p14-l3", 3, "Trouver l'erreur", "histoire.p14.l3", 3, "n3-l8"),
      step("p14-l4", 4, "Quand je touche…", "histoire.p14.l4", 3, "n3-l5"),
      step("p14-l5", 5, "Si… alors", "histoire.p14.l5", 4, "n4-l1"),
      step("p14-l6", 6, "Répète jusqu'à", "histoire.p14.l6", 4, "n4-l2"),
    ],
  },
];
