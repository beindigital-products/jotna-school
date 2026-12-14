/**
 * LES SIX NIVEAUX DE ROBOTIQUE : un parcours qui ne dépend pas de la classe.
 *
 * Demande du propriétaire (13 décembre 2026) : un enfant de CM2 qui découvre la
 * robotique doit pouvoir commencer au niveau 1. Le niveau est donc choisi par
 * l'adulte qui gère le compte (le parent, ou l'école et le professeur), pas
 * déduit de la classe. Sans choix, tout le monde commence au niveau 1.
 *
 * Un niveau = un chantier (`missions.ts`, `CHANTIERS`) : trois étapes de sept
 * missions. La classe ne fait que conseiller (`advisedFrom`). Ces textes sont
 * montrés tels quels aux adultes pour choisir (`components/robotics/level-programme.tsx`).
 */

import { pathOfChantier, type ChantierId } from "./missions";
import { levelDone } from "./score";

export type LevelNumber = 1 | 2 | 3 | 4 | 5 | 6;

export interface RoboticsLevel {
  number: LevelNumber;
  chantier: ChantierId;
  title: string;
  /** Le robot virtuel du niveau, en une phrase. */
  robot: string;
  /** L'histoire, en une phrase. */
  story: string;
  /** À qui le niveau convient : la classe conseillée, et ce qu'il faut savoir avant. */
  advisedFrom: string;
  prerequisite: string;
  /** Ce que l'enfant apprend, en phrases courtes pour un parent. */
  learns: readonly string[];
  etapes: readonly { title: string; summary: string }[];
  /** Les robots de classe avec lesquels refaire les missions en vrai. */
  realRobots: string;
  /** Les missions sont-elles jouables aujourd'hui ? Les autres niveaux sont décrits, pas encore construits. */
  available: boolean;
}

