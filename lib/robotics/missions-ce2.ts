/**
 * LE NIVEAU 4 : « L'ARROSEUR DES CHAMPS DES NIAYES » (CE2, 21 missions).
 *
 * Un robot arroseur suit les rangées d'oignons. Trois étapes de six missions et
 * un défi (`docs/module-robotique.md`, §4) :
 * 1. Sentir, décider, agir : « si… alors », « répète jusqu'à », suivre un
 *    chemin de couleur.
 * 2. Le soleil fait rouler : la chaîne d'énergie. La batterie tient quelques
 *    cases et se recharge au soleil (`World.energy`) ; le moteur et la courroie
 *    font tourner les roues, le cadre en triangle porte le seau plein
 *    (`World.chain`).
 * 3. Le concours du village : contraintes, carnet de bord, un même programme
 *    pour trois champs (`keepProgram`), le test qui échoue.
 *
 * Mêmes règles que les niveaux 1 à 3 : le « par » est le minimum (solveur),
 * la notion visée est nécessaire (`needs`), plusieurs mondes par mission.
 */

import type { Block, Cond, Part, World } from "./engine";
import type { Mission } from "./missions";

const F: Block = { kind: "forward" };
const TL: Block = { kind: "turn", side: "left" };
const TR: Block = { kind: "turn", side: "right" };
const PICK: Block = { kind: "pick" };
const DROP: Block = { kind: "drop" };
const WATER: Block = { kind: "water" };
const CHARGE: Block = { kind: "charge" };
const rep = (times: number, ...body: Block[]): Block => ({ kind: "repeat", times, body });
const GREEN: Cond = { kind: "onColor", color: "v" };
const RED: Cond = { kind: "onColor", color: "r" };
const untilGreen = (...body: Block[]): Block => ({ kind: "until", cond: GREEN, body });
const untilObstacle = (...body: Block[]): Block => ({ kind: "until", cond: { kind: "obstacleAhead" }, body });
const ifRed = (...then: Block[]): Block => ({ kind: "if", cond: RED, then });

const BASE: readonly Part[] = ["roues", "pile"];
const COLOR: readonly Part[] = [...BASE, "capteur-couleur"];
const SENSES: readonly Part[] = [...BASE, "capteur-couleur", "capteur-obstacle"];
const WATERER: readonly Part[] = [...BASE, "capteur-obstacle", "arrosoir"];
/** La chaîne d'énergie : batterie, moteur, courroie, roues. */
const CHAIN: readonly Part[] = ["roues", "batterie", "moteur", "courroie"];

const world = (rows: readonly string[], goals: World["goals"], heading: World["heading"] = "right", extra: Partial<World> = {}): World => ({
  rows,
  goals,
  heading,
  ...extra,
});
const REACH: World["goals"] = [{ kind: "reach" }];
const GREEN_END: World["goals"] = [{ kind: "reachColor", color: "v" }];
const WATERED: World["goals"] = [{ kind: "water" }];

const ARROSEUR = { model: "arroseur" as const };
const common = { chantier: "ce2" as const, theme: "champs" as const };

// Les rangées à dalles rouges (on tourne à droite) qui finissent sur une dalle verte. La case
// après le vert est libre : « jusqu'à l'obstacle » ne peut pas remplacer « jusqu'au vert ».
const ROW_1 = ["R..r", "SSS.", ".v.r"];
const ROW_2 = ["R...r", "SSSS.", "SSSS.", ".v..r"];
const ROW_3 = ["R.rS", "S..S", "S.vS", "SS.S"];
const FOLLOW = untilGreen(F, ifRed(TR));

const MBOT = "mBot ou LEGO avec un capteur de couleur : des feuilles de couleur au sol disent au robot quoi faire.";

