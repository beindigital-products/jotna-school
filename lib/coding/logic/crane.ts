/**
 * « La grue du port » : une grue programmée, des fonctions, la récursion.
 *
 * Fichier à compléter : le type du défi, la logique pure (vérifier, simuler),
 * et le générateur déterministe.
 */

import type { PioConsigneKey } from "../consignes";

export interface CraneChallenge {
  kind: "crane";
  id: string;
  consigne: PioConsigneKey;
}
