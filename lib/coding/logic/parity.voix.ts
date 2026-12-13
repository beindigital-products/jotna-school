/** Ce que Pio dit dans « Le tour de magie de Pio » (catalogue fermé, une voix par clé). */
export const PARITY_LINES = {
  // Les histoires, avant le premier défi d'une étape.
  "parity.histoire.tour":
    "Pio connaît un tour de magie ! La chèvre retourne une calebasse en cachette, et Pio la retrouve sans avoir regardé.",
  "parity.histoire.ajoute":
    "Voici le secret du magicien. Il ajoute une ligne et une colonne dorées, pour que chaque ligne ait un nombre pair de disques sombres.",
  "parity.histoire.grand": "Les grands magiciens font le tour avec beaucoup de calebasses. Prêt pour le grand tour ?",
  "parity.histoire.deux":
    "Et si la chèvre, très maligne, retournait deux calebasses ? Le tour marche-t-il encore ? Enquêtons !",

  // Les consignes.
  "parity.consigne.trouve": "Regarde bien mes calebasses. Touche le bouton orange : je ferme les yeux, et la chèvre en retourne une.",
  "parity.consigne.ajoute":
    "Touche les cases dorées pour les retourner. Chaque ligne et chaque colonne doit avoir un nombre pair de disques sombres.",
  "parity.consigne.magicien": "À toi d'être le magicien ! Pose ta ligne et ta colonne dorées, puis fais le tour à Bitou.",
  "parity.consigne.deux": "Cette fois, la chèvre va retourner deux calebasses. Touche le bouton orange.",

  // Le tour.
  "parity.cache": "Je ferme les yeux. Chèvre, retourne une calebasse !",
  "parity.cache.deux": "Je ferme les yeux. Chèvre, retourne deux calebasses !",
  "parity.cherche": "La chèvre a retourné une calebasse. Retrouve-la ! Cherche la ligne et la colonne qui ne sont plus paires.",
  "parity.trouve": "Abracadabra ! Tu l'as retrouvée, comme un vrai magicien.",
  "parity.trouve.magicien": "Bitou n'en revient pas ! Tu as fait le tour, comme un grand magicien.",
  "parity.pasla.ligne": "Presque ! Cette ligne a toujours un nombre pair de disques sombres. Cherche dans une autre ligne.",
  "parity.pasla.colonne": "Bonne ligne ! Mais cette colonne a toujours un nombre pair de disques sombres. Cherche dans la ligne.",

  // Poser la ligne et la colonne dorées.
  "parity.verifie.non": "Presque ! Les lignes orange ont un nombre impair de disques sombres. Retourne leur case dorée.",
  "parity.verifie.oui": "Parfait, tout est pair ! Touche le bouton orange pour le tour de magie.",

  // Deux calebasses.
  "parity.question": "La chèvre a retourné deux calebasses. Peux-tu être sûr de les retrouver ?",
  "parity.reponse.oui": "Oui, je peux.",
  "parity.reponse.non": "Non, pas sûr.",
  "parity.deux.essaie": "Regarde les calebasses qui brillent. Plusieurs explications marchent. Alors, peux-tu être sûr ?",
  "parity.deux.bien":
    "Bien vu ! Plusieurs calebasses pourraient être les coupables. Avec deux calebasses retournées, la parité ne suffit plus.",
  "parity.deux.voila": "Voici les deux vraies. Les ordinateurs ajoutent encore plus de cases magiques pour les retrouver.",

  // L'aide, un cran de plus à chaque appui.
  "parity.aide.but": "Avant le tour, chaque ligne était paire. La calebasse retournée rend sa ligne et sa colonne impaires.",
  "parity.aide.but.ajoute": "Compte les disques sombres d'une ligne. Si c'est impair, rends sombre sa case dorée.",
  "parity.aide.but.deux": "Compte les lignes et les colonnes impaires. Combien de calebasses pourraient être les coupables ?",
  "parity.aide.compte": "Regarde les compteurs au bout des lignes et des colonnes. L'orange veut dire impair.",
  "parity.aide.coup": "La calebasse est au croisement de la ligne orange et de la colonne orange.",
  "parity.aide.coup.ajoute": "Je retourne une case dorée avec toi.",
} as const;