export const CE2_MISSIONS: readonly Mission[] = [
  // ── Étape 1 · Sentir, décider, agir ──────────────────────────────────────
  {
    ...common,
    id: "ce2-1-1",
    etape: 1,
    number: 1,
    title: "Les trois verbes du robot",
    kind: "predict",
    consigne:
      "Un robot sent avec son capteur, décide avec ses cartes, et agit avec ses roues. Lis le programme : où l'arroseur va-t-il s'arrêter ? Touche la case.",
    bravo: "Sentir, décider, agir : tu as suivi les trois verbes du robot !",
    world: world(["R...v.."], GREEN_END),
    more: [
      { world: world(["R....S."], REACH), start: [untilObstacle(F)], solution: [untilObstacle(F)], par: 2 },
      { world: world(["R..r", "....", "...v"], GREEN_END), start: [FOLLOW], solution: [FOLLOW], par: 4 },
    ],
    robot: { ...ARROSEUR, fixed: SENSES },
    palette: [],
    maxBlocks: 4,
    par: 2,
    start: [untilGreen(F)],
    solution: [untilGreen(F)],
    solutionParts: SENSES,
    axes: ["A", "C"],
    enVrai: {
      robot: "Demandez aux enfants de montrer le capteur, la carte qui décide et les roues sur un vrai robot.",
      sansRobot: "Jeu des trois verbes : « je sens » (les yeux), « je décide » (la tête), « j'agis » (les pieds).",
    },
  },
  {
    ...common,
    id: "ce2-1-2",
    etape: 1,
    number: 2,
    title: "Jusqu'à la dalle verte",
    kind: "program",
    consigne: "Ce robot lit la couleur du sol. Avec deux cartes, fais-le avancer jusqu'à la dalle verte.",
    bravo: "Ton robot s'arrête tout seul, grâce à son capteur. Sentir, décider, agir !",
    world: world(["R....v"], GREEN_END),
    more: [{ world: world(["R..........v"], GREEN_END), solution: [untilGreen(F)], par: 2 }],
    robot: { ...ARROSEUR, fixed: COLOR },
    palette: ["forward", "until-green", "end"],
    maxBlocks: 2,
    par: 2,
    solution: [untilGreen(F)],
    solutionParts: COLOR,
    needs: ["until-green", "capteur-couleur"],
    axes: ["A", "C"],
    enVrai: {
      robot:
        "mBot (suiveur de ligne) ou LEGO (capteur de couleur) : posez une feuille de couleur au sol, le robot s'arrête dessus. Un Thymio distingue seulement clair et sombre.",
      sansRobot: "L'enfant-robot regarde ses pieds et avance jusqu'à la feuille verte.",
    },
  },
  {
    ...common,
    id: "ce2-1-3",
    etape: 1,
    number: 3,
    title: "Si… alors",
    kind: "program",
    consigne: "Sur chaque dalle rouge, l'arroseur doit tourner à droite. Avance pas à pas, et à chaque pas demande-lui : si rouge, alors tourne.",
    bravo: "« Si rouge, alors tourne » : ton robot décide tout seul à chaque pas !",
    world: world(["R..r", "SSS.", "G..r"], REACH),
    more: [{ world: world(["SGSR", "S.S.", "S.S.", "Sr.r"], REACH, "down"), solution: [rep(4, rep(2, F, ifRed(TR)))], par: 5 }],
    robot: { ...ARROSEUR, fixed: COLOR },
    palette: ["forward", "turn-right", "if-red", "repeat-2", "repeat-3", "repeat-4", "end"],
    maxBlocks: 8,
    par: 5,
    solution: [rep(4, rep(2, F, ifRed(TR)))],
    solutionParts: COLOR,
    needs: ["if-red"],
    axes: ["C"],
    enVrai: {
      robot: MBOT,
      sansRobot: "L'enfant-robot avance d'un pas ; si son pied est sur une feuille rouge, il tourne à droite.",
    },
  },
  {
    ...common,
    id: "ce2-1-4",
    etape: 1,
    number: 4,
    title: "Répète jusqu'à",
    kind: "program",
    consigne: "L'oignon à arroser est juste devant un caillou, mais on ne sait pas combien de pas il y a. Avance jusqu'au caillou, puis arrose.",
    bravo: "« Répète jusqu'à » marche pour toutes les rangées, courtes ou longues !",
    world: world(["R....wS"], WATERED),
    more: [
      { world: world(["R.......wS"], WATERED), solution: [untilObstacle(F), WATER], par: 3 },
      { world: world(["R", ".", "w", "S"], WATERED, "down"), solution: [untilObstacle(F), WATER], par: 3 },
    ],
    robot: { ...ARROSEUR, fixed: WATERER },
    palette: ["forward", "water", "until-obstacle", "end"],
    maxBlocks: 6,
    par: 3,
    solution: [untilObstacle(F), WATER],
    solutionParts: WATERER,
    needs: ["until-obstacle"],
    axes: ["C"],
    enVrai: {
      robot: "Un robot avec un capteur de distance (mBot, LEGO) : il roule jusqu'au mur, puis il fait un signal.",
      sansRobot: "L'enfant-robot avance les yeux fermés jusqu'à toucher le mur, puis il « arrose » (il tape dans ses mains).",
    },
  },
  {
    ...common,
    id: "ce2-1-5",
    etape: 1,
    number: 5,
    title: "Suivre un chemin coloré",
    kind: "program",
    consigne: "Le chemin est marqué au sol : rouge, on tourne à droite ; vert, on est arrivé. Écris un petit programme qui suit tout le chemin.",
    bravo: "Quatre cartes pour tout un chemin : c'est ainsi que les robots suivent une ligne !",
    world: world(ROW_1, GREEN_END),
    more: [{ world: world(ROW_2, GREEN_END), solution: [FOLLOW], par: 4 }],
    robot: { ...ARROSEUR, fixed: COLOR },
    palette: ["forward", "turn-right", "if-red", "until-green", "end"],
    maxBlocks: 6,
    par: 4,
    solution: [FOLLOW],
    solutionParts: COLOR,
    needs: ["until-green"],
    axes: ["B", "C"],
    enVrai: {
      robot: "Le robot suiveur de ligne : une bande de scotch noir au sol, il la suit tout seul (mBot, Thymio, micro:bit).",
      sansRobot: "Un chemin de feuilles au sol : rouge, on tourne à droite ; vert, on s'arrête.",
    },
  },
  {
    ...common,
    id: "ce2-1-6",
    etape: 1,
    number: 6,
    title: "La dalle qui ne vient pas",
    kind: "debug",
    consigne: "L'arroseur n'arrive jamais à la dalle verte : il sort du champ ! Une seule carte est fausse. Trouve-la et change-la.",
    bravo: "Une seule carte changée, et la dalle verte arrive enfin !",
    world: world(ROW_1, GREEN_END),
    more: [
      {
        world: world(ROW_3, GREEN_END),
        start: [untilGreen(F, ifRed(TL))],
        solution: [FOLLOW],
        par: 4,
      },
    ],
    robot: { ...ARROSEUR, fixed: COLOR },
    palette: ["forward", "turn-left", "turn-right", "if-red", "until-green", "end"],
    maxBlocks: 6,
    par: 4,
    start: [untilGreen(F, ifRed(TL))],
    solution: [FOLLOW],
    solutionParts: COLOR,
    axes: ["C"],
    enVrai: {
      robot: "Programmez un robot avec une erreur dans la condition : les enfants regardent où il sort, et corrigent.",
      sansRobot: "Un enfant suit le chemin de feuilles avec une règle fausse. Où se trompe-t-il ?",
    },
  },
  {
    ...common,
    id: "ce2-1-7",
    etape: 1,
    number: 7,
    title: "La rangée d'oignons",
    kind: "program",
    defi: true,
    consigne: "Défi ! Dans le premier champ, suis le chemin de couleur. Dans le second, va jusqu'au caillou et arrose l'oignon.",
    bravo: "Défi réussi ! Ton arroseur sent, décide et agit tout seul.",
    world: world(ROW_1, GREEN_END),
    more: [{ world: world(["R.....wS"], WATERED), solution: [untilObstacle(F), WATER], par: 3 }],
    robot: { ...ARROSEUR, fixed: [...SENSES, "arrosoir"] },
    palette: ["forward", "turn-right", "water", "if-red", "until-green", "until-obstacle", "end"],
    maxBlocks: 6,
    par: 4,
    solution: [FOLLOW],
    solutionParts: [...SENSES, "arrosoir"],
    needs: ["until-green", "until-obstacle"],
    axes: ["A", "B", "C"],
    enVrai: {
      robot: "Deux parcours pour le robot de la classe : une ligne à suivre, et un mur à approcher.",
      sansRobot: "Deux parcours dans la cour : un chemin de couleur, et un mur à trouver les yeux fermés.",
    },
  },

  // ── Étape 2 · Le soleil fait rouler ──────────────────────────────────────
  {
    ...common,
    id: "ce2-2-1",
    etape: 2,
    number: 1,
    title: "Le panneau solaire",
    kind: "build",
    consigne: "La batterie de l'arroseur tient trois cases. Pour aller plus loin, il s'arrête et se recharge au soleil. Quelle pièce capte le soleil ?",
    bravo: "Le panneau solaire change la lumière du soleil en électricité. Elle remplit la batterie !",
    world: world(["R......G"], REACH, "right", { energy: 3 }),
    robot: { ...ARROSEUR, fixed: ["roues", "batterie"], slots: [{ slot: "dessus", options: ["lampe", "panneau-solaire"] }] },
    palette: [],
    maxBlocks: 9,
    par: 9,
    start: [F, F, F, CHARGE, F, F, F, CHARGE, F],
    solution: [F, F, F, CHARGE, F, F, F, CHARGE, F],
    solutionParts: ["roues", "batterie", "panneau-solaire"],
    needs: ["panneau-solaire"],
    axes: ["D", "E"],
    enVrai: {
      robot: "Un petit panneau solaire et un moteur de kit : au soleil le moteur tourne, à l'ombre il s'arrête.",
      sansRobot: "Cherchez des panneaux solaires autour de l'école ou du quartier. Où sont-ils tournés ?",
    },
  },
  {
    ...common,
    id: "ce2-2-2",
    etape: 2,
    number: 2,
    title: "Le moteur dans le circuit",
    kind: "build",
    consigne: "La batterie donne l'électricité, la courroie fait tourner les roues. Mais il manque la pièce qui change l'électricité en mouvement. Laquelle ?",
    bravo: "Le moteur tourne quand le courant passe : il fait avancer le robot !",
    world: world(["R...G"], REACH, "right", { chain: true }),
    robot: { ...ARROSEUR, fixed: ["roues", "batterie", "courroie"], slots: [{ slot: "ventre", options: ["lampe", "moteur"] }] },
    palette: [],
    maxBlocks: 4,
    par: 4,
    start: [F, F, F, F],
    solution: [F, F, F, F],
    solutionParts: CHAIN,
    needs: ["moteur"],
    axes: ["D", "E"],
    enVrai: {
      robot: "Ouvrez une petite voiture à piles ou un kit : montrez la pile, le moteur, et ce qui relie le moteur aux roues.",
      sansRobot: "Dessinez la chaîne : pile, puis moteur, puis roues. Que se passe-t-il si on enlève le moteur ?",
    },
  },
  {
    ...common,
    id: "ce2-2-3",
    etape: 2,
    number: 3,
    title: "Poulie et courroie",
    kind: "build",
    consigne: "Le moteur fait tourner une petite poulie. Une courroie la relie à la roue. Quelle pièce ne glisse pas ?",
    bravo: "La courroie serre bien les poulies : le moteur entraîne la roue sans glisser.",
    world: world(["R...G"], REACH, "right", { chain: true }),
    robot: { ...ARROSEUR, fixed: ["roues", "batterie", "moteur"], slots: [{ slot: "dessous", options: ["elastique", "courroie"] }] },
    palette: [],
    maxBlocks: 4,
    par: 4,
    start: [F, F, F, F],
    solution: [F, F, F, F],
    solutionParts: CHAIN,
    needs: ["courroie"],
    axes: ["D"],
    enVrai: {
      robot: "Avec deux bobines et un élastique (ou une courroie de kit) : tournez l'une, l'autre suit-elle ?",
      sansRobot: "Regardez la chaîne d'un vélo : elle relie le pédalier à la roue, comme une courroie.",
    },
  },
  {
    ...common,
    id: "ce2-2-4",
    etape: 2,
    number: 4,
    title: "Le triangle tient mieux",
    kind: "build",
    consigne: "L'arroseur doit porter un seau plein d'eau. Quel cadre le tient sans se tordre ?",
    bravo: "Un triangle ne se déforme pas : c'est pour cela qu'on en voit dans les ponts et les toits !",
    world: world(["R.u.K"], [{ kind: "deliver" }], "right", { chain: true }),
    robot: {
      ...ARROSEUR,
      fixed: [...CHAIN, "pince"],
      slots: [{ slot: "dessus", options: ["cadre-carre", "cadre-triangle"] }],
    },
    palette: [],
    maxBlocks: 6,
    par: 6,
    start: [F, F, PICK, F, F, DROP],
    solution: [F, F, PICK, F, F, DROP],
    solutionParts: [...CHAIN, "pince", "cadre-triangle"],
    needs: ["cadre-triangle"],
    axes: ["D"],
    enVrai: {
      robot: "Avec des pailles et de la pâte à modeler : un carré et un triangle. Appuyez dessus : lequel se déforme ?",
      sansRobot: "Cherchez des triangles dans les pylônes, les toits et les ponts du quartier.",
    },
  },
  {
    ...common,
    id: "ce2-2-5",
    etape: 2,
    number: 5,
    title: "Nuit sans soleil",
    kind: "predict",
    consigne: "Il fait nuit. La batterie tient deux cases, et le programme dit de recharger. Mais où est le soleil ? Où l'arroseur va-t-il s'arrêter ? Touche la case.",
    bravo: "La nuit, le panneau solaire ne donne rien : la batterie se vide. Bien prévu !",
    world: world(["R......"], REACH, "right", { energy: 2, night: true }),
    more: [
      {
        world: world(["R......"], REACH, "right", { energy: 2 }),
        start: [F, F, CHARGE, F, F],
        solution: [F, F, CHARGE, F, F],
        par: 5,
      },
    ],
    robot: { ...ARROSEUR, fixed: ["roues", "batterie", "panneau-solaire"] },
    palette: [],
    maxBlocks: 5,
    par: 5,
    start: [F, F, CHARGE, F, F],
    solution: [F, F, CHARGE, F, F],
    solutionParts: ["roues", "batterie", "panneau-solaire"],
    axes: ["E"],
    enVrai: {
      robot: "Le petit moteur solaire au soleil, puis dans un placard : que se passe-t-il ?",
      sansRobot: "Une lampe solaire de jardin : elle se charge le jour, elle éclaire la nuit. Pourquoi ?",
    },
  },
  {
    ...common,
    id: "ce2-2-6",
    etape: 2,
    number: 6,
    title: "La batterie à plat",
    kind: "debug",
    consigne: "L'arroseur tombe en panne au milieu du champ : la batterie est vide ! Change une seule carte pour qu'il se recharge à temps.",
    bravo: "Recharger au bon moment, c'est bien gérer son énergie. Bravo !",
    world: world(["R.....G"], REACH, "right", { energy: 4 }),
    more: [
      {
        world: world(["R..", "S..", "S.G"], REACH, "right", { energy: 2 }),
        start: [F, F, TR, F, F, F],
        solution: [F, F, TR, CHARGE, F, F],
        par: 6,
      },
    ],
    robot: { ...ARROSEUR, fixed: ["roues", "batterie", "panneau-solaire"] },
    palette: ["forward", "turn-right", "recharge"],
    maxBlocks: 8,
    par: 7,
    start: [F, F, F, F, F, F, F],
    solution: [F, F, F, CHARGE, F, F, F],
    solutionParts: ["roues", "batterie", "panneau-solaire"],
    axes: ["C", "E"],
    enVrai: {
      robot: "Notez combien de temps le robot de la classe roule avec une charge. Quand faut-il le recharger ?",
      sansRobot: "Jeu de l'énergie : chaque enfant-robot a trois jetons, un par pas ; au « soleil », il en reprend.",
    },
  },
  {
    ...common,
    id: "ce2-2-7",
    etape: 2,
    number: 7,
    title: "Le tour du champ au soleil",
    kind: "program",
    defi: true,
    consigne: "Défi ! Monte ce qui recharge la batterie et ce qui entraîne les roues sans glisser. Puis fais le tour du champ, sans tomber en panne.",
    bravo: "Défi réussi ! Soleil, batterie, moteur, courroie, roues : ta chaîne d'énergie est complète.",
    world: world(["R...", "SSSG"], REACH, "right", { chain: true, energy: 3 }),
    more: [
      {
        world: world(["R.SS", "S..G"], REACH, "right", { chain: true, energy: 2 }),
        solution: [F, TR, F, CHARGE, TL, F, F],
        par: 7,
      },
    ],
    robot: {
      ...ARROSEUR,
      fixed: ["roues", "batterie", "moteur"],
      slots: [
        { slot: "dessus", options: ["lampe", "panneau-solaire"] },
        { slot: "dessous", options: ["elastique", "courroie"] },
      ],
    },
    palette: ["forward", "turn-left", "turn-right", "recharge"],
    maxBlocks: 9,
    par: 6,
    solution: [F, F, F, CHARGE, TR, F],
    solutionParts: [...CHAIN, "panneau-solaire"],
    needs: ["panneau-solaire", "courroie"],
    axes: ["B", "D", "E"],
    enVrai: {
      robot: "Un kit solaire (moteur, panneau, roues) à monter en classe, puis une course au soleil.",
      sansRobot: "Dessinez la chaîne d'énergie de l'arroseur, du soleil jusqu'aux roues.",
    },
  },

  // ── Étape 3 · Le concours du village ─────────────────────────────────────
  {
    ...common,
    id: "ce2-3-1",
    etape: 3,
    number: 1,
    title: "Le règlement du concours",
    kind: "build",
    consigne:
      "Le règlement dit : un robot qui arrose deux oignons, sans pile, avec la batterie et le soleil, et des roues qui ne glissent pas. Choisis les trois bonnes pièces.",
    bravo: "Ton robot respecte toutes les contraintes du règlement. Il peut concourir !",
    world: world(["R.w.w"], WATERED, "right", { chain: true, energy: 3 }),
    robot: {
      ...ARROSEUR,
      fixed: ["roues", "batterie", "moteur"],
      slots: [
        { slot: "avant", options: ["pince", "arrosoir"] },
        { slot: "dessus", options: ["lampe", "panneau-solaire"] },
        { slot: "dessous", options: ["elastique", "courroie"] },
      ],
    },
    palette: [],
    maxBlocks: 7,
    par: 7,
    start: [F, F, WATER, CHARGE, F, F, WATER],
    solution: [F, F, WATER, CHARGE, F, F, WATER],
    solutionParts: [...CHAIN, "arrosoir", "panneau-solaire"],
    needs: ["arrosoir", "panneau-solaire", "courroie"],
    axes: ["D", "F"],
    enVrai: {
      robot: "Donnez un règlement à chaque équipe (taille, nombre de pièces, énergie) avant de construire.",
      sansRobot: "Écrivez le règlement du concours de la classe : trois contraintes, pas plus.",
    },
  },
  {
    ...common,
    id: "ce2-3-2",
    etape: 3,
    number: 2,
    title: "Le carnet de bord",
    kind: "debranche",
    optional: true,
    consigne: "Aujourd'hui, pas d'écran. Les ingénieurs notent tout dans un carnet de bord. Commence le tien.",
    bravo: "Un carnet de bord garde la mémoire de ton travail : les idées, les essais, les erreurs.",
    world: world(["R"], []),
    robot: { ...ARROSEUR, fixed: BASE },
    palette: [],
    maxBlocks: 0,
    par: 0,
    solution: [],
    solutionParts: BASE,
    axes: ["F", "G"],
    activity: [
      "Prends un cahier : ce sera ton carnet de bord.",
      "Écris la date, et le nom de ton robot.",
      "Dessine ton robot et entoure ses capteurs.",
      "Note un essai : ce que tu voulais, ce qui s'est passé.",
      "Écris une idée pour la prochaine fois.",
    ],
    enVrai: {
      robot: "Après chaque séance avec le robot de la classe, chaque équipe écrit trois lignes dans son carnet.",
      sansRobot: "C'est déjà une activité sans robot : un carnet par enfant ou par équipe.",
    },
  },
  {
    ...common,
    id: "ce2-3-3",
    etape: 3,
    number: 3,
    title: "Robots et métiers au Sénégal",
    kind: "debranche",
    optional: true,
    consigne: "Aujourd'hui, pas d'écran. Cherchez, avec un adulte, où l'on voit des machines et des robots au Sénégal.",
    bravo: "Des champs au port, des machines aident les gens. Et toi, quel robot inventerais-tu ?",
    world: world(["R"], []),
    robot: { ...ARROSEUR, fixed: BASE },
    palette: [],
    maxBlocks: 0,
    par: 0,
    solution: [],
    solutionParts: BASE,
    axes: ["G"],
    activity: [
      "Pense aux champs : une pompe à eau ou un arrosage goutte à goutte travaille tout seul.",
      "Pense au port de Dakar : des grues soulèvent les conteneurs.",
      "Pense à la ville : feux rouges, distributeurs, portes qui s'ouvrent seules.",
      "Demande à un adulte quel métier il fait, et quelle machine l'aide.",
      "Dessine une machine qui aiderait quelqu'un que tu connais.",
    ],
    enVrai: {
      robot: "Montrez une photo ou une vidéo d'une machine agricole ou d'un robot d'usine, et parlez-en.",
      sansRobot: "C'est déjà une activité sans robot : à faire en classe ou en famille.",
    },
  },
  {
    ...common,
    id: "ce2-3-4",
    etape: 3,
    number: 4,
    title: "Le plan avant de construire",
    kind: "atelier",
    consigne: "Avant de construire, les ingénieurs font un plan. Dessine ton arroseur sur une feuille, puis essaie ici son programme.",
    bravo: "Un plan, puis un essai : c'est la bonne méthode des ingénieurs !",
    world: world(["R.w.", "..r.", "w..v"], []),
    robot: { ...ARROSEUR, fixed: [...SENSES, "arrosoir"] },
    palette: ["forward", "turn-left", "turn-right", "water", "if-red", "until-green", "until-obstacle", "end"],
    maxBlocks: 10,
    par: 10,
    solution: [F, F, WATER],
    solutionParts: [...SENSES, "arrosoir"],
    axes: ["F"],
    enVrai: {
      robot: "Chaque équipe dessine son robot avant de toucher au kit, puis compare le dessin et le robot.",
      sansRobot: "Dessinez le plan de votre arroseur : ses pièces, ses capteurs, son chemin.",
    },
  },
  {
    ...common,
    id: "ce2-3-5",
    etape: 3,
    number: 5,
    title: "Un robot, trois champs",
    kind: "program",
    keepProgram: true,
    consigne: "Au concours, le même programme doit marcher dans trois champs différents. Écris-le une fois : il passera d'un champ à l'autre.",
    bravo: "Un seul programme pour trois champs : ton robot sent le chemin au lieu de compter les pas !",
    world: world(ROW_3, GREEN_END),
    more: [
      { world: world(ROW_1, GREEN_END), solution: [FOLLOW], par: 4 },
      { world: world(ROW_2, GREEN_END), solution: [FOLLOW], par: 4 },
    ],
    robot: { ...ARROSEUR, fixed: COLOR },
    palette: ["forward", "turn-right", "if-red", "until-green", "repeat-3", "end"],
    maxBlocks: 6,
    par: 4,
    solution: [FOLLOW],
    solutionParts: COLOR,
    needs: ["until-green"],
    axes: ["C", "F"],
    enVrai: {
      robot: "Le même programme, trois parcours de scotch différents : lequel marche partout ?",
      sansRobot: "Une seule règle écrite au tableau, trois chemins de feuilles dans la cour.",
    },
  },
  {
    ...common,
    id: "ce2-3-6",
    etape: 3,
    number: 6,
    title: "Le test qui échoue",
    kind: "debug",
    consigne: "Ce programme comptait les pas d'une autre rangée. Ici, l'oignon n'est pas au même endroit ! Change une carte pour que le robot sente le caillou au lieu de compter.",
    bravo: "Un robot qui sent marche partout. Un robot qui compte ne marche que là où il a été réglé.",
    world: world(["R......wS"], WATERED),
    more: [
      {
        world: world(["R..wS"], WATERED),
        start: [rep(4, F), WATER],
        solution: [untilObstacle(F), WATER],
        par: 3,
      },
    ],
    robot: { ...ARROSEUR, fixed: WATERER },
    palette: ["forward", "water", "repeat-4", "until-obstacle", "end"],
    maxBlocks: 5,
    par: 3,
    start: [rep(4, F), WATER],
    solution: [untilObstacle(F), WATER],
    solutionParts: WATERER,
    axes: ["C", "F"],
    enVrai: {
      robot: "Testez un programme sur un autre parcours que celui pour lequel il a été écrit. Que faut-il changer ?",
      sansRobot: "Une consigne « fais 4 pas » dans deux couloirs de longueurs différentes : où marche-t-elle ?",
    },
  },
  {
    ...common,
    id: "ce2-3-7",
    etape: 3,
    number: 7,
    title: "Le grand concours",
    kind: "program",
    defi: true,
    consigne: "Défi du concours ! Monte l'arrosoir et une courroie qui ne glisse pas. Puis suis le chemin de couleur, et arrose l'oignon au bout de la longue rangée.",
    bravo: "Défi réussi ! Ton arroseur a gagné le concours du village !",
    world: world(ROW_3, GREEN_END, "right", { chain: true }),
    more: [
      {
        world: world(["R.....wS"], WATERED, "right", { chain: true, energy: 3 }),
        solution: [untilObstacle(F, CHARGE), WATER],
        par: 4,
      },
    ],
    robot: {
      ...ARROSEUR,
      fixed: ["roues", "batterie", "moteur", "panneau-solaire", "capteur-couleur", "capteur-obstacle"],
      slots: [
        { slot: "avant", options: ["pince", "arrosoir"] },
        { slot: "dessous", options: ["elastique", "courroie"] },
      ],
    },
    palette: ["forward", "turn-right", "water", "recharge", "if-red", "until-green", "until-obstacle", "end"],
    maxBlocks: 6,
    par: 4,
    solution: [FOLLOW],
    solutionParts: [...CHAIN, "panneau-solaire", "capteur-couleur", "capteur-obstacle", "arrosoir"],
    needs: ["arrosoir", "courroie", "until-green"],
    axes: ["C", "D", "E", "F"],
    enVrai: {
      robot: "Le concours de la classe : chaque équipe présente son robot, son plan, son carnet et son programme.",
      sansRobot: "Présentez votre arroseur au « jury » : ce qu'il fait, comment, et ce que vous changeriez.",
    },
  },
];
