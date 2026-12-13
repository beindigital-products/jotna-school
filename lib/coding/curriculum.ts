/**
 * LE PROGRAMME DE « CODE AVEC PIO » : LES LEÇONS ET LEURS DÉFIS.
 *
 * LE CONTENU EST DU CODE, comme celui du module Arabe : rien à ensemencer, et
 * une grille fausse se voit en revue. Ce fichier porte le niveau 1 (CI, « Bitou
 * se réveille »). Le programme complet est dans `docs/module-code.md`, §3.
 *
 * `lib/__tests__/codingCurriculum.test.ts` rejoue la solution de chaque défi
 * dans le moteur et recalcule son nombre minimal de cartes : un niveau
 * impossible, ou un `par` faux, casse le test.
 *
 * LES DÉFIS SANS GRILLE (`lib/coding/games.ts`) : ranger des images dans
 * l'ordre (la routine du matin), continuer une frise de couleurs et de notes
 * (les motifs), choisir la bonne image (le « Citoyen du numérique »). L'ATELIER
 * est une grille libre, sans note. L'atelier et la capsule ne bloquent rien :
 * le Gardien ne demande que les leçons.
 */

import type { CinematicId } from "./assets";
import type { Block, Dir, Level, PathTool } from "./engine";
import type { PioConsigneKey } from "./consignes";
import type { TurtleProgram } from "./city";
import type { Bead } from "./games";
import type { CodeLine, Road } from "./station";
import type { Tool } from "./tools";
import type { DeduceChallenge } from "./logic/deduce";
import type { ColorsChallenge } from "./logic/colors";
import type { ValvesChallenge } from "./logic/valves";
import type { ParityChallenge } from "./logic/parity";
import type { CraneChallenge } from "./logic/crane";
import type { HanoiChallenge } from "./logic/hanoi";
import type { BoxesChallenge } from "./logic/boxes";
import type { AutomatonChallenge } from "./logic/automaton";
import type { SortnetChallenge } from "./logic/sortnet";
import type { RhythmChallenge } from "./logic/rhythm";
import type { PlanChallenge } from "./logic/plan";

export type { Tool } from "./tools";

import { LEVEL_1 } from "./levels/n1";
import { LEVEL_2 } from "./levels/n2";
import { LEVEL_3 } from "./levels/n3";
import { LEVEL_4 } from "./levels/n4";
import { LEVEL_5 } from "./levels/n5";
import { LEVEL_6 } from "./levels/n6";
import { weave } from "./levels/strands";
import { BRIDGES, type BridgeInfo } from "./levels/bridges";
import { dailyLesson } from "./generator";

export { LEVEL_1, BRIDGES, type BridgeInfo };

/**
 * - `direct` : chaque flèche touchée fait avancer Bitou tout de suite.
 * - `program` : on pose les cartes, puis on lance.
 */
export type ChallengeMode = "direct" | "program";

export interface GridChallenge {
  kind: "grid";
  level: Level;
  mode: ChallengeMode;
  /** L'énoncé, dit à l'arrivée sur le défi. */
  consigne: PioConsigneKey;
  /** Les cartes proposées à l'enfant. */
  tools: readonly Tool[];
  /**
   * Un programme déjà posé, avec UNE carte fausse (leçon « Oups ! »). La carte
   * fausse est celle où Bitou se cogne : la remplacer suffit à réussir.
   */
  prefill?: readonly Block[];
  /** Le nombre minimal de cartes, sans boucle. */
  par: number;
  /** Une solution, pour l'aide de Pio et pour les tests. */
  solution: readonly Block[];
  /** Les blocs nommés déjà remplis (un bloc que l'enfant appelle sans l'écrire). */
  functions?: Readonly<Record<string, readonly Block[]>>;
  /**
   * Les gestes dont le plus court chemin peut se servir pour vérifier `par`
   * (défaut : les flèches et « ramasse »). Sans objet pour un défi à boucles,
   * où `par` est le compte de la solution.
   */
  pathTools?: readonly PathTool[];
  /**
   * L'atelier : l'enfant pose lui-même boulons, pierres et pile sur la grille
   * (`lib/coding/workshop.ts`), et chaque lancer est une danse, sans note.
   */
  workshop?: true;
  /** L'atelier musical (niveau 2) : chaque pas de Bitou joue une note. */
  music?: true;
  /**
   * D'autres grilles (mêmes dimensions, même départ) que le MÊME programme
   * doit aussi réussir : c'est généraliser (niveau 4, « Un programme pour
   * toutes les forêts »).
   */
  variants?: readonly (readonly string[])[];
}

