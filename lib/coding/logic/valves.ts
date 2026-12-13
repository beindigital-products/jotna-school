/**
 * « Les vannes du jardin » : la logique ET, OU, NON, en tuyaux d'eau.
 *
 * Fichier à compléter : le type du défi, la logique pure (vérifier, simuler),
 * et le générateur déterministe.
 */

import type { PioConsigneKey } from "../consignes";

export interface ValvesChallenge {
  kind: "valves";
  id: string;
  consigne: PioConsigneKey;
}
