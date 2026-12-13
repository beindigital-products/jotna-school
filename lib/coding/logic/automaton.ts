/**
 * « L'ÎLE AUX PIROGUES » : UN AUTOMATE, DES TICKETS, DES ÎLES.
 *
 * D'après « Treasure Hunt » de CS Unplugged. Chaque île a deux pirogues : la
 * rouge (◆, `a`) et la bleue (●, `b`). Chacune mène à une île. Un ticket est
 * une suite de pirogues ; Bitou la suit d'île en île. Une île cache le trésor.
 *
 * - `follow` (CE1) : suivre un ticket donné, île par île ;
 * - `find` (CE2, CM1) : composer un ticket qui mène au trésor en au plus
 *   `maxLength` voyages (CM1 : juste assez de cases pour le plus court) ;
 * - `build` (CM2) : dessiner les flèches d'une serrure qui s'ouvre seulement
 *   quand le code secret a été joué à la suite. Le coffre, une fois ouvert,
 *   reste ouvert (ses deux pirogues reviennent sur lui).
 *
 * Logique pure : simulation, plus court ticket par parcours en largeur,
 * comparaison de langages (le plus court ticket où deux automates ne sont pas
 * d'accord, par parcours du produit : il trouve tout désaccord, de longueur 5
 * ou plus).
 */

import type { PioConsigneKey } from "../consignes";
import { seeded } from "../generator";

/** `a` la pirogue rouge (◆), `b` la pirogue bleue (●). */
export type Canoe = "a" | "b";
export const CANOES: readonly Canoe[] = ["a", "b"];

/** Les deux pirogues d'une île : l'île où chacune mène (`null` : pas encore dessinée). */
export interface Isle {
  a: number | null;
  b: number | null;
}

export interface IslandMap {
  isles: readonly Isle[];
  start: number;
  treasure: number;
}

interface AutomatonBase {
  kind: "automaton";
  id: string;
  consigne: PioConsigneKey;
  bravo: PioConsigneKey;
}

export interface AutomatonFollow extends AutomatonBase {
  mode: "follow";
  map: IslandMap;
  ticket: readonly Canoe[];
}

export interface AutomatonFind extends AutomatonBase {
  mode: "find";
  map: IslandMap;
  /** Le nombre de cases du ticket. */
  maxLength: number;
}

export interface AutomatonBuild extends AutomatonBase {
  mode: "build";
  /** Le code secret qui ouvre le coffre. Îles : une par lettre, plus le coffre. */
  code: readonly Canoe[];
}

export type AutomatonChallenge = AutomatonFollow | AutomatonFind | AutomatonBuild;

// ---------------------------------------------------------------------------
// Simulation
// ---------------------------------------------------------------------------

/** Les îles visitées, celle du départ comprise. S'arrête à une pirogue non dessinée. */
export function travel(map: IslandMap, ticket: readonly Canoe[], from = map.start): number[] {
  const path = [from];
  let here = from;
  for (const canoe of ticket) {
    const next = map.isles[here]?.[canoe];
    if (next === null || next === undefined) break;
    here = next;
    path.push(here);
  }
  return path;
}

/** Bitou finit-il sur le trésor, en ayant joué tout le ticket ? */
export function accepts(map: IslandMap, ticket: readonly Canoe[]): boolean {
  const path = travel(map, ticket);
  return path.length === ticket.length + 1 && path[path.length - 1] === map.treasure;
}

/** Le plus court ticket jusqu'au trésor (la rouge essayée d'abord), ou `null`. */
export function shortestTicket(map: IslandMap): Canoe[] | null {
  const previous = new Map<number, { from: number; canoe: Canoe } | null>([[map.start, null]]);
  const queue = [map.start];
  while (queue.length > 0) {
    const here = queue.shift()!;
    if (here === map.treasure) {
      const ticket: Canoe[] = [];
      let at = here;
      for (let step = previous.get(at); step; step = previous.get(at)) {
        ticket.unshift(step.canoe);
        at = step.from;
      }
      return ticket;
    }
    for (const canoe of CANOES) {
      const next = map.isles[here][canoe];
      if (next === null || previous.has(next)) continue;
      previous.set(next, { from: here, canoe });
      queue.push(next);
    }
  }
  return null;
}

