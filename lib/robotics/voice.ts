/**
 * CE QUE PIO DIT DANS LE MODULE ROBOTIQUE.
 *
 * Le CI ne lit pas : chaque consigne est dite. Les phrases des missions
 * viennent de `missions.ts` (consigne, bravo) ; les phrases communes sont ici.
 * Chaque phrase est un fichier `public/voix-robotique/<clé>.mp3`, enregistré
 * par `scripts/build-voix-robotique.mjs` avec la voix de Pio. Une phrase sans
 * fichier s'affiche sans voix : l'écran ne casse pas.
 */

import { MISSIONS } from "./missions";

export const COMMON_LINES = {
  bienvenue:
    "Bienvenue dans l'atelier des robots ! Bitou va t'apprendre à construire des robots, et à les programmer pour aider les gens du village.",
  "oups.bump": "Oups ! Le robot s'est cogné. Regarde où, et change la carte qui l'a envoyé là.",
  "oups.sleep": "Le robot ne bouge pas du tout. Il lui manque quelque chose pour avoir de la force…",
  "oups.no-part": "Il manque une pièce au robot pour faire ça. Regarde sur l'établi.",
  "oups.unfinished": "Le robot s'est arrêté, mais la mission n'est pas finie. Ajoute des cartes !",
  "oups.too-long": "Le robot tourne en rond sans s'arrêter. Change ta boucle.",
  "predict.faux": "Ce n'est pas là. Lance le programme pour voir où il va vraiment.",
  "aide.montre": "Regarde bien, je te montre une solution. Ensuite, à toi !",
  "build.choisis": "Choisis une pièce pour chaque endroit qui brille.",
  "en-vrai": "Et maintenant, tu peux le refaire en vrai, en classe ou à la maison.",
} as const;

export type CommonLine = keyof typeof COMMON_LINES;

/** Toutes les phrases, avec leur clé de fichier. */
export function allLines(): Record<string, string> {
  const lines: Record<string, string> = { ...COMMON_LINES };
  for (const mission of MISSIONS) {
    lines[`${mission.id}.consigne`] = mission.consigne;
    lines[`${mission.id}.bravo`] = mission.bravo;
  }
  return lines;
}

export function lineSrc(key: string): string {
  return `/voix-robotique/${key}.mp3`;
}
