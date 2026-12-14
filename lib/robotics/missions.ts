/**
 * LES MISSIONS DES « ROBOTS DE BITOU ».
 *
 * Une mission est une DONNÉE : des mondes (au moins un, jusqu'à trois : on
 * découvre, puis on s'entraîne), le robot et ses pièces, les cartes permises,
 * la solution de référence de chaque monde. `__tests__/missions.test.ts`
 * rejoue chaque solution dans le moteur, et le solveur (`solver.ts`) casse le
 * test si le « par » n'est pas le plus court programme, si la notion visée
 * (`needs`) n'est pas nécessaire, ou si l'étoile dorée est sur le plus court
 * chemin (revue du 13 décembre 2026, P0-2 et P1-8).
 *
 * Le programme complet, chantier par chantier, est dans
 * `docs/module-robotique.md` (§4). Sont écrits ici le chantier CI « Le jardin
 * de Mame » (trois étapes, 21 missions) et trois avant-goûts, qui sont la
 * première mission de leur niveau (CP, CE1, CE2).
 *
 * RÈGLE CI : chaque chose nommée a son image. Les pièces ont leur dessin
 * (`components/robotics/part-icons.tsx`) ; les objets du monde (la mangue, le
 * seau, la graine, l'arrosoir) viennent du catalogue `lib/item-images.ts`.
 */

import type { Block, Part, World } from "./engine";
import type { CardId } from "./cards";

export type ChantierId = "ci" | "cp" | "ce1" | "ce2" | "cm1" | "cm2";

export type MissionKind =
  /** Chaque carte touchée fait bouger le robot tout de suite. */
  | "direct"
  /** Poser les cartes, puis lancer. */
  | "program"
  /** Le programme est écrit : choisir les bonnes pièces. */
  | "build"
  /** Un programme est écrit avec une erreur : la trouver. */
  | "debug"
  /** Lire le programme et toucher la case où le robot s'arrêtera. */
  | "predict"
  /** Une activité sans écran, en classe ou en famille. */
  | "debranche"
  /** Rien à réussir : faire ce qu'on veut. */
  | "atelier";

export type Slot = "dessous" | "ventre" | "avant" | "dessus";

export type RobotModel = "rover" | "chariot" | "pirogue" | "arroseur";

export type Theme = "jardin" | "marche" | "fleuve" | "champs";

/** Un monde de la mission, avec sa solution : on découvre, puis on s'entraîne. */
export interface Round {
  world: World;
  /** Le programme posé au départ (`build`, `debug`, `predict`, ou un programme trop long à raccourcir). */
  start?: readonly Block[];
  /** La solution de référence de ce monde. */
  solution: readonly Block[];
  /** Deuxième étoile : réussir ce monde avec ce nombre de cartes ou moins (le plus court, vérifié au test). */
  par: number;
  /** La limite de cartes de ce monde, si elle diffère de celle de la mission. */
  maxBlocks?: number;
}

export interface Mission {
  id: string;
  chantier: ChantierId;
  etape: 1 | 2 | 3;
  number: number;
  title: string;
  kind: MissionKind;
  /** Ce que Pio dit pour lancer la mission (et qu'on peut lire). */
  consigne: string;
  /** Ce que Pio dit quand c'est réussi. */
  bravo: string;
  /** Le premier monde ; les suivants sont dans `more`. */
  world: World;
  /** Les mondes d'entraînement, joués après le premier avec la même boîte de cartes. */
  more?: readonly Round[];
  theme: Theme;
  night?: boolean;
  robot: {
    model: RobotModel;
    /** Les pièces déjà montées. */
    fixed: readonly Part[];
    /** Les emplacements à remplir sur l'établi, et les pièces proposées. */
    slots?: readonly { slot: Slot; options: readonly Part[] }[];
  };
  /** Les cartes de la boîte (vide pour `build`, `predict`, `debranche`). */
  palette: readonly CardId[];
  /** Le nombre de cartes qu'on peut poser (la carte « fin » ne compte pas). */
  maxBlocks: number;
  /** Deuxième étoile du premier monde : le plus court programme. */
  par: number;
  /** Le programme posé au départ du premier monde (`build`, `debug`, `predict`, ou à raccourcir). */
  start?: readonly Block[];
  /** La solution de référence du premier monde (programme) et ses pièces. */
  solution: readonly Block[];
  solutionParts: readonly Part[];
  /** Le défi de fin d'étape : il couvre TOUTES les notions de l'étape et s'ouvre d'emblée (« défi d'abord »). */
  defi?: boolean;
  /**
   * Ce que la mission enseigne vraiment : une carte ou une pièce SANS laquelle
   * aucun programme de la boîte ne réussit (testé par le solveur).
   */
  needs?: readonly (CardId | Part)[];
  /** La mission ne bloque pas la suite (un jeu sans écran qu'un enfant seul ne peut pas valider). */
  optional?: boolean;
  /** La carte « En vrai » donne la traduction en touches de Bee-Bot ou Blue-Bot (`beebot.ts`). */
  beebot?: boolean;
  /** Les axes du programme (`docs/module-robotique.md`, §4). */
  axes: readonly ("A" | "B" | "C" | "D" | "E" | "F" | "G")[];
  /** « Refais-le en classe » : avec un robot de l'école, puis sans robot. */
  enVrai: { robot: string; sansRobot: string };
  /** Pour `debranche` : les étapes de l'activité. */
  activity?: readonly string[];
}