/** Ranger des images dans l'ordre : chacune est dite quand on la touche. */
export interface OrderChallenge {
  kind: "order";
  /** Un identifiant, pour la clé React et les tests. */
  id: string;
  consigne: PioConsigneKey;
  /** Le bravo de Pio quand tout est rangé (défaut : le matin de Bitou). */
  bravo?: PioConsigneKey;
  /** Les images DANS LE BON ORDRE ; l'écran les mélange. */
  items: readonly { id: string; image?: string; label?: string; voice: PioConsigneKey }[];
  /**
   * Des groupes d'images dont l'ordre entre elles est libre : rien, dans la
   * vie, ne dit laquelle vient d'abord (recharger sa pile, se laver). Chaque
   * ordre de ces images est accepté ; le reste de la suite est imposé.
   */
  swappable?: readonly (readonly string[])[];
}

/** Continuer une frise : les perles manquent à la fin. */
export interface PatternChallenge {
  kind: "pattern";
  id: string;
  consigne: PioConsigneKey;
  /** La frise montrée ; `null` : une perle à trouver. */
  sequence: readonly (Bead | null)[];
  /** Les perles proposées. */
  options: readonly Bead[];
  /** Les perles attendues, dans l'ordre des trous. */
  answer: readonly Bead[];
}

/**
 * Choisir la bonne réponse : une image (la capsule « Citoyen du numérique »)
 * ou un nombre écrit (compter les flèches d'un programme montré).
 */
export interface QuizChallenge {
  kind: "quiz";
  id: string;
  consigne: PioConsigneKey;
  /** Chaque choix a une image OU un mot écrit, et sa phrase dite. */
  choices: readonly { id: string; image?: string; label?: string; voice: PioConsigneKey }[];
  /** Un programme à lire, montré au-dessus des choix. */
  program?: readonly Block[];
  /** Un tableau à deux entrées à lire (le fil « Données », CE2). */
  table?: { columns: readonly string[]; rows: readonly { thing: Thing; cells: readonly (string | number)[] }[] };
  /** La bonne réponse, ou les bonnes (une question avec « OU »). */
  answer: string | readonly string[];
  /** Ce que Pio dit d'un bon choix, puis d'un autre. */
  right: PioConsigneKey;
  wrong: PioConsigneKey;
}

/**
 * Les dessins secrets (niveau 2) : colorier une grille d'après un code.
 * - `symbols` : un point dans chaque case à colorier ;
 * - `rows` : chaque ligne dit combien de cases colorier, puis laisser ;
 * - `copy` : refaire le dessin de Pio, montré en petit.
 */
export interface PixelChallenge {
  kind: "pixel";
  id: string;
  consigne: PioConsigneKey;
  /** `binary` (niveau 5) : chaque ligne s'écrit en 0 et en 1. */
  mode: "symbols" | "rows" | "copy" | "binary";
  /** Le dessin attendu : `#` une case coloriée, `.` une case laissée. */
  target: readonly string[];
}

/**
 * Où va-t-il arriver ? (niveau 3) : lire un programme, toucher la case
 * d'arrivée, puis regarder Bitou le jouer.
 */
export interface PredictChallenge {
  kind: "predict";
  id: string;
  consigne: PioConsigneKey;
  /** La grille : `B` le départ, `S` les cases fermées ; pas de pile. */
  rows: readonly string[];
  heading?: Dir;
  program: readonly Block[];
}

/** Ce qu'un personnage fait quand on le touche (niveau 3, les événements). */
export type Reaction = "jump" | "dive" | "spin" | "sing";

/**
 * Quand je touche… (niveau 3) : donner à chaque personnage sa réaction.
 * `goal` absent : la scène libre du projet, rien n'est noté.
 */
export interface EventChallenge {
  kind: "event";
  id: string;
  consigne: PioConsigneKey;
  actors: readonly { id: string; image: string; name: string; voice: PioConsigneKey }[];
  reactions: readonly Reaction[];
  goal?: Readonly<Record<string, Reaction>>;
}

