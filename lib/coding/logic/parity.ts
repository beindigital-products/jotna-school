/**
 * « Le tour de magie de Pio » : la parité, pour retrouver le disque retourné.
 *
 * Fichier à compléter : le type du défi, la logique pure (vérifier, simuler),
 * et le générateur déterministe.
 */

import type { PioConsigneKey } from "../consignes";

export interface ParityChallenge {
  kind: "parity";
  id: string;
  consigne: PioConsigneKey;
}
