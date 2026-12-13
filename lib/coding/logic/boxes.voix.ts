/** Ce que Pio dit dans « Les boîtes de Pio » (catalogue fermé, une voix par clé). */
export const BOXES_LINES = {
  // Les histoires, avant le premier défi d'une étape.
  "boxes.histoire.suivre":
    "Au marché, Bitou tient l'étal des mangues. Il range les nombres dans des boîtes, A, B, C. Suis son programme, et devine ce qu'il garde.",
  "boxes.histoire.tapis":
    "Des clients posent leurs paniers sur le tapis. Bitou doit rendre les bons nombres de mangues. Écris-lui un programme avec les cartes.",
  "boxes.histoire.deux":
    "Maintenant, les clients arrivent deux par deux. Bitou range le premier nombre dans une boîte, pour s'en souvenir.",
  "boxes.histoire.boucle":
    "Grande journée au marché ! Bitou doit compter, trier, et recommencer sans s'arrêter. Les sauts vont t'aider.",
  "boxes.histoire.grand":
    "Deux clients se disputent : lequel a le plus de mangues ? Bitou va comparer, avec deux boîtes et un saut malin.",

  // Les consignes.
  "boxes.defi.suivre": "Suis Bitou, carte par carte. À la fin, quel nombre y a-t-il dans la boîte A ?",
  "boxes.defi.copy": "Le client veut récupérer ses mangues, sans changement. Fais passer chaque nombre de l'entrée à la sortie.",
  "boxes.defi.plusOne": "Le client reçoit une mangue en cadeau. Chaque nombre doit sortir avec une mangue de plus.",
  "boxes.defi.double": "Le client veut le double. Chaque nombre doit sortir deux fois plus grand.",
  "boxes.defi.triple": "Ce client veut le triple ! Chaque nombre doit sortir trois fois plus grand.",
  "boxes.defi.pairSum": "Les nombres arrivent deux par deux. Fais sortir la somme de chaque paire.",
  "boxes.defi.diff": "Deux par deux encore. Fais sortir le second nombre moins le premier.",
  "boxes.defi.nonzero": "Certains paniers sont vides, avec zéro mangue. Garde seulement les paniers qui ne sont pas vides.",
  "boxes.defi.nonzeroDouble": "Jette les paniers vides, et donne le double des autres.",
  "boxes.defi.countdown": "Pour chaque nombre, compte à rebours jusqu'à zéro. Avec trois, il sort trois, deux, un, zéro.",
  "boxes.defi.max": "Les nombres arrivent deux par deux. Fais sortir le plus grand des deux.",
  "boxes.defi.min": "Deux par deux encore. Cette fois, fais sortir le plus petit des deux.",
  "boxes.defi.gap": "Combien de mangues d'écart entre les deux clients ? Fais sortir le plus grand moins le plus petit.",

  // Les cartes, dites quand on les touche.
  "boxes.carte.in": "Prends le nombre qui arrive sur le tapis.",
  "boxes.carte.out": "Donne ce que tu as dans la main.",
  "boxes.carte.store.A": "Range ta main dans la boîte A.",
  "boxes.carte.store.B": "Range ta main dans la boîte B.",
  "boxes.carte.store.C": "Range ta main dans la boîte C.",
  "boxes.carte.load.A": "Copie la boîte A dans ta main.",
  "boxes.carte.load.B": "Copie la boîte B dans ta main.",
  "boxes.carte.load.C": "Copie la boîte C dans ta main.",
  "boxes.carte.add.A": "Ajoute la boîte A à ta main.",
  "boxes.carte.add.B": "Ajoute la boîte B à ta main.",
  "boxes.carte.add.C": "Ajoute la boîte C à ta main.",
  "boxes.carte.sub.A": "Enlève la boîte A de ta main.",
  "boxes.carte.sub.B": "Enlève la boîte B de ta main.",
  "boxes.carte.sub.C": "Enlève la boîte C de ta main.",
  "boxes.carte.inc": "Ajoute un à ta main.",
  "boxes.carte.dec": "Enlève un à ta main.",
  "boxes.carte.mark.star": "L'étoile. Une place où sauter.",
  "boxes.carte.mark.moon": "La lune. Une place où sauter.",
  "boxes.carte.jump.star": "Saute à l'étoile.",
  "boxes.carte.jump.moon": "Saute à la lune.",
  "boxes.carte.jz.star": "Si ta main vaut zéro, saute à l'étoile.",
  "boxes.carte.jz.moon": "Si ta main vaut zéro, saute à la lune.",
  "boxes.carte.jn.star": "Si ta main est plus petite que zéro, saute à l'étoile.",
  "boxes.carte.jn.moon": "Si ta main est plus petite que zéro, saute à la lune.",

  // Les retours.
  "boxes.retour.retire": "Carte retirée.",
  "boxes.retour.vide": "Ton programme est vide. Touche des cartes, puis lance Bitou.",
  "boxes.retour.plein": "Le programme est plein. Touche une carte du programme pour la retirer.",
  "boxes.retour.lance": "C'est parti ! Bitou suit tes cartes, une par une.",
  "boxes.retour.mainVide": "Oh ! Bitou a les mains vides ici. Il doit d'abord prendre un nombre.",
  "boxes.retour.boiteVide": "Oh ! Cette boîte est encore vide. Range un nombre dedans avant.",
  "boxes.retour.tropLong": "Bitou tourne en rond sans jamais s'arrêter. Regarde tes sauts.",
  "boxes.retour.pasDeMarque": "Bitou cherche la place où sauter, mais elle n'est pas dans ton programme.",
  "boxes.retour.sortie": "Presque ! Compare le tapis de sortie avec ce que veut le client.",
  "boxes.retour.exempleOk": "L'exemple marche ! Maintenant, l'épreuve surprise : trois autres clients arrivent.",
  "boxes.retour.surprise": "Presque ! Avec ce client-là, ça ne marche pas encore. Il apporte peut-être plus de mangues.",
  "boxes.retour.predictNon": "Presque ! Suis Bitou carte par carte, et regarde ce qui entre dans la boîte A.",
  "boxes.retour.pas": "Bitou joue une carte. Regarde sa mémoire.",

  // L'aide, qui monte d'un cran.
  "boxes.aide.suivre.1": "Le programme se lit de haut en bas. Chaque carte change la main ou une boîte.",
  "boxes.aide.suivre.2": "Regarde les cartes qui touchent la boîte A. Ce sont elles qui décident.",
  "boxes.aide.suivre.3": "Touche le bouton pas à pas, et suis la mémoire de Bitou.",
  "boxes.aide.build.1": "Regarde l'entrée et la sortie. Que fait Bitou à chaque nombre ?",
  "boxes.aide.build.2": "Une étoile en haut et un saut en bas, et Bitou recommence pour chaque client.",
  "boxes.aide.build.3": "Je pose la carte suivante pour toi.",

  // Les bravos.
  "boxes.bravo.suivre": "Bravo ! Tu as suivi Bitou comme un vrai ordinateur.",
  "boxes.bravo.1": "Bravo ! Tous les clients sont servis.",
  "boxes.bravo.2": "Génial ! Ton programme marche pour tous les clients, même les surprises.",
  "boxes.bravo.3": "Super ! Bitou est le meilleur marchand du marché.",
} as const;
