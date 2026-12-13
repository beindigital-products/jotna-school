/**
 * « Qui est qui ? » : une grille de déduction en images.
 *
 * Fichier à compléter : le type du défi, la logique pure (vérifier, simuler),
 * et le générateur déterministe.
 */

import type { PioConsigneKey } from "../consignes";

export interface DeduceChallenge {
  kind: "deduce";
  id: string;
  consigne: PioConsigneKey;
}