/**
 * Chacun son programme (niveau 3) : deux personnages sur la même grille,
 * chacun avec son programme. Les deux jouent ensemble quand on lance.
 */
export interface DuoChallenge {
  kind: "duo";
  id: string;
  consigne: PioConsigneKey;
  /** Les cases fermées (`S`) ; ni départ ni pile ici. */
  rows: readonly string[];
  maxBlocks: number;
  tools: readonly Tool[];
  actors: readonly {
    id: string;
    name: string;
    /** L'image du personnage ; `null` : Bitou. */
    image: string | null;
    /** Ce qu'il doit atteindre, dessiné sur sa case. */
    goalImage: string;
    goalName: string;
    start: { row: number; col: number };
    goal: { row: number; col: number };
    heading: Dir;
    solution: readonly Block[];
  }[];
}

/**
 * Mon premier jeu (niveau 4) : écrire les règles (« quand un boulon touche
 * Bitou, il disparaît, et on entend un son »), puis jouer à les attraper.
 */
export interface CatchChallenge {
  kind: "catch";
  id: string;
  consigne: PioConsigneKey;
  /** Combien de boulons attraper pour gagner. */
  target: number;
  /**
   * Le jeu à score (niveau 5) : les règles parlent d'une variable (« score
   * + 1 », « si le score vaut 5, on gagne ») au lieu de disparaître et sonner.
   */
  score?: true;
  /** Le projet : toutes les règles sont permises, on joue puis on finit. */
  free?: true;
}

/** La tortue dessine (niveau 5) : refaire le dessin de Pio avec avance et tourne. */
export interface TurtleChallenge {
  kind: "turtle";
  id: string;
  consigne: PioConsigneKey;
  /** Le programme qui dessine le modèle. */
  target: TurtleProgram;
  /** Les longueurs et les angles proposés sur les cartes. */
  lengths: readonly number[];
  angles: readonly number[];
  maxCards: number;
  /**
   * Niveau 6 : un seul bloc à réglage, « polygone », remplace les cartes.
   * L'enfant choisit le nombre de côtés ; l'angle (360 / côtés) se calcule seul.
   */
  polygon?: true;
}

/** Devine le nombre (niveau 6) : de 1 à `max`, plus grand ou plus petit, en coupant en deux. */
export interface GuessChallenge {
  kind: "guess";
  id: string;
  consigne: PioConsigneKey;
  secret: number;
  max: number;
}

/** Le plus court chemin (niveau 6) : relier deux villages par les routes, au plus court. */
export interface NetworkChallenge {
  kind: "network";
  id: string;
  consigne: PioConsigneKey;
  /** Les villages, placés en pourcentage de la carte. */
  nodes: readonly { id: string; x: number; y: number; name: string }[];
  roads: readonly Road[];
  from: string;
  to: string;
}

/** Les listes (niveau 6) : remettre l'inventaire de la fusée comme la liste de Pio. */
export interface ListChallenge {
  kind: "list";
  id: string;
  consigne: PioConsigneKey;
  /** Les objets qu'on peut ajouter, chacun avec son image du catalogue et sa voix. */
  items: readonly { id: string; image: string; name: string; voice: PioConsigneKey }[];
  start: readonly string[];
  target: readonly string[];
  /** Le plus petit nombre d'opérations : en faire autant, c'est trois étoiles. */
  bestOps: number;
}

/** Apprendre à une machine (niveau 6) : étiqueter les exemples, puis la laisser ranger seule. */
export interface TrainChallenge {
  kind: "train";
  id: string;
  consigne: PioConsigneKey;
  labels: readonly { id: string; name: string; voice: PioConsigneKey }[];
  /** Les photos que l'enfant étiquette ; `label` est la bonne étiquette. */
  training: readonly { id: string; image: string; features: readonly number[]; label: string; voice: PioConsigneKey }[];
  /** Les photos nouvelles, que la machine range toute seule. */
  tests: readonly { id: string; image: string; features: readonly number[]; label: string; voice: PioConsigneKey }[];
  /** L'aide de Pio (défaut : « est-ce vraiment un chat ? »). */
  help?: PioConsigneKey;
}