/** Les mondes d'une mission, dans l'ordre où on les joue. */
export function roundsOf(mission: Mission): readonly Round[] {
  const first: Round = {
    world: mission.world,
    start: mission.start,
    solution: mission.solution,
    par: mission.par,
    maxBlocks: mission.maxBlocks,
  };
  return [first, ...(mission.more ?? [])];
}

// Raccourcis pour écrire les solutions lisiblement.
const U: Block = { kind: "move", dir: "up" };
const D: Block = { kind: "move", dir: "down" };
const L: Block = { kind: "move", dir: "left" };
const R: Block = { kind: "move", dir: "right" };
const F: Block = { kind: "forward" };
const TL: Block = { kind: "turn", side: "left" };
const TR: Block = { kind: "turn", side: "right" };
const PICK: Block = { kind: "pick" };
const DROP: Block = { kind: "drop" };
const WATER: Block = { kind: "water" };
const LIGHT: Block = { kind: "light", on: true };

const ARROWS: readonly CardId[] = ["up", "down", "left", "right"];
const ROVER: readonly Part[] = ["roues", "pile"];
const GAME = (rows: readonly string[], goals: World["goals"], heading?: World["heading"]): World => ({ rows, goals, ...(heading ? { heading } : {}) });
const REACH: World["goals"] = [{ kind: "reach" }];

