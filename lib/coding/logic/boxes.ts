/**
 * « Les boîtes de Pio » : des variables, un tapis qui apporte des nombres.
 *
 * Fichier à compléter : le type du défi, la logique pure (vérifier, simuler),
 * et le générateur déterministe.
 */

import type { PioConsigneKey } from "../consignes";

export interface BoxesChallenge {
  kind: "boxes";
  id: string;
  consigne: PioConsigneKey;
}
