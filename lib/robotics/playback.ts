/**
 * CE QUE MONTRE L'ÉCRAN APRÈS N PAS : où est le robot, ce qu'il porte, ce qui
 * a changé dans le monde. Pur : l'écran 3D le lit à chaque pas de l'animation.
 */

import { startOf, type Cell, type Dir, type ItemKind, type Step, type World } from "./engine";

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
  let last: Step | null = null;
  for (let i = 0; i < Math.min(count, steps.length); i++) {
    const step = steps[i];
    if (step.kind === "drop" && step.target && pose.carrying) dropped.set(cellKey(step.target), pose.carrying);
    if (step.kind === "pick" && step.target) taken.add(cellKey(step.target));
    if (step.kind === "water" && step.target) watered.add(cellKey(step.target));
    pose = { at: step.at, heading: step.heading, carrying: step.carrying, lightOn: step.lightOn };
    last = step;
  }
  return { pose, taken, dropped, watered, last };
}
