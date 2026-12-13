/**
 * « Prépare l'attaya » : des tâches qui dépendent les unes des autres.
 *
 * Fichier à compléter : le type du défi, la logique pure (vérifier, simuler),
 * et le générateur déterministe.
 */

import type { PioConsigneKey } from "../consignes";

export interface PlanChallenge {
  kind: "plan";
  id: string;
  consigne: PioConsigneKey;
}