/** Combien de tickets les plus courts mènent au trésor. */
export function countShortest(map: IslandMap): number {
  const best = shortestTicket(map);
  if (!best) return 0;
  let count = 0;
  const walk = (here: number, left: number) => {
    if (left === 0) {
      if (here === map.treasure) count++;
      return;
    }
    for (const canoe of CANOES) {
      const next = map.isles[here][canoe];
      if (next !== null) walk(next, left - 1);
    }
  };
  walk(map.start, best.length);
  return count;
}

// ---------------------------------------------------------------------------
// La serrure
// ---------------------------------------------------------------------------

/**
 * La serrure de référence : l'île `i` veut dire « les `i` dernières pirogues
 * sont le début du code » (l'automate de Knuth, Morris et Pratt). La dernière
 * île est le coffre, ouvert pour toujours.
 */
export function lockMap(code: readonly Canoe[]): IslandMap {
  const n = code.length;
  const isles: Isle[] = Array.from({ length: n + 1 }, (_, state) => {
    if (state === n) return { a: n, b: n };
    const target = (canoe: Canoe) => {
      const seen = [...code.slice(0, state), canoe];
      for (let k = Math.min(n, seen.length); k > 0; k--) {
        if (seen.slice(seen.length - k).every((c, i) => c === code[i])) return k;
      }
      return 0;
    };
    return { a: target("a"), b: target("b") };
  });
  return { isles, start: 0, treasure: n };
}

/** La carte vide que l'enfant remplit : le coffre a déjà ses deux pirogues. */
export function emptyLock(code: readonly Canoe[]): IslandMap {
  const n = code.length;
  return {
    isles: Array.from({ length: n + 1 }, (_, state) => (state === n ? { a: n, b: n } : { a: null, b: null })),
    start: 0,
    treasure: n,
  };
}

/** Toutes les pirogues sont-elles dessinées ? */
export const complete = (map: IslandMap) => map.isles.every((isle) => isle.a !== null && isle.b !== null);

/** Le ticket contient-il le code, à la suite ? */
export function containsCode(ticket: readonly Canoe[], code: readonly Canoe[]): boolean {
  for (let i = 0; i + code.length <= ticket.length; i++) {
    if (code.every((c, k) => ticket[i + k] === c)) return true;
  }
  return false;
}

/**
 * Le plus court ticket sur lequel deux cartes ne sont pas d'accord (l'une
 * ouvre le coffre, l'autre non), ou `null` si elles sont d'accord sur TOUS
 * les tickets. Parcours en largeur du produit des deux cartes : une pirogue
 * non dessinée fait tomber Bitou à l'eau (le ticket n'ouvre rien).
 */
export function firstDifference(x: IslandMap, y: IslandMap): Canoe[] | null {
  const SEA = -1;
  const key = (p: number, q: number) => `${p},${q}`;
  const ok = (map: IslandMap, state: number) => state !== SEA && state === map.treasure;
  const step = (map: IslandMap, state: number, canoe: Canoe) => (state === SEA ? SEA : (map.isles[state][canoe] ?? SEA));
  const seen = new Map<string, Canoe[]>([[key(x.start, y.start), []]]);
  const queue: [number, number][] = [[x.start, y.start]];
  while (queue.length > 0) {
    const [p, q] = queue.shift()!;
    const word = seen.get(key(p, q))!;
    if (ok(x, p) !== ok(y, q)) return word;
    for (const canoe of CANOES) {
      const next: [number, number] = [step(x, p, canoe), step(y, q, canoe)];
      if (seen.has(key(...next))) continue;
      seen.set(key(...next), [...word, canoe]);
      queue.push(next);
    }
  }
  return null;
}

/** Tous les tickets de longueur 0 à `max`, du plus court au plus long. */
export function ticketsUpTo(max: number): Canoe[][] {
  const all: Canoe[][] = [[]];
  for (let i = 0; i < all.length; i++) {
    if (all[i].length >= max) continue;
    for (const canoe of CANOES) all.push([...all[i], canoe]);
  }
  return all;
}

