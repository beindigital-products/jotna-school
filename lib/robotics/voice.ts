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
  "oups.miss": "La pince s'est fermée sur rien, ou elle a posé hors du panier. Prends et pose seulement au bon endroit.",
  "oups.overshoot": "Le robot a bien touché le but, mais il a continué. Retire une carte pour qu'il s'arrête là.",
  "oups.orphan": "Cette carte « fin » ne ferme rien. Retire-la, ou pose d'abord une boucle.",
  "oups.empty": "La batterie est vide ! Pense à recharger au soleil avant qu'elle soit à plat.",
  "oups.endless": "Le robot ne s'arrête jamais. Ajoute une règle qui l'arrête.",
  "oups.loose": "Une carte est posée avant toute règle : elle ne fera rien. Pose d'abord une carte « quand ».",
  "oups.burn": "Aïe, trop près du feu ! Le robot pompier doit s'arrêter plus loin. Change le seuil.",
  "oups.stall": "Le moteur cale sur la rampe : il manque de force. Passe en vitesse lente avant de monter.",
  "oups.late": "Trop lent : le feu est passé au rouge avant l'arrivée. Choisis une vitesse plus rapide.",
  "oups.wrong": "Le trieur a mis un déchet dans le mauvais bac. Regarde lequel, et change tes exemples.",
  "oups.machine": "Le robot a actionné son mécanisme dans le vide : il ne regardait pas une machine. Tourne-le face à elle.",
  "oups.citerne": "La lance a arrosé dans le vide : le feu est trop loin, ou il n'y en a pas. Arrose seulement près d'un feu.",
  "oups.full": "La boîte est pleine. Retire une carte pour en poser une autre.",
  "direct.bump": "Aïe, une pierre ! Le rover reste là. Prends une autre direction.",
  "predict.regarde": "Regardons où il va.",
  "predict.question": "Où le rover va-t-il s'arrêter ? Touche la case.",
  "round.suite": "Bien joué ! Essaie maintenant dans un autre endroit.",
  "aide.offre": "Tu veux un coup de main ? Touche Bitou, et il te montre.",
  "aide.atoi": "À toi maintenant ! Refais-le tout seul.",
  "level.suivant": "Bravo, tu as fini tout ce niveau ! Le niveau suivant est ouvert : touche-le en haut.",
  "level.fini": "Bravo, tu as fini tout ce niveau ! Le suivant arrive bientôt.",
  "defi.dabord": "Tu sais déjà ? Tente le défi d'abord.",
  "webgl.non": "Ton écran ne sait pas montrer la 3D. Tu peux quand même jouer avec les cartes.",
  "slot.dessous": "Dessous, pour rouler.",
  "slot.ventre": "Dans le ventre, pour la force.",
  "slot.avant": "À l'avant, pour travailler.",
  "slot.dessus": "Sur le dos, pour éclairer ou arroser.",
  "build.choisis": "Choisis une pièce pour chaque endroit qui brille.",
  "garage.bienvenue": "Voici ton garage ! Chaque robot que tu as réussi vient s'y garer. Touche-le pour le peindre et lui coller tes autocollants.",
  "garage.vide": "Ton garage est encore vide. Réussis le premier défi d'un niveau, et ton robot viendra s'y garer.",
  "panne.consigne":
    "Panne du jour ! Un robot du garage s'est déréglé pendant la nuit : une seule carte de son programme est fausse. Trouve-la et change-la.",
  "panne.bravo": "Réparé ! Ton robot reprend le travail. Reviens demain : un autre robot aura peut-être besoin de toi.",
  "panne.faite": "La panne du jour est réparée. Reviens demain pour la suivante !",
  "en-vrai": "Et maintenant, tu peux le refaire en vrai, en classe ou à la maison.",
} as const;

export type CommonLine = keyof typeof COMMON_LINES;

/** Toutes les phrases, avec leur clé de fichier. */
export function allLines(): Record<string, string> {
  const lines: Record<string, string> = { ...COMMON_LINES };
  for (const mission of MISSIONS) {
    lines[`${mission.id}.consigne`] = mission.consigne;
    lines[`${mission.id}.bravo`] = mission.bravo;
    (mission.activity ?? []).forEach((line, i) => {
      lines[`${mission.id}.etape.${i + 1}`] = line;
    });
  }
  return lines;
}

export function lineSrc(key: string): string {
  return `/voix-robotique/${key}.mp3`;
}
