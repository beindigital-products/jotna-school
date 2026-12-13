/** Ce que Pio dit dans « Le réseau de tri » (catalogue fermé, une voix par clé). */
export const SORTNET_LINES = {
  // Les histoires, avant le premier défi d'une étape.
  "sortnet.story.ce1": "Au marché, Bitou a dessiné une machine dans le sable. Les mangues y glissent et se rangent toutes seules !",
  "sortnet.story.ce2": "Bitou a agrandi sa machine : six couloirs ! Elle range les mangues, quel que soit leur ordre.",
  "sortnet.story.cm1": "Les vendeuses du marché veulent leur machine à trier. Suis les mangues avec Bitou, puis répare ses barres.",
  "sortnet.story.cm2": "Le vent a effacé des barres dans le sable. Pour être sûr de sa réparation, Bitou teste avec des 0 et des 1.",

  // Les consignes.
  "sortnet.predict": "À chaque barre, la plus petite mangue part à gauche et la plus grande à droite. Touche les mangues dans l'ordre où elles arriveront en bas.",
  "sortnet.predict.partial": "Attention, cette machine a moins de barres. Suis chaque mangue, puis touche-les dans l'ordre où elles arriveront.",
  "sortnet.run.runs": "Pose les mangues en haut, dans l'ordre que tu veux, puis lance la machine. Fais-le deux fois, avec deux ordres différents.",
  "sortnet.run.calm": "Cette fois, place les mangues pour qu'aucune barre ne les échange. Puis lance la machine.",
  "sortnet.run.busy": "Place les mangues pour que les barres fassent le plus d'échanges possible. Regarde le compteur.",
  "sortnet.fix": "Il manque une barre à cette machine. Touche deux couloirs sur une même ligne pour l'ajouter, puis vérifie.",

  // Pendant le jeu.
  "sortnet.ready": "Tout est posé. Touche le bouton vert pour lancer la machine.",
  "sortnet.watch": "Regarde bien les mangues glisser.",
  "sortnet.fix.pick": "Touche un deuxième couloir, sur la même ligne.",
  "sortnet.fix.taken": "Ce couloir a déjà une barre sur cette ligne. Choisis-en un autre.",
  "sortnet.fix.ready": "Ta barre est posée. Touche le bouton vert pour vérifier.",
  "sortnet.fix.testing": "Je teste toutes les entrées faites de 0 et de 1.",

  // Les retours.
  "sortnet.predict.right": "Bravo, tu avais tout prévu ! Chaque mangue est arrivée là où tu pensais.",
  "sortnet.predict.miss": "Presque ! Regarde les cases orange, et suis la mangue barre après barre.",
  "sortnet.run.again": "Regarde, tout est rangé ! Essaie maintenant un autre ordre.",
  "sortnet.run.seen": "Tu as déjà lancé cet ordre. Change au moins deux mangues de place.",
  "sortnet.run.runs.won": "Bravo ! Quel que soit l'ordre, la machine range toujours les mangues.",
  "sortnet.run.calm.miss": "Presque ! Des barres ont encore échangé des mangues, regarde les barres orange.",
  "sortnet.run.calm.won": "Bravo ! Les mangues étaient déjà rangées, alors aucune barre n'a bougé.",
  "sortnet.run.busy.miss": "Bien essayé ! Les barres peuvent faire encore plus d'échanges, essaie un autre ordre.",
  "sortnet.run.busy.won": "Bravo ! Les barres ont travaillé très fort, et pourtant tout sort rangé.",
  "sortnet.fix.miss": "Presque ! Ces 0 et ces 1 ne sortent pas rangés, essaie une autre barre.",
  "sortnet.fix.won": "Bravo ! Toutes les entrées de 0 et de 1 sortent rangées, donc ta machine range tout.",

  // Les aides, un cran à chaque appui.
  "sortnet.help.predict": "À chaque barre, deux mangues se rencontrent. La petite va à gauche, la grande à droite.",
  "sortnet.help.predict.look": "Regarde les barres qui brillent : ce sont les premières rencontres.",
  "sortnet.help.predict.first": "Je te montre la mangue qui arrive tout à gauche.",
  "sortnet.help.runs": "N'importe quel ordre marche. Pose les mangues, lance, puis recommence autrement.",
  "sortnet.help.calm": "Une barre ne bouge rien si la petite mangue est déjà à gauche.",
  "sortnet.help.busy": "Une barre échange les mangues quand la grande est à gauche.",
  "sortnet.help.run.look": "Regarde le couloir qui brille : commence par lui.",
  "sortnet.help.run.first": "Je pose la première mangue pour toi.",
  "sortnet.help.fix": "Sans la barre qui manque, deux mangues peuvent rester dans le mauvais ordre.",
  "sortnet.help.fix.look": "Regarde la ligne qui brille : la barre manque là.",
  "sortnet.help.fix.first": "Je touche le premier couloir pour toi. À toi de trouver l'autre.",
} as const;
