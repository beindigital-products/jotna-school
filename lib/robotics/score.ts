/**
 * LES ÉTOILES D'UNE MISSION, ET LE CHEMIN DÉBLOQUÉ.
 *
 * Trois étoiles, jamais de punition (`docs/module-robotique.md`, §3) :
 * réussir ; réussir avec peu de cartes ; toucher l'étoile dorée quand le
 * monde en a une (sinon, la troisième vient avec la deuxième). Une mission
 * garde le meilleur résultat obtenu.
 */

import { findChars, type RunResult } from "./engine";
import { roundsOf, type Mission, type Round } from "./missions";

export function hasGoldStar(world: { rows: readonly string[] }): boolean {
  return findChars(world.rows, "*").length > 0;
}

const FREE_KINDS = new Set(["build", "predict", "debranche", "atelier"]);

/**
 * Les étoiles d'UN monde. 1 : réussir. 2 : réussir avec peu de cartes (le
 * « par », qui est le minimum, vérifié au test). 3 : un bonus indépendant :
 * l'étoile dorée quand le monde en a une (elle n'est jamais sur le plus court
 * chemin, donc on peut réussir au plus court sans elle), sinon réussir du
 * premier coup.
 */
export function starsForRound(
  mission: Pick<Mission, "kind">,
  round: Pick<Round, "world" | "par">,
  result: RunResult,
  opts: { firstTry?: boolean; helped?: boolean } = {},
): number {
  if (result.outcome !== "success") return 0;
  if (FREE_KINDS.has(mission.kind)) return opts.helped ? 1 : 3;
  const short = result.blockCount <= round.par;
  const bonus = hasGoldStar(round.world) ? result.gotStar : opts.firstTry !== false;
  const stars = 1 + (short ? 1 : 0) + (bonus ? 1 : 0);
  // Après l'aide de Bitou, une étoile au plus.
  return opts.helped ? 1 : stars;
}

/** Les étoiles d'une mission : la moyenne de ses mondes, arrondie vers le bas, au moins une. */
export function missionStars(roundStars: readonly number[]): number {
  if (roundStars.length === 0 || roundStars.some((n) => n === 0)) return 0;
  const mean = roundStars.reduce((a, b) => a + b, 0) / roundStars.length;
  return Math.max(1, Math.floor(mean));
}

export function roundCount(mission: Mission): number {
  return roundsOf(mission).length;
}

/**
 * Le chemin ouvert (« défi d'abord », revue du 13 décembre 2026, P0-7).
 * - Les défis sont ouverts dès le début : un enfant qui sait déjà peut les tenter.
 * - Réussir le défi d'une étape ouvre toutes ses missions et la première de l'étape suivante.
 * - Sinon, une mission s'ouvre quand la précédente a au moins une étoile.
 */
export function unlockedIds(path: readonly Mission[], stars: Readonly<Record<string, number>>): Set<string> {
  const open = new Set<string>();
  const passed = (m: Mission) => (stars[m.id] ?? 0) > 0;
  const defiPassed = new Set(path.filter((m) => m.defi && passed(m)).map((m) => m.etape));
  for (let i = 0; i < path.length; i++) {
    const m = path[i];
    const prev = path[i - 1];
    const sameEtapeOpen = defiPassed.has(m.etape);
    const firstOfNext = prev && prev.etape < m.etape && defiPassed.has(prev.etape);
    if (i === 0 || m.defi || sameEtapeOpen || firstOfNext || (prev && (passed(prev) || prev.optional))) open.add(m.id);
  }
  return open;
}

/** Les étapes dont le défi est réussi : trois défis, et le niveau est fini. */
export function levelDone(path: readonly Mission[], stars: Readonly<Record<string, number>>): boolean {
  const defis = path.filter((m) => m.defi);
  return defis.length > 0 && defis.every((m) => (stars[m.id] ?? 0) > 0);
}
