/** Ce que Pio dit dans « Les tours de Mame » (catalogue fermé, une voix par clé). */
export const HANOI_LINES = {
  // Les histoires (dites avant le premier défi d'une étape)
  "hanoi.histoire.ce2":
    "Mame range ses calebasses en tour, la plus grande en bas. Elle te lance un défi : déplace toute la tour, une calebasse à la fois, sans jamais poser une grande sur une petite !",
  "hanoi.histoire.cm1":
    "Mame raconte une vieille légende : quelque part, des sages déplacent une tour de soixante-quatre calebasses, un coup par jour. Toi, tu vas commencer avec quatre !",
  "hanoi.histoire.cm2":
    "Mame a un secret : une recette qui déplace n'importe quelle tour. Et dans sa recette, il y a… la recette elle-même ! Découvrons-la ensemble.",

  // Les consignes
  "hanoi.c.droite": "Déplace toute la tour sur le piquet de droite. Touche un piquet pour prendre une calebasse, puis un autre pour la poser.",
  "hanoi.c.milieu": "Cette fois, la tour doit arriver sur le piquet du milieu. Touche un piquet pour prendre, un autre pour poser.",
  "hanoi.c.gauche": "La tour doit arriver sur le piquet de gauche. Touche un piquet pour prendre, un autre pour poser.",
  "hanoi.r.c3":
    "Voici la recette de Mame pour trois calebasses. Deux cases sont vides : choisis le bon piquet dans chacune, puis touche le bouton vert pour la jouer.",
  "hanoi.r.c4": "La même recette, pour quatre calebasses ! Remplis les deux cases, puis touche le bouton vert.",
  "hanoi.r.c5": "Et pour cinq calebasses ? Remplis encore les deux cases, et regarde bien ce qui se passe.",

  // Les gestes
  "hanoi.prise": "Tu tiens une calebasse. Touche le piquet où la poser.",
  "hanoi.repose": "Tu as reposé la calebasse à sa place.",
  "hanoi.vide": "Ce piquet est vide. Touche un piquet qui a des calebasses.",
  "hanoi.interdit": "Oh ! Une grande calebasse ne va jamais sur une petite. Essaie un autre piquet.",
  "hanoi.recommence": "On remet la tour au départ.",

  // La fin
  "hanoi.bravo.2": "Bravo ! La tour est arrivée.",
  "hanoi.bravo.3": "Bravo ! Mame applaudit, la tour est arrivée !",
  "hanoi.bravo.4": "Bravo ! Quatre calebasses, et pas une seule cassée !",
  "hanoi.bravo.5": "Elle marche aussi pour cinq ! Trente et un coups, sans jamais se tromper. Bravo, petit chef !",
  "hanoi.min": "Et en un minimum de coups : c'est le chemin le plus court. Parfait !",
  "hanoi.plus.2": "Le chemin le plus court fait trois coups. Touche le bouton orange si tu veux réessayer.",
  "hanoi.plus.3": "Le chemin le plus court fait sept coups. Touche le bouton orange si tu veux réessayer.",
  "hanoi.plus.4": "Le chemin le plus court fait quinze coups. Touche le bouton orange si tu veux réessayer.",
  "hanoi.plus.5": "Le chemin le plus court fait trente et un coups. Touche le bouton orange si tu veux réessayer.",

  // Les aides (elles montent d'un cran à chaque appui)
  "hanoi.aide1": "Toute la tour doit aller sur le piquet qui brille. Une calebasse à la fois, et jamais une grande sur une petite.",
  "hanoi.aide2": "Une astuce de Mame : la plus petite calebasse bouge un coup sur deux. Regarde les piquets qui brillent.",
  "hanoi.aide3": "Regarde la flèche : prends la calebasse qui brille, et pose-la là où la flèche montre.",

  // La recette
  "hanoi.r.carte.petites": "Cette carte déplace les petites calebasses, toutes ensemble.",
  "hanoi.r.carte.grande": "Cette carte déplace la grande calebasse, toute seule.",
  "hanoi.r.zoom": "Regarde : pour déplacer les petites, on suit… la même recette, avec une calebasse de moins !",
  "hanoi.r.zoom.un": "Et pour une seule calebasse, c'est facile : on la déplace, c'est tout.",
  "hanoi.r.ferme": "On revient à la grande recette.",
  "hanoi.r.piquet.gauche": "Le piquet de gauche.",
  "hanoi.r.piquet.milieu": "Le piquet du milieu.",
  "hanoi.r.piquet.droite": "Le piquet de droite.",
  "hanoi.r.manque": "Il reste une case vide. Choisis un piquet pour chaque case.",
  "hanoi.r.reste": "Presque ! Les petites doivent d'abord quitter la grande calebasse, sinon elle reste coincée dessous.",
  "hanoi.r.cible": "Presque ! Si les petites vont là où la grande doit aller, la grande ne pourra plus s'y poser.",
  "hanoi.r.fin": "Presque ! À la fin, les petites doivent rejoindre la grande, sur le piquet d'arrivée.",
  "hanoi.r.joue": "La recette est prête. Regarde-la jouer !",
  "hanoi.r.aide1": "Pour bouger la grande calebasse, les petites doivent d'abord se pousser sur un autre piquet.",
  "hanoi.r.aide2": "Regarde la case qui brille : la grande va sur le piquet d'arrivée. Où les petites peuvent-elles attendre ?",
  "hanoi.r.aide3": "Je remplis une case pour toi. À toi de faire la suite !",
} as const;
