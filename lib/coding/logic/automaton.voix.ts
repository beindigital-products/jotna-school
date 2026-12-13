/** Ce que Pio dit dans « L'île aux pirogues » (catalogue fermé, une voix par clé). */
export const AUTOMATON_LINES = {
  // Les histoires.
  "automaton.histoire.suivre":
    "Bienvenue sur l'île aux pirogues ! Chaque île a une pirogue rouge et une pirogue bleue. Le ticket dit laquelle prendre.",
  "automaton.histoire.trouver":
    "Un trésor est caché sur une des îles. Fabrique un ticket de pirogues pour y emmener Bitou.",
  "automaton.histoire.court":
    "Les pêcheurs sont pressés ! Trouve le chemin le plus court jusqu'au trésor.",
  "automaton.histoire.serrure":
    "Le coffre au trésor a une serrure magique. Il s'ouvre seulement quand on joue le code secret, à la suite. C'est toi qui dessines la serrure.",

  // Les consignes.
  "automaton.defi.suivre": "Suis le ticket. Touche, une par une, les îles où Bitou arrive.",
  "automaton.defi.trouver": "Fabrique un ticket qui mène Bitou au trésor. Touche la pirogue rouge ou la bleue.",
  "automaton.defi.court": "Trouve le ticket le plus court jusqu'au trésor. Il y a juste assez de cases.",
  "automaton.defi.serrure": "Dessine les flèches des pirogues, pour que le coffre s'ouvre seulement avec le code secret.",

  // Les pirogues, dites quand on les touche.
  "automaton.rouge": "La pirogue rouge.",
  "automaton.bleue": "La pirogue bleue.",

  // Les retours.
  "automaton.retour.suivre.non": "Presque ! Regarde la pirogue de la bonne couleur, sur l'île de Bitou.",
  "automaton.retour.suivre.oui": "Oui ! Bitou saute dans la pirogue.",
  "automaton.retour.vide": "Ton ticket est vide. Touche une pirogue pour le remplir.",
  "automaton.retour.plein": "Le ticket est plein. Touche la flèche pour effacer une case.",
  "automaton.retour.ailleurs": "Bitou arrive sur une autre île. Change ton ticket, et essaie encore.",
  "automaton.retour.passe": "Bitou est passé par le trésor, mais il a continué ! Le ticket doit s'arrêter là.",
  "automaton.retour.court": "Ce ticket marche, mais il est trop long. Il existe un chemin plus court.",
  "automaton.retour.choisisPirogue": "Choisis la pirogue rouge ou la bleue de cette île.",
  "automaton.retour.choisisIle": "Maintenant, touche l'île où va cette pirogue.",
  "automaton.retour.fleche": "La flèche est dessinée.",
  "automaton.retour.manque": "Il manque des flèches. Chaque île a une pirogue rouge et une pirogue bleue.",
  "automaton.retour.ouvreTrop": "Oh ! Avec ce ticket, le coffre s'ouvre, mais le code secret n'y est pas.",
  "automaton.retour.ouvrePas": "Avec ce ticket, le code secret y est, mais le coffre reste fermé.",
  "automaton.retour.essai": "Regarde Bitou essayer ce ticket sur ta serrure.",

  // L'aide.
  "automaton.aide.suivre.1": "Regarde la première case du ticket. Quelle couleur ? Bitou prend cette pirogue.",
  "automaton.aide.suivre.2": "Suis la flèche de cette couleur, à partir de l'île de Bitou.",
  "automaton.aide.suivre.3": "Regarde, l'île qui brille. Touche-la.",
  "automaton.aide.trouver.1": "Pars de l'île de Bitou, et cherche le trésor en suivant les flèches.",
  "automaton.aide.trouver.2": "Commence par le trésor, et remonte les flèches jusqu'à Bitou.",
  "automaton.aide.trouver.3": "Je pose la première pirogue du ticket pour toi.",
  "automaton.aide.serrure.1": "Le coffre s'ouvre seulement si Bitou a joué le code en entier, sans rien entre.",
  "automaton.aide.serrure.2": "Chaque île veut dire : voilà où j'en suis dans le code. Si Bitou se trompe, il recule.",
  "automaton.aide.serrure.3": "Je dessine une flèche pour toi.",

  // Les bravos.
  "automaton.bravo.suivre": "Bravo ! Tu as suivi le voyage de Bitou, île après île.",
  "automaton.bravo.trouver": "Bravo ! Bitou a trouvé le trésor !",
  "automaton.bravo.court": "Bravo ! C'est le chemin le plus court. Les pêcheurs sont contents.",
  "automaton.bravo.serrure": "Bravo ! Ta serrure s'ouvre seulement avec le code secret. Tu as construit un automate !",
} as const;
