/**
 * L'ORDRE DU JEU « PIO SAYS » — un seul texte pour l'écran et pour la voix.
 *
 * Un geste se dit tel quel (« Stand up! »), une partie du corps se touche
 * (« touch your nose! »). Sans « Pio says », c'est le piège : on ne bouge pas.
 * L'écran affiche ce texte (`components/english/steps.tsx`) et le serveur le
 * synthétise (`voice.ts`) : ils ne peuvent pas dire deux choses différentes.
 */

import type { EnglishWord } from "./words";

export function pioSaysOrder(word: Pick<EnglishWord, "en" | "kind">, trap: boolean): string {
  const order = word.kind === "action" ? `${word.en}!` : `touch your ${word.en}!`;
  return trap ? order.charAt(0).toUpperCase() + order.slice(1) : `Pio says: ${order}`;
}
