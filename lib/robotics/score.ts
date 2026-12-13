/**
 * LES ÉTOILES D'UNE MISSION, ET LE CHEMIN DÉBLOQUÉ.
 *
 * Trois étoiles, jamais de punition (`docs/module-robotique.md`, §3) :
 * réussir ; réussir avec peu de cartes ; toucher l'étoile dorée quand le
 * monde en a une (sinon, la troisième vient avec la deuxième). Une mission
 * garde le meilleur résultat obtenu.
 */

import { findChars, type RunResult } from "./engine";
import type { Mission } from "./missions";

export function hasGoldStar(mission: Mission): boolean {
  return findChars(mission.world.rows, "*").length > 0;
}

export function starsFor(mission: Mission, result: RunResult): number {
  if (result.outcome !== "success") return 0;
  if (mission.kind === "build" || mission.kind === "predict" || mission.kind === "debranche" || mission.kind === "atelier") {
    return 3;
  }
  const short = result.blockCount <= mission.par;
  const gold = hasGoldStar(mission) ? result.gotStar : short;
  return 1 + (short ? 1 : 0) + (gold ? 1 : 0);
}

/** Une mission du chemin s'ouvre quand la précédente a au moins une étoile. */
export function unlockedIds(path: readonly Mission[], stars: Readonly<Record<string, number>>): Set<string> {
  const open = new Set<string>();
  for (let i = 0; i < path.length; i++) {
    if (i === 0 || (stars[path[i - 1].id] ?? 0) > 0) open.add(path[i].id);
    else break;
  }
  return open;
}
