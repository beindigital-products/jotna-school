/**
 * LES OUTILS DE LA STATION DES ÉTOILES (niveau 6, CM2) : le plus court
 * chemin, deviner un nombre en coupant en deux, les listes, une machine qui
 * apprend d'exemples, le passage des blocs au texte. Fonctions pures.
 */

import type { Block } from "./engine";

// ---------------------------------------------------------------------------
// Le plus court chemin (un réseau de villages)
// ---------------------------------------------------------------------------

export interface Road {
  from: string;
  to: string;
  length: number;
}

/** La longueur d'un trajet qui suit des routes, ou `null` si deux étapes ne sont pas reliées. */
export function pathLength(roads: readonly Road[], path: readonly string[]): number | null {
  let total = 0;
  for (let rank = 1; rank < path.length; rank++) {
    const road = roads.find(
      (entry) =>
        (entry.from === path[rank - 1] && entry.to === path[rank]) ||
        (entry.to === path[rank - 1] && entry.from === path[rank]),
    );
    if (!road) return null;
    total += road.length;
  }
  return total;
}

/** La plus courte distance d'un village à un autre (Dijkstra), ou `null` sans chemin. */
export function shortestDistance(roads: readonly Road[], from: string, to: string): number | null {
  const best = new Map<string, number>([[from, 0]]);
  const done = new Set<string>();
  while (true) {
    let current: string | null = null;
    for (const [node, distance] of best) {
      if (!done.has(node) && (current === null || distance < (best.get(current) ?? Infinity))) current = node;
    }
    if (current === null) return null;
    if (current === to) return best.get(current) ?? null;
    done.add(current);
    const here = best.get(current) ?? 0;
    for (const road of roads) {
      const next = road.from === current ? road.to : road.to === current ? road.from : null;
      if (next === null || done.has(next)) continue;
      const distance = here + road.length;
      if (distance < (best.get(next) ?? Infinity)) best.set(next, distance);
    }
  }
}

/** Un plus court trajet d'un village à un autre (la liste des villages), ou `null` sans chemin. */
export function shortestPath(roads: readonly Road[], from: string, to: string): string[] | null {
  const best = new Map<string, number>([[from, 0]]);
  const before = new Map<string, string>();
  const done = new Set<string>();
  while (true) {
    let current: string | null = null;
    for (const [node, distance] of best) {
      if (!done.has(node) && (current === null || distance < (best.get(current) ?? Infinity))) current = node;
    }
    if (current === null) return null;
    if (current === to) break;
    done.add(current);
    const here = best.get(current) ?? 0;
    for (const road of roads) {
      const next = road.from === current ? road.to : road.to === current ? road.from : null;
      if (next === null || done.has(next)) continue;
      if (here + road.length < (best.get(next) ?? Infinity)) {
        best.set(next, here + road.length);
        before.set(next, current);
      }
    }
  }
  const path = [to];
  while (path[0] !== from) path.unshift(before.get(path[0]) as string);
  return path;
}

// ---------------------------------------------------------------------------
// Devine le nombre
// ---------------------------------------------------------------------------

export type Clue = "plus" | "moins" | "trouve";

/** Ce que dit Pio d'un essai : le nombre secret est plus grand, plus petit, ou trouvé. */
export function guessClue(secret: number, guess: number): Clue {
  if (guess === secret) return "trouve";
  return secret > guess ? "plus" : "moins";
}

/** Le nombre d'essais qui suffit toujours en coupant en deux : 7 pour 1 à 100. */
export const halvingBound = (size: number) => Math.ceil(Math.log2(size + 1));

// ---------------------------------------------------------------------------
// Les listes
// ---------------------------------------------------------------------------

export type ListOp = { kind: "add"; item: string } | { kind: "removeLast" } | { kind: "removeFirst" };

export function applyListOp(list: readonly string[], op: ListOp): string[] {
  if (op.kind === "add") return [...list, op.item];
  if (op.kind === "removeLast") return list.slice(0, -1);
  return list.slice(1);
}

export const sameList = (a: readonly string[], b: readonly string[]) =>
  a.length === b.length && a.every((item, rank) => item === b[rank]);

// ---------------------------------------------------------------------------
// Apprendre à une machine (le plus proche exemple)
// ---------------------------------------------------------------------------

export interface Example {
  id: string;
  /** Ce que la machine « voit » : quelques nombres par photo. */
  features: readonly number[];
}

/**
 * La machine range une photo comme l'exemple qui lui ressemble le plus. Elle
 * ne sait rien d'autre que ce qu'on lui a montré : de mauvais exemples, de
 * mauvaises réponses.
 */
export function nearestLabel(
  training: readonly (Example & { label: string })[],
  features: readonly number[],
): string | null {
  let best: { label: string; distance: number } | null = null;
  for (const example of training) {
    const distance = example.features.reduce((sum, value, rank) => sum + (value - (features[rank] ?? 0)) ** 2, 0);
    if (!best || distance < best.distance) best = { label: example.label, distance };
  }
  return best?.label ?? null;
}

// ---------------------------------------------------------------------------
// Des blocs au texte
// ---------------------------------------------------------------------------

/** Une ligne de code écrite : `avance(3)`, `tourne(gauche)`, `saute()`, `ramasse()`. */
export type CodeLine =
  | { kind: "avance"; n: number }
  | { kind: "tourne"; side: "gauche" | "droite" }
  | { kind: "saute" }
  | { kind: "ramasse" };

/** Le texte d'une ligne, tel qu'on l'écrit. */
export function lineText(line: CodeLine): string {
  if (line.kind === "avance") return `avance(${line.n})`;
  if (line.kind === "tourne") return `tourne(${line.side})`;
  return `${line.kind}()`;
}

/** Les blocs d'un programme écrit : la même chose, en cartes pour le moteur. */
export function linesToBlocks(lines: readonly CodeLine[]): Block[] {
  return lines.map((line): Block => {
    if (line.kind === "avance") return { kind: "repeat", times: line.n, body: [{ kind: "forward" }] };
    if (line.kind === "tourne") return { kind: "turn", side: line.side === "gauche" ? "left" : "right" };
    if (line.kind === "saute") return { kind: "jump" };
    return { kind: "pick" };
  });
}
