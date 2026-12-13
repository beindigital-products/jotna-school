/** Ce que Pio dit dans « Les couleurs des régions » (catalogue fermé, une voix par clé). */
export const COLORS_LINES = {
  // Les consignes
  "colors.consigne.ci": "Touche un pot, puis touche un champ. Deux champs qui se touchent n'ont jamais la même couleur.",
  "colors.consigne": "Colorie toutes les zones. Deux zones voisines ne prennent jamais la même couleur.",
  "colors.consigne.senegal": "Colorie les régions du Sénégal. Deux régions voisines n'ont jamais la même couleur.",
  "colors.consigne.senegal3": "Cette fois, seulement trois pots ! Deux régions voisines n'ont jamais la même couleur.",
  "colors.consigne.salles":
    "Une couleur, c'est une heure dans la salle. Deux classes reliées ne vont jamais ensemble, et il faut le moins d'heures possible.",

  // Les histoires, une par classe
  "colors.story.n1": "Bitou a planté des champs autour du camp. Aide-le à les peindre de toutes les couleurs !",
  "colors.story.n2": "Le cartographe n'a que trois pots de peinture. Peux-tu colorier tous les champs ?",
  "colors.story.n3": "Au marché, chaque étal a son toit de couleur. Deux étals qui se touchent ne se ressemblent jamais.",
  "colors.story.n4": "Huit étals et seulement trois pots ! Réfléchis bien avant de peindre.",
  "colors.story.n5": "Voici la carte du Sénégal et ses quatorze régions. Prends tes pots, cartographe !",
  "colors.story.n6": "Deux classes reliées par un trait ont le même maître. Elles ne peuvent pas aller dans la salle de code en même temps.",

  // Les pots
  "colors.pot.rouge": "Le rouge.",
  "colors.pot.bleu": "Le bleu.",
  "colors.pot.jaune": "Le jaune.",
  "colors.pot.vert": "Le vert.",

  // Les retours
  "colors.choisis.pot": "Touche d'abord un pot de peinture.",
  "colors.fixe": "Cette zone est déjà peinte. On la laisse comme ça.",
  "colors.voisins": "Oh, deux voisins ont la même couleur. Regarde la frontière qui clignote.",
  "colors.voisins.salles": "Oh, deux classes reliées ont la même couleur. Regarde le trait qui clignote.",
  "colors.moins.2": "Ça marche ! Mais on peut le faire avec deux couleurs seulement.",
  "colors.moins.3": "Ça marche ! Mais on peut le faire avec trois couleurs seulement.",
  "colors.aide.1": "Deux zones qui se touchent par un bord ne prennent jamais la même couleur.",
  "colors.aide.1.salles": "Deux classes reliées par un trait ne prennent jamais la même couleur. Les autres peuvent la partager.",
  "colors.aide.2": "Regarde la zone qui brille. Elle a beaucoup de voisins, commence par elle.",
  "colors.aide.2.conflit": "Regarde la zone qui brille. Elle a la même couleur qu'un voisin.",
  "colors.aide.3": "Je te montre. Cette zone prend cette couleur.",
  "colors.bravo": "Bravo ! Aucun voisin n'a la même couleur.",
  "colors.bravo.2": "Magnifique ! Tes champs sont tous différents de leurs voisins.",
  "colors.bravo.3": "Bien joué, cartographe ! Ta carte est parfaite.",
  "colors.bravo.senegal": "Bravo, cartographe ! Le Sénégal est colorié.",
  "colors.bravo.salles": "Bravo ! Tu as trouvé le moins d'heures possible.",

  // La carte du Sénégal
  "colors.gambie": "Ça, c'est la Gambie, un autre pays. On ne la colorie pas.",
  "colors.region.dakar": "La région de Dakar.",
  "colors.region.thies": "La région de Thiès.",
  "colors.region.diourbel": "La région de Diourbel.",
  "colors.region.fatick": "La région de Fatick.",
  "colors.region.kaolack": "La région de Kaolack.",
  "colors.region.kaffrine": "La région de Kaffrine.",
  "colors.region.louga": "La région de Louga.",
  "colors.region.saint-louis": "La région de Saint-Louis.",
  "colors.region.matam": "La région de Matam.",
  "colors.region.tambacounda": "La région de Tambacounda.",
  "colors.region.kedougou": "La région de Kédougou.",
  "colors.region.kolda": "La région de Kolda.",
  "colors.region.sedhiou": "La région de Sédhiou.",
  "colors.region.ziguinchor": "La région de Ziguinchor.",

  // Les classes
  "colors.classe.ci": "Le CI.",
  "colors.classe.cp": "Le CP.",
  "colors.classe.ce1": "Le CE1.",
  "colors.classe.ce2": "Le CE2.",
  "colors.classe.cm1": "Le CM1.",
  "colors.classe.cm2": "Le CM2.",
  "colors.classe.ci-b": "Le CI B.",
  "colors.classe.cp-b": "Le CP B.",
} as const;