export interface LockVerdict {
  ok: boolean;
  /** Le ticket qui montre le souci. */
  witness: Canoe[] | null;
  /** `true` : le coffre s'ouvre alors qu'il ne devrait pas. */
  opensWrongly: boolean;
}

/** La serrure de l'enfant s'ouvre-t-elle exactement quand le code a été joué ? */
export function checkLock(code: readonly Canoe[], drawn: IslandMap): LockVerdict {
  const witness = firstDifference(lockMap(code), drawn);
  if (!witness) return { ok: true, witness: null, opensWrongly: false };
  return { ok: false, witness, opensWrongly: accepts(drawn, witness) };
}

// ---------------------------------------------------------------------------
// Le générateur
// ---------------------------------------------------------------------------

type Rng = ReturnType<typeof seeded>;

/** Une carte de `n` îles où le trésor est accessible, à `min`..`max` voyages au plus court. */
export function randomMap(rng: Rng, n: number, min: number, max: number): IslandMap {
  for (;;) {
    const others = (here: number) => Array.from({ length: n }, (_, i) => i).filter((i) => i !== here);
    const isles: Isle[] = Array.from({ length: n }, (_, here) => {
      // Une pirogue revient parfois sur son île (une île qui fait tourner en rond).
      const a = rng.next() < 0.12 ? here : rng.pick(others(here));
      let b = rng.next() < 0.12 ? here : rng.pick(others(here));
      if (b === a) b = rng.pick(others(here).filter((i) => i !== a));
      return { a, b };
    });
    const start = 0;
    const treasure = rng.int(1, n - 1);
    const map = { isles, start, treasure };
    const best = shortestTicket(map);
    if (best && best.length >= min && best.length <= max) return map;
  }
}

const TIER_SHAPE: readonly { isles: [number, number]; min: number; max: number }[] = [
  { isles: [3, 4], min: 2, max: 3 },
  { isles: [4, 5], min: 2, max: 3 },
  { isles: [5, 6], min: 3, max: 4 },
];

/**
 * Un défi au hasard, rejouable. Palier 0 : suivre un ticket (CE1) ;
 * 1 : trouver un ticket (CE2) ; 2 : le plus court ticket (CM1) ; 3 : construire
 * la serrure d'un code de 3 pirogues (CM2).
 */
export function generateAutomaton(seed: string, tier: number): AutomatonChallenge {
  const level = Math.max(0, Math.min(3, Math.round(tier)));
  const rng = seeded(seed);
  const id = `automaton-${seed}-${level}`;
  if (level === 3) {
    const code = Array.from({ length: 3 }, () => rng.pick(CANOES));
    return { kind: "automaton", id, consigne: "automaton.defi.serrure", bravo: "automaton.bravo.serrure", mode: "build", code };
  }
  const shape = TIER_SHAPE[level];
  const map = randomMap(rng, rng.int(...shape.isles), shape.min, shape.max);
  if (level === 0) {
    for (;;) {
      const ticket = Array.from({ length: rng.int(2, 3) }, () => rng.pick(CANOES));
      const path = travel(map, ticket);
      // Un voyage qui bouge vraiment : au moins deux îles différentes après le départ.
      if (new Set(path.slice(1)).size >= 2) {
        return { kind: "automaton", id, consigne: "automaton.defi.suivre", bravo: "automaton.bravo.suivre", mode: "follow", map, ticket };
      }
    }
  }
  const best = shortestTicket(map)!;
  if (level === 1) {
    return { kind: "automaton", id, consigne: "automaton.defi.trouver", bravo: "automaton.bravo.trouver", mode: "find", map, maxLength: best.length + 1 };
  }
  return { kind: "automaton", id, consigne: "automaton.defi.court", bravo: "automaton.bravo.court", mode: "find", map, maxLength: best.length };
}

/** Un ticket est-il accepté dans un défi `find` ? */
export const ticketWins = (challenge: AutomatonFind, ticket: readonly Canoe[]) =>
  ticket.length > 0 && ticket.length <= challenge.maxLength && accepts(challenge.map, ticket);
