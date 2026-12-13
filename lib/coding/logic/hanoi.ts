/**
 * « Les tours de Mame » : les calebasses à déplacer, puis la recette récursive.
 *
 * Fichier à compléter : le type du défi, la logique pure (vérifier, simuler),
 * et le générateur déterministe.
 */

import type { PioConsigneKey } from "../consignes";

export interface HanoiChallenge {
  kind: "hanoi";
  id: string;
  consigne: PioConsigneKey;
}
