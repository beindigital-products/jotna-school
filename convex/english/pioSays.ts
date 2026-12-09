/**
 * L'ORDRE DU JEU « PIO SAYS » — un seul texte pour l'écran et pour la voix.
 *
 * Un geste se dit tel quel (« Stand up! »), une partie du corps se touche
 * (« touch your nose! »). Sans « Pio says », c'est le piège : on ne bouge pas.
 * Un verbe qui demande un complément ne se dit jamais seul (« Open! » : ouvrir
 * quoi ?) : il prend celui des scènes (« open your book! »).
 * L'écran affiche ce texte (`components/english/steps.tsx`) et le serveur le
 * synthétise (`voice.ts`) : ils ne peuvent pas dire deux choses différentes.
 */

import type { EnglishWord } from "./words";

/** L'ordre complet des gestes dont le verbe seul ne veut rien dire. */
export const ACTION_ORDERS: Readonly<Record<string, string>> = {
  open: "open your book",
  close: "close your book",
  clean: "clean the board",
  go: "go to the door",
  look: "look at the board",
};

export function pioSaysOrder(word: Pick<EnglishWord, "en" | "kind">, trap: boolean): string {
  const order = word.kind === "action" ? `${ACTION_ORDERS[word.en] ?? word.en}!` : `touch your ${word.en}!`;
  return trap ? order.charAt(0).toUpperCase() + order.slice(1) : `Pio says: ${order}`;
}
