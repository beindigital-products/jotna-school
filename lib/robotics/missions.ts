/**
 * LES MISSIONS DES « ROBOTS DE BITOU ».
 *
 * Une mission est une DONNÉE : le monde, le robot et ses pièces, les cartes
 * permises, la solution de référence. `__tests__/missions.test.ts` rejoue
 * chaque solution dans le moteur et casse si elle échoue, dépasse la limite de
 * cartes, ou manque l'étoile dorée qu'elle promet.
 *
 * Le programme complet, chantier par chantier, est dans
 * `docs/module-robotique.md` (§4). Sont écrits ici le chantier CI « Le jardin
 * de Mame » (trois étapes, 21 missions) et trois missions d'avant-goût des
 * chantiers suivants.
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
  world: World;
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
  /** Deuxième étoile : réussir avec ce nombre de cartes ou moins. */
  par: number;
  /** Le programme posé au départ (`build`, `debug`, `predict`). */
  start?: readonly Block[];
  /** La solution de référence (programme) et ses pièces. */
  solution: readonly Block[];
  solutionParts: readonly Part[];
  /** Le défi de fin d'étape. */
  defi?: boolean;
  /** Les axes du programme (`docs/module-robotique.md`, §4). */
  axes: readonly ("A" | "B" | "C" | "D" | "E" | "F" | "G")[];
  /** « Refais-le en classe » : avec un robot de l'école, puis sans robot. */
  enVrai: { robot: string; sansRobot: string };
  /** Pour `debranche` : les étapes de l'activité. */
  activity?: readonly string[];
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
const BEEBOT = "Avec un Bee-Bot ou un Blue-Bot : posez un quadrillage de cases de 15 cm, recopiez le jardin et tapez les mêmes flèches.";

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
    world: { rows: ["...", "R.G", "..."], goals: [{ kind: "reach" }] },
    theme: "jardin",
    robot: { model: "rover", fixed: ROVER },
    palette: ARROWS,
    maxBlocks: 6,
    par: 2,
    solution: [R, R],
    solutionParts: ROVER,
    axes: ["B"],
    enVrai: {
      robot: "Avec un Bee-Bot : appuyez sur une flèche, puis sur GO. Il avance d'un pas de 15 cm.",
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
    world: { rows: ["..G", "R..", "..."], goals: [{ kind: "reach" }] },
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
    world: { rows: ["G..", ".S.", "..R"], goals: [{ kind: "reach" }] },
    theme: "jardin",
    robot: { model: "rover", fixed: ROVER },
    palette: ARROWS,
    maxBlocks: 6,
    par: 4,
    solution: [U, U, L, L],
    solutionParts: ROVER,
    axes: ["B"],
    enVrai: { robot: BEEBOT, sansRobot: "Posez des cartes-flèches au sol, puis un enfant les suit une à une." },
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
    world: { rows: ["....", "R..G", "...."], goals: [{ kind: "reach" }] },
    theme: "jardin",
    robot: { model: "rover", fixed: ["roues"], slots: [{ slot: "ventre", options: ["lampe", "pile"] }] },
    palette: [],
    maxBlocks: 3,
    par: 3,
    start: [R, R, R],
    solution: [R, R, R],
    solutionParts: ROVER,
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
    world: { rows: ["R.S.", ".SS.", "...G"], goals: [{ kind: "reach" }] },
    theme: "jardin",
    robot: { model: "rover", fixed: ROVER },
    palette: ARROWS,
    maxBlocks: 8,
    par: 5,
    solution: [D, D, R, R, R],
    solutionParts: ROVER,
    axes: ["B"],
    enVrai: { robot: BEEBOT, sansRobot: "Des cartons font les pierres. L'enfant-robot suit les flèches posées par un ami." },
  },
  {
    id: "ci-1-6",
    chantier: "ci",
    etape: 1,
    number: 6,
    title: "Oups !",
    kind: "debug",
    consigne: "Oups, une flèche est fausse ! Lance le programme et regarde où le rover se cogne. Touche la flèche fausse pour la changer.",
    bravo: "Tu as trouvé l'erreur et tu l'as réparée. Les ingénieurs font ça tous les jours !",
    world: { rows: ["S..G", "R.S.", "...."], goals: [{ kind: "reach" }] },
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
    consigne: "Le grand défi ! Emmène le rover jusqu'au drapeau, au fond du jardin. Et si tu passes sur l'étoile dorée, c'est encore mieux.",
    bravo: "Défi réussi ! Tu es un vrai pilote de rover.",
    world: { rows: ["R.S..", ".S...", "...S.", "S.*.G"], goals: [{ kind: "reach" }] },
    theme: "jardin",
    robot: { model: "rover", fixed: ROVER },
    palette: ARROWS,
    maxBlocks: 8,
    par: 7,
    solution: [D, D, R, R, D, R, R],
    solutionParts: ROVER,
    axes: ["B"],
    enVrai: { robot: BEEBOT, sansRobot: "Un grand quadrillage au sol dans la cour : chaque équipe programme un enfant-robot." },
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
    world: { rows: ["...", "R.m", "..."], goals: [{ kind: "collect" }] },
    theme: "jardin",
    robot: { model: "rover", fixed: ROVER, slots: [{ slot: "avant", options: ["lampe", "pince"] }] },
    palette: [...ARROWS, "pick"],
    maxBlocks: 6,
    par: 3,
    solution: [R, R, PICK],
    solutionParts: [...ROVER, "pince"],
    axes: ["D", "B"],
    enVrai: {
      robot: "Avec des LEGO : montez une pince sur un moteur. Avec un Bee-Bot : posez la mangue sur son dos à l'arrivée.",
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
    world: { rows: ["Rm.", ".K.", "..."], goals: [{ kind: "deliver" }] },
    theme: "jardin",
    robot: { model: "rover", fixed: [...ROVER, "pince"] },
    palette: [...ARROWS, "pick", "drop"],
    maxBlocks: 6,
    par: 4,
    solution: [R, PICK, D, DROP],
    solutionParts: [...ROVER, "pince"],
    axes: ["B"],
    enVrai: { robot: BEEBOT, sansRobot: "Une mangue (ou une balle) et un panier au sol : « prends » et « pose » sont deux cartes de plus." },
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
    world: { rows: ["R.S", "S.m", "K.."], goals: [{ kind: "deliver" }] },
    theme: "jardin",
    robot: { model: "rover", fixed: [...ROVER, "pince"] },
    palette: [...ARROWS, "pick", "drop"],
    maxBlocks: 8,
    par: 8,
    solution: [R, D, R, PICK, L, D, L, DROP],
    solutionParts: [...ROVER, "pince"],
    axes: ["B"],
    enVrai: { robot: BEEBOT, sansRobot: "Même jeu au sol, avec des cartons pour les pierres." },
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
    world: { rows: ["R.u", "S.K"], goals: [{ kind: "deliver" }] },
    theme: "jardin",
    robot: { model: "rover", fixed: [...ROVER, "pince"] },
    palette: [...ARROWS, "pick", "drop"],
    maxBlocks: 8,
    par: 5,
    solution: [R, R, PICK, D, DROP],
    solutionParts: [...ROVER, "pince"],
    axes: ["B"],
    enVrai: { robot: BEEBOT, sansRobot: "Un gobelet à porter d'une case à l'autre en suivant les cartes." },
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
    world: { rows: ["R..", "mK.", "..."], goals: [{ kind: "deliver" }] },
    theme: "jardin",
    robot: { model: "rover", fixed: ROVER, slots: [{ slot: "avant", options: ["lampe", "arrosoir", "pince"] }] },
    palette: [],
    maxBlocks: 4,
    par: 4,
    start: [D, PICK, R, DROP],
    solution: [D, PICK, R, DROP],
    solutionParts: [...ROVER, "pince"],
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
    consigne: "Prends la mangue, avec le moins de cartes possible. Compte bien !",
    bravo: "Court et juste : c'est un programme d'ingénieur.",
    world: { rows: ["R..S", ".S..", "...m"], goals: [{ kind: "collect" }] },
    theme: "jardin",
    robot: { model: "rover", fixed: [...ROVER, "pince"] },
    palette: [...ARROWS, "pick"],
    maxBlocks: 8,
    par: 6,
    solution: [R, R, D, D, R, PICK],
    solutionParts: [...ROVER, "pince"],
    axes: ["B"],
    enVrai: { robot: BEEBOT, sansRobot: "Deux équipes, deux programmes pour le même chemin : lequel a le moins de cartes ?" },
  },
  {
    id: "ci-2-7",
    chantier: "ci",
    etape: 2,
    number: 7,
    title: "Le marché du samedi",
    kind: "program",
    defi: true,
    consigne: "Le grand défi du marché ! Mets le seau ET la mangue dans le panier. Le rover ne porte qu'une chose à la fois.",
    bravo: "Tout est au panier. Le marché peut ouvrir !",
    world: { rows: ["u.S", "RK*", ".Sm"], goals: [{ kind: "deliver" }] },
    theme: "marche",
    robot: { model: "rover", fixed: [...ROVER, "pince"] },
    palette: [...ARROWS, "pick", "drop"],
    maxBlocks: 12,
    par: 11,
    solution: [U, PICK, D, R, DROP, R, D, PICK, U, L, DROP],
    solutionParts: [...ROVER, "pince"],
    axes: ["B"],
    enVrai: { robot: BEEBOT, sansRobot: "Deux objets à rapporter : l'enfant-robot ne peut en porter qu'un." },
  },

  // ── CI · étape 3 · Le jardin grandit ────────────────────────────────────
  {
    id: "ci-3-1",
    chantier: "ci",
    etape: 3,
    number: 1,
    title: "Planter la graine",
    kind: "program",
    consigne: "Prends une graine dans le sac, puis pose-la dans le trou.",
    bravo: "La graine est plantée. Bientôt, une plante !",
    world: { rows: ["Rn.", "..p"], goals: [{ kind: "plant" }] },
    theme: "jardin",
    robot: { model: "rover", fixed: [...ROVER, "pince"] },
    palette: [...ARROWS, "pick", "drop"],
    maxBlocks: 6,
    par: 5,
    solution: [R, PICK, D, R, DROP],
    solutionParts: [...ROVER, "pince"],
    axes: ["B"],
    enVrai: { robot: BEEBOT, sansRobot: "Plantez une vraie graine en suivant des cartes : prends, va, pose." },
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
    world: { rows: ["R.w", "..w"], goals: [{ kind: "water" }] },
    theme: "jardin",
    robot: { model: "rover", fixed: ROVER, slots: [{ slot: "avant", options: ["pince", "arrosoir"] }] },
    palette: [...ARROWS, "water"],
    maxBlocks: 6,
    par: 5,
    solution: [R, R, WATER, D, WATER],
    solutionParts: [...ROVER, "arrosoir"],
    axes: ["B", "D"],
    enVrai: { robot: BEEBOT, sansRobot: "L'enfant-robot arrose (pour de faux) chaque plante où les cartes l'emmènent." },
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
    world: { rows: ["R.S", "..H"], goals: [{ kind: "reach" }, { kind: "lightOn" }] },
    theme: "jardin",
    robot: { model: "rover", fixed: ROVER, slots: [{ slot: "dessus", options: ["lampe", "arrosoir"] }] },
    palette: [...ARROWS, "light-on", "light-off"],
    maxBlocks: 6,
    par: 4,
    solution: [LIGHT, R, D, R],
    solutionParts: [...ROVER, "lampe"],
    axes: ["E", "B"],
    enVrai: {
      robot: "Avec un Thymio ou un mBot : faites changer la couleur des lumières. Avec un Bee-Bot : ses yeux s'allument à chaque pas.",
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
    world: { rows: ["R.S.", "...."], goals: [{ kind: "reach" }] },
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
      robot: "Programmez un Bee-Bot droit sur un mur de cubes : il ne s'arrête pas. Un robot ne voit que s'il a un capteur.",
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
    consigne: "Aujourd'hui, c'est toi le robot ! Avec un ami ou un adulte, faites ce jeu. Quand c'est fait, appuie sur le bouton vert.",
    bravo: "Tu sais maintenant ce que ressent un robot : il suit les ordres, un par un.",
    world: { rows: ["R"], goals: [] },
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
    world: { rows: ["....", ".R..", "....", "...."], goals: [] },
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
    consigne: "Le grand défi du jardin ! Plante la graine dans le trou ET arrose la plante. Le rover a sa pince et son arrosoir.",
    bravo: "Le jardin de Mame est magnifique. Tu as fini le chantier du jardin !",
    world: { rows: ["Rn*w", "...p"], goals: [{ kind: "plant" }, { kind: "water" }] },
    theme: "jardin",
    robot: { model: "rover", fixed: [...ROVER, "pince", "arrosoir"] },
    palette: [...ARROWS, "pick", "drop", "water"],
    maxBlocks: 8,
    par: 7,
    solution: [R, PICK, R, R, WATER, D, DROP],
    solutionParts: [...ROVER, "pince", "arrosoir"],
    axes: ["B", "F"],
    enVrai: { robot: BEEBOT, sansRobot: "Le petit jardin de l'école : chaque équipe écrit le programme du jardinier." },
  },

  // ── Avant-goût des chantiers suivants ───────────────────────────────────
  {
    id: "cp-2-1",
    chantier: "cp",
    etape: 2,
    number: 1,
    title: "L'âne sur le chemin",
    kind: "program",
    consigne: "Ce chariot a un capteur d'obstacle : il sent ce qui est devant lui. Avec deux cartes seulement, fais-le avancer jusqu'à l'âne, sans le toucher.",
    bravo: "Le capteur a senti l'âne, et le chariot s'est arrêté tout seul !",
    world: { rows: ["R...GA", "......"], goals: [{ kind: "reach" }] },
    theme: "marche",
    robot: { model: "chariot", fixed: [...ROVER, "capteur-obstacle"] },
    palette: [...ARROWS, "until-obstacle", "end"],
    maxBlocks: 2,
    par: 2,
    solution: [{ kind: "until", cond: { kind: "obstacleAhead" }, body: [R] }],
    solutionParts: [...ROVER, "capteur-obstacle"],
    axes: ["C"],
    enVrai: {
      robot: "Thymio, comportement « peureux » (rouge) : il recule devant la main. mBot : son capteur à ultrasons mesure la distance.",
      sansRobot: "L'enfant-robot avance les bras tendus, et s'arrête dès que ses mains touchent quelque chose.",
    },
  },
  {
    id: "ce1-1-1",
    chantier: "ce1",
    etape: 1,
    number: 1,
    title: "La pirogue a un avant",
    kind: "program",
    consigne: "La pirogue ne connaît pas « en haut » ou « en bas ». Elle sait seulement avancer, ou tourner sur place. Attention : sa gauche n'est pas toujours ta gauche !",
    bravo: "Tu t'es mis à la place de la pirogue. Bien navigué !",
    world: { rows: ["R..S", "S.G."], heading: "right", goals: [{ kind: "reach" }] },
    theme: "fleuve",
    robot: { model: "pirogue", fixed: ROVER },
    palette: ["forward", "turn-left", "turn-right"],
    maxBlocks: 8,
    par: 5,
    solution: [F, TR, F, TL, F],
    solutionParts: ROVER,
    axes: ["B"],
    enVrai: {
      robot: "Blue-Bot et Thymio tournent sur place : ils n'ont pas de « haut », seulement un avant.",
      sansRobot: "L'enfant-robot ne fait que « avance » et « tourne ». Qui le guide jusqu'à la porte ?",
    },
  },
  {
    id: "ce2-1-5",
    chantier: "ce2",
    etape: 1,
    number: 5,
    title: "Suis les dalles",
    kind: "program",
    consigne: "Le robot arroseur lit la couleur du sol avec son capteur. Écris UN programme : avance jusqu'à la dalle verte, et tourne à droite à chaque dalle rouge.",
    bravo: "Ton robot décide tout seul, grâce à son capteur. Sentir, décider, agir !",
    world: { rows: ["R..r", "....", "v..r"], heading: "right", goals: [{ kind: "reachColor", color: "v" }] },
    theme: "champs",
    robot: { model: "arroseur", fixed: [...ROVER, "capteur-couleur"] },
    palette: ["forward", "turn-left", "turn-right", "until-green", "if-red", "end"],
    maxBlocks: 6,
    par: 4,
    solution: [{ kind: "until", cond: { kind: "onColor", color: "v" }, body: [{ kind: "if", cond: { kind: "onColor", color: "r" }, then: [TR] }, F] }],
    solutionParts: [...ROVER, "capteur-couleur"],
    axes: ["A", "C"],
    enVrai: {
      robot: "Thymio (capteurs du dessous), mBot (suiveur de ligne), LEGO (capteur de couleur) : posez des feuilles de couleur au sol.",
      sansRobot: "L'enfant-robot regarde ses pieds : sur une feuille rouge, il tourne à droite ; sur la verte, il s'arrête.",
    },
  },
];

export const CHANTIERS: Record<ChantierId, { title: string; robot: string; etapes: readonly string[] }> = {
  ci: { title: "Le jardin de Mame", robot: "Le rover du jardin", etapes: ["Le rover se réveille", "Porter et déposer", "Le jardin grandit"] },
  cp: { title: "Le porteur du marché", robot: "Le chariot", etapes: ["Les grandes courses", "Le robot s'arrête tout seul", "Le bon robot pour le bon travail"] },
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