/**
 * Des blocs au texte (niveau 6) :
 * - `edit` : un programme écrit est déjà là, on change ses nombres et ses mots ;
 * - `compose` : on écrit ligne par ligne avec un clavier de mots (`palette`).
 */
export interface CodeTextChallenge {
  kind: "code";
  id: string;
  consigne: PioConsigneKey;
  mode: "edit" | "compose";
  rows: readonly string[];
  heading?: Dir;
  start?: readonly CodeLine[];
  solution: readonly CodeLine[];
  maxLines: number;
  palette: readonly CodeLine[];
}

/** Le plan de la ville (niveau 5) : aller aux adresses (x, y), une à une. */
export interface CoordChallenge {
  kind: "coords";
  id: string;
  consigne: PioConsigneKey;
  size: number;
  /** Les adresses dans l'ordre, chacune dite à voix haute. */
  targets: readonly { x: number; y: number; voice: PioConsigneKey }[];
}

/** Le langage des 0 et des 1 (niveau 5) : retourner les cartes à points pour montrer un nombre. */
export interface BinaryChallenge {
  kind: "binary";
  id: string;
  consigne: PioConsigneKey;
  target: number;
}

/** Ranger les sacs (niveau 5) : du plus léger au plus lourd, avec une balance à deux plateaux. */
export interface SortChallenge {
  kind: "sort";
  id: string;
  consigne: PioConsigneKey;
  /** Le poids caché de chaque sac, dans l'ordre où ils sont posés. */
  weights: readonly number[];
}

/**
 * UNE CHOSE MONTRÉE SUR UNE TUILE DES NOUVEAUX FILS : son image (le catalogue
 * `/objets/`, obligatoire en CI) ou un émoji (dès le CP), son nom écrit, et sa
 * phrase dite au toucher.
 */
export interface Thing {
  id: string;
  name: string;
  image?: string;
  emoji?: string;
  voice: PioConsigneKey;
}

/**
 * Ranger dans des paniers (les fils « Machines » et « IA ») : une chose à la
 * fois, l'enfant touche le panier où elle va. `examples` : des choses déjà
 * rangées par la machine ; l'enfant trouve sa règle et range le reste comme
 * elle (apprendre par des exemples).
 */
export interface ClassifyChallenge {
  kind: "classify";
  id: string;
  consigne: PioConsigneKey;
  bins: readonly Thing[];
  /** Chaque chose et son panier, dans l'ordre où elles arrivent. */
  items: readonly (Thing & { bin: string })[];
  examples?: readonly string[];
  /** Le bravo de la fin, puis l'aide. */
  bravo: PioConsigneKey;
  help: PioConsigneKey;
}

/**
 * Compter et faire un graphique (le fil « Données »).
 * - `collect` : toucher chaque chose de la scène, elle monte dans sa colonne ;
 * - `bars` : lire la liste des votes et monter chaque barre au bon nombre.
 * Puis une question sur le graphique : toucher la bonne colonne.
 */
export interface TallyChallenge {
  kind: "tally";
  id: string;
  consigne: PioConsigneKey;
  mode: "collect" | "bars";
  categories: readonly Thing[];
  /** Ce qu'on voit, dans l'ordre de la scène : l'identifiant de sa colonne. */
  items: readonly string[];
  question: { consigne: PioConsigneKey; answer: string; right: PioConsigneKey; wrong: PioConsigneKey };
  help: PioConsigneKey;
}

/**
 * Le message secret (le fil « Machines », CM2) : un mot chiffré par le code
 * de César. Chaque lettre a avancé de `shift` dans l'alphabet ; l'enfant
 * retrouve le mot lettre par lettre, la roue des deux alphabets sous les yeux.
 */
export interface CipherChallenge {
  kind: "cipher";
  id: string;
  consigne: PioConsigneKey;
  /** Le mot en clair, en majuscules sans accent. */
  plain: string;
  shift: number;
  bravo: PioConsigneKey;
}

/** Les jeux de logique (étape 4) : un fichier par jeu, dans `lib/coding/logic/`. */
export type LogicChallenge =
  | DeduceChallenge
  | ColorsChallenge
  | ValvesChallenge
  | ParityChallenge
  | CraneChallenge
  | HanoiChallenge
  | BoxesChallenge
  | AutomatonChallenge
  | SortnetChallenge
  | RhythmChallenge
  | PlanChallenge;