export const MISSIONS: readonly Mission[] = [
  // ── CI · étape 1 · Le rover se réveille ──────────────────────────────────
  {
    id: "ci-1-1",
    chantier: "ci",
    etape: 1,
    number: 1,
    title: "Bonjour rover",
    kind: "direct",
    consigne: "Voici le rover du jardin. Touche une flèche : il avance d'une case. Emmène-le jusqu'au drapeau.",
    bravo: "Bravo ! Le rover fait ce que tu lui dis.",
    world: GAME(["...", "R.G", "..."], REACH),
    more: [
      { world: GAME(["..G", "...", "R.."], REACH), solution: [U, U, R, R], par: 4 },
      { world: GAME(["G..", "S..", "R.."], REACH), solution: [R, U, U, L], par: 4 },
    ],
    theme: "jardin",
    robot: { model: "rover", fixed: ROVER },
    palette: ARROWS,
    maxBlocks: 6,
    par: 2,
    solution: [R, R],
    solutionParts: ROVER,
    beebot: true,
    axes: ["B"],
    enVrai: {
      robot: "Un Bee-Bot ne tourne pas comme le rover : pour aller à droite, il pivote d'abord. Les touches ci-dessous en tiennent compte.",
      sansRobot: "Un enfant joue le rover. Un autre dit « une case à droite » : il fait un pas.",
    },
  },
  {
    id: "ci-1-2",
    chantier: "ci",
    etape: 1,
    number: 2,
    title: "Les parties du rover",
    kind: "build",
    consigne: "Le rover est en morceaux ! Pose les roues en dessous et la pile dans son ventre. Puis appuie sur le bouton vert.",
    bravo: "Les roues pour rouler, la pile pour avoir de la force. Il est prêt !",
    world: GAME(["..G", "R..", "..."], REACH),
    theme: "jardin",
    robot: {
      model: "rover",
      fixed: [],
      slots: [
        { slot: "dessous", options: ["roues", "lampe"] },
        { slot: "ventre", options: ["pince", "pile"] },
      ],
    },
    palette: [],
    maxBlocks: 3,
    par: 3,
    start: [R, R, U],
    solution: [R, R, U],
    solutionParts: ROVER,
    needs: ["roues", "pile"],
    axes: ["A", "E"],
    enVrai: {
      robot: "Retournez un Bee-Bot ou un Thymio : montrez les roues, l'interrupteur, la place des piles.",
      sansRobot: "Dessinez un robot au tableau. Les enfants viennent coller les roues, la pile, les yeux.",
    },
  },
  {
    id: "ci-1-3",
    chantier: "ci",
    etape: 1,
    number: 3,
    title: "Le drapeau du jardin",
    kind: "program",
    consigne: "Maintenant, on prépare le chemin AVANT de partir. Pose les flèches, puis appuie sur le bouton vert.",
    bravo: "Tu as préparé tout le chemin d'un coup. C'est ça, programmer !",
    world: GAME(["G..", ".S.", "..R"], REACH),
    more: [{ world: GAME(["R..", ".S.", "..G"], REACH), solution: [D, D, R, R], par: 4 }],
    theme: "jardin",
    robot: { model: "rover", fixed: ROVER },
    palette: ARROWS,
    maxBlocks: 6,
    par: 4,
    solution: [U, U, L, L],
    solutionParts: ROVER,
    beebot: true,
    axes: ["B"],
    enVrai: { robot: "Recopiez le jardin sur un quadrillage de cases de 15 cm, puis tapez les touches ci-dessous.", sansRobot: "Posez des cartes-flèches au sol, puis un enfant les suit une à une." },
  },
  {
    id: "ci-1-4",
    chantier: "ci",
    etape: 1,
    number: 4,
    title: "Le rover a faim",
    kind: "build",
    consigne: "Le rover ne bouge plus. Il a ses roues… Qu'est-ce qui lui manque ? Choisis, puis appuie sur le bouton vert.",
    bravo: "Sans pile, pas de force. Avec une pile, il repart !",
    world: GAME(["....", "R..G", "...."], REACH),
    theme: "jardin",
    robot: { model: "rover", fixed: ["roues"], slots: [{ slot: "ventre", options: ["lampe", "pile"] }] },
    palette: [],
    maxBlocks: 3,
    par: 3,
    start: [R, R, R],
    solution: [R, R, R],
    solutionParts: ROVER,
    needs: ["pile"],
    axes: ["E"],
    enVrai: {
      robot: "Enlevez les piles d'un robot (ou éteignez-le) : il ne bouge plus. Remettez-les.",
      sansRobot: "Une lampe de poche sans pile, puis avec une pile. Qu'est-ce qui change ?",
    },
  },
  {
    id: "ci-1-5",
    chantier: "ci",
    etape: 1,
    number: 5,
    title: "Le grand détour",
    kind: "program",
    consigne: "Des pierres barrent le chemin. Trouve un chemin qui les contourne.",
    bravo: "Joli détour ! Le rover n'a rien touché.",
    world: GAME(["R.S.", ".SS.", "...G"], REACH),
    more: [{ world: GAME(["R...", "SSS.", "...G"], REACH), solution: [R, R, R, D, D], par: 5 }],
    theme: "jardin",
    robot: { model: "rover", fixed: ROVER },
    palette: ARROWS,
    maxBlocks: 8,
    par: 5,
    solution: [D, D, R, R, R],
    solutionParts: ROVER,
    beebot: true,
    axes: ["B"],
    enVrai: { robot: "Des cubes font les pierres sur le quadrillage. Tapez les touches ci-dessous.", sansRobot: "Des cartons font les pierres. L'enfant-robot suit les flèches posées par un ami." },
  },
  {
    id: "ci-1-6",
    chantier: "ci",
    etape: 1,
    number: 6,
    title: "Le rover se trompe",
    kind: "debug",
    consigne: "Oups, une flèche est fausse ! Lance le programme et regarde où le rover se cogne. Touche la flèche fausse pour la changer.",
    bravo: "Tu as trouvé l'erreur et tu l'as réparée. Les ingénieurs font ça tous les jours !",
    world: GAME(["S..G", "R.S.", "...."], REACH),
    more: [{ world: GAME(["G.S", "S.S", "R.."], REACH), start: [R, U, U, U], solution: [R, U, U, L], par: 4 }],
    theme: "jardin",
    robot: { model: "rover", fixed: ROVER },
    palette: ARROWS,
    maxBlocks: 6,
    par: 4,
    start: [R, U, U, R],
    solution: [R, U, R, R],
    solutionParts: ROVER,
    axes: ["B"],
    enVrai: {
      robot: "Tapez un programme faux dans le Bee-Bot. Les enfants regardent où il se trompe et le corrigent.",
      sansRobot: "Le maître suit des flèches posées au sol et se trompe exprès. Qui trouve la flèche fausse ?",
    },
  },
  {
    id: "ci-1-7",
    chantier: "ci",
    etape: 1,
    number: 7,
    title: "La première récolte",
    kind: "program",
    defi: true,
    consigne: "Le grand défi ! Monte le rover, puis emmène-le jusqu'au drapeau, dans deux jardins. L'étoile dorée est un bonus.",
    bravo: "Défi réussi ! Tu es un vrai pilote de rover.",
    world: GAME(["R.S..", ".S...", "...S.", "S...G"], REACH),
    more: [{ world: GAME(["R..S.", "SS.S.", ".*..G"], REACH), solution: [R, R, D, D, R, R], par: 6, maxBlocks: 9 }],
    theme: "jardin",
    robot: {
      model: "rover",
      fixed: [],
      slots: [
        { slot: "dessous", options: ["roues", "lampe"] },
        { slot: "ventre", options: ["pince", "pile"] },
      ],
    },
    palette: ARROWS,
    maxBlocks: 9,
    par: 7,
    solution: [D, D, R, D, R, R, R],
    solutionParts: ROVER,
    needs: ["roues", "pile"],
    beebot: true,
    axes: ["A", "B", "E"],
    enVrai: { robot: "Un grand quadrillage au sol dans la cour : chaque équipe programme un robot. Touches ci-dessous.", sansRobot: "Un grand quadrillage au sol dans la cour : chaque équipe programme un enfant-robot." },
  },

  // ── CI · étape 2 · Porter et déposer ────────────────────────────────────
  {
    id: "ci-2-1",
    chantier: "ci",
    etape: 2,
    number: 1,
    title: "La pince",
    kind: "program",
    consigne: "Mame veut sa mangue. Pose la pince à l'avant du rover. Puis va jusqu'à la mangue et prends-la.",
    bravo: "La pince a pris la mangue. Mame est contente !",
    world: GAME(["...", "R.m", "..."], [{ kind: "collect" }]),
    more: [{ world: GAME(["R.S.", "S.m."], [{ kind: "collect" }]), solution: [R, D, R, PICK], par: 4 }],
    theme: "jardin",
    robot: { model: "rover", fixed: ROVER, slots: [{ slot: "avant", options: ["lampe", "pince"] }] },
    palette: [...ARROWS, "pick"],
    maxBlocks: 6,
    par: 3,
    solution: [R, R, PICK],
    solutionParts: [...ROVER, "pince"],
    needs: ["pick", "pince"],
    beebot: true,
    axes: ["D", "B"],
    enVrai: {
      robot: "Un Bee-Bot n'a pas de pince : à chaque « Pause », un enfant prend l'objet pour lui. Avec un kit LEGO, montez une pince sur un moteur.",
      sansRobot: "L'enfant-robot a une pince à linge : il ne peut prendre l'objet que quand on dit « prends ».",
    },
  },
  {
    id: "ci-2-2",
    chantier: "ci",
    etape: 2,
    number: 2,
    title: "Au panier",
    kind: "program",
    consigne: "Prends la mangue, puis pose-la dans le panier.",
    bravo: "Prendre, porter, poser : un vrai robot de récolte !",
    world: GAME(["Rm.", ".K.", "..."], [{ kind: "deliver" }]),
    more: [{ world: GAME(["R.mK"], [{ kind: "deliver" }]), solution: [R, R, PICK, R, DROP], par: 5 }],
    theme: "jardin",
    robot: { model: "rover", fixed: [...ROVER, "pince"] },
    palette: [...ARROWS, "pick", "drop"],
    maxBlocks: 6,
    par: 4,
    solution: [R, PICK, D, DROP],
    solutionParts: [...ROVER, "pince"],
    needs: ["pick", "drop"],
    beebot: true,
    axes: ["B"],
    enVrai: { robot: "À chaque « Pause », un enfant prend ou pose la mangue pour le Bee-Bot. Touches ci-dessous.", sansRobot: "Une mangue (ou une balle) et un panier au sol : « prends » et « pose » sont deux cartes de plus." },
  },
  {
    id: "ci-2-3",
    chantier: "ci",
    etape: 2,
    number: 3,
    title: "La mangue cachée",
    kind: "program",
    consigne: "La mangue est derrière les pierres. Va la chercher et pose-la dans le panier.",
    bravo: "Bien trouvé ! Rien n'arrête ton rover.",
    world: GAME(["R.S", "S.m", "K.."], [{ kind: "deliver" }]),
    more: [{ world: GAME(["R.S.", "S.S.", "K.m."], [{ kind: "deliver" }]), solution: [R, D, D, R, PICK, L, L, DROP], par: 8 }],
    theme: "jardin",
    robot: { model: "rover", fixed: [...ROVER, "pince"] },
    palette: [...ARROWS, "pick", "drop"],
    maxBlocks: 10,
    par: 8,
    solution: [R, D, R, PICK, D, L, L, DROP],
    solutionParts: [...ROVER, "pince"],
    needs: ["pick", "drop"],
    beebot: true,
    axes: ["B"],
    enVrai: { robot: "Des cubes font les pierres. Touches ci-dessous : à chaque « Pause », un enfant prend ou pose.", sansRobot: "Même jeu au sol, avec des cartons pour les pierres." },
  },
  {
    id: "ci-2-4",
    chantier: "ci",
    etape: 2,
    number: 4,
    title: "Le seau d'eau",
    kind: "program",
    consigne: "Mame a besoin d'eau. Apporte-lui le seau, dans le panier près d'elle.",
    bravo: "Le seau est arrivé, sans renverser une goutte !",
    world: GAME(["R.u", "S.K"], [{ kind: "deliver" }]),
    more: [{ world: GAME(["K.S", "..u", "R.."], [{ kind: "deliver" }]), solution: [U, R, R, PICK, L, U, L, DROP], par: 8 }],
    theme: "jardin",
    robot: { model: "rover", fixed: [...ROVER, "pince"] },
    palette: [...ARROWS, "pick", "drop"],
    maxBlocks: 10,
    par: 5,
    solution: [R, R, PICK, D, DROP],
    solutionParts: [...ROVER, "pince"],
    needs: ["pick", "drop"],
    beebot: true,
    axes: ["B"],
    enVrai: { robot: "Un gobelet fait le seau : à chaque « Pause », un enfant le prend ou le pose. Touches ci-dessous.", sansRobot: "Un gobelet à porter d'une case à l'autre en suivant les cartes." },
  },
  {
    id: "ci-2-5",
    chantier: "ci",
    etape: 2,
    number: 5,
    title: "Quelle pièce ?",
    kind: "build",
    consigne: "Le programme est prêt : prendre la mangue et la poser. Mais quelle pièce faut-il à l'avant du rover ?",
    bravo: "Oui ! Pour prendre, il faut une pince.",
    world: GAME(["R..", "mK.", "..."], [{ kind: "deliver" }]),
    theme: "jardin",
    robot: { model: "rover", fixed: ROVER, slots: [{ slot: "avant", options: ["lampe", "arrosoir", "pince"] }] },
    palette: [],
    maxBlocks: 4,
    par: 4,
    start: [D, PICK, R, DROP],
    solution: [D, PICK, R, DROP],
    solutionParts: [...ROVER, "pince"],
    needs: ["pince"],
    axes: ["A", "D"],
    enVrai: {
      robot: "Montrez trois outils (pince, lampe, arrosoir). Lequel faut-il au robot pour prendre un fruit ?",
      sansRobot: "Jeu de cartes : un travail, et trois outils. Chaque enfant montre le bon.",
    },
  },
  {
    id: "ci-2-6",
    chantier: "ci",
    etape: 2,
    number: 6,
    title: "Le moins de cartes",
    kind: "program",
    consigne: "Ce programme marche, mais il est trop long. Enlève des cartes pour prendre la mangue avec le moins de cartes possible.",
    bravo: "Court et juste : c'est un programme d'ingénieur.",
    world: GAME(["R...", ".S..", "...m"], [{ kind: "collect" }]),
    theme: "jardin",
    robot: { model: "rover", fixed: [...ROVER, "pince"] },
    palette: [...ARROWS, "pick"],
    maxBlocks: 8,
    par: 6,
    start: [R, R, R, D, L, R, D, PICK],
    solution: [D, D, R, R, R, PICK],
    solutionParts: [...ROVER, "pince"],
    needs: ["pick"],
    beebot: true,
    axes: ["B"],
    enVrai: { robot: "Deux équipes tapent un programme pour le même chemin : le plus court gagne. Touches ci-dessous.", sansRobot: "Deux équipes, deux programmes pour le même chemin : lequel a le moins de cartes ?" },
  },
  {
    id: "ci-2-7",
    chantier: "ci",
    etape: 2,
    number: 7,
    title: "Le marché du samedi",
    kind: "program",
    defi: true,
    consigne: "Le grand défi du marché ! Monte la pince, puis rapporte le seau, et ensuite la mangue, au panier.",
    bravo: "Tout est au panier. Le marché peut ouvrir !",
    world: GAME(["uRK"], [{ kind: "deliver" }]),
    more: [{ world: GAME(["R.S", "K.m"], [{ kind: "deliver" }]), solution: [D, R, R, PICK, L, L, DROP], par: 7 }],
    theme: "marche",
    robot: { model: "rover", fixed: ROVER, slots: [{ slot: "avant", options: ["lampe", "pince"] }] },
    palette: [...ARROWS, "pick", "drop"],
    maxBlocks: 9,
    par: 5,
    solution: [L, PICK, R, R, DROP],
    solutionParts: [...ROVER, "pince"],
    needs: ["pick", "drop", "pince"],
    beebot: true,
    axes: ["B", "D"],
    enVrai: { robot: "Deux objets à rapporter, un par un : à chaque « Pause », un enfant prend ou pose. Touches ci-dessous.", sansRobot: "Deux objets à rapporter : l'enfant-robot ne peut en porter qu'un." },
  },

  // ── CI · étape 3 · Le jardin grandit ────────────────────────────────────
  {
    id: "ci-3-1",
    chantier: "ci",
    etape: 3,
    number: 1,
    title: "La graine du jardin",
    kind: "program",
    consigne: "Prends une graine dans le sac, puis pose-la dans le trou.",
    bravo: "La graine est plantée. Bientôt, une plante !",
    world: GAME(["Rn.", "..p"], [{ kind: "plant" }]),
    more: [{ world: GAME(["n.R", "p.S"], [{ kind: "plant" }]), solution: [L, L, PICK, D, DROP], par: 5 }],
    theme: "jardin",
    robot: { model: "rover", fixed: [...ROVER, "pince"] },
    palette: [...ARROWS, "pick", "drop"],
    maxBlocks: 6,
    par: 5,
    solution: [R, PICK, D, R, DROP],
    solutionParts: [...ROVER, "pince"],
    needs: ["pick", "drop"],
    beebot: true,
    axes: ["B"],
    enVrai: { robot: "À chaque « Pause », un enfant prend ou pose la graine. Touches ci-dessous.", sansRobot: "Plantez une vraie graine en suivant des cartes : prends, va, pose." },
  },
  {
    id: "ci-3-2",
    chantier: "ci",
    etape: 3,
    number: 2,
    title: "Arroser",
    kind: "program",
    consigne: "Les plantes ont soif. Pose l'arrosoir à l'avant du rover, puis arrose les deux plantes.",
    bravo: "Les plantes ont bu. Merci, rover !",
    world: GAME(["R.w", "..w"], [{ kind: "water" }]),
    more: [{ world: GAME(["w.R", "S.w"], [{ kind: "water" }]), solution: [D, WATER, U, L, L, WATER], par: 6 }],
    theme: "jardin",
    robot: { model: "rover", fixed: ROVER, slots: [{ slot: "avant", options: ["pince", "arrosoir"] }] },
    palette: [...ARROWS, "water"],
    maxBlocks: 8,
    par: 5,
    solution: [R, R, WATER, D, WATER],
    solutionParts: [...ROVER, "arrosoir"],
    needs: ["water", "arrosoir"],
    beebot: true,
    axes: ["B", "D"],
    enVrai: { robot: "À chaque « Pause », un enfant arrose pour de faux. Touches ci-dessous.", sansRobot: "L'enfant-robot arrose (pour de faux) chaque plante où les cartes l'emmènent." },
  },
  {
    id: "ci-3-3",
    chantier: "ci",
    etape: 3,
    number: 3,
    title: "La lampe du soir",
    kind: "program",
    night: true,
    consigne: "Il fait nuit. Pose la lampe sur le rover, allume-la, et ramène le rover chez Mame.",
    bravo: "Avec sa lampe, le rover voit son chemin dans la nuit.",
    world: GAME(["R.S", "..H"], [{ kind: "reach" }, { kind: "lightOn" }]),
    more: [{ world: GAME(["R..", "S.H"], [{ kind: "reach" }, { kind: "lightOn" }]), solution: [LIGHT, R, D, R], par: 4 }],
    theme: "jardin",
    robot: { model: "rover", fixed: ROVER, slots: [{ slot: "dessus", options: ["lampe", "arrosoir"] }] },
    palette: [...ARROWS, "light-on", "light-off"],
    maxBlocks: 6,
    par: 4,
    solution: [LIGHT, R, D, R],
    solutionParts: [...ROVER, "lampe"],
    needs: ["light-on", "lampe"],
    axes: ["E", "B"],
    enVrai: {
      robot: "Avec un Thymio ou un mBot : faites changer la couleur des lumières à chaque pas.",
      sansRobot: "Une pile, deux fils, une petite ampoule : quand le fil touche, la lumière s'allume.",
    },
  },
  {
    id: "ci-3-4",
    chantier: "ci",
    etape: 3,
    number: 4,
    title: "Le rover ne voit pas",
    kind: "predict",
    consigne: "Le rover n'a pas d'yeux pour voir les pierres. Il fait ce qu'on lui dit, c'est tout. Regarde son programme : où va-t-il s'arrêter ? Touche la case.",
    bravo: "Oui ! Il fonce sur la pierre, parce qu'on le lui a dit. Un robot ne devine rien.",
    world: GAME(["R.S.", "...."], REACH),
    more: [
      { world: GAME(["R...", "..S."], REACH), start: [D, R, R, R], solution: [D, R, R, R], par: 4 },
      { world: GAME(["R.S.", "...."], REACH), start: [R, D, R, R], solution: [R, D, R, R], par: 4 },
    ],
    theme: "jardin",
    robot: { model: "rover", fixed: ROVER },
    palette: [],
    maxBlocks: 3,
    par: 3,
    start: [R, R, R],
    solution: [R, R, R],
    solutionParts: ROVER,
    axes: ["A", "G"],
    enVrai: {
      robot: "Programmez un Bee-Bot droit sur un mur de cubes : il pousse et ne s'arrête pas. Un robot ne voit que s'il a un capteur.",
      sansRobot: "Les yeux bandés, l'enfant-robot suit les ordres. Il ne sait pas qu'il y a une chaise, sauf si on le lui dit.",
    },
  },
  {
    id: "ci-3-5",
    chantier: "ci",
    etape: 3,
    number: 5,
    title: "Joue au robot",
    kind: "debranche",
    optional: true,
    consigne: "Aujourd'hui, c'est toi le robot ! Avec un ami ou un adulte, faites ce jeu. Quand c'est fait, appuie sur le bouton vert.",
    bravo: "Tu sais maintenant ce que ressent un robot : il suit les ordres, un par un.",
    world: GAME(["R"], []),
    theme: "jardin",
    robot: { model: "rover", fixed: ROVER },
    palette: [],
    maxBlocks: 0,
    par: 0,
    solution: [],
    solutionParts: ROVER,
    axes: ["A", "B"],
    activity: [
      "Dessinez 9 cases par terre (3 sur 3), avec une craie ou des feuilles.",
      "Posez un objet (une mangue, un caillou) sur une case.",
      "L'ami pose des cartes-flèches ou les dit : « en haut », « à droite »…",
      "Toi, le robot, tu fais un pas par flèche, sans réfléchir !",
      "Arrivé sur l'objet ? Changez de rôle.",
    ],
    enVrai: {
      robot: "Ensuite, faites le même chemin avec le Bee-Bot de la classe.",
      sansRobot: "C'est déjà une activité sans robot : faites-la dans la cour.",
    },
  },
  {
    id: "ci-3-6",
    chantier: "ci",
    etape: 3,
    number: 6,
    title: "Le rover danse",
    kind: "atelier",
    consigne: "C'est la fête au jardin ! Invente une danse pour le rover, avec au moins trois cartes. Il n'y a pas de faute.",
    bravo: "Quelle danse ! Le jardin applaudit.",
    world: GAME(["....", ".R..", "....", "...."], []),
    theme: "jardin",
    robot: { model: "rover", fixed: [...ROVER, "lampe"] },
    palette: [...ARROWS, "light-on", "light-off"],
    maxBlocks: 10,
    par: 10,
    solution: [R, LIGHT, D, L, U],
    solutionParts: [...ROVER, "lampe"],
    axes: ["B"],
    enVrai: { robot: "Faites danser le Bee-Bot sur une musique de la classe.", sansRobot: "Une danse en flèches, que toute la classe suit." },
  },
  {
    id: "ci-3-7",
    chantier: "ci",
    etape: 3,
    number: 7,
    title: "Le jardin de Mame",
    kind: "program",
    defi: true,
    consigne: "Le grand défi du jardin ! Monte la pince et l'arrosoir, puis plante la graine et arrose la plante. L'étoile dorée est un bonus.",
    bravo: "Le jardin de Mame est magnifique. Tu as fini le chantier du jardin !",
    world: GAME(["Rn.w", "*..p"], [{ kind: "plant" }, { kind: "water" }]),
    more: [{ world: GAME(["w.n", ".Sp", "R.*"], [{ kind: "plant" }, { kind: "water" }]), solution: [U, U, WATER, R, R, PICK, D, DROP], par: 8 }],
    theme: "jardin",
    robot: {
      model: "rover",
      fixed: ROVER,
      slots: [
        { slot: "avant", options: ["lampe", "pince"] },
        { slot: "dessus", options: ["arrosoir", "lampe"] },
      ],
    },
    palette: [...ARROWS, "pick", "drop", "water"],
    maxBlocks: 10,
    par: 7,
    solution: [R, PICK, R, R, WATER, D, DROP],
    solutionParts: [...ROVER, "pince", "arrosoir"],
    needs: ["pick", "drop", "water", "pince", "arrosoir"],
    beebot: true,
    axes: ["B", "D", "F"],
    enVrai: { robot: "Le petit jardin de l'école : à chaque « Pause », un enfant plante ou arrose. Touches ci-dessous.", sansRobot: "Le petit jardin de l'école : chaque équipe écrit le programme du jardinier." },
  },

  // ── Avant-goûts : la première mission des niveaux suivants ──────────────
  {
    id: "cp-1-1",
    chantier: "cp",
    etape: 1,
    number: 1,
    title: "Avance et pivote",
    kind: "program",
    consigne: "Ce chariot a un avant. Il sait avancer, ou pivoter d'un quart de tour. Emmène-le jusqu'au drapeau.",
    bravo: "Tu as guidé le chariot en le faisant pivoter. Bien roulé !",
    world: GAME(["R.S", "S.G"], REACH, "down"),
    more: [{ world: GAME(["R..", "..S", "..G"], REACH, "down"), solution: [F, F, TL, F, F], par: 5 }],
    theme: "marche",
    robot: { model: "chariot", fixed: ROVER },
    palette: ["forward", "turn-left", "turn-right"],
    maxBlocks: 8,
    par: 6,
    solution: [TL, F, TR, F, TL, F],
    solutionParts: ROVER,
    needs: ["turn-left"],
    beebot: true,
    axes: ["B"],
    enVrai: {
      robot: "Le Bee-Bot pivote lui aussi sur place avec ← et →. Posez-le sur le départ, face au bas du quadrillage.",
      sansRobot: "L'enfant-robot ne fait que « avance » et « pivote ». Qui le guide jusqu'à la porte ?",
    },
  },
  {
    id: "ce1-1-1",
    chantier: "ce1",
    etape: 1,
    number: 1,
    title: "Sa gauche, ma gauche",
    kind: "program",
    consigne: "La pirogue a un avant. Quand elle regarde vers le bas, sa gauche n'est pas la tienne. Emmène-la au drapeau.",
    bravo: "Tu t'es mis à la place de la pirogue. Bien navigué !",
    world: GAME(["S.R", "..S", "G.."], REACH, "down"),
    more: [{ world: GAME(["R.S", "..G"], REACH, "down"), solution: [F, TL, F, F], par: 4 }],
    theme: "fleuve",
    robot: { model: "pirogue", fixed: ROVER },
    palette: ["forward", "turn-left", "turn-right"],
    maxBlocks: 8,
    par: 7,
    solution: [TR, F, TL, F, F, TR, F],
    solutionParts: ROVER,
    needs: ["turn-left", "turn-right"],
    beebot: true,
    axes: ["B"],
    enVrai: {
      robot: "Blue-Bot et Thymio tournent sur place : ils n'ont pas de « haut », seulement un avant. Touches ci-dessous.",
      sansRobot: "L'enfant-robot ne fait que « avance » et « tourne ». Qui le guide jusqu'à la porte ?",
    },
  },
  {
    id: "ce2-1-2",
    chantier: "ce2",
    etape: 1,
    number: 2,
    title: "Jusqu'à la dalle verte",
    kind: "program",
    consigne: "Ce robot lit la couleur du sol. Avec deux cartes, fais-le avancer jusqu'à la dalle verte.",
    bravo: "Ton robot s'arrête tout seul, grâce à son capteur. Sentir, décider, agir !",
    world: GAME(["R....v"], [{ kind: "reachColor", color: "v" }], "right"),
    more: [{ world: GAME(["R..........v"], [{ kind: "reachColor", color: "v" }], "right"), solution: [{ kind: "until", cond: { kind: "onColor", color: "v" }, body: [F] }], par: 2 }],
    theme: "champs",
    robot: { model: "arroseur", fixed: [...ROVER, "capteur-couleur"] },
    palette: ["forward", "until-green", "end"],
    maxBlocks: 2,
    par: 2,
    solution: [{ kind: "until", cond: { kind: "onColor", color: "v" }, body: [F] }],
    solutionParts: [...ROVER, "capteur-couleur"],
    needs: ["until-green", "capteur-couleur"],
    axes: ["A", "C"],
    enVrai: {
      robot: "mBot (suiveur de ligne) ou LEGO (capteur de couleur) : posez une feuille de couleur au sol, le robot s'arrête dessus. Un Thymio distingue seulement clair et sombre.",
      sansRobot: "L'enfant-robot regarde ses pieds et avance jusqu'à la feuille verte.",
    },
  },
];

