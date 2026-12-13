/**
 * « L'île aux pirogues » : un automate, des tickets, des îles.
 *
 * Fichier à compléter : le type du défi, la logique pure (vérifier, simuler),
 * et le générateur déterministe.
 */

import type { PioConsigneKey } from "../consignes";

export interface AutomatonChallenge {
  kind: "automaton";
  id: string;
  consigne: PioConsigneKey;
}
