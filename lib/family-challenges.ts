/**
 * LE DÉFI FAMILLE — une petite activité par semaine, à faire À LA MAISON avec
 * un adulte, sans écran. L'école continue au marché, à la cuisine, dans la
 * cour : on compte les mangues, on lit une étiquette, on dit trois mots en
 * anglais à table.
 *
 * Le parent le lit sur son tableau de bord, le fait avec l'enfant, puis touche
 * « Fait ensemble » : l'enfant gagne des cauris et voit le défi coché au camp.
 *
 * TROIS PALIERS D'ÂGE (CI-CP, CE1-CE2, CM1-CM2), pas six : une activité de
 * maison tient sur deux années. Chaque défi dit QUOI faire, en une phrase
 * qu'un parent lit à voix haute, et COMBIEN DE TEMPS (5 à 15 minutes). Le
 * contexte est celui d'une famille sénégalaise : marché, thiéboudienne,
 * car rapide, baobab, ataya, cauris.
 *
 * Choix de la semaine : `pickFamilyChallenge`, déterministe (élève + semaine),
 * donc le parent et l'enfant voient le même défi sur deux appareils, et deux
 * frères et sœurs n'ont pas forcément le même.
 */

export type FamilyBand = "petits" | "moyens" | "grands";

export type FamilyTheme =
  | "maths"
  | "lecture"
  | "sciences"
  | "anglais"
  | "logique"
  | "vivre-ensemble";

export const THEME_LABELS: Record<FamilyTheme, string> = {
  maths: "Calcul",
  lecture: "Lecture et langage",
  sciences: "Découverte du monde",
  anglais: "Anglais",
  logique: "Logique et code",
  "vivre-ensemble": "Vivre ensemble",
};

export type FamilyChallenge = {
  key: string;
  band: FamilyBand;
  theme: FamilyTheme;
  title: string;
  /** Pour le parent : quoi faire, en une ou deux phrases. */
  howTo: string;
  /** Pour l'enfant, au camp : très court. */
  kidLine: string;
  minutes: number;
};