export const CHANTIERS: Record<ChantierId, { title: string; robot: string; etapes: readonly string[] }> = {
  ci: { title: "Le jardin de Mame", robot: "Le rover du jardin", etapes: ["Le rover se réveille", "Porter et déposer", "Le jardin grandit"] },
  cp: { title: "Le porteur du marché", robot: "Le chariot", etapes: ["Les courses de Sandaga", "Le robot s'arrête tout seul", "Le bon robot pour le bon travail"] },
  ce1: { title: "La pirogue-robot de Joal", robot: "La pirogue", etapes: ["La pirogue a un avant", "Quand… alors", "Le levier et la pince"] },
  ce2: { title: "L'arroseur des Niayes", robot: "L'arroseur", etapes: ["Sentir, décider, agir", "Le soleil fait rouler", "Le concours du village"] },
  cm1: { title: "Le robot pompier", robot: "Le pompier", etapes: ["Mesurer la distance", "Vite ou fort ?", "La démarche de l'ingénieur"] },
  cm2: { title: "Mission recyclage", robot: "Le trieur", etapes: ["Le robot autonome", "Mécanismes", "Un robot qui apprend"] },
};

export function missionById(id: string): Mission | undefined {
  return MISSIONS.find((m) => m.id === id);
}

/** Les missions du chantier CI, dans l'ordre du chemin. */
export const CI_PATH = MISSIONS.filter((m) => m.chantier === "ci");
/** Les avant-goûts, débloqués quand le chantier CI est fini. */
export const PREVIEWS = MISSIONS.filter((m) => m.chantier !== "ci");
