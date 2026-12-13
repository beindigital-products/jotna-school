/**
 * « Le tam-tam de Pio » : un rythme à reproduire, avec boucles et refrains.
 *
 * Fichier à compléter : le type du défi, la logique pure (vérifier, simuler),
 * et le générateur déterministe.
 */

import type { PioConsigneKey } from "../consignes";

export interface RhythmChallenge {
  kind: "rhythm";
  id: string;
  consigne: PioConsigneKey;
}
