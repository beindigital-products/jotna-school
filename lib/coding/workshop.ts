/**
 * L'ATELIER DE BITOU : LA GRILLE QUE L'ENFANT REMPLIT LUI-MÊME.
 *
 * Toucher une case fait tourner son objet : vide, boulon, pierre, pile, puis
 * vide. La case de Bitou ne change jamais, et il n'y a qu'une pile (en poser
 * une autre déplace la première). Fonctions pures : l'écran les appelle, les
 * tests aussi.
 */

import type { Level } from "./engine";

/** L'ordre des objets sous le doigt : vide, boulon, pierre, pile. */
const CYCLE = [".", "o", "S", "P"] as const;

/** Le compte de boulons d'une danse libre : jamais atteint. */
export const FREE_DANCE = -1;

export function cycleCell(rows: readonly string[], row: number, col: number): readonly string[] {
  const current = rows[row]?.[col];
  if (current === undefined || current === "B") return rows;
  const rank = CYCLE.indexOf(current as (typeof CYCLE)[number]);
  const next = CYCLE[(rank + 1) % CYCLE.length];
  return rows.map((line, r) =>
    [...line]
      .map((cell, c) => {
        if (r === row && c === col) return next;
        // Une seule pile : la nouvelle remplace l'ancienne.
        if (next === "P" && cell === "P") return ".";
        return cell;
      })
      .join(""),
  );
}

/**
 * Le niveau que le moteur joue. Avec une pile, Bitou doit l'atteindre avec
 * tous les boulons ; sans pile, ramasser tous les boulons suffit.
 */
export function workshopLevel(base: Level, rows: readonly string[]): Level {
  const hasPile = rows.some((line) => line.includes("P"));
  const bolts = rows.join("").split("o").length - 1;
  if (hasPile) return { ...base, rows: [...rows], goalCount: undefined };
  // Rien à ramasser ni à rejoindre : une danse libre, que le moteur joue
  // jusqu'au bout (un compte de -1 n'est jamais atteint).
  return { ...base, rows: [...rows], goalCount: bolts > 0 ? bolts : FREE_DANCE };
}