export const FAMILY_CHALLENGES: FamilyChallenge[] = [
  // ── CI et CP ─────────────────────────────────────────────────────────────
  { key: "p-marche-compter", band: "petits", theme: "maths", minutes: 10, title: "Compter au marché",
    howTo: "Au marché ou dans la cuisine, demandez à votre enfant de compter les tomates, les oignons ou les mangues, jusqu'à 10 puis jusqu'à 20. Faites-lui ranger les fruits par paquets de 5.",
    kidLine: "Compte les fruits avec ta famille !" },
  { key: "p-plus-grand", band: "petits", theme: "maths", minutes: 5, title: "Qui a le plus ?",
    howTo: "Faites deux tas de cailloux ou de haricots. Votre enfant dit quel tas en a le plus, puis le vérifie en comptant.",
    kidLine: "Quel tas a le plus de cailloux ?" },
  { key: "p-formes-maison", band: "petits", theme: "maths", minutes: 10, title: "Chasse aux formes",
    howTo: "Cherchez ensemble dans la maison un rond (une assiette), un carré (une fenêtre), un triangle et un rectangle (une porte). Votre enfant les montre du doigt et les nomme.",
    kidLine: "Trouve un rond, un carré et un triangle à la maison !" },
  { key: "p-premiere-lettre", band: "petits", theme: "lecture", minutes: 5, title: "Le son du début",
    howTo: "Dites un mot (mangue, poule, bassine…). Votre enfant dit le premier son qu'il entend : « mmm » pour mangue. Puis il vous donne un mot à son tour.",
    kidLine: "Quel son entends-tu au début de « mangue » ?" },
  { key: "p-prenom", band: "petits", theme: "lecture", minutes: 10, title: "Les lettres de mon prénom",
    howTo: "Écrivez le prénom de votre enfant en grandes lettres. Il les recopie avec le doigt dans le sable ou sur une ardoise, puis cherche ces lettres sur une boîte ou un journal.",
    kidLine: "Écris ton prénom dans le sable !" },
  { key: "p-histoire-soir", band: "petits", theme: "lecture", minutes: 10, title: "Raconte-moi l'histoire",
    howTo: "Racontez un conte (Leuk le lièvre, Golo le singe…). Ensuite, votre enfant vous raconte la fin avec ses mots.",
    kidLine: "Raconte la fin de l'histoire à ta famille !" },
  { key: "p-plantes", band: "petits", theme: "sciences", minutes: 10, title: "Une graine dans un pot",
    howTo: "Mettez un grain de mil ou un haricot dans un peu de terre. Votre enfant l'arrose et regarde chaque jour s'il pousse.",
    kidLine: "Plante une graine et regarde-la pousser !" },
  { key: "p-mains", band: "petits", theme: "sciences", minutes: 5, title: "Les mains propres",
    howTo: "Montrez à votre enfant comment bien se laver les mains avec du savon : paumes, dessus, entre les doigts, ongles. Il vous montre à son tour avant le repas.",
    kidLine: "Montre comment tu te laves les mains !" },
  { key: "p-hello", band: "petits", theme: "anglais", minutes: 5, title: "Hello à la maison",
    howTo: "Ce soir, votre enfant dit « Hello! » et « Goodbye! » à chaque personne de la maison. Il peut aussi compter « one, two, three » en anglais.",
    kidLine: "Dis « Hello! » à toute ta famille !" },
  { key: "p-couleurs-en", band: "petits", theme: "anglais", minutes: 5, title: "Les couleurs en anglais",
    howTo: "Montrez un objet rouge, bleu, jaune. Votre enfant dit la couleur en anglais : red, blue, yellow. Il peut vous apprendre les mots.",
    kidLine: "Montre quelque chose de « red » !" },
  { key: "p-suite", band: "petits", theme: "logique", minutes: 5, title: "Continue la suite",
    howTo: "Alignez des objets : cuillère, fourchette, cuillère, fourchette… Votre enfant dit ce qui vient après, puis invente une suite pour vous.",
    kidLine: "Continue la suite : cuillère, fourchette, cuillère…" },
  { key: "p-robot", band: "petits", theme: "logique", minutes: 10, title: "Le jeu du robot",
    howTo: "Vous êtes le robot. Votre enfant vous guide jusqu'à la porte avec des ordres : « avance de 2 pas », « tourne à droite ». Puis on échange.",
    kidLine: "Guide ton parent-robot jusqu'à la porte !" },
  { key: "p-merci", band: "petits", theme: "vivre-ensemble", minutes: 5, title: "Dire merci",
    howTo: "Aujourd'hui, votre enfant dit « merci » et « s'il te plaît » à chaque fois qu'il le faut. Le soir, comptez ensemble combien de fois.",
    kidLine: "Dis « merci » toute la journée !" },
  { key: "p-ranger", band: "petits", theme: "vivre-ensemble", minutes: 10, title: "Ranger ensemble",
    howTo: "Rangez ensemble les chaussures ou les jouets par paires ou par couleur. Votre enfant explique comment il a rangé.",
    kidLine: "Range les chaussures par paires !" },

  // ── CE1 et CE2 ───────────────────────────────────────────────────────────
  { key: "m-monnaie", band: "moyens", theme: "maths", minutes: 10, title: "Le petit marchand",
    howTo: "Jouez au marchand avec des pièces : un pain à 150 F, une bouteille d'eau à 300 F. Votre enfant calcule le prix total et la monnaie à rendre sur 500 F.",
    kidLine: "Joue au marchand et rends la monnaie !" },
  { key: "m-tables", band: "moyens", theme: "maths", minutes: 5, title: "La table du jour",
    howTo: "Choisissez une table (2, 5 ou 10). Posez cinq questions au hasard pendant le repas. Votre enfant gagne un point par bonne réponse.",
    kidLine: "Réponds à cinq questions de table pendant le repas !" },
  { key: "m-mesurer", band: "moyens", theme: "maths", minutes: 10, title: "Mesurer la maison",
    howTo: "Avec un mètre ou une ficelle, mesurez ensemble la table, le lit, la porte. Votre enfant écrit les mesures et dit ce qui est le plus long.",
    kidLine: "Mesure la table et la porte !" },
  { key: "m-recette", band: "moyens", theme: "lecture", minutes: 15, title: "Lire la recette",
    howTo: "Pendant que vous cuisinez, votre enfant lit à voix haute les étapes d'une recette (ou les écrit pendant que vous les dites : laver, couper, cuire).",
    kidLine: "Lis la recette à voix haute !" },
  { key: "m-etiquettes", band: "moyens", theme: "lecture", minutes: 10, title: "Les étiquettes",
    howTo: "Votre enfant lit trois étiquettes de la cuisine (lait, riz, huile) et trouve le prix ou la date écrits dessus.",
    kidLine: "Lis trois étiquettes de la cuisine !" },
  { key: "m-lettre", band: "moyens", theme: "lecture", minutes: 15, title: "Un mot pour grand-mère",
    howTo: "Votre enfant écrit trois phrases à un grand-parent ou à un cousin : bonjour, ce qu'il a fait cette semaine, au revoir. Envoyez la photo du mot.",
    kidLine: "Écris un petit mot à ta grand-mère !" },
  { key: "m-eau", band: "moyens", theme: "sciences", minutes: 10, title: "Où va l'eau ?",
    howTo: "Mettez un peu d'eau dans une assiette au soleil le matin. Le soir, regardez ensemble : où est passée l'eau ? Votre enfant explique avec ses mots.",
    kidLine: "Où est partie l'eau de l'assiette ?" },
  { key: "m-ombre", band: "moyens", theme: "sciences", minutes: 10, title: "L'ombre du baobab",
    howTo: "Regardez l'ombre d'un arbre ou d'un poteau le matin, à midi et le soir. Votre enfant dit quand elle est la plus courte.",
    kidLine: "Regarde ton ombre le matin et à midi !" },
  { key: "m-famille-en", band: "moyens", theme: "anglais", minutes: 10, title: "My family",
    howTo: "Votre enfant présente la famille en anglais : « This is my mother. This is my brother. » Il peut le faire avec une photo.",
    kidLine: "Présente ta famille en anglais : « This is my mother » !" },
  { key: "m-cuisine-en", band: "moyens", theme: "anglais", minutes: 5, title: "Trois mots à table",
    howTo: "Au repas, votre enfant nomme trois choses en anglais : rice, fish, water, bread… Il peut vous apprendre à les dire.",
    kidLine: "Dis trois mots du repas en anglais !" },
  { key: "m-instructions", band: "moyens", theme: "logique", minutes: 10, title: "La recette du thé",
    howTo: "Votre enfant écrit dans l'ordre les étapes pour préparer quelque chose de simple (un verre de bissap, se brosser les dents). Suivez-les à la lettre : manque-t-il une étape ?",
    kidLine: "Écris les étapes dans le bon ordre !" },
  { key: "m-devinette", band: "moyens", theme: "logique", minutes: 5, title: "Devine mon nombre",
    howTo: "Pensez à un nombre entre 1 et 50. Votre enfant pose des questions : « plus grand que 25 ? ». Combien de questions faut-il ? Puis on échange.",
    kidLine: "Devine le nombre de ton parent !" },
  { key: "m-aider", band: "moyens", theme: "vivre-ensemble", minutes: 10, title: "Un service rendu",
    howTo: "Votre enfant choisit un service à rendre cette semaine (aider un voisin, porter un sac, arroser). Le soir, il raconte ce qu'il a fait.",
    kidLine: "Rends un service à quelqu'un !" },
  { key: "m-drapeau", band: "moyens", theme: "vivre-ensemble", minutes: 5, title: "Le drapeau du Sénégal",
    howTo: "Votre enfant dessine le drapeau : vert, jaune, rouge et l'étoile verte. Demandez-lui ce que veut dire la devise : Un Peuple, Un But, Une Foi.",
    kidLine: "Dessine le drapeau du Sénégal !" },

  // ── CM1 et CM2 ───────────────────────────────────────────────────────────
  { key: "g-budget", band: "grands", theme: "maths", minutes: 15, title: "Le budget du marché",
    howTo: "Donnez une liste de courses avec les prix et un budget de 2 000 F. Votre enfant calcule ce qu'on peut acheter et ce qui reste.",
    kidLine: "Fais les courses avec 2 000 F !" },
  { key: "g-fractions", band: "grands", theme: "maths", minutes: 10, title: "Partager le gâteau",
    howTo: "Au moment de partager un pain ou un gâteau, votre enfant dit quelle fraction reçoit chacun (un quart, un tiers) et vérifie que tout le monde a la même part.",
    kidLine: "Partage le pain en parts égales !" },
  { key: "g-distance", band: "grands", theme: "maths", minutes: 10, title: "Combien de temps de trajet ?",
    howTo: "Pour un trajet connu (école, marché), votre enfant estime la distance et le temps, puis vérifie avec la montre la prochaine fois.",
    kidLine: "Combien de minutes pour aller à l'école ?" },
  { key: "g-journal", band: "grands", theme: "lecture", minutes: 15, title: "Le journal de la famille",
    howTo: "Votre enfant écrit cinq lignes sur un événement de la semaine (une fête, un match, une visite) avec un titre, puis vous le lit.",
    kidLine: "Écris le journal de ta semaine !" },
  { key: "g-interview", band: "grands", theme: "lecture", minutes: 15, title: "Interview d'un ancien",
    howTo: "Votre enfant prépare trois questions pour un grand-parent (« Comment était l'école avant ? ») et note les réponses.",
    kidLine: "Pose trois questions à un ancien de ta famille !" },
  { key: "g-energie", band: "grands", theme: "sciences", minutes: 10, title: "Économiser l'électricité",
    howTo: "Faites ensemble le tour de la maison : quelles lampes ou appareils restent allumés pour rien ? Votre enfant propose deux gestes pour économiser.",
    kidLine: "Trouve deux façons d'économiser l'électricité !" },
  { key: "g-corps", band: "grands", theme: "sciences", minutes: 10, title: "Le cœur qui bat",
    howTo: "Votre enfant compte les battements de son cœur au poignet pendant 15 secondes, au repos puis après avoir sauté 20 fois. Que remarque-t-il ?",
    kidLine: "Compte les battements de ton cœur !" },
  { key: "g-journee-en", band: "grands", theme: "anglais", minutes: 10, title: "My day",
    howTo: "Votre enfant raconte sa journée en anglais en quatre phrases : « I get up at… I go to school… I play… I go to bed at… ».",
    kidLine: "Raconte ta journée en anglais !" },
  { key: "g-chemin-en", band: "grands", theme: "anglais", minutes: 10, title: "Where is the market?",
    howTo: "Votre enfant vous guide en anglais de la maison à la boutique : « Go straight, turn left, it's on the right ».",
    kidLine: "Guide ta famille en anglais : « turn left » !" },
  { key: "g-algo", band: "grands", theme: "logique", minutes: 15, title: "L'algorithme du rangement",
    howTo: "Votre enfant écrit une méthode pour ranger des livres du plus petit au plus grand, avec « si… alors… » et « répéter ». Testez-la ensemble.",
    kidLine: "Écris une méthode pour ranger les livres !" },
  { key: "g-securite", band: "grands", theme: "logique", minutes: 10, title: "Les secrets du téléphone",
    howTo: "Parlez ensemble des règles en ligne : on ne donne jamais son mot de passe, son adresse ni sa photo à un inconnu. Votre enfant vous explique pourquoi.",
    kidLine: "Explique pourquoi on garde son mot de passe secret !" },
  { key: "g-debat", band: "grands", theme: "vivre-ensemble", minutes: 15, title: "Le petit débat",
    howTo: "Choisissez une question (« Faut-il un jour sans télévision ? »). Votre enfant donne deux raisons pour, deux contre, puis son avis.",
    kidLine: "Donne ton avis avec deux raisons !" },
  { key: "g-quartier", band: "grands", theme: "vivre-ensemble", minutes: 15, title: "Mon quartier propre",
    howTo: "Faites un tour du quartier. Votre enfant note ce qui pourrait être amélioré (déchets, eau, arbres) et propose une action simple.",
    kidLine: "Propose une idée pour ton quartier !" },
];

