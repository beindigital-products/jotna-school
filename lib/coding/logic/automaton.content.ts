/**
 * LES ÉTAPES DE « L'ÎLE AUX PIROGUES », prêtes à poser sur le chemin.
 *
 * Cartes figées (les suivre : dessinées à la main ; trouver : tirées du
 * générateur puis recopiées). Chaque défi est vérifié par
 * `lib/__tests__/logicAutomaton.test.ts`.
 */

import type { AutomatonBuild, AutomatonChallenge, AutomatonFind, AutomatonFollow, Canoe, IslandMap } from "./automaton";

export interface LogicStepSpec {
  /** 1 = CI (6 ans), 2 = CP, 3 = CE1, 4 = CE2, 5 = CM1, 6 = CM2. */
  level: number;
  /** Identifiant unique, de la forme `lg-<g>-n<level>-<lettre>`. */
  id: string;
  /** Titre court affiché sur le chemin (non dit : les titres restent muets). */
  title: string;
  /** La clé de l'histoire dite avant le premier défi (dans AUTOMATON_LINES). */
  story: string;
  /** 3 à 4 défis, difficulté croissante. Ids `lg-<g>-n<level>-<lettre>-<1..4>`. */
  challenges: readonly AutomatonChallenge[];
}

/** Une carte écrite en court : pour chaque île, [où va la rouge, où va la bleue]. */
const map = (isles: [number, number][], treasure: number): IslandMap => ({
  isles: isles.map(([a, b]) => ({ a, b })),
  start: 0,
  treasure,
});

const ticket = (text: string) => [...text] as Canoe[];

const follow = (id: string, m: IslandMap, t: string): AutomatonFollow => ({
  kind: "automaton",
  id,
  consigne: "automaton.defi.suivre",
  bravo: "automaton.bravo.suivre",
  mode: "follow",
  map: m,
  ticket: ticket(t),
});

const find = (id: string, m: IslandMap, maxLength: number, shortest: boolean): AutomatonFind => ({
  kind: "automaton",
  id,
  consigne: shortest ? "automaton.defi.court" : "automaton.defi.trouver",
  bravo: shortest ? "automaton.bravo.court" : "automaton.bravo.trouver",
  mode: "find",
  map: m,
  maxLength,
});

const lock = (id: string, code: string): AutomatonBuild => ({
  kind: "automaton",
  id,
  consigne: "automaton.defi.serrure",
  bravo: "automaton.bravo.serrure",
  mode: "build",
  code: ticket(code),
});

export const AUTOMATON_STEPS: readonly LogicStepSpec[] = [
  {
    level: 3,
    id: "lg-automaton-n3-a",
    title: "Le voyage de Bitou",
    story: "automaton.histoire.suivre",
    challenges: [
      follow("lg-automaton-n3-a-1", map([[1, 2], [2, 0], [0, 1]], 2), "aa"),
      follow("lg-automaton-n3-a-2", map([[2, 1], [0, 2], [1, 0]], 1), "bba"),
      follow("lg-automaton-n3-a-3", map([[1, 3], [2, 0], [3, 1], [0, 2]], 2), "aab"),
      follow("lg-automaton-n3-a-4", map([[1, 0], [3, 2], [2, 0], [0, 3]], 3), "baab"),
    ],
  },
  {
    level: 4,
    id: "lg-automaton-n4-a",
    title: "Le ticket du trésor",
    story: "automaton.histoire.trouver",
    challenges: [
      find("lg-automaton-n4-a-1", map([[1, 3], [0, 3], [1, 0], [2, 1]], 2), 3, false),
      find("lg-automaton-n4-a-2", map([[2, 1], [3, 0], [0, 4], [0, 2], [2, 3]], 3), 3, false),
      find("lg-automaton-n4-a-3", map([[4, 1], [0, 4], [3, 1], [0, 1], [4, 2]], 3), 4, false),
    ],
  },
  {
    level: 5,
    id: "lg-automaton-n5-a",
    title: "Le plus court chemin",
    story: "automaton.histoire.court",
    challenges: [
      find("lg-automaton-n5-a-1", map([[2, 0], [4, 3], [4, 0], [0, 4], [3, 2]], 3), 3, true),
      find("lg-automaton-n5-a-2", map([[2, 5], [2, 3], [0, 4], [3, 0], [2, 1], [5, 0]], 1), 3, true),
      find("lg-automaton-n5-a-3", map([[5, 0], [3, 1], [0, 5], [2, 1], [5, 4], [1, 0]], 2), 4, true),
    ],
  },
  {
    level: 6,
    id: "lg-automaton-n6-a",
    title: "La serrure magique",
    story: "automaton.histoire.serrure",
    challenges: [
      lock("lg-automaton-n6-a-1", "ab"),
      lock("lg-automaton-n6-a-2", "bb"),
      lock("lg-automaton-n6-a-3", "aba"),
      lock("lg-automaton-n6-a-4", "aab"),
    ],
  },
];