export const LEVELS: readonly RoboticsLevel[] = [
  {
    number: 1,
    chantier: "ci",
    title: "Le jardin de Mame",
    robot: "Un petit rover à roues : une case par pas, dans la direction de la flèche.",
    story: "Mame a besoin d'aide au jardin : cueillir les mangues, planter, arroser.",
    advisedFrom: "Conseillé dès le CI (6 ans), et pour tout enfant qui découvre la robotique, quelle que soit sa classe.",
    prerequisite: "Rien. Pas besoin de savoir lire : Pio dit chaque consigne.",
    learns: [
      "Un robot obéit à des ordres précis, un par un.",
      "Préparer tout un chemin avant de partir, avec des cartes-flèches.",
      "Trouver la carte fausse et la changer.",
      "Un robot a des pièces : roues, pile, pince. Sans pile, il ne bouge pas.",
      "Porter, déposer, planter, arroser, allumer une lampe.",
    ],
    etapes: [
      { title: "Le rover se réveille", summary: "Une flèche, un pas ; les pièces du robot ; contourner les pierres ; corriger une erreur." },
      { title: "Porter et déposer", summary: "La pince ; prendre puis déposer ; chercher le chemin le plus court." },
      { title: "Le jardin grandit", summary: "Planter, arroser, allumer la lampe du soir ; jouer soi-même au robot ; créer librement." },
    ],
    realRobots: "Bee-Bot, Blue-Bot, ou sans robot : un enfant joue le robot sur un quadrillage au sol.",
    available: true,
  },
  {
    number: 2,
    chantier: "cp",
    title: "Le porteur du marché",
    robot: "Un chariot à six roues qui a un avant : il avance, et tourne sur place d'un quart de tour.",
    story: "Le chariot livre les commerçants à travers les allées du marché Sandaga.",
    advisedFrom: "Conseillé s'il a fait le niveau 1 (souvent en CP, 6-7 ans).",
    prerequisite: "Savoir préparer un chemin de quelques flèches (niveau 1).",
    learns: [
      "Commander un robot qui a un avant : « avance », « tourne à gauche », « tourne à droite ».",
      "Lire le programme d'un ami et prévoir où le robot arrive.",
      "La carte « répète » : dire une fois ce qui se fait plusieurs fois.",
      "Un capteur : le robot s'arrête tout seul devant un obstacle, quelle que soit la distance.",
      "Le circuit simple : sans pile, la lampe ne s'allume pas.",
      "Choisir la bonne pièce pour le bon travail, et réparer un programme.",
    ],
    etapes: [
      { title: "Les courses de Sandaga", summary: "Avancer et tourner, lire un programme, la carte « répète », une erreur à trouver, le plus court." },
      { title: "Le robot s'arrête tout seul", summary: "Le capteur d'obstacle, avancer jusqu'au mur, prévoir ce qu'il sent, la pile et la lampe, le marché de nuit." },
      { title: "Le bon robot pour le bon travail", summary: "Pince ou lampe, robot ou personne, réparer une livraison, porter deux mangues, un robot pour ma famille." },
    ],
    realRobots: "Bee-Bot ou Blue-Bot (avancer, tourner, répéter), un mBot ou un Thymio pour le capteur, ou sans robot.",
    available: true,
  },
  {
    number: 3,
    chantier: "ce1",
    title: "La pirogue-robot de Joal",
    robot: "Une pirogue autonome qui rapporte les filets. Elle a un avant : elle avance et tourne sur place.",
    story: "Les pêcheurs de Joal confient leurs filets à la pirogue-robot.",
    advisedFrom: "Conseillé dès le CE1 (7-8 ans), ou après le niveau 2.",
    prerequisite: "Connaître la carte « répète » (niveau 2).",
    learns: [
      "Se mettre à la place du robot : sa gauche n'est pas toujours la mienne.",
      "Prévoir où le robot arrivera avant de lancer.",
      "Les règles « quand… alors » : quand on touche le bouton, démarre ; quand la nuit tombe, allume.",
      "Deux règles en même temps : celle du haut gagne.",
      "Le levier, les matériaux conducteurs ou isolants, l'interrupteur.",
      "Inventer son robot, le tester, dire ce qui marche.",
    ],
    etapes: [
      { title: "La pirogue a un avant", summary: "Avancer et tourner, prévoir l'arrivée, programmes de 10 cartes." },
      { title: "Quand… alors", summary: "Réagir au bouton, à un obstacle, à la nuit, au vert ; deux règles qui se gênent." },
      { title: "Le levier et le circuit", summary: "Le levier soulève le filet, conducteur ou isolant, l'interrupteur, tester son idée." },
    ],
    realRobots: "Blue-Bot, Thymio, micro:bit avec une voiture, ou sans robot.",
    available: true,
  },
  {
    number: 4,
    chantier: "ce2",
    title: "L'arroseur des Niayes",
    robot: "Un robot arroseur à trois emplacements qui suit les rangées d'oignons.",
    story: "Dans les champs des Niayes, l'arroseur doit donner de l'eau à chaque rangée.",
    advisedFrom: "Conseillé dès le CE2 (8-9 ans), ou après le niveau 3.",
    prerequisite: "Connaître les règles « quand… alors » (niveau 3).",
    learns: [
      "Les trois verbes du robot : sentir, décider, agir.",
      "« Si… alors » et « répète jusqu'à » dans un programme.",
      "Lire la couleur du sol et suivre un chemin coloré.",
      "La chaîne d'énergie : soleil, batterie, moteur, courroie ; le triangle qui tient.",
      "Travailler en équipe avec des contraintes, tenir un carnet de bord.",
    ],
    etapes: [
      { title: "Sentir, décider, agir", summary: "Si… alors, répète jusqu'à, le capteur de couleur, suivre un chemin." },
      { title: "Le soleil fait rouler", summary: "Panneau solaire et batterie, le moteur, poulie et courroie, le triangle." },
      { title: "Le concours du village", summary: "Le règlement, le carnet de bord, robots et métiers au Sénégal, un programme pour trois champs." },
    ],
    realRobots: "Thymio, mBot, micro:bit, LEGO, ou sans robot.",
    available: true,
  },
  {
    number: 5,
    chantier: "cm1",
    title: "Le robot pompier",
    robot: "Un robot pompier à engrenages, avec un capteur de distance.",
    story: "En ville, le robot pompier doit approcher du feu sans danger.",
    advisedFrom: "Conseillé dès le CM1 (9-10 ans), ou après le niveau 4.",
    prerequisite: "Connaître « si… alors » et les capteurs (niveau 4).",
    learns: [
      "Mesurer une distance et choisir un seuil.",
      "« Si… sinon », compter avec une variable.",
      "Créer ses propres blocs (les fonctions).",
      "Les engrenages : aller vite ou pousser fort ; la chaîne d'énergie.",
      "La démarche de l'ingénieur : besoin, contraintes, essais, améliorations.",
    ],
    etapes: [
      { title: "Mesurer la distance", summary: "Le capteur et son seuil, si… sinon, un compteur, comparer deux programmes." },
      { title: "Vite ou fort ?", summary: "Engrenages, monter la rampe ou traverser la rue, la boîte de vitesses, énergies du Sénégal." },
      { title: "La démarche de l'ingénieur", summary: "De l'algorithme en mots aux cartes, « mon bloc », tester et améliorer, le grand feu." },
    ],
    realRobots: "Thymio, mBot, micro:bit, LEGO Education, ou sans robot.",
    available: true,
  },
  {
    number: 6,
    chantier: "cm2",
    title: "Mission recyclage",
    robot: "Un robot autonome qui suit une ligne et trie les déchets.",
    story: "Le quartier veut trier ses déchets : le robot apprend à reconnaître chacun.",
    advisedFrom: "Conseillé en CM2 (10-11 ans), après le niveau 5.",
    prerequisite: "Connaître les variables et les fonctions (niveau 5).",
    learns: [
      "Faire travailler deux capteurs ensemble et les régler.",
      "Suivre une ligne en douceur : le robot corrige sans cesse sa route.",
      "Les mécanismes qui changent un mouvement : bielle, came, crémaillère.",
      "Passer des blocs à quelques lignes de texte.",
      "Un robot qui apprend avec des exemples, et pourquoi il peut se tromper.",
    ],
    etapes: [
      { title: "Le robot autonome", summary: "Deux capteurs, calibrer un seuil, suivre une ligne, éviter un obstacle." },
      { title: "Mécanismes", summary: "Bielle, came et crémaillère, solide ou fragile, du bloc au texte." },
      { title: "Un robot qui apprend", summary: "Apprendre au trieur, les mauvais exemples, le chef-d'œuvre présenté à la classe." },
    ],
    realRobots: "mBot, micro:bit, LEGO Education, Thymio, ou sans robot.",
    available: false,
  },
];

