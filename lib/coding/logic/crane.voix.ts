/** Ce que Pio dit dans « La grue du port » (catalogue fermé, une voix par clé). */
export const CRANE_LINES = {
  // Les histoires (dites avant le premier défi d'une étape)
  "crane.histoire.ce1":
    "Bienvenue au port de Dakar ! Bitou conduit la grue, et c'est toi qui lui donnes les ordres avec des cartes. Les caisses doivent ressembler à l'image du but.",
  "crane.histoire.ce2":
    "Un bateau arrive, plein de caisses ! Ta ligne principale est trop courte pour tout écrire. Range les gestes dans une fonction, F1, et appelle-la plusieurs fois.",
  "crane.histoire.ce2b":
    "Les dockers ont une astuce : quand un travail se répète, on l'écrit une fois dans F1, et on l'appelle autant qu'il faut.",
  "crane.histoire.cm1":
    "Grand jour au port ! Une fonction peut en appeler une autre : F2 déplace une caisse, F1 déplace toute une rangée.",
  "crane.histoire.cm1b":
    "Le capitaine veut ses caisses triées par couleur. Mets un drapeau sur une carte : elle ne joue que si la pince tient cette couleur.",
  "crane.histoire.cm2":
    "Le secret des grands programmeurs : une fonction peut s'appeler elle-même ! La grue recommence encore et encore, et s'arrête toute seule quand le port ressemble au but.",
  "crane.histoire.cm2b":
    "Le dernier défi du port : trier une montagne de caisses avec une fonction qui s'appelle elle-même et des drapeaux de couleur. Tu es prêt ?",

  // Les consignes
  "crane.c.move1":
    "Déplace une caisse pour que le port ressemble à l'image du but. Pose tes cartes, puis touche le bouton vert pour lancer la grue.",
  "crane.c.move2": "Cette fois, deux caisses doivent changer de place. Regarde bien l'image du but, puis pose tes cartes.",
  "crane.c.stack": "Toute la pile doit changer de place ! Écris dans F1 comment déplacer une caisse, puis appelle F1 dans la ligne principale.",
  "crane.c.row": "Chaque caisse avance d'une place vers la droite. Écris le travail d'une caisse dans F1, et répète-le.",
  "crane.c.double": "Deux piles à déplacer. F2 déplace une caisse, F1 déplace une pile entière. À toi d'écrire les deux !",
  "crane.c.sort":
    "Trie les caisses : chacune va du côté de sa couleur, comme sur l'image du but. Un drapeau sur une carte, et elle ne joue que pour cette couleur.",
  "crane.c.recStack": "Une très haute pile ! Ta ligne principale n'a qu'une case. Termine F1 en appelant F1 : la grue recommencera toute seule.",
  "crane.c.recRow": "Toute la rangée avance d'une place. Une seule case dans la ligne principale : F1 doit s'appeler elle-même.",
  "crane.c.recSort": "Trie toutes les caisses par couleur avec une fonction qui s'appelle elle-même. Les drapeaux t'aident à choisir le côté.",
  "crane.boutons": "Touche le bouton vert pour lancer la grue, ou le bleu pour la faire avancer carte par carte.",

  // Les cartes et les lignes (dites quand on les touche)
  "crane.carte.left": "À gauche.",
  "crane.carte.right": "À droite.",
  "crane.carte.down": "Descends : attrape ou pose une caisse.",
  "crane.carte.f1": "Appelle la fonction F1.",
  "crane.carte.f2": "Appelle la fonction F2.",
  "crane.carte.f3": "Appelle la fonction F3.",
  "crane.ligne.main": "La ligne principale. Tes cartes vont ici.",
  "crane.ligne.f1": "La ligne de F1. Tes cartes vont ici.",
  "crane.ligne.f2": "La ligne de F2. Tes cartes vont ici.",
  "crane.ligne.f3": "La ligne de F3. Tes cartes vont ici.",
  "crane.drapeau.r": "Drapeau rouge : la carte ne joue que si la pince tient une caisse rouge.",
  "crane.drapeau.b": "Drapeau bleu : la carte ne joue que si la pince tient une caisse bleue.",
  "crane.drapeau.y": "Drapeau jaune : la carte ne joue que si la pince tient une caisse jaune.",
  "crane.drapeau.g": "Drapeau vert : la carte ne joue que si la pince tient une caisse verte.",
  "crane.drapeau.empty": "Drapeau blanc : la carte ne joue que si la pince est vide.",
  "crane.drapeau.aucun": "Sans drapeau : la carte joue toujours.",
  "crane.drapeau.pose": "Touche une carte posée pour lui mettre ce drapeau.",
  "crane.plein": "Cette ligne est pleine ! Touche une carte posée pour l'enlever.",
  "crane.interdit": "Ici, une fonction ne peut pas s'appeler elle-même. Répète-la depuis la ligne principale.",
  "crane.vide": "Pose d'abord des cartes dans la ligne principale.",
  "crane.recommence": "On remet les caisses comme au départ.",

  // Ce que la grue fait
  "crane.fin": "La grue a joué toutes tes cartes, mais le port ne ressemble pas encore à l'image. Compare les piles avec le but.",
  "crane.mur": "Oups, la grue touche le bord du port ! Regarde tes flèches.",
  "crane.haut": "Attention, cette pile devient trop haute ! Pose la caisse ailleurs.",
  "crane.tourne": "La grue tourne en rond sans jamais s'arrêter. Regarde bien quand ta fonction s'appelle.",

  // La réussite
  "crane.bravo": "Bravo ! Le port ressemble exactement à l'image du but.",
  "crane.bravo.court": "Et avec aussi peu de cartes que Pio, c'est du travail de champion !",
  "crane.bravo.long": "Un jour, essaie de le faire avec moins de cartes : c'est le défi des grands programmeurs.",

  // Les aides (elles montent d'un cran à chaque appui)
  "crane.aide.move": "Trouve la caisse qui doit bouger. Amène la grue au-dessus, descends pour l'attraper, puis va la poser là où le but la montre.",
  "crane.aide.repeat": "Pour une caisse, il faut descendre, aller, descendre, revenir. Écris ça une fois dans F1, et appelle F1 pour chaque caisse.",
  "crane.aide.double": "F2 déplace une seule caisse, puis revient. F1 appelle F2 pour chaque caisse de la pile, puis va à la pile suivante.",
  "crane.aide.sort": "F1 attrape une caisse, puis appelle F2 ou F3 selon sa couleur. F2 va la poser d'un côté, F3 de l'autre.",
  "crane.aide.rec": "Écris le travail d'une caisse dans F1, puis ajoute F1 tout au bout : la grue recommence jusqu'à ce que le port soit fini.",
  "crane.aide.recSort": "F1 attrape, appelle F2 ou F3 selon la couleur, puis s'appelle elle-même pour la caisse suivante.",
  "crane.aide.regarde": "Regarde ce qui brille : ce sont les piles qui doivent changer.",
  "crane.aide.carte": "Je pose une carte pour toi. Continue !",
} as const;
