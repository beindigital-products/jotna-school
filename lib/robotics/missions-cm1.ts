/**
 * LE NIVEAU 5 : « LE ROBOT POMPIER DE LA VILLE » (CM1, 21 missions).
 *
 * Un robot pompier éteint les feux du quartier. Trois étapes de six missions et
 * un défi (`docs/module-robotique.md`, §4) :
 * 1. Mesurer la distance : le capteur de distance et son seuil (« jusqu'à
 *    distance < 2 »), « si… sinon », une variable (le compteur).
 * 2. Vite ou fort ? Les engrenages : le fort monte la rampe, le rapide arrive
 *    avant le feu rouge, la boîte de vitesses passe de l'un à l'autre.
 * 3. La démarche de l'ingénieur : le besoin, l'algorithme en mots puis en
 *    blocs, « mon bloc » (une fonction), tester et améliorer.
 *
 * Les feux (`x`) : on ne roule pas dessus, et s'en approcher juste à côté
 * brûle le robot ; la lance éteint le premier feu jusqu'à trois cases devant.
 * Un feu éteint reste des braises : on ne roule pas dessus non plus.
 *
 * Mêmes règles que les niveaux 1 à 4 : le « par » est le minimum (solveur),
 * la notion visée est nécessaire (`needs`), plusieurs mondes par mission.
 */

import type { Block, Part, World } from "./engine";
import type { Mission } from "./missions";

const F: Block = { kind: "forward" };
const TL: Block = { kind: "turn", side: "left" };
const TR: Block = { kind: "turn", side: "right" };
const WATER: Block = { kind: "water" };
const COUNT: Block = { kind: "count" };
const CALL: Block = { kind: "call" };
const SLOW: Block = { kind: "gear", fast: false };
const FAST: Block = { kind: "gear", fast: true };
const rep = (times: number, ...body: Block[]): Block => ({ kind: "repeat", times, body });
const untilNear = (cells: number, ...body: Block[]): Block => ({ kind: "until", cond: { kind: "near", cells }, body });
const ifNear = (then: Block[], otherwise: Block[]): Block => ({ kind: "if", cond: { kind: "near", cells: 2 }, then, else: otherwise });
const repeatCount = (...body: Block[]): Block => ({ kind: "repeatCount", body });
const define = (...body: Block[]): Block => ({ kind: "define", body });
/** Avancer jusqu'à deux cases du feu, puis l'éteindre : le geste du pompier. */
const APPROACH = untilNear(2, F);

const BASE: readonly Part[] = ["roues", "pile"];
/** Le robot pompier : le capteur de distance et la lance. */
const POMPIER_PARTS: readonly Part[] = [...BASE, "capteur-distance", "lance"];

const world = (rows: readonly string[], goals: World["goals"], heading: World["heading"] = "right", extra: Partial<World> = {}): World => ({
  rows,
  goals,
  heading,
  ...extra,
});
const REACH: World["goals"] = [{ kind: "reach" }];
const OUT: World["goals"] = [{ kind: "extinguish" }];
const gears = (extra: Partial<World> = {}): Partial<World> => ({ gears: true, ...extra });

const POMPIER = { model: "pompier" as const };
const common = { chantier: "cm1" as const, theme: "ville" as const };

const MICROBIT =
  "micro:bit sur une petite voiture, ou mBot : le capteur à ultrasons mesure la distance en centimètres ; le robot s'arrête à 20 cm du mur.";

// Une rue en L : jusqu'au mur, à droite, puis jusqu'au feu.
const L_STREET = ["R.....S", "SSSS.SS", "SSSS.SS", "SSSS.SS", "SSSS.SS", "SSSSxSS"];
// Deux feux : le premier au bout de la rue, le second en haut de la rue de gauche.
const TWO_FIRES = ["...x..", "......", "......", "......", "......", "R....x"];
const TWO_FIRES_B = ["R......", ".......", ".......", "......x", ".......", "x......"];
// Deux feux, et chaque fois le même geste : tourner à gauche, s'approcher, arroser (« mon bloc »).
// Les rues sont assez longues pour que compter les pas coûte plus de cartes que le capteur.
const FN_A = ["...x..", "......", "......", "......", "......", "R....x"];
const FN_B = ["x....R", "......", "......", "......", "......", "..x..."];
const FN_C = [".....x", "......", "x.....", "......", "......", ".....R"];
const FN_D = [".R.....", ".......", ".......", "......x", ".......", ".x....."];
const FIRE_BODY = define(TL, APPROACH, WATER);
const FIRE_PROGRAM: readonly Block[] = [FIRE_BODY, CALL, CALL];
// Compter ses pas jusqu'au feu, puis en faire autant vers la borne à eau (G).
const COUNT_A = [".......", ".......", ".......", "....G..", ".......", ".......", ".......", "R.....x"];
const COUNT_B = ["R......", ".......", ".......", ".......", "....G..", ".......", "x......"];
const COUNT_PROGRAM: readonly Block[] = [untilNear(2, F, COUNT), WATER, TL, repeatCount(F)];