export type Challenge =
  | LogicChallenge
  | CipherChallenge
  | ClassifyChallenge
  | TallyChallenge
  | GuessChallenge
  | NetworkChallenge
  | ListChallenge
  | TrainChallenge
  | CodeTextChallenge
  | BinaryChallenge
  | CatchChallenge
  | CoordChallenge
  | SortChallenge
  | TurtleChallenge
  | DuoChallenge
  | GridChallenge
  | OrderChallenge
  | PatternChallenge
  | QuizChallenge
  | PixelChallenge
  | PredictChallenge
  | EventChallenge;

/** L'identifiant d'un défi, quel que soit son genre. */
export const challengeId = (challenge: Challenge) =>
  challenge.kind === "grid" ? challenge.level.id : challenge.id;

export interface Lesson {
  id: string;
  /** Le numéro affiché sur le chemin, ou `null` pour le Gardien. */
  number: number | null;
  title: string;
  /**
   * - `lesson` : une leçon, qui rapporte un boulon ;
   * - `guardian` : le défi de fin de niveau, qui fait réparer Bitou ;
   * - `workshop` : l'atelier libre, sans note ;
   * - `citizen` : la capsule « Citoyen du numérique » ;
   * - `bridge` : une étape de passerelle, pour un élève placé plus haut (§4) ;
   * - `daily` : le défi du jour, fabriqué par `lib/coding/generator.ts` ;
   * - `strand` : une étape d'un fil (données, machines, IA) ou de l'année (algorithmes,
   *   lire et corriger, citoyen, créer), en plus du chemin.
   * L'atelier, la capsule, la passerelle et le défi du jour ne rapportent pas de boulon.
   */
  kind: "lesson" | "guardian" | "workshop" | "citizen" | "bridge" | "daily" | "strand";
  /** Une étape `strand` : le fil qu'elle travaille. */
  strand?: Strand;
  /**
   * Une étape de passerelle : le pays dont elle reprend les défis (décor,
   * étoiles). Le défi du jour : le pays dont il est fait.
   */
  from?: number;
  /** L'histoire dite avant le premier défi. */
  story: PioConsigneKey | null;
  challenges: readonly Challenge[];
  /** Pas encore jouable : l'étape se passe sans se jouer. */
  soon?: boolean;
}

/**
 * LES NOUVEAUX FILS (programme CI–CM2, étape 2) : des étapes en plus sur le
 * chemin, comme la capsule « Citoyen ». Elles ne bloquent rien, donnent une
 * pile la première fois, jamais de boulon.
 */
/**
 * Les fils du programme. `donnees`, `machines` et `ia` sont les fils de
 * l'étape 2 ; `algo`, `lecture`, `citoyen` et `creer` sont les étapes de
 * l'année (étape 3, `lib/coding/levels/annee/`).
 */
export type Strand = "donnees" | "machines" | "ia" | "algo" | "lecture" | "citoyen" | "creer" | "logique";

export const STRAND_LABELS: Record<Strand, string> = {
  donnees: "Les données",
  machines: "Les machines",
  ia: "L'IA",
  algo: "Algorithmes",
  lecture: "Lire et corriger",
  citoyen: "Citoyen du numérique",
  creer: "Créer",
  logique: "Logique",
};

/** Le nom d'une étape, devant le numéro du défi : « Leçon 3 », « Le Gardien »… */
export function lessonLabel(lesson: Lesson): string {
  if (lesson.kind === "bridge") return `Passerelle ${lesson.number ?? ""}`.trim();
  if (lesson.kind === "daily") return "Aujourd'hui";
  if (lesson.number) return `Leçon ${lesson.number}`;
  switch (lesson.kind) {
    case "guardian":
      return "Le Gardien";
    case "workshop":
      return "L'atelier";
    case "citizen":
      return "Citoyen du numérique";
    case "strand":
      return STRAND_LABELS[lesson.strand ?? "donnees"];
    default:
      return "Leçon";
  }
}

