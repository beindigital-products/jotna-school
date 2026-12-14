/**
 * LE NIVEAU 6 : « MISSION RECYCLAGE » (CM2, 21 missions).
 *
 * Le quartier trie ses déchets. Le robot trieur roule seul dans le centre de
 * tri, fait marcher ses machines, puis apprend à ranger chaque déchet. Trois
 * étapes de six missions et un défi (`docs/module-robotique.md`, §4) :
 * 1. Le robot autonome : deux capteurs ensemble (la ligne noire et la dalle
 *    verte), calibrer un seuil (`World.offset`), suivre une ligne, éviter les
 *    obstacles, le bruit du capteur (`World.noise`) et la mesure en double.
 * 2. Mécanismes : bielle, came, crémaillère (le moteur tourne, la machine
 *    pousse), solide ou fragile (`World.heavy`), blocs à réglage (« avance 3 »),
 *    du bloc au texte (`Mission.text`).
 * 3. Un robot qui apprend : le trieur range chaque déchet dans le bac de
 *    l'exemple qui lui ressemble le plus (`World.sort`). De mauvais exemples, et
 *    il se trompe.
 *
 * Mêmes règles que les niveaux 1 à 5 : le « par » est le minimum (solveur),
 * la notion visée est nécessaire (`needs`), plusieurs mondes par mission.
 */

import type { Bin, Block, Part, WasteKind, World } from "./engine";
import type { Mission } from "./missions";

const F: Block = { kind: "forward" };
const F2: Block = { kind: "forward", n: 2 };
const F3: Block = { kind: "forward", n: 3 };
const TL: Block = { kind: "turn", side: "left" };
const TR: Block = { kind: "turn", side: "right" };
const OP: Block = { kind: "operate" };
const PICK: Block = { kind: "pick" };
const DROP: Block = { kind: "drop" };
const untilGreen = (...body: Block[]): Block => ({ kind: "until", cond: { kind: "onColor", color: "v" }, body });
const untilNear = (cells: number, ...body: Block[]): Block => ({ kind: "until", cond: { kind: "near", cells }, body });
const untilNearTwice = (...body: Block[]): Block => ({ kind: "until", cond: { kind: "near", cells: 2, twice: true }, body });
const ifLine = (side: "ahead" | "left" | "right", ...then: Block[]): Block => ({ kind: "if", cond: { kind: "line", side }, then });
const ex = (item: WasteKind, bin: Bin): Block => ({ kind: "example", item, bin });

/** Suivre une ligne qui tourne à droite : la dalle verte arrête le robot. */
const FOLLOW_RIGHT = untilGreen(ifLine("right", TR), F);
/** Suivre une ligne en zigzag : elle tourne à gauche, puis à droite. */
const FOLLOW = untilGreen(ifLine("left", TL), ifLine("right", TR), F);

const BASE: readonly Part[] = ["roues", "pile"];
const LINE: readonly Part[] = [...BASE, "capteur-ligne"];
const TWO_SENSORS: readonly Part[] = [...LINE, "capteur-couleur"];
const DISTANCE: readonly Part[] = [...BASE, "capteur-distance"];
const SORTER: readonly Part[] = [...BASE, "camera"];

const world = (rows: readonly string[], goals: World["goals"], heading: World["heading"] = "right", extra: Partial<World> = {}): World => ({
  rows,
  goals,
  heading,
  ...extra,
});
const REACH: World["goals"] = [{ kind: "reach" }];
const GREEN_END: World["goals"] = [{ kind: "reachColor", color: "v" }];
const BEFORE: World["goals"] = [{ kind: "nearObstacle" }];
const MACHINES: World["goals"] = [{ kind: "operate" }];
const DELIVER: World["goals"] = [{ kind: "deliver" }];
const SORTED: World["goals"] = [{ kind: "sort" }];
const sorting = (rows: readonly string[]): World => world(rows, SORTED, "down", { sort: true });

const TRIEUR = { model: "trieur" as const };
const common = { chantier: "cm2" as const, theme: "tri" as const };

const MICROBIT =
  "micro:bit sur une voiture (Cutebot, Maqueen) ou mBot : deux capteurs de ligne sous le robot, et le capteur à ultrasons devant.";

// Une ligne qui tourne toujours à droite, et la dalle verte au bout.
// Hors de la ligne, des balles de déchets : le robot ne coupe pas à travers.
const SPIRAL_A = ["Rkkk", "SSSk", "Svkk"];
const SPIRAL_B = ["Rkkkk", "SSSSk", "SvSSk", "SkSSk", "Skkkk"];
// Une ligne en escalier : à droite, en bas, à droite, en bas…
const STAIRS_A = ["RkkSS", "SSkSS", "SSkkv"];
const STAIRS_B = ["RSSSSS", "kkkSSS", "SSkSSS", "SSkkkS", "SSSSkv"];