export function bandForClass(klass: string | null | undefined): FamilyBand {
  if (klass === "CE1" || klass === "CE2") return "moyens";
  if (klass === "CM1" || klass === "CM2") return "grands";
  return "petits";
}

/** Le lundi (UTC) de la semaine de `at`, en `AAAA-MM-JJ` : la clé du défi. */
export function familyWeekKey(at: number): string {
  const day = new Date(at);
  const weekday = (day.getUTCDay() + 6) % 7; // lundi = 0
  const monday = Date.UTC(day.getUTCFullYear(), day.getUTCMonth(), day.getUTCDate() - weekday);
  return new Date(monday).toISOString().slice(0, 10);
}

function hash(text: string): number {
  let h = 2166136261;
  for (let i = 0; i < text.length; i++) {
    h ^= text.charCodeAt(i);
    h = Math.imul(h, 16777619);
  }
  return h >>> 0;
}

/**
 * Le défi de la semaine pour cet enfant. Les thèmes tournent d'une semaine à
 * l'autre (la semaine choisit le thème, l'enfant choisit dans le thème), pour
 * ne pas tomber trois fois de suite sur du calcul.
 */
export function pickFamilyChallenge(
  studentId: string,
  klass: string | null | undefined,
  weekKey: string,
): FamilyChallenge {
  const band = bandForClass(klass);
  const pool = FAMILY_CHALLENGES.filter((c) => c.band === band);
  const themes = Array.from(new Set(pool.map((c) => c.theme)));
  const weekIndex = Math.floor(Date.parse(`${weekKey}T00:00:00Z`) / (7 * 86400000));
  const theme = themes[(weekIndex + (hash(studentId) % themes.length)) % themes.length];
  const inTheme = pool.filter((c) => c.theme === theme);
  return inTheme[hash(`${studentId}:${weekKey}`) % inTheme.length];
}

export function findFamilyChallenge(key: string): FamilyChallenge | null {
  return FAMILY_CHALLENGES.find((c) => c.key === key) ?? null;
}

/** Ce que rapporte un défi famille réussi. */
export const FAMILY_CHALLENGE_CAURIS = 30;
