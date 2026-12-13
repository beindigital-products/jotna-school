/**
 * « Le réseau de tri » : des cases de comparaison qui trient en parallèle.
 *
 * Fichier à compléter : le type du défi, la logique pure (vérifier, simuler),
 * et le générateur déterministe.
 */

import type { PioConsigneKey } from "../consignes";

export interface SortnetChallenge {
  kind: "sortnet";
  id: string;
  consigne: PioConsigneKey;
}