/** Un pays de Bitou : un niveau, une classe, huit leçons, un Gardien. */
export interface LevelInfo {
  /** 1 à 6. */
  number: number;
  title: string;
  /** Le pays, sur la carte : « Le camp », « Le marché »… */
  place: string;
  grade: "CI" | "CP" | "CE1" | "CE2" | "CM1" | "CM2";
  /** La cinématique qui répare Bitou quand son Gardien est battu. */
  repair: CinematicId;
  lessons: readonly Lesson[];
}

/** Les six pays du voyage, écrits ou non : la carte les montre tous. */
export const COUNTRIES: readonly Pick<LevelInfo, "number" | "title" | "place" | "grade">[] = [
  { number: 1, title: "Bitou se réveille", place: "Le camp", grade: "CI" },
  { number: 2, title: "Le marché de Bitou", place: "Le marché", grade: "CP" },
  { number: 3, title: "Le fleuve", place: "Le fleuve", grade: "CE1" },
  { number: 4, title: "La forêt des baobabs", place: "La forêt", grade: "CE2" },
  { number: 5, title: "La ville", place: "La ville", grade: "CM1" },
  { number: 6, title: "La station des étoiles", place: "La station", grade: "CM2" },
];

export const LEVELS: readonly LevelInfo[] = [
  { number: 1, title: "Bitou se réveille", place: "Le camp", grade: "CI", repair: "debout", lessons: weave(LEVEL_1, 1) },
  { number: 2, title: "Le marché de Bitou", place: "Le marché", grade: "CP", repair: "bras", lessons: weave(LEVEL_2, 2) },
  { number: 3, title: "Le fleuve", place: "Le fleuve", grade: "CE1", repair: "bosse", lessons: weave(LEVEL_3, 3) },
  { number: 4, title: "La forêt des baobabs", place: "La forêt", grade: "CE2", repair: "couleurs", lessons: weave(LEVEL_4, 4) },
  { number: 5, title: "La ville", place: "La ville", grade: "CM1", repair: "decollage", lessons: weave(LEVEL_5, 5) },
  { number: 6, title: "La station des étoiles", place: "La station", grade: "CM2", repair: "coeur", lessons: weave(LEVEL_6, 6) },
];

/** Toutes les étapes : celles des pays dans l'ordre du voyage, puis celles des passerelles. */
export const ALL_LESSONS: readonly Lesson[] = [
  ...LEVELS.flatMap((level) => level.lessons),
  ...BRIDGES.flatMap((bridge) => bridge.lessons),
];

/** La passerelle d'une étape, ou `null` pour une étape d'un pays. */
export function bridgeOf(lessonId: string): BridgeInfo | null {
  return BRIDGES.find((bridge) => bridge.lessons.some((lesson) => lesson.id === lessonId)) ?? null;
}

/**
 * Le pays dont une étape prend le décor et la règle des étoiles : son pays,
 * ou pour une passerelle le pays dont viennent ses défis.
 */
export function lessonCountry(lessonId: string): number {
  return levelOf(lessonId)?.number ?? findLesson(lessonId)?.from ?? 1;
}

/** La leçon de cet identifiant, ou `null`. Le défi du jour se refabrique depuis son identifiant. */
export function findLesson(id: string): Lesson | null {
  return ALL_LESSONS.find((lesson) => lesson.id === id) ?? dailyLesson(id);
}

/** Le pays d'une leçon. */
export function levelOf(lessonId: string): LevelInfo | null {
  return LEVELS.find((level) => level.lessons.some((lesson) => lesson.id === lessonId)) ?? null;
}

/** Le pays de ce numéro, ou `null`. */
export function levelByNumber(number: number): LevelInfo | null {
  return LEVELS.find((level) => level.number === number) ?? null;
}

/** Les leçons d'un pays qui donnent un boulon : jouables, hors Gardien. */
export function boltLessons(level: LevelInfo): readonly Lesson[] {
  return level.lessons.filter((lesson) => lesson.kind === "lesson" && !lesson.soon);
}

/** Le Gardien d'un pays. */
export function guardianOf(level: LevelInfo): Lesson {
  const guardian = level.lessons.find((lesson) => lesson.kind === "guardian");
  if (!guardian) throw new Error(`Niveau ${level.number} : pas de Gardien`);
  return guardian;
}

/** Les leçons à boulon du niveau 1 (le compte historique de la maquette). */
export const BOLT_LESSONS: readonly Lesson[] = boltLessons(LEVELS[0]);