// Le robot tourne à gauche dès qu'un obstacle est à une case : un serpentin jusqu'à la dalle verte.
const AVOID = untilGreen({ kind: "if", cond: { kind: "near", cells: 2 }, then: [TL] }, F);
const SNAKE_A = ["SSSS.SS", ".....SS", "SvSS.SS", "SSSS.SS", "SSSS.SS", "R.....S"];
const SNAKE_B = ["SSSSSSS", "SSSS.SS", ".....SS", "SvSS.SS", "SSSS.SS", "R.....S"];
const AVOIDER: readonly Part[] = [...BASE, "capteur-distance", "capteur-couleur"];

// Suivre la ligne jusqu'à la presse, et s'arrêter juste devant (le capteur voit une case de trop).
// La ligne tourne là où la voie reste libre devant : la distance seule ne dit pas où tourner.
const LINE_TO_PRESS_A = ["Rkkk..S", "SSSkSSS", "SSSkSSS", "SSSGSSS", "SSSCSSS"];
const LINE_TO_PRESS_B = ["Rkkkkk..", "SSSSSkSS", "SSSSSkSS", "SCGkkkSS", "SSSSS.SS"];
const LINE_TO_PRESS = untilNear(2, F, ifLine("right", TR));
const AUTONOMOUS: readonly Part[] = [...LINE, "capteur-distance"];

