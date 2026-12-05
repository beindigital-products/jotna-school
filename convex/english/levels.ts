/**
 * LE NIVEAU D'ANGLAIS D'UN ENFANT : par sa classe, ou choisi par un adulte.
 *
 * LA DEMANDE (propriétaire, 4 décembre 2026) : « en plus des classes, il
 * faudrait qu'on puisse choisir par niveau ». Un parent qui prend
 * l'abonnement pour un enfant qui parle déjà un peu anglais doit pouvoir le
 * placer plus haut que sa classe ; un CM2 qui n'a jamais fait d'anglais doit
 * pouvoir commencer au début.
 *
 * TROIS NIVEAUX, UN PAR ÉTAPE DU PROGRAMME SÉNÉGALAIS :
 *   - « decouverte » : l'étape 1 (le contenu du CI-CP), en Gambie ;
 *   - « debrouille » : l'étape 2 (le contenu du CE1-CE2), au Ghana ;
 *   - « parle » : l'étape 3 (le contenu du CM1-CM2), au Nigeria puis à Londres.
 *
 * LE NIVEAU EST UN POINT DE DÉPART, JAMAIS UN PLAFOND. Il ouvre le chemin
 * jusqu'au début de son étape ; tout ce qui précède reste ouvert, l'enfant
 * redescend s'il le veut, et il continue au-delà dès qu'il finit son étape
 * (`progressRules.isLessonUnlocked`). Choisir un niveau ne valide aucune
 * leçon : rien n'est donné, tout reste à gagner.
 *
 * QUI CHOISIT. Le parent (le lien `studentGuardians`), le maître de la classe
 * de l'enfant, le directeur de son école, l'admin. JAMAIS L'ÉLÈVE : un enfant
 * qui se placerait trop haut se mettrait devant des phrases qu'il ne comprend
 * pas, et le module veut justement qu'il ne se sente jamais dépassé. À la
 * différence du module arabe, le parent a ce droit : c'est lui qui paie
 * l'abonnement familial, et l'anglais n'engage aucun choix religieux.
 *
 * FONCTIONS PURES : la garde du serveur (`level.ts`) lit les liens en base
 * puis demande ici la réponse.
 */

export const ENGLISH_LEVELS = ["decouverte", "debrouille", "parle"] as const;
export type EnglishLevel = (typeof ENGLISH_LEVELS)[number];

export type Stage = 1 | 2 | 3;

export interface LevelInfo {
  level: EnglishLevel;
  stage: Stage;
  /** Ce qu'un parent lit sur le bouton. */
  title: string;
  /** Une phrase pour l'aider à choisir. */
  hint: string;
  /** Les classes dont le programme officiel correspond. */
  classes: string;
  /** Le pays du voyage de Pio. */
  country: string;
}

export const LEVEL_INFO: Readonly<Record<EnglishLevel, LevelInfo>> = {
  decouverte: {
    level: "decouverte",
    stage: 1,
    title: "Je découvre l'anglais",
    hint: "Aucun mot d'anglais, ou à peine : on commence par bonjour et l'alphabet.",
    classes: "programme du CI et du CP",
    country: "The Gambia",
  },
  debrouille: {
    level: "debrouille",
    stage: 2,
    title: "Je me débrouille",
    hint: "Sait saluer, compter un peu, dire quelques mots : on apprend à épeler et à parler de soi.",
    classes: "programme du CE1 et du CE2",
    country: "Ghana",
  },
  parle: {
    level: "parle",
    stage: 3,
    title: "Je parle déjà",
    hint: "Comprend des phrases simples et répond : on parle plus longtemps, on dit l'heure, on raconte sa journée.",
    classes: "programme du CM1 et du CM2",
    country: "Nigeria",
  },
};

export function stageOfLevel(level: EnglishLevel): Stage {
  return LEVEL_INFO[level].stage;
}

export function isEnglishLevel(value: unknown): value is EnglishLevel {
  return typeof value === "string" && (ENGLISH_LEVELS as readonly string[]).includes(value);
}

/** Le niveau que donne la classe, sans choix d'un adulte. */
export function levelForClass(klass: string | null | undefined): EnglishLevel {
  if (klass === "CE1" || klass === "CE2") return "debrouille";
  if (klass === "CM1" || klass === "CM2") return "parle";
  // Au-delà du CM2 (collège, lycée), l'élève commence au plus haut niveau du module.
  if (klass && !["CI", "CP"].includes(klass)) return "parle";
  return "decouverte";
}

/** Le niveau qui s'applique : celui qu'un adulte a choisi, sinon celui de la classe. */
export function effectiveLevel(args: {
  chosen: EnglishLevel | null;
  klass: string | null | undefined;
}): EnglishLevel {
  return args.chosen ?? levelForClass(args.klass);
}

/** Cet adulte peut-il choisir le niveau de cet enfant ? (voir l'en-tête) */
export function mayChooseLevel(args: {
  role: string;
  isGuardian: boolean;
  teachesStudent: boolean;
  directsSchool: boolean;
}): boolean {
  switch (args.role) {
    case "admin":
      return true;
    case "parent":
      return args.isGuardian;
    case "professeur":
      return args.teachesStudent || args.isGuardian;
    case "directeur":
      return args.directsSchool || args.teachesStudent || args.isGuardian;
    default:
      return false;
  }
}
