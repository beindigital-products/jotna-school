/**
 * Ce que Pio dit dans « Qui est qui ? » (catalogue fermé, une voix par clé).
 *
 * Les indices du contenu figé (`deduce.content.ts`) ont chacun leur phrase
 * (`deduce.c.*`, clé donnée par `clueKey`, texte par `clueText` : un test
 * vérifie qu'ils concordent). Un indice tiré par le générateur qui n'a pas sa
 * phrase est dit par la phrase générique de son type (`deduce.indice.*`).
 */
export const DEDUCE_LINES = {
  // Les consignes
  "deduce.consigne.ci":
    "Écoute l'indice. Touche une case une fois pour oui, deux fois pour non, puis touche le bouton vert.",
  "deduce.consigne": "Écoute chaque indice et coche oui ou non dans la grille. Puis touche le bouton vert.",
  "deduce.consigne.cm2": "Les enfants sont assis en ligne, de gauche à droite. Coche la grille avec les indices, puis vérifie.",

  // Les histoires, une par classe
  "deduce.story.n1": "Au camp, Bitou a apporté des fruits pour ses amis. Aide-le à savoir qui mange quoi !",
  "deduce.story.n2": "Chaque enfant du camp a un fruit et un animal. Pio a des indices pour toi, détective.",
  "deduce.story.n3": "Trois amis, trois fruits. Avec deux indices, tu trouves le troisième tout seul !",
  "deduce.story.n4": "Au marché, chaque enfant garde un animal. Attention, certains indices disent ce qui n'est pas vrai.",
  "deduce.story.n5": "Jour de fête au village ! Chaque enfant a un fruit, un animal et un boubou de couleur.",
  "deduce.story.n6": "Quatre enfants sont assis sous le baobab. Les indices parlent de voisins, et de phrases avec si et alors.",

  // Les indices tirés au hasard : ce que dit le dessin
  "deduce.indice.is": "Ce dessin dit que cet enfant a cette chose.",
  "deduce.indice.not": "Ce dessin dit que cet enfant n'a pas cette chose.",
  "deduce.indice.left": "Ce dessin dit que l'enfant qui a cette chose est assis à gauche de cet enfant.",
  "deduce.indice.next": "Ce dessin dit que l'enfant qui a cette chose est assis juste à côté de cet enfant.",
  "deduce.indice.if": "Ce dessin dit que si la première chose est vraie, alors la deuxième est vraie aussi.",

  // Les enfants et les choses, quand on les touche
  "deduce.enfant.awa": "Voici Awa.",
  "deduce.enfant.moussa": "Voici Moussa.",
  "deduce.enfant.fatou": "Voici Fatou.",
  "deduce.enfant.ibou": "Voici Ibou.",
  "deduce.valeur.mangue": "La mangue.",
  "deduce.valeur.banane": "La banane.",
  "deduce.valeur.orange": "L'orange.",
  "deduce.valeur.pasteque": "La pastèque.",
  "deduce.valeur.chevre": "La chèvre.",
  "deduce.valeur.poule": "La poule.",
  "deduce.valeur.chat": "Le chat.",
  "deduce.valeur.mouton": "Le mouton.",
  "deduce.valeur.bleu": "Le boubou bleu.",
  "deduce.valeur.rouge": "Le boubou rouge.",
  "deduce.valeur.jaune": "Le boubou jaune.",
  "deduce.valeur.vert": "Le boubou vert.",

  // Les onglets (CM1, CM2)
  "deduce.sorte.fruit": "Les fruits.",
  "deduce.sorte.animal": "Les animaux.",
  "deduce.sorte.boubou": "Les boubous.",

  // Les retours
  "deduce.presque": "Presque ! Une case orange ne va pas. Relis les indices.",
  "deduce.pas.fini": "Tout ce que tu as coché est juste. Il manque encore des oui !",
  "deduce.aide.1": "Chaque enfant a une seule chose de chaque sorte. Et deux enfants n'ont jamais la même.",
  "deduce.aide.2": "Regarde l'indice qui brille. Qu'est-ce qu'il t'apprend ?",
  "deduce.aide.3": "Je te montre une case. Ici, c'est oui !",
  "deduce.bravo": "Bravo, détective ! Tu as trouvé qui a quoi.",
  "deduce.bravo.2": "Génial ! Chaque enfant a retrouvé ses choses.",
  "deduce.bravo.3": "Super enquête ! Tous les indices sont respectés.",

  // Les indices du contenu figé
  "deduce.c.moussa.banane": "Moussa mange la banane.",
  "deduce.c.fatou.chat": "Fatou garde le chat.",
  "deduce.c.ibou.mangue": "Ibou mange la mangue.",
  "deduce.c.awa.banane": "Awa mange la banane.",
  "deduce.c.awa.chat": "Awa garde le chat.",
  "deduce.c.awa.mangue": "Awa mange la mangue.",
  "deduce.c.ibou.poule": "Ibou garde la poule.",
  "deduce.c.fatou.chevre": "Fatou garde la chèvre.",
  "deduce.c.awa.pasteque": "Awa mange la pastèque.",
  "deduce.c.moussa.pas.mangue": "Moussa ne mange pas la mangue.",
  "deduce.c.ibou.orange": "Ibou mange l'orange.",
  "deduce.c.awa.pas.banane": "Awa ne mange pas la banane.",
  "deduce.c.moussa.pas.banane": "Moussa ne mange pas la banane.",
  "deduce.c.ibou.pas.banane": "Ibou ne mange pas la banane.",
  "deduce.c.ibou.pas.orange": "Ibou ne mange pas l'orange.",
  "deduce.c.fatou.mouton": "Fatou garde le mouton.",
  "deduce.c.fatou.banane": "Fatou mange la banane.",
  "deduce.c.ibou.pas.mangue": "Ibou ne mange pas la mangue.",
  "deduce.c.awa.pas.poule": "Awa ne garde pas la poule.",
  "deduce.c.awa.chevre": "Awa garde la chèvre.",
  "deduce.c.moussa.pas.orange": "Moussa ne mange pas l'orange.",
  "deduce.c.fatou.pas.poule": "Fatou ne garde pas la poule.",
  "deduce.c.fatou.pas.orange": "Fatou ne mange pas l'orange.",
  "deduce.c.fatou.pas.mangue": "Fatou ne mange pas la mangue.",
  "deduce.c.fatou.pas.banane": "Fatou ne mange pas la banane.",
  "deduce.c.ibou.pas.poule": "Ibou ne garde pas la poule.",
  "deduce.c.gauche.ibou.vert": "L'enfant qui porte le boubou vert est assis à gauche d'Ibou.",
  "deduce.c.gauche.awa.poule": "L'enfant qui garde la poule est assis à gauche d'Awa.",
  "deduce.c.gauche.awa.jaune": "L'enfant qui porte le boubou jaune est assis à gauche d'Awa.",
  "deduce.c.moussa.chat": "Moussa garde le chat.",
  "deduce.c.fatou.pas.mouton": "Fatou ne garde pas le mouton.",
  "deduce.c.gauche.fatou.vert": "L'enfant qui porte le boubou vert est assis à gauche de Fatou.",
  "deduce.c.gauche.fatou.mangue": "L'enfant qui mange la mangue est assis à gauche de Fatou.",
  "deduce.c.fatou.pasteque": "Fatou mange la pastèque.",
  "deduce.c.moussa.rouge": "Moussa porte le boubou rouge.",
  "deduce.c.fatou.pas.chat": "Fatou ne garde pas le chat.",
  "deduce.c.gauche.fatou.poule": "L'enfant qui garde la poule est assis à gauche de Fatou.",
  "deduce.c.gauche.ibou.banane": "L'enfant qui mange la banane est assis à gauche d'Ibou.",
  "deduce.c.cote.ibou.poule": "L'enfant qui garde la poule est assis à côté d'Ibou.",
  "deduce.c.cote.awa.chevre": "L'enfant qui garde la chèvre est assis à côté d'Awa.",
  "deduce.c.cote.moussa.orange": "L'enfant qui mange l'orange est assis à côté de Moussa.",
  "deduce.c.cote.fatou.pasteque": "L'enfant qui mange la pastèque est assis à côté de Fatou.",
  "deduce.c.si.moussa.banane.ibou.chat": "Si Moussa mange la banane, alors Ibou garde le chat.",
  "deduce.c.awa.pas.chevre": "Awa ne garde pas la chèvre.",
  "deduce.c.cote.ibou.chat": "L'enfant qui garde le chat est assis à côté d'Ibou.",
  "deduce.c.cote.awa.mangue": "L'enfant qui mange la mangue est assis à côté d'Awa.",
  "deduce.c.cote.ibou.orange": "L'enfant qui mange l'orange est assis à côté d'Ibou.",
  "deduce.c.si.awa.pasteque.moussa.mouton": "Si Awa mange la pastèque, alors Moussa garde le mouton.",
  "deduce.c.fatou.mangue": "Fatou mange la mangue.",
  "deduce.c.cote.moussa.poule": "L'enfant qui garde la poule est assis à côté de Moussa.",
  "deduce.c.cote.ibou.pasteque": "L'enfant qui mange la pastèque est assis à côté d'Ibou.",
  "deduce.c.cote.fatou.orange": "L'enfant qui mange l'orange est assis à côté de Fatou.",
  "deduce.c.si.ibou.banane.moussa.mouton": "Si Ibou mange la banane, alors Moussa garde le mouton.",
  "deduce.c.si.moussa.orange.ibou.chevre": "Si Moussa mange l'orange, alors Ibou garde la chèvre.",
} as const;