export const CM2_MISSIONS: readonly Mission[] = [
  // ── Étape 1 · Le robot autonome ──────────────────────────────────────────
  {
    ...common,
    id: "cm2-1-1",
    etape: 1,
    number: 1,
    title: "Deux capteurs ensemble",
    kind: "program",
    consigne:
      "Le trieur a deux capteurs sous lui : celui de la ligne noire et celui de la couleur. Avance jusqu'à la dalle verte ; quand la ligne est à ta droite, tourne à droite.",
    bravo: "Un capteur pour la route, un autre pour l'arrivée : ton robot roule tout seul !",
    world: world(SPIRAL_A, GREEN_END),
    more: [{ world: world(SPIRAL_B, GREEN_END), solution: [FOLLOW_RIGHT], par: 4 }],
    robot: { ...TRIEUR, fixed: TWO_SENSORS },
    palette: ["forward", "turn-right", "if-line-right", "until-green", "end"],
    maxBlocks: 8,
    par: 4,
    solution: [FOLLOW_RIGHT],
    solutionParts: TWO_SENSORS,
    needs: ["if-line-right", "capteur-ligne", "capteur-couleur"],
    axes: ["B", "C"],
    enVrai: {
      robot: MICROBIT,
      sansRobot: "Une ligne de scotch noir au sol et une feuille verte au bout : l'enfant-robot suit la ligne les yeux baissés.",
    },
  },
  {
    ...common,
    id: "cm2-1-2",
    etape: 1,
    number: 2,
    title: "Calibrer un seuil",
    kind: "program",
    consigne:
      "Ce capteur de distance est mal réglé : il voit toujours une case de trop. Arrête le robot juste devant la presse, sans la toucher. Quel seuil faut-il ?",
    bravo: "Calibrer, c'est régler le capteur sur la vraie distance. Arrêté pile devant la presse !",
    world: world(["R.....C"], BEFORE, "right", { offset: 1 }),
    more: [{ world: world(["R", ".", ".", ".", ".", ".", ".", "C"], BEFORE, "down", { offset: 2 }), solution: [untilNear(3, F)], par: 2 }],
    robot: { ...TRIEUR, fixed: DISTANCE },
    palette: ["forward", "until-near-1", "until-near-2", "until-near-3", "end"],
    maxBlocks: 6,
    par: 2,
    solution: [untilNear(2, F)],
    solutionParts: DISTANCE,
    needs: ["until-near-2"],
    axes: ["B", "C"],
    enVrai: {
      robot: "Posez le robot à 10 cm d'un mur et affichez ce que lit le capteur : est-ce bien 10 ? Notez l'écart, et corrigez le seuil.",
      sansRobot: "Un enfant estime à l'œil la distance d'un mur en pas, un autre la mesure : de combien se trompe-t-il ?",
    },
  },
  {
    ...common,
    id: "cm2-1-3",
    etape: 1,
    number: 3,
    title: "Suivre une ligne en zigzag",
    kind: "program",
    consigne:
      "La ligne tourne à droite, puis à gauche, puis encore à droite. Le robot regarde de chaque côté : si la ligne est à gauche, il tourne à gauche ; à droite, à droite. Puis il avance, jusqu'à la dalle verte.",
    bravo: "Ton robot corrige sa route à chaque pas : c'est comme ça que roulent les robots des usines !",
    world: world(STAIRS_A, GREEN_END),
    more: [{ world: world(STAIRS_B, GREEN_END, "down"), solution: [FOLLOW], par: 6 }],
    robot: { ...TRIEUR, fixed: TWO_SENSORS },
    palette: ["forward", "turn-left", "turn-right", "if-line-left", "if-line-right", "until-green", "end"],
    maxBlocks: 9,
    par: 6,
    solution: [FOLLOW],
    solutionParts: TWO_SENSORS,
    needs: ["capteur-ligne"],
    axes: ["B", "C"],
    enVrai: {
      robot: "Un parcours en zigzag de scotch noir : le robot à deux capteurs de ligne corrige à gauche, puis à droite.",
      sansRobot: "L'enfant-robot suit une ligne de craie en zigzag ; un camarade dit seulement « ligne à gauche » ou « ligne à droite ».",
    },
  },
  {
    ...common,
    id: "cm2-1-4",
    etape: 1,
    number: 4,
    title: "Éviter les obstacles",
    kind: "program",
    consigne:
      "Des balles de déchets barrent le chemin. Quand un obstacle est à moins de deux cases, tourne à gauche ; puis avance. Recommence jusqu'à la dalle verte.",
    bravo: "Le capteur de distance voit l'obstacle avant le choc : ton robot l'évite tout seul !",
    world: world(SNAKE_A, GREEN_END),
    more: [{ world: world(SNAKE_B, GREEN_END), solution: [AVOID], par: 4 }],
    robot: { ...TRIEUR, fixed: AVOIDER },
    palette: ["forward", "turn-left", "turn-right", "if-near-2", "until-green", "end"],
    maxBlocks: 8,
    par: 4,
    solution: [AVOID],
    solutionParts: AVOIDER,
    needs: ["if-near-2", "capteur-distance"],
    axes: ["B", "C"],
    enVrai: {
      robot: "Un robot à ultrasons dans un couloir de cartons : « si distance < 10 cm, tourne à gauche, sinon avance ».",
      sansRobot: "L'enfant-robot avance les yeux fermés ; un camarade dit « obstacle ! » quand il est à un pas d'un mur.",
    },
  },
  {
    ...common,
    id: "cm2-1-5",
    etape: 1,
    number: 5,
    title: "Le bruit du capteur",
    kind: "predict",
    consigne:
      "Une mouche passe devant le capteur : une fois, il croit voir un obstacle tout près. Le robot avance jusqu'à deux cases du mur. Où va-t-il s'arrêter ? Touche la case.",
    bravo: "Un capteur se trompe parfois : c'est le bruit. Le robot s'arrête trop tôt, et tu l'avais prévu !",
    world: world(["R......S"], BEFORE, "right", { noise: [2] }),
    more: [
      {
        world: world(["R", ".", ".", ".", ".", ".", ".", "S"], BEFORE, "down", { noise: [4] }),
        start: [untilNear(2, F)],
        solution: [untilNear(2, F)],
        par: 2,
      },
    ],
    robot: { ...TRIEUR, fixed: DISTANCE },
    palette: [],
    maxBlocks: 2,
    par: 2,
    start: [untilNear(2, F)],
    solution: [untilNear(2, F)],
    solutionParts: DISTANCE,
    axes: ["B", "C"],
    enVrai: {
      robot: "Affichez la distance lue par le robot dix fois de suite sans bouger : les nombres changent-ils un peu ?",
      sansRobot: "Trois enfants mesurent la même table au pas : trouvent-ils tous la même chose ?",
    },
  },
  {
    ...common,
    id: "cm2-1-6",
    etape: 1,
    number: 6,
    title: "Le robot qui hésite",
    kind: "debug",
    consigne:
      "Le capteur entend un faux écho, et le robot s'arrête bien avant le drapeau. Une seule carte est fausse : choisis la carte qui mesure deux fois avant de s'arrêter.",
    bravo: "Mesurer deux fois avant de croire le capteur : le faux écho ne trompe plus ton robot !",
    world: world(["R...G.S"], REACH, "right", { noise: [1] }),
    more: [
      {
        world: world(["R", ".", ".", ".", ".", "G", ".", "S"], REACH, "down", { noise: [2] }),
        start: [untilNear(2, F)],
        solution: [untilNearTwice(F)],
        par: 2,
      },
    ],
    robot: { ...TRIEUR, fixed: DISTANCE },
    palette: ["forward", "until-near-2", "until-near-2-twice", "end"],
    maxBlocks: 6,
    par: 2,
    start: [untilNear(2, F)],
    solution: [untilNearTwice(F)],
    solutionParts: DISTANCE,
    needs: ["until-near-2-twice"],
    axes: ["B", "C"],
    enVrai: {
      robot: "Sur micro:bit : ne s'arrêter que si deux mesures de suite disent « moins de 10 cm ».",
      sansRobot: "Le camarade crie « stop » une fois pour rire : l'enfant-robot attend qu'il le redise avant de s'arrêter.",
    },
  },
  {
    ...common,
    id: "cm2-1-7",
    etape: 1,
    number: 7,
    title: "Le robot autonome",
    kind: "program",
    defi: true,
    consigne:
      "Défi ! Suis la ligne jusqu'au drapeau, juste devant la presse, sans la toucher. Deux capteurs ensemble : la ligne et la distance. Attention : le capteur de distance voit une case de trop.",
    bravo: "Défi réussi ! Deux capteurs, un seuil bien réglé : ton robot travaille tout seul.",
    world: world(LINE_TO_PRESS_A, REACH, "right", { offset: 1 }),
    more: [{ world: world(LINE_TO_PRESS_B, REACH, "right", { offset: 1 }), solution: [LINE_TO_PRESS], par: 4 }],
    robot: { ...TRIEUR, fixed: AUTONOMOUS },
    palette: ["forward", "turn-right", "if-line-right", "until-near-1", "until-near-2", "end"],
    maxBlocks: 9,
    par: 4,
    solution: [LINE_TO_PRESS],
    solutionParts: AUTONOMOUS,
    needs: ["until-near-2", "if-line-right"],
    axes: ["B", "C"],
    enVrai: {
      robot: "Un parcours de scotch noir qui mène à un carton : le robot suit la ligne, puis s'arrête à 5 cm du carton.",
      sansRobot: "L'enfant-robot suit une ligne de craie, puis s'arrête à un pas du mur, les yeux fermés, guidé par un camarade.",
    },
  },

  // ── Étape 2 · Mécanismes ─────────────────────────────────────────────────
  {
    ...common,
    id: "cm2-2-1",
    etape: 2,
    number: 1,
    title: "Bielle, came, crémaillère",
    kind: "build",
    consigne:
      "Le moteur tourne, mais les machines ont besoin d'autre chose : la barrière monte, la presse tape, la pompe pousse. Pour chaque machine, choisis le mécanisme qui change le tour du moteur en mouvement droit.",
    bravo: "La crémaillère lève la barrière, la came fait taper la presse, la bielle pousse la pompe : tourner est devenu pousser !",
    world: world(["R.BC", "SS.Q"], MACHINES),
    more: [{ world: world(["C.", "BQ", "R."], MACHINES, "up"), start: [OP, F, OP, TR, OP], solution: [OP, F, OP, TR, OP], par: 5 }],
    robot: {
      ...TRIEUR,
      fixed: BASE,
      slots: [
        { slot: "avant", options: ["cremaillere", "ruban"] },
        { slot: "ventre", options: ["engrenage-fort", "bielle"] },
        { slot: "dessus", options: ["came", "camera"] },
      ],
    },
    palette: [],
    maxBlocks: 8,
    par: 8,
    start: [F, OP, F, OP, TR, F, TL, OP],
    solution: [F, OP, F, OP, TR, F, TL, OP],
    solutionParts: [...BASE, "cremaillere", "bielle", "came"],
    needs: ["cremaillere", "bielle", "came"],
    axes: ["D"],
    enVrai: {
      robot: "Avec un kit (LEGO, carton et attaches parisiennes) : fabriquez une came sur un axe ; faites-la tourner, et regardez la tige monter et descendre.",
      sansRobot: "Cherchez à la maison : une machine à coudre (bielle), un cric de voiture (crémaillère), une boîte à musique (came).",
    },
  },
  {
    ...common,
    id: "cm2-2-2",
    etape: 2,
    number: 2,
    title: "Solide ou fragile ?",
    kind: "build",
    consigne:
      "Le seau est plein de bouteilles : il est lourd. Le ruban adhésif tient la pince, mais il lâchera. Le renfort en métal est plus lourd, mais solide. Lequel monter ?",
    bravo: "Pour une charge lourde, il faut une pièce solide : le renfort a tenu !",
    world: world(["RuK"], DELIVER, "right", { heavy: true }),
    more: [{ world: world(["R", "u", ".", "K"], DELIVER, "down", { heavy: true }), start: [F, PICK, F, F, DROP], solution: [F, PICK, F, F, DROP], par: 5 }],
    robot: { ...TRIEUR, fixed: [...BASE, "pince"], slots: [{ slot: "dessus", options: ["ruban", "renfort"] }] },
    palette: [],
    maxBlocks: 5,
    par: 4,
    start: [F, PICK, F, DROP],
    solution: [F, PICK, F, DROP],
    solutionParts: [...BASE, "pince", "renfort"],
    needs: ["renfort"],
    axes: ["D"],
    enVrai: {
      robot: "Accrochez des poids de plus en plus lourds à la pince du robot : avec du scotch, puis avec une vis. Lequel tient ?",
      sansRobot: "Fabriquez deux ponts en papier, l'un plié en accordéon : lequel porte le plus de pièces de monnaie ?",
    },
  },
  {
    ...common,
    id: "cm2-2-3",
    etape: 2,
    number: 3,
    title: "Blocs à réglage",
    kind: "program",
    consigne: "Nouvelles cartes : « avance 2 » et « avance 3 ». Une seule carte, et le robot fait plusieurs pas. Va jusqu'au drapeau avec le moins de cartes possible.",
    bravo: "Une carte avec un réglage remplace plusieurs cartes : ton programme est plus court !",
    world: world(["R......G"], REACH),
    more: [{ world: world(["R....S", "SSSS.S", "SSSS.S", "SSSS.G"], REACH), solution: [F3, F, TR, F3, TL, F], par: 6 }],
    robot: { ...TRIEUR, fixed: BASE },
    palette: ["forward", "forward-2", "forward-3", "turn-left", "turn-right"],
    maxBlocks: 8,
    par: 3,
    solution: [F3, F3, F],
    solutionParts: BASE,
    needs: ["forward-3"],
    axes: ["B", "C"],
    enVrai: {
      robot: "Dans MakeCode ou mBlock : « avance pendant 2 secondes », « tourne de 90 degrés » : chaque bloc a son réglage.",
      sansRobot: "Donnez des ordres à l'enfant-robot avec un nombre : « avance 3 », « tourne 1 ».",
    },
  },
  {
    ...common,
    id: "cm2-2-4",
    etape: 2,
    number: 4,
    title: "Du bloc au texte",
    kind: "program",
    text: true,
    consigne:
      "Les vrais ingénieurs écrivent leurs programmes en texte. Ici, chaque carte est une ligne : « avance(3) », « actionne() ». Lève la barrière et rejoins le drapeau.",
    bravo: "Tu as écrit ton premier programme en texte : c'est le même que les blocs, avec des mots !",
    world: world(["R.B....G"], REACH),
    more: [{ world: world(["R", ".", "B", ".", ".", ".", "G"], REACH, "down"), solution: [F, OP, F3, F2], par: 4 }],
    robot: { ...TRIEUR, fixed: [...BASE, "cremaillere"] },
    palette: ["forward", "forward-2", "forward-3", "turn-right", "operate"],
    maxBlocks: 8,
    par: 4,
    solution: [F, OP, F3, F3],
    solutionParts: [...BASE, "cremaillere"],
    needs: ["forward-3"],
    axes: ["B", "C"],
    enVrai: {
      robot: "Dans MakeCode, passez de « Blocs » à « Python » : le même programme s'écrit en lignes de texte.",
      sansRobot: "Écrivez le programme au tableau en texte, une ligne par carte, puis jouez-le.",
    },
  },
  {
    ...common,
    id: "cm2-2-5",
    etape: 2,
    number: 5,
    title: "Quel mécanisme ?",
    kind: "predict",
    consigne:
      "Ce robot a une crémaillère et une came, mais pas de bielle. Il doit actionner chaque machine sur son chemin. Où va-t-il s'arrêter ? Touche la case.",
    bravo: "Sans bielle, la pompe ne marche pas : le robot s'arrête devant elle. Bien prévu !",
    world: world(["R.B.Q"], MACHINES),
    more: [{ world: world(["RB.", "S.Q"], MACHINES), start: [OP, F, F, TR, OP], solution: [OP, F, F, TR, OP], par: 5 }],
    robot: { ...TRIEUR, fixed: [...BASE, "cremaillere", "came"] },
    palette: [],
    maxBlocks: 5,
    par: 5,
    start: [F, OP, F, F, OP],
    solution: [F, OP, F, F, OP],
    solutionParts: [...BASE, "cremaillere", "came"],
    axes: ["D"],
    enVrai: {
      robot: "Montrez trois machines de la classe (une pompe à vélo, une agrafeuse, un tire-bouchon) : quel mécanisme cachent-elles ?",
      sansRobot: "Dessinez une machine et la pièce qui la fait marcher : qu'arrive-t-il si on enlève la pièce ?",
    },
  },
  {
    ...common,
    id: "cm2-2-6",
    etape: 2,
    number: 6,
    title: "La came qui coince",
    kind: "debug",
    consigne:
      "Le robot arrive près de la presse, mais la came tape dans le vide : il ne regarde pas la presse ! Une seule carte est fausse. Trouve-la et change-la.",
    bravo: "Face à la presse, la came la fait taper. Bien réparé !",
    world: world(["R..", "S.C"], MACHINES),
    more: [{ world: world(["SCSSS", "S...R"], MACHINES, "left"), start: [F3, TL, OP], solution: [F3, TR, OP], par: 3 }],
    robot: { ...TRIEUR, fixed: [...BASE, "came"] },
    palette: ["forward", "forward-2", "forward-3", "turn-left", "turn-right", "operate"],
    maxBlocks: 6,
    par: 3,
    start: [F2, TL, OP],
    solution: [F2, TR, OP],
    solutionParts: [...BASE, "came"],
    axes: ["C", "D"],
    enVrai: {
      robot: "Le robot doit pousser un bouton : s'il arrive de travers, il pousse dans le vide. Comment le placer ?",
      sansRobot: "L'enfant-robot doit taper sur une table avec le poing, mais il lui tourne le dos : quel ordre corriger ?",
    },
  },
  {
    ...common,
    id: "cm2-2-7",
    etape: 2,
    number: 7,
    title: "Le centre de tri tourne",
    kind: "program",
    defi: true,
    consigne:
      "Défi ! Monte les mécanismes qu'il faut, lève la barrière, puis va faire taper la presse. Utilise les cartes à réglage pour un programme court.",
    bravo: "Défi réussi ! Les bons mécanismes, un programme court : le centre de tri tourne.",
    world: world(["R.B...C"], MACHINES),
    more: [
      {
        world: world(["R", ".", ".", "B", ".", ".", ".", ".", "C"], MACHINES, "down"),
        solution: [F2, OP, F3, F2, OP],
        par: 5,
      },
    ],
    robot: {
      ...TRIEUR,
      fixed: BASE,
      slots: [
        { slot: "avant", options: ["cremaillere", "ruban"] },
        { slot: "dessus", options: ["came", "camera"] },
      ],
    },
    palette: ["forward", "forward-2", "forward-3", "turn-left", "turn-right", "operate"],
    maxBlocks: 8,
    par: 5,
    solution: [F, OP, F3, F, OP],
    solutionParts: [...BASE, "cremaillere", "came"],
    needs: ["cremaillere", "came", "forward-3"],
    axes: ["B", "D"],
    enVrai: {
      robot: "Un robot avec une came ou une crémaillère en LEGO ou en carton : il lève une barrière en papier, puis tape un tampon.",
      sansRobot: "Dessinez le plan du centre de tri : où sont les machines, et quel mécanisme fait marcher chacune ?",
    },
  },

  // ── Étape 3 · Un robot qui apprend ───────────────────────────────────────
  {
    ...common,
    id: "cm2-3-1",
    etape: 3,
    number: 1,
    title: "Apprendre au trieur",
    kind: "program",
    consigne:
      "Le trieur a une caméra, mais il ne sait pas encore trier. Montre-lui des exemples : « la bouteille va au plastique ». Pour chaque déchet du tapis, il choisira le bac de l'exemple qui lui ressemble le plus.",
    bravo: "Avec de bons exemples, ton trieur a appris tout seul : c'est comme ça qu'apprennent les intelligences artificielles !",
    world: sorting(["R..", "bcj"]),
    more: [{ world: sorting(["R...", "jocb"]), solution: [ex("journal", "papier"), ex("canette", "metal"), ex("bouteille", "plastique")], par: 3 }],
    robot: { ...TRIEUR, fixed: SORTER },
    palette: ["ex-bouteille-plastique", "ex-bouteille-metal", "ex-canette-metal", "ex-canette-plastique", "ex-journal-papier", "ex-journal-verre"],
    maxBlocks: 6,
    par: 3,
    solution: [ex("bouteille", "plastique"), ex("canette", "metal"), ex("journal", "papier")],
    solutionParts: SORTER,
    needs: ["ex-journal-papier", "camera"],
    axes: ["F", "G"],
    enVrai: {
      robot:
        "Avec Teachable Machine ou l'extension « IA » de mBlock : montrez à la webcam dix photos de bouteilles et dix de canettes, puis testez avec un objet nouveau.",
      sansRobot: "Un enfant joue le trieur : il ne connaît que les exemples posés devant lui, et range chaque déchet près de celui qui lui ressemble.",
    },
  },
  {
    ...common,
    id: "cm2-3-2",
    etape: 3,
    number: 2,
    title: "Quand les exemples sont mauvais",
    kind: "predict",
    consigne:
      "Le trieur n'a vu que trois exemples. Il range chaque déchet comme l'exemple qui lui ressemble le plus (couleur, poids, forme), et à égalité, comme le premier exemple. Sur quel déchet va-t-il se tromper ? Touche la case.",
    bravo: "Avec peu d'exemples, ou des exemples mal choisis, une machine qui apprend se trompe. Bien prévu !",
    world: sorting(["R...", "cjeb"]),
    more: [
      {
        world: sorting(["R..", "bcd"]),
        start: [ex("bouteille", "plastique"), ex("canette", "metal"), ex("journal", "papier")],
        solution: [ex("bouteille", "plastique"), ex("canette", "metal"), ex("journal", "papier")],
        par: 3,
      },
    ],
    robot: { ...TRIEUR, fixed: SORTER },
    palette: [],
    maxBlocks: 3,
    par: 3,
    start: [ex("canette", "metal"), ex("journal", "papier"), ex("bocal", "verre")],
    solution: [ex("canette", "metal"), ex("journal", "papier"), ex("bocal", "verre")],
    solutionParts: SORTER,
    axes: ["F", "G"],
    enVrai: {
      robot: "Entraînez Teachable Machine seulement avec des bouteilles bleues : reconnaît-il une bouteille verte ?",
      sansRobot: "Montrez seulement des chats noirs à un camarade « robot » : que dit-il devant un chat blanc ?",
    },
  },
  {
    ...common,
    id: "cm2-3-3",
    etape: 3,
    number: 3,
    title: "Le tri qui dérape",
    kind: "debug",
    consigne: "Quelqu'un a donné un mauvais exemple au trieur, et il range mal les déchets. Une seule carte est fausse. Trouve-la et change-la.",
    bravo: "Un seul mauvais exemple, et la machine se trompait. Corrigé : le tri est juste !",
    world: sorting(["R..", "bcj"]),
    more: [
      {
        world: sorting(["R...", "ejcb"]),
        start: [ex("bocal", "verre"), ex("journal", "verre"), ex("canette", "metal"), ex("bouteille", "plastique")],
        solution: [ex("bocal", "verre"), ex("journal", "papier"), ex("canette", "metal"), ex("bouteille", "plastique")],
        par: 4,
      },
    ],
    robot: { ...TRIEUR, fixed: SORTER },
    palette: ["ex-bouteille-plastique", "ex-canette-metal", "ex-canette-plastique", "ex-journal-papier", "ex-journal-verre", "ex-bocal-verre"],
    maxBlocks: 6,
    par: 3,
    start: [ex("bouteille", "plastique"), ex("canette", "plastique"), ex("journal", "papier")],
    solution: [ex("bouteille", "plastique"), ex("canette", "metal"), ex("journal", "papier")],
    solutionParts: SORTER,
    axes: ["F", "G"],
    enVrai: {
      robot: "Dans Teachable Machine, glissez une photo de canette dans la classe « plastique » : que devient le tri ?",
      sansRobot: "Posez une étiquette fausse sur un exemple : le « robot » range mal. Qui trouve l'erreur le premier ?",
    },
  },
  {
    ...common,
    id: "cm2-3-4",
    etape: 3,
    number: 4,
    title: "Robots, emploi et déchets électroniques",
    kind: "debranche",
    optional: true,
    consigne: "Aujourd'hui, pas d'écran. Les robots changent les métiers, et les vieux téléphones deviennent des déchets. Parlons-en.",
    bravo: "Un robot aide, mais il faut penser aux gens qui travaillent et à la planète. Tu as réfléchi comme un ingénieur responsable !",
    world: world(["R"], []),
    robot: { ...TRIEUR, fixed: BASE },
    palette: [],
    maxBlocks: 0,
    par: 0,
    solution: [],
    solutionParts: BASE,
    axes: ["G"],
    activity: [
      "Qui trie les déchets dans ton quartier ? Demande à un adulte comment ce travail se fait.",
      "Si un robot trie à leur place, que deviennent ces personnes ? Cherche des métiers nouveaux : réparer, programmer, surveiller les robots.",
      "Un vieux téléphone contient des métaux rares et des produits dangereux : il ne va pas à la poubelle. Où peut-on le déposer ?",
      "Au Sénégal, des réparateurs redonnent vie aux téléphones et aux radios : connais-tu un réparateur près de chez toi ?",
      "Écris deux phrases : ce qu'un robot trieur apporte, et ce à quoi il faut faire attention.",
    ],
    enVrai: {
      robot: "Démontez un vieux jouet électronique (piles retirées, avec un adulte) : triez le plastique, le métal et la carte électronique.",
      sansRobot: "C'est déjà une activité sans robot : à faire en classe ou en famille.",
    },
  },
  {
    ...common,
    id: "cm2-3-5",
    etape: 3,
    number: 5,
    title: "Mon robot : le plan",
    kind: "atelier",
    consigne:
      "Ton robot pour le quartier commence par un plan. Dessine-le sur une feuille : ses capteurs, ses mécanismes, son chemin. Puis essaie ici son trajet, comme tu veux.",
    bravo: "Un plan sur papier, un essai à l'écran : tu travailles comme une vraie équipe d'ingénieurs !",
    world: world(["Rkkk.", "SSSk.", "B..kG", "Q...C"], []),
    robot: { ...TRIEUR, fixed: [...AUTONOMOUS, "cremaillere", "bielle", "came"] },
    palette: ["forward", "forward-2", "turn-left", "turn-right", "operate", "if-line-right", "until-near-2", "end"],
    maxBlocks: 12,
    par: 12,
    solution: [F2, F],
    solutionParts: [...AUTONOMOUS, "cremaillere", "bielle", "came"],
    axes: ["F"],
    enVrai: {
      robot: "Chaque équipe dessine son robot avant de le construire, puis compare le dessin et le robot fini.",
      sansRobot: "Dessinez le plan de votre robot pour le quartier : à quoi sert-il, quelles pièces, quel trajet ?",
    },
  },
  {
    ...common,
    id: "cm2-3-6",
    etape: 3,
    number: 6,
    title: "Mon robot : l'essai",
    kind: "atelier",
    consigne: "Essaie ton trieur avec tes propres exemples. Change-les, regarde comment il range, et note ce qui marche.",
    bravo: "Tester, noter, recommencer : c'est ainsi qu'on améliore un robot !",
    world: world(["R.....", "bcojed"], [], "down", { sort: true }),
    robot: { ...TRIEUR, fixed: SORTER },
    palette: [
      "ex-bouteille-plastique",
      "ex-canette-metal",
      "ex-conserve-metal",
      "ex-journal-papier",
      "ex-bocal-verre",
      "ex-sac-plastique",
      "ex-bouteille-verre",
      "ex-sac-papier",
    ],
    maxBlocks: 8,
    par: 8,
    solution: [ex("bouteille", "plastique")],
    solutionParts: SORTER,
    axes: ["F", "G"],
    enVrai: {
      robot: "Testez votre trieur avec des objets que la classe n'a jamais montrés : lesquels range-t-il bien ?",
      sansRobot: "Notez dans un tableau chaque essai : les exemples donnés, les déchets bien rangés, les erreurs.",
    },
  },
  {
    ...common,
    id: "cm2-3-7",
    etape: 3,
    number: 7,
    title: "Chef-d'œuvre : le trieur du quartier",
    kind: "program",
    defi: true,
    consigne:
      "Chef-d'œuvre ! Tous les déchets du quartier arrivent sur le tapis. Apprends au trieur à les ranger dans les quatre bacs, avec le moins d'exemples possible. Puis présente ton robot à la classe.",
    bravo: "Chef-d'œuvre réussi ! Ton robot trie tout le quartier. Bravo, ingénieur : tu as fini tous les chantiers de Bitou !",
    world: sorting(["R....", "bcoje"]),
    more: [
      {
        world: sorting(["R.....", "dbcjeo"]),
        solution: [ex("sac", "plastique"), ex("canette", "metal"), ex("journal", "papier"), ex("bocal", "verre")],
        par: 4,
      },
    ],
    robot: { ...TRIEUR, fixed: SORTER },
    palette: ["ex-bouteille-plastique", "ex-sac-plastique", "ex-canette-metal", "ex-conserve-metal", "ex-journal-papier", "ex-bocal-verre"],
    maxBlocks: 8,
    par: 4,
    solution: [ex("bouteille", "plastique"), ex("canette", "metal"), ex("journal", "papier"), ex("bocal", "verre")],
    solutionParts: SORTER,
    needs: ["ex-bocal-verre", "ex-sac-plastique"],
    axes: ["F", "G"],
    enVrai: {
      robot: "Le projet de la classe : un trieur avec Teachable Machine ou une carte micro:bit et un capteur de couleur, présenté aux parents.",
      sansRobot: "Présentez votre robot à la classe : le besoin, les pièces, les exemples donnés, et les erreurs qu'il fait encore.",
    },
  },
];
