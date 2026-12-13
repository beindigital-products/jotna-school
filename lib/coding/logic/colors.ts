/**
 * « Les couleurs des régions » : colorier une carte, deux voisins jamais de la même couleur.
 *
 * Fichier à compléter : le type du défi, la logique pure (vérifier, simuler),
 * et le générateur déterministe.
 */

import type { PioConsigneKey } from "../consignes";

export interface ColorsChallenge {
  kind: "colors";
  id: string;
  consigne: PioConsigneKey;
}