export const DEFAULT_LEVEL: LevelNumber = 1;

export function isLevelNumber(n: unknown): n is LevelNumber {
  return typeof n === "number" && Number.isInteger(n) && n >= 1 && n <= LEVELS.length;
}

export function levelByNumber(n: number): RoboticsLevel | undefined {
  return LEVELS.find((level) => level.number === n);
}

export function levelOfChantier(chantier: ChantierId): RoboticsLevel {
  const level = LEVELS.find((l) => l.chantier === chantier);
  if (!level) throw new Error(`Chantier sans niveau : ${chantier}`);
  return level;
}

/** Le niveau que la classe conseille, pour un enfant qui a déjà fait les niveaux d'avant. */
export function advisedLevelForClass(className: string | null | undefined): LevelNumber {
  const order = ["CI", "CP", "CE1", "CE2", "CM1", "CM2"];
  const i = className ? order.indexOf(className) : -1;
  return (i >= 0 ? i + 1 : DEFAULT_LEVEL) as LevelNumber;
}

/**
 * QUI RÈGLE LE NIVEAU. L'enfant inscrit dans une école : l'école (son directeur,
 * le professeur de l'enfant) ; le parent voit le niveau sans le changer. L'enfant
 * sans école : sa famille (parent ou tuteur rattaché). L'admin peut toujours.
 */
export type LevelManager = "ecole" | "famille";

export function mayChooseLevel(input: {
  role: "admin" | "parent" | "student" | "professeur" | "directeur";
  manager: LevelManager;
  isGuardian: boolean;
  staffOfSchool: boolean;
  teachesStudent: boolean;
}): boolean {
  if (input.role === "admin") return true;
  if (input.manager === "ecole") {
    return (input.role === "directeur" && input.staffOfSchool) || (input.role === "professeur" && input.teachesStudent);
  }
  return (input.role === "parent" || input.role === "professeur") && input.isGuardian;
}

// ── Le niveau qui monte tout seul ───────────────────────────────────────────

/** Le plus haut niveau dont les missions existent. */
export function highestAvailableLevel(): LevelNumber {
  return LEVELS.filter((l) => l.available).reduce<LevelNumber>((best, l) => (l.number > best ? l.number : best), 1);
}

/**
 * Le niveau à jouer (revue du 13 décembre 2026, P0-7). Le choix de l'adulte est
 * un PLANCHER : l'enfant ne descend jamais dessous. Il monte quand il a réussi
 * les trois défis d'un niveau, sans que personne n'ait à y penser. Un enfant de
 * CM2 qui commence au niveau 1 peut donc avancer vite, par les défis.
 */
export function effectiveLevel(floor: number, stars: Readonly<Record<string, number>>): LevelNumber {
  const top = highestAvailableLevel();
  // Les niveaux réussis à la suite : le premier qui n'est pas fini est celui à jouer.
  let done = 0;
  for (const level of LEVELS) {
    if (!level.available || !levelDone(pathOfChantier(level.chantier), stars)) break;
    done += 1;
  }
  const reached = Math.min(top, done + 1);
  return Math.min(top, Math.max(isLevelNumber(floor) ? floor : DEFAULT_LEVEL, reached)) as LevelNumber;
}
