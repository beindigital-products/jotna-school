/**
 * CE QUE MONTRE L'ÉCRAN APRÈS N PAS : où est le robot, ce qu'il porte, ce qui
 * a changé dans le monde. Pur : l'écran 3D le lit à chaque pas de l'animation.
 */

import { startOf, type Bin, type Cell, type Dir, type ItemKind, type Step, type World } from "./engine";

export interface Pose {
  at: Cell;
  heading: Dir;
  carrying: ItemKind | null;
  lightOn: boolean;
}

export interface WorldState {
  pose: Pose;
  /** Les cases dont l'objet a été pris. */
  taken: ReadonlySet<string>;
  /** Les cases où un objet a été posé (panier ou trou). */
  dropped: ReadonlyMap<string, ItemKind>;
  watered: ReadonlySet<string>;
  /** CM2 : les machines actionnées (une barrière levée), les déchets rangés et leur bac. */
  operated: ReadonlySet<string>;
  sorted: ReadonlyMap<string, { bin: Bin | null; right: boolean }>;
  /** Le dernier pas joué (pour les effets : choc, capteur, pièce qui manque). */
  last: Step | null;
}

export const cellKey = (cell: Cell) => `${cell.row},${cell.col}`;

/** L'état après les `count` premiers pas. */
export function stateAt(world: World, steps: readonly Step[], count: number): WorldState {
  let pose: Pose = { at: startOf(world), heading: world.heading ?? "right", carrying: null, lightOn: false };
  const taken = new Set<string>();
  const dropped = new Map<string, ItemKind>();
  const watered = new Set<string>();
  const operated = new Set<string>();
  const sorted = new Map<string, { bin: Bin | null; right: boolean }>();
  let last: Step | null = null;
  for (let i = 0; i < Math.min(count, steps.length); i++) {
    const step = steps[i];
    if (step.kind === "drop" && step.target && pose.carrying) dropped.set(cellKey(step.target), pose.carrying);
    if (step.kind === "pick" && step.target) taken.add(cellKey(step.target));
    if (step.kind === "water" && step.target) watered.add(cellKey(step.target));
    if (step.kind === "operate" && step.target) operated.add(cellKey(step.target));
    if (step.kind === "sort" && step.target) sorted.set(cellKey(step.target), { bin: step.bin ?? null, right: !!step.right });
    pose = { at: step.at, heading: step.heading, carrying: step.carrying, lightOn: step.lightOn };
    last = step;
  }
  return { pose, taken, dropped, watered, operated, sorted, last };
}
