/** Ce que Pio dit dans « Les vannes du jardin » (catalogue fermé, une voix par clé). */
export const VALVES_LINES = {
  // Les histoires, avant le premier défi d'une étape.
  "valves.histoire.serie":
    "Bienvenue au jardin de Bitou ! L'eau du puits descend dans les tuyaux. Une vanne ouverte la laisse passer, une vanne fermée la bloque.",
  "valves.histoire.etou":
    "Au jardin, les tuyaux se séparent. Deux vannes l'une après l'autre, c'est ET : il faut les deux. Deux chemins côte à côte, c'est OU : un seul suffit.",
  "valves.histoire.chevre":
    "Chut, la chèvre fait la sieste dans l'enclos voisin. Elle déteste l'eau ! Arrose le mil, mais garde la chèvre bien au sec.",
  "valves.histoire.non":
    "Voici une vanne magique, avec sa flèche vers le bas. Elle s'ouvre quand son levier est baissé. C'est la vanne NON.",
  "valves.histoire.table":
    "Un vrai jardinier prévoit tout. Pour chaque position des leviers, dis si l'eau arrive au champ. C'est une table de vérité.",
  "valves.histoire.construis":
    "À toi d'être l'ingénieur du jardin ! Pose les tuiles ET, OU et NON pour que l'eau suive le tableau.",

  // Les consignes.
  "valves.consigne.serie": "Lève les leviers pour ouvrir les vannes. Puis touche le bouton bleu pour faire couler l'eau.",
  "valves.consigne.arrose": "Choisis la position des leviers pour arroser le champ. Puis touche le bouton bleu.",
  "valves.consigne.non": "Attention aux vannes NON ! Arrose le champ, puis touche le bouton bleu.",
  "valves.consigne.deux": "Arrose le champ de mil, mais pas la chèvre. Puis touche le bouton bleu.",
  "valves.consigne.table":
    "Pour chaque ligne, touche la case du bout. Une goutte si l'eau arrive au champ, un soleil s'il reste sec.",
  "valves.consigne.construis": "Touche une tuile, puis une place du circuit. Ton jardin doit suivre le tableau.",

  // Les leviers, dits quand on les touche.
  "valves.levier.0.haut": "Le levier bleu est levé.",
  "valves.levier.0.bas": "Le levier bleu est baissé.",
  "valves.levier.1.haut": "Le levier jaune est levé.",
  "valves.levier.1.bas": "Le levier jaune est baissé.",
  "valves.levier.2.haut": "Le levier rouge est levé.",
  "valves.levier.2.bas": "Le levier rouge est baissé.",
  "valves.levier.3.haut": "Le levier vert est levé.",
  "valves.levier.3.bas": "Le levier vert est baissé.",

  // L'eau coule, puis le verdict.
  "valves.eau": "Glou glou, l'eau descend !",
  "valves.oui.champ": "L'eau arrive au champ ! Le mil va pousser.",
  "valves.oui.deux": "Bravo ! Le mil boit, et la chèvre dort au sec.",
  "valves.non.champ": "Presque ! L'eau s'arrête à une vanne fermée. Suis le tuyau du puits jusqu'en bas.",
  "valves.non.chevre": "Oh, la chèvre est toute mouillée ! Ferme le chemin qui va vers elle.",
  "valves.non.sec": "Le champ reste sec, et la chèvre aussi. Ouvre un chemin vers le champ seulement.",

  // La table de vérité.
  "valves.table.ligne": "Regarde les leviers de cette ligne.",
  "valves.table.goutte": "Une goutte : l'eau arrive.",
  "valves.table.soleil": "Un soleil : le champ reste sec.",
  "valves.table.non": "Presque ! Regarde les lignes orange. Imagine les leviers, et suis l'eau.",
  "valves.table.oui": "Bravo ! Ton tableau dit tout ce que fait le jardin.",

  // Construire.
  "valves.tuile.et": "La tuile ET. L'eau passe les deux vannes, l'une après l'autre.",
  "valves.tuile.ou": "La tuile OU. L'eau a deux chemins, un seul suffit.",
  "valves.tuile.non": "La tuile NON. Elle retourne une vanne : ouverte quand le levier est baissé.",
  "valves.place.choisis": "Choisis d'abord une tuile, en bas.",
  "valves.place.rond": "Les tuiles ET et OU vont sur les ronds.",
  "valves.place.vanne": "La tuile NON va sur une vanne.",
  "valves.place.vide": "Il reste un rond vide dans le circuit. Pose une tuile dessus.",
  "valves.construis.non": "Presque ! Compare les lignes orange. Change une tuile, et essaie encore.",
  "valves.construis.oui": "Bravo, ingénieur ! Ton circuit suit le tableau, ligne après ligne.",

  // L'aide, un cran de plus à chaque appui.
  "valves.aide.but": "Le champ boit quand l'eau trouve un chemin de vannes ouvertes, du puits jusqu'en bas.",
  "valves.aide.but.deux": "Il faut un chemin ouvert vers le champ, et aucun chemin ouvert vers la chèvre.",
  "valves.aide.but.table": "Pour une ligne, mets les leviers dans ta tête, puis suis l'eau du haut vers le bas.",
  "valves.aide.but.construis": "Lis le tableau : quand faut-il de l'eau ? ET veut les deux vannes ouvertes, OU en veut une seule.",
  "valves.aide.regarde": "Regarde ce qui brille. C'est là que tout se joue.",
  "valves.aide.coup": "Je t'aide : je fais le premier geste avec toi.",
} as const;