export const CM1_MISSIONS: readonly Mission[] = [
  // ── Étape 1 · Mesurer la distance ────────────────────────────────────────
  {
    ...common,
    id: "cm1-1-1",
    etape: 1,
    number: 1,
    title: "Le capteur de distance et son seuil",
    kind: "program",
    consigne:
      "Le capteur de distance compte les cases libres jusqu'au feu. Trop près, le robot brûle ; trop loin, l'eau n'arrive pas. Avance jusqu'à deux cases du feu, puis arrose.",
    bravo: "Le seuil, c'est la distance où l'on change d'action. Ton robot s'est arrêté au bon endroit !",
    world: world(["R.....x"], OUT),
    more: [
      { world: world(["R.........x"], OUT), solution: [APPROACH, WATER], par: 3 },
      { world: world(["R", ".", ".", ".", ".", ".", ".", "x"], OUT, "down"), solution: [APPROACH, WATER], par: 3 },
    ],
    robot: { ...POMPIER, fixed: POMPIER_PARTS },
    palette: ["forward", "water", "until-near-2", "end"],
    maxBlocks: 9,
    par: 3,
    solution: [APPROACH, WATER],
    solutionParts: POMPIER_PARTS,
    needs: ["until-near-2", "capteur-distance"],
    axes: ["B", "C"],
    enVrai: {
      robot: MICROBIT,
      sansRobot: "L'enfant-robot avance vers le mur ; un camarade crie « stop » à deux pas. Puis on essaie à un pas : trop près !",
    },
  },
  {
    ...common,
    id: "cm1-1-2",
    etape: 1,
    number: 2,
    title: "Si… sinon",
    kind: "predict",
    consigne:
      "À chaque tour, le robot se demande : le feu est-il à moins de deux cases ? Si oui, il arrose ; sinon, il avance. Où sera-t-il à la fin ? Touche la case.",
    bravo: "« Si… sinon » : le robot fait toujours une des deux choses, jamais les deux. Bien lu !",
    world: world(["R...x"], OUT),
    more: [
      { world: world(["R.x.."], OUT), start: [rep(4, ifNear([WATER], [F]))], solution: [rep(4, ifNear([WATER], [F]))], par: 5 },
      { world: world(["R.....x"], OUT), start: [rep(4, ifNear([WATER], [F]))], solution: [rep(4, ifNear([WATER], [F]))], par: 5 },
    ],
    robot: { ...POMPIER, fixed: POMPIER_PARTS },
    palette: [],
    maxBlocks: 5,
    par: 5,
    start: [rep(4, ifNear([WATER], [F]))],
    solution: [rep(4, ifNear([WATER], [F]))],
    solutionParts: POMPIER_PARTS,
    axes: ["C"],
    enVrai: {
      robot: "Sur micro:bit : « si distance < 20 alors arrête sinon avance », dans « toujours ». Mettez la main devant : il s'arrête.",
      sansRobot: "Jeu du « si… sinon » : si je lève la main, tu sautes ; sinon, tu fais un pas. Un seul geste à chaque fois.",
    },
  },
  {
    ...common,
    id: "cm1-1-3",
    etape: 1,
    number: 3,
    title: "Compter avec une variable",
    kind: "program",
    consigne:
      "Après le feu, le robot doit aller remplir sa citerne à la borne. Elle est aussi loin, à gauche du robot, que le feu l'était devant lui. À chaque pas vers le feu, ajoute 1 au compteur ; puis tourne, et répète « compteur » fois.",
    bravo: "Le compteur est une variable : une boîte qui garde un nombre. Ton robot a retrouvé la borne !",
    world: world(COUNT_A, [{ kind: "extinguish" }, { kind: "reach" }]),
    more: [{ world: world(COUNT_B, [{ kind: "extinguish" }, { kind: "reach" }], "down"), solution: COUNT_PROGRAM, par: 7 }],
    robot: { ...POMPIER, fixed: POMPIER_PARTS },
    palette: ["forward", "turn-left", "water", "count", "until-near-2", "repeat-count", "end"],
    maxBlocks: 9,
    par: 7,
    solution: COUNT_PROGRAM,
    solutionParts: POMPIER_PARTS,
    needs: ["count"],
    axes: ["C"],
    enVrai: {
      robot: "Sur micro:bit ou Scratch : créez une variable « pas », ajoutez 1 à chaque pas, affichez-la sur l'écran du robot.",
      sansRobot: "L'enfant-robot compte ses pas à voix haute jusqu'au mur, tourne, et refait le même nombre de pas.",
    },
  },
  {
    ...common,
    id: "cm1-1-4",
    etape: 1,
    number: 4,
    title: "Comparer deux programmes",
    kind: "program",
    consigne:
      "Ce programme marche, mais il compte les pas : il ne marchera que dans cette rue. Écris-en un plus court, qui marche dans toutes les rues, avec le capteur de distance.",
    bravo: "Plus court, et il marche partout : le capteur vaut mieux que compter !",
    world: world(["R.......x"], OUT),
    more: [{ world: world(["R...........x"], OUT), start: [F, F, F, F, F, F, F, F, F, WATER], solution: [APPROACH, WATER], par: 3 }],
    robot: { ...POMPIER, fixed: POMPIER_PARTS },
    palette: ["forward", "water", "until-near-2", "until-near-3", "end"],
    maxBlocks: 10,
    par: 3,
    start: [F, F, F, F, F, WATER],
    solution: [APPROACH, WATER],
    solutionParts: POMPIER_PARTS,
    axes: ["B", "C"],
    enVrai: {
      robot: "Deux programmes pour le même trajet : l'un compte les pas, l'autre utilise le capteur. Changez la longueur de la piste : lequel marche encore ?",
      sansRobot: "Écrivez les deux programmes au tableau et comptez leurs blocs.",
    },
  },
  {
    ...common,
    id: "cm1-1-5",
    etape: 1,
    number: 5,
    title: "Quel seuil ?",
    kind: "predict",
    consigne: "Cette fois le seuil est à trois cases. Où le robot va-t-il s'arrêter pour arroser ? Touche la case.",
    bravo: "Le capteur compte les cases libres jusqu'au premier obstacle, quel qu'il soit. Bien prévu !",
    world: world(["R......x"], OUT),
    more: [{ world: world(["R...S..x"], OUT), start: [untilNear(3, F), WATER], solution: [untilNear(3, F), WATER], par: 3 }],
    robot: { ...POMPIER, fixed: POMPIER_PARTS },
    palette: [],
    maxBlocks: 3,
    par: 3,
    start: [untilNear(3, F), WATER],
    solution: [untilNear(3, F), WATER],
    solutionParts: POMPIER_PARTS,
    axes: ["C"],
    enVrai: {
      robot: "Réglez le seuil du robot à 10, 20 puis 30 cm : à quelle distance du mur s'arrête-t-il ?",
      sansRobot: "Posez un cartable sur le chemin : l'enfant-robot s'arrête devant lui, pas devant le mur. Pourquoi ?",
    },
  },
  {
    ...common,
    id: "cm1-1-6",
    etape: 1,
    number: 6,
    title: "Le seuil trop petit",
    kind: "debug",
    consigne: "Le robot s'approche trop près du feu et il brûle ! Une seule carte est fausse. Trouve-la et change-la.",
    bravo: "Avec un seuil de deux cases, le robot reste à bonne distance. Sauvé !",
    world: world(["R.....x"], OUT),
    more: [
      {
        world: world(["R", ".", ".", ".", ".", ".", "x"], OUT, "down"),
        start: [untilNear(1, F), WATER],
        solution: [APPROACH, WATER],
        par: 3,
      },
    ],
    robot: { ...POMPIER, fixed: POMPIER_PARTS },
    palette: ["forward", "water", "until-near-1", "until-near-2", "end"],
    maxBlocks: 6,
    par: 3,
    start: [untilNear(1, F), WATER],
    solution: [APPROACH, WATER],
    solutionParts: POMPIER_PARTS,
    axes: ["C"],
    enVrai: {
      robot: "Réglez un seuil de 2 cm : le robot touche le mur. Quel seuil faut-il ?",
      sansRobot: "L'enfant-robot s'arrête « à un pas » d'un camarade-feu : trop près ! À deux pas ?",
    },
  },
  {
    ...common,
    id: "cm1-1-7",
    etape: 1,
    number: 7,
    title: "Le premier incendie",
    kind: "program",
    defi: true,
    consigne:
      "Défi ! Dans la grande rue, approche-toi du feu et éteins-le. Dans la rue en L, avance jusqu'au mur, tourne, puis éteins le feu, sans jamais compter les pas.",
    bravo: "Défi réussi ! Ton robot pompier mesure la distance et s'arrête au bon seuil.",
    world: world(["R........x"], OUT),
    more: [{ world: world(L_STREET, OUT), solution: [APPROACH, TR, APPROACH, WATER], par: 6 }],
    robot: { ...POMPIER, fixed: POMPIER_PARTS },
    palette: ["forward", "turn-left", "turn-right", "water", "until-near-2", "end"],
    maxBlocks: 8,
    par: 3,
    solution: [APPROACH, WATER],
    solutionParts: POMPIER_PARTS,
    needs: ["until-near-2"],
    axes: ["B", "C"],
    enVrai: {
      robot: "Un parcours en L dans la classe, avec un « feu » en carton au bout : le robot s'arrête à 20 cm de chaque mur.",
      sansRobot: "Un parcours en L dans la cour : l'enfant-robot s'arrête à deux pas de chaque mur.",
    },
  },

  // ── Étape 2 · Vite ou fort ? ─────────────────────────────────────────────
  {
    ...common,
    id: "cm1-2-1",
    etape: 2,
    number: 1,
    title: "Petite roue, grande roue",
    kind: "build",
    consigne:
      "Le moteur tourne, mais les roues ne bougent pas. Il manque la pièce qui transmet le mouvement : deux roues dentées qui s'emboîtent. Laquelle ?",
    bravo: "Les engrenages transmettent le mouvement du moteur aux roues, sans glisser.",
    world: world(["R...G"], REACH, "right", gears()),
    robot: { ...POMPIER, fixed: BASE, slots: [{ slot: "ventre", options: ["elastique", "engrenage-fort"] }] },
    palette: [],
    maxBlocks: 4,
    par: 4,
    start: [F, F, F, F],
    solution: [F, F, F, F],
    solutionParts: [...BASE, "engrenage-fort"],
    needs: ["engrenage-fort"],
    axes: ["D"],
    enVrai: {
      robot: "Ouvrez une petite voiture ou un kit : trouvez les engrenages entre le moteur et les roues.",
      sansRobot: "Avec deux bouchons crantés (ou des dessins) : si l'un tourne dans un sens, l'autre tourne dans quel sens ?",
    },
  },
  {
    ...common,
    id: "cm1-2-2",
    etape: 2,
    number: 2,
    title: "Monter la rampe",
    kind: "build",
    consigne:
      "Le camion doit monter une rampe. Une petite roue dentée qui entraîne une grande, c'est lent mais fort. Une grande qui entraîne une petite, c'est rapide mais faible. Choisis l'engrenage.",
    bravo: "L'engrenage fort tourne lentement, mais il a la force de monter la rampe !",
    world: world(["R.h.G"], REACH, "right", gears()),
    more: [{ world: world(["R.hh.G"], REACH, "right", gears()), start: [F, F, F, F, F], solution: [F, F, F, F, F], par: 5 }],
    robot: { ...POMPIER, fixed: BASE, slots: [{ slot: "ventre", options: ["engrenage-rapide", "engrenage-fort"] }] },
    palette: [],
    maxBlocks: 5,
    par: 4,
    start: [F, F, F, F],
    solution: [F, F, F, F],
    solutionParts: [...BASE, "engrenage-fort"],
    needs: ["engrenage-fort"],
    axes: ["D", "E"],
    enVrai: {
      robot: "Avec un kit à engrenages : faites monter une pente au robot avec la petite roue sur le moteur, puis avec la grande.",
      sansRobot: "À vélo, pour monter une côte, on choisit le petit plateau : on pédale vite, on avance lentement, mais c'est facile.",
    },
  },
  {
    ...common,
    id: "cm1-2-3",
    etape: 2,
    number: 3,
    title: "Traverser la rue",
    kind: "build",
    consigne: "Cette fois, il faut traverser la grande rue avant que le feu passe au rouge. Pas de rampe : quel engrenage choisir ?",
    bravo: "L'engrenage rapide fait tourner les roues plus vite que le moteur : la rue est traversée à temps !",
    world: world(["R....G"], REACH, "right", gears({ timeLimit: 5 })),
    more: [{ world: world(["R", ".", ".", "G"], REACH, "down", gears({ timeLimit: 3 })), start: [F, F, F], solution: [F, F, F], par: 3 }],
    robot: { ...POMPIER, fixed: BASE, slots: [{ slot: "ventre", options: ["engrenage-rapide", "engrenage-fort"] }] },
    palette: [],
    maxBlocks: 5,
    par: 5,
    start: [F, F, F, F, F],
    solution: [F, F, F, F, F],
    solutionParts: [...BASE, "engrenage-rapide"],
    needs: ["engrenage-rapide"],
    axes: ["D", "E"],
    enVrai: {
      robot: "Chronométrez le robot sur deux mètres avec l'engrenage rapide, puis avec le fort.",
      sansRobot: "À vélo sur le plat, on prend le grand plateau : chaque tour de pédale fait avancer plus loin.",
    },
  },
  {
    ...common,
    id: "cm1-2-4",
    etape: 2,
    number: 4,
    title: "La chaîne d'énergie",
    kind: "predict",
    consigne:
      "La pile donne l'énergie, le moteur tourne, les engrenages la portent aux roues. Ici, le camion passe en vitesse rapide avant la rampe. Où va-t-il caler ? Touche la case.",
    bravo: "En vitesse rapide, le moteur n'a pas assez de force pour la rampe : il cale. Bien prévu !",
    world: world(["R..h.G"], REACH, "right", gears()),
    more: [
      {
        world: world(["R.....G"], REACH, "right", gears({ timeLimit: 6 })),
        start: [F, F, F, F, F, F],
        solution: [F, F, F, F, F, F],
        par: 6,
      },
    ],
    robot: { ...POMPIER, fixed: [...BASE, "boite-vitesses"] },
    palette: [],
    maxBlocks: 6,
    par: 6,
    start: [FAST, F, F, F, F, F],
    solution: [FAST, F, F, F, F, F],
    solutionParts: [...BASE, "boite-vitesses"],
    axes: ["D", "E"],
    enVrai: {
      robot: "Le robot monte une pente en vitesse rapide, puis en lente : notez où il s'arrête.",
      sansRobot: "Dessinez la chaîne : pile, moteur, engrenages, roues. Que se passe-t-il si un maillon manque ?",
    },
  },
  {
    ...common,
    id: "cm1-2-5",
    etape: 2,
    number: 5,
    title: "Énergies du Sénégal",
    kind: "debranche",
    optional: true,
    consigne: "Aujourd'hui, pas d'écran. D'où vient l'électricité au Sénégal ? Cherchez-le avec un adulte.",
    bravo: "Soleil, vent, pétrole, gaz : l'énergie vient de plusieurs sources. Certaines ne s'épuisent jamais !",
    world: world(["R"], []),
    robot: { ...POMPIER, fixed: BASE },
    palette: [],
    maxBlocks: 0,
    par: 0,
    solution: [],
    solutionParts: BASE,
    axes: ["E", "G"],
    activity: [
      "Le soleil : cherche des panneaux solaires sur les toits, les lampadaires ou les pompes à eau.",
      "Le vent : sur la côte, à Taïba Ndiaye, de grandes éoliennes tournent et donnent de l'électricité.",
      "Les centrales : certaines brûlent du fioul ou du gaz. Le gaz vient aussi du sous-sol, au large de Saint-Louis.",
      "Classe les énergies : celles qui ne s'épuisent pas (soleil, vent, eau) et celles qui s'épuisent.",
      "Dessine ton robot pompier et la source d'énergie qui le recharge.",
    ],
    enVrai: {
      robot: "Branchez un petit moteur à un panneau solaire, puis à une pile : qu'est-ce qui change ?",
      sansRobot: "C'est déjà une activité sans robot : à faire en classe ou en famille.",
    },
  },
  {
    ...common,
    id: "cm1-2-6",
    etape: 2,
    number: 6,
    title: "L'engrenage qui saute",
    kind: "debug",
    consigne:
      "Le camion roule vite sur le plat, mais il cale sur la rampe : quelqu'un a oublié de passer en vitesse lente ! Une seule carte est fausse. Trouve-la et change-la.",
    bravo: "Rapide sur le plat, lent et fort sur la rampe : tu as bien choisi tes vitesses !",
    world: world(["R..h.G"], REACH, "right", gears({ timeLimit: 6 })),
    more: [
      {
        world: world(["R.h.G"], REACH, "right", gears({ timeLimit: 5 })),
        start: [FAST, F, FAST, F, FAST, F, F],
        solution: [FAST, F, SLOW, F, FAST, F, F],
        par: 7,
      },
    ],
    robot: { ...POMPIER, fixed: [...BASE, "boite-vitesses"] },
    palette: ["forward", "gear-slow", "gear-fast"],
    maxBlocks: 9,
    par: 8,
    start: [FAST, F, F, FAST, F, FAST, F, F],
    solution: [FAST, F, F, SLOW, F, FAST, F, F],
    solutionParts: [...BASE, "boite-vitesses"],
    axes: ["C", "D"],
    enVrai: {
      robot: "Sur un robot à boîte de vitesses (LEGO), changez de vitesse avant une pente, puis après.",
      sansRobot: "À vélo : quand change-t-on de vitesse, avant la côte ou au milieu ?",
    },
  },
  {
    ...common,
    id: "cm1-2-7",
    etape: 2,
    number: 7,
    title: "Le feu en haut de la colline",
    kind: "program",
    defi: true,
    consigne:
      "Défi ! Le feu est en haut d'une colline, et il faut arriver vite. Monte la pièce qui donne deux vitesses. Puis monte la rampe en vitesse lente, file en vitesse rapide, et éteins le feu.",
    bravo: "Défi réussi ! Force pour la rampe, vitesse pour la rue : le feu est éteint à temps.",
    world: world(["R.h....x"], OUT, "right", gears({ timeLimit: 6 })),
    more: [
      {
        world: world(["R..h....x"], OUT, "right", gears({ timeLimit: 7 })),
        solution: [FAST, F, F, SLOW, F, FAST, F, F, WATER],
        par: 9,
      },
    ],
    robot: {
      ...POMPIER,
      fixed: [...BASE, "capteur-distance", "lance"],
      slots: [{ slot: "ventre", options: ["engrenage-fort", "boite-vitesses"] }],
    },
    palette: ["forward", "water", "gear-slow", "gear-fast"],
    maxBlocks: 9,
    par: 6,
    solution: [F, F, FAST, F, F, WATER],
    solutionParts: [...POMPIER_PARTS, "boite-vitesses"],
    needs: ["boite-vitesses", "gear-fast"],
    axes: ["D", "E"],
    enVrai: {
      robot: "Une piste avec une pente et un chronomètre : quelle vitesse choisir à chaque endroit ?",
      sansRobot: "Dessinez le trajet du camion et écrivez sur chaque morceau : lente ou rapide.",
    },
  },

  // ── Étape 3 · La démarche de l'ingénieur ─────────────────────────────────
  {
    ...common,
    id: "cm1-3-1",
    etape: 3,
    number: 1,
    title: "Besoin, contraintes, solutions",
    kind: "debranche",
    optional: true,
    consigne: "Aujourd'hui, pas d'écran. Avant d'inventer un robot, l'ingénieur se demande : à quoi sert-il, pour qui, et avec quelles limites ?",
    bravo: "Un besoin, des contraintes, des solutions qui existent déjà : tu as pensé comme un ingénieur !",
    world: world(["R"], []),
    robot: { ...POMPIER, fixed: BASE },
    palette: [],
    maxBlocks: 0,
    par: 0,
    solution: [],
    solutionParts: BASE,
    axes: ["F", "G"],
    activity: [
      "Le besoin : écris en une phrase ce que ton robot pompier doit faire, et pour qui.",
      "Les contraintes : sa taille, son poids, son énergie, son prix. Choisis-en trois.",
      "Les solutions qui existent : les pompiers ont déjà des lances, des échelles, des drones. Lesquels connais-tu ?",
      "Demande à un adulte : qui appelle-t-on au Sénégal quand il y a un feu ? (le 18)",
      "Dessine ton idée de robot et écris à côté le besoin et les contraintes.",
    ],
    enVrai: {
      robot: "Avant chaque projet de robot, chaque équipe écrit le besoin et trois contraintes au tableau.",
      sansRobot: "C'est déjà une activité sans robot : à faire en classe ou en famille.",
    },
  },
  {
    ...common,
    id: "cm1-3-2",
    etape: 3,
    number: 2,
    title: "L'algorithme en mots, puis en blocs",
    kind: "program",
    consigne:
      "Voici l'algorithme en mots : avance jusqu'à deux cases du feu, arrose, tourne à gauche, avance jusqu'à deux cases du feu suivant, arrose. Écris-le en cartes.",
    bravo: "Des mots aux cartes : tu as traduit l'algorithme pour le robot !",
    world: world(TWO_FIRES, OUT),
    more: [{ world: world(TWO_FIRES_B, OUT, "down"), solution: [APPROACH, WATER, TL, APPROACH, WATER], par: 7 }],
    robot: { ...POMPIER, fixed: POMPIER_PARTS },
    palette: ["forward", "turn-left", "turn-right", "water", "until-near-2", "end"],
    maxBlocks: 9,
    par: 7,
    solution: [APPROACH, WATER, TL, APPROACH, WATER],
    solutionParts: POMPIER_PARTS,
    needs: ["until-near-2"],
    axes: ["C", "F"],
    enVrai: {
      robot: "Écrivez l'algorithme en français au tableau, puis traduisez-le ligne par ligne dans l'éditeur du robot.",
      sansRobot: "Un enfant lit l'algorithme, un autre le joue, un troisième vérifie chaque ligne.",
    },
  },
  {
    ...common,
    id: "cm1-3-3",
    etape: 3,
    number: 3,
    title: "Mon bloc : une fonction",
    kind: "program",
    consigne:
      "Deux feux, et chaque fois le même geste : tourner à gauche, s'approcher, arroser. Range ce geste dans « mon bloc », une seule fois. Puis appelle « mon bloc » deux fois.",
    bravo: "« Mon bloc » est une fonction : on l'écrit une fois, on l'appelle autant qu'on veut !",
    world: world(FN_A, OUT, "down"),
    more: [{ world: world(FN_B, OUT, "up"), solution: FIRE_PROGRAM, par: 7 }],
    robot: { ...POMPIER, fixed: POMPIER_PARTS },
    palette: ["forward", "turn-left", "water", "until-near-2", "define", "call", "end"],
    maxBlocks: 9,
    par: 7,
    solution: FIRE_PROGRAM,
    solutionParts: POMPIER_PARTS,
    needs: ["define"],
    axes: ["C", "F"],
    enVrai: {
      robot: "Dans Scratch ou MakeCode : « Créer un bloc », appelez-le « éteindre », puis utilisez-le trois fois.",
      sansRobot: "Inventez un geste-fonction (« pompier ! » = trois pas, un tour, un clap) et appelez-le plusieurs fois.",
    },
  },
  {
    ...common,
    id: "cm1-3-4",
    etape: 3,
    number: 4,
    title: "Tester, améliorer",
    kind: "program",
    consigne:
      "Ce programme éteint les deux feux, mais il écrit deux fois les mêmes cartes. Améliore-le : range le geste qui revient dans « mon bloc », et appelle-le.",
    bravo: "Même résultat avec moins de cartes, et une seule chose à corriger si besoin. C'est améliorer !",
    world: world(FN_B, OUT, "up"),
    more: [{ world: world(FN_A, OUT, "down"), start: [TL, APPROACH, WATER, TL, APPROACH, WATER], solution: FIRE_PROGRAM, par: 7 }],
    robot: { ...POMPIER, fixed: POMPIER_PARTS },
    palette: ["forward", "turn-left", "water", "until-near-2", "define", "call", "end"],
    maxBlocks: 9,
    par: 7,
    start: [TL, APPROACH, WATER, TL, APPROACH, WATER],
    solution: FIRE_PROGRAM,
    solutionParts: POMPIER_PARTS,
    axes: ["C", "F"],
    enVrai: {
      robot: "Reprenez un programme de la classe : quelles lignes se répètent ? Rangez-les dans un bloc.",
      sansRobot: "Comptez les cartes avant et après : combien en a-t-on gagné ?",
    },
  },
  {
    ...common,
    id: "cm1-3-5",
    etape: 3,
    number: 5,
    title: "Le feu qui revient",
    kind: "predict",
    consigne:
      "« Mon bloc » dit : si le feu est à moins de deux cases, arrose et tourne à gauche ; sinon, avance. Le programme l'appelle cinq fois. Où sera le robot à la fin ? Touche la case.",
    bravo: "Tu as suivi la fonction à chaque appel, avec son « si… sinon ». Bien prévu !",
    world: world(["R...x", ".....", "....."], OUT),
    more: [
      {
        world: world(["R....x", "......"], OUT),
        start: [define(ifNear([WATER, TL], [F])), CALL, CALL, CALL, CALL, CALL],
        solution: [define(ifNear([WATER, TL], [F])), CALL, CALL, CALL, CALL, CALL],
        par: 11,
      },
    ],
    robot: { ...POMPIER, fixed: POMPIER_PARTS },
    palette: [],
    maxBlocks: 11,
    par: 11,
    start: [define(ifNear([WATER, TL], [F])), CALL, CALL, CALL, CALL, CALL],
    solution: [define(ifNear([WATER, TL], [F])), CALL, CALL, CALL, CALL, CALL],
    solutionParts: POMPIER_PARTS,
    axes: ["C"],
    enVrai: {
      robot: "Lisez le programme à voix haute, appel par appel, avant de le lancer sur le robot.",
      sansRobot: "Un enfant joue le robot, un autre lit « mon bloc » à chaque appel.",
    },
  },
  {
    ...common,
    id: "cm1-3-6",
    etape: 3,
    number: 6,
    title: "Le bloc qui se trompe",
    kind: "debug",
    consigne:
      "Le robot tourne et s'approche des feux, mais il ne les éteint jamais. L'erreur est dans « mon bloc » : une seule carte est fausse. Trouve-la et change-la.",
    bravo: "Une erreur dans une fonction se répète à chaque appel ; corrigée une fois, elle disparaît partout !",
    world: world(FN_C, OUT),
    more: [{ world: world(FN_A, OUT, "down"), start: [define(TL, APPROACH, TL), CALL, CALL], solution: FIRE_PROGRAM, par: 7 }],
    robot: { ...POMPIER, fixed: POMPIER_PARTS },
    palette: ["forward", "turn-left", "water", "until-near-2", "define", "call", "end"],
    maxBlocks: 9,
    par: 7,
    start: [define(TL, APPROACH, TL), CALL, CALL],
    solution: FIRE_PROGRAM,
    solutionParts: POMPIER_PARTS,
    axes: ["C", "F"],
    enVrai: {
      robot: "Glissez une erreur dans un bloc du programme de la classe : les enfants la cherchent en regardant le robot.",
      sansRobot: "Le geste-fonction a une erreur : où l'enfant-robot se trompe-t-il, et à chaque fois ?",
    },
  },
  {
    ...common,
    id: "cm1-3-7",
    etape: 3,
    number: 7,
    title: "Le grand feu",
    kind: "program",
    defi: true,
    consigne:
      "Défi ! Le quartier brûle à deux endroits, dans deux quartiers différents. Écris « mon bloc » pour le geste du pompier, puis appelle-le autant qu'il faut.",
    bravo: "Défi réussi ! Ton robot pompier a sauvé tout le quartier. Bravo, ingénieur !",
    world: world(FN_C, OUT),
    more: [{ world: world(FN_D, OUT, "left"), solution: FIRE_PROGRAM, par: 7 }],
    robot: { ...POMPIER, fixed: POMPIER_PARTS },
    palette: ["forward", "turn-left", "water", "until-near-2", "define", "call", "end"],
    maxBlocks: 9,
    par: 7,
    solution: FIRE_PROGRAM,
    solutionParts: POMPIER_PARTS,
    needs: ["define", "until-near-2"],
    axes: ["C", "F", "G"],
    enVrai: {
      robot: "Le projet de la classe : chaque équipe programme son robot pompier sur un plan du quartier dessiné au sol.",
      sansRobot: "Présentez votre robot pompier : le besoin, les pièces, l'algorithme, et le test.",
    },
  },
];
