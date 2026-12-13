/**
 * L'ANNÉE DE CE1 (LE FLEUVE) : TREIZE ÉTAPES EN PLUS DES HUIT LEÇONS.
 *
 * | Fil | Étapes |
 * | --- | --- |
 * | Algorithmes | tourner au bon moment, où arrive Bitou ?, répète et tourne, le tour du fleuve, le grand fleuve, des consignes claires |
 * | Lire et corriger | le virage oublié, lire avant de lancer, le pas de géant |
 * | Citoyen du numérique | mes jeux, mon temps ; les pièges des publicités |
 * | Créer | la pirogue de mes rêves, l'invention du fleuve |
 *
 * Bitou a un avant (il tourne) ; sans `heading`, il regarde à droite.
 */

import { ARROWS, FWD, JUMP, TL, TR, challenge, rep } from "../../build";
import type { PredictChallenge } from "../../curriculum";
import type { Block } from "../../engine";
import type { Tool } from "../../tools";
import { quiz, step, type YearStep } from "./shared";

const predict = (id: string, rows: string[], program: Block[]): PredictChallenge => ({
  kind: "predict",
  id,
  consigne: "defi.predict",
  rows,
  program,
});

const free = (id: string, tools: readonly Tool[], music: boolean) => ({
  kind: "grid" as const,
  workshop: true as const,
  ...(music ? { music: true as const } : {}),
  level: { id, rows: [".....", ".....", "..B..", ".....", "....."], maxBlocks: 8 },
  mode: "program" as const,
  consigne: music ? ("atelier.musique" as const) : ("atelier.boutons" as const),
  tools,
  par: 0,
  solution: [],
});

const SQUARE_4 = ["....", "....", "....", "B..."];
const SQUARE_5 = [".....", ".....", ".....", ".....", "B...."];

export const YEAR_3: readonly YearStep[] = [
  step("n3-l1", "n3-algo1", "algo", "Tourner au bon moment", "histoire.an3.algo1", [
      challenge("n3-algo1-a", [".P..","..B.","....","..S."], {
        mode: "program",
        consigne: "defi.n3.tourne2",
        tools: ["forward","turnLeft","turnRight"],
        maxBlocks: 7,
        solution: [FWD, TL, FWD],
        heading: "up",
        pathTools: ["forward","turn"],
      }),
      challenge("n3-algo1-b", ["...S",".P.S",".S..","B..S"], {
        mode: "program",
        consigne: "defi.n3.tourne2",
        tools: ["forward","turnLeft","turnRight"],
        maxBlocks: 10,
        solution: [TL, FWD, FWD, TR, FWD],
        heading: "right",
        pathTools: ["forward","turn"],
      }),
      challenge("n3-algo1-c", ["....S","...S.","..S..","S.S.B","P...."], {
        mode: "program",
        consigne: "defi.n3.tourne2",
        tools: ["forward","turnLeft","turnRight"],
        maxBlocks: 10,
        solution: [TL, FWD, TL, FWD, TR, FWD, FWD, FWD],
        heading: "up",
        pathTools: ["forward","turn"],
      }),
  ]),
  step("n3-l2", "n3-algo2", "algo", "Où arrive Bitou ?", "histoire.an3.algo2", [
    predict("n3-algo2-a", SQUARE_4, [FWD, TL, FWD, FWD, TR, FWD]),
    predict("n3-algo2-b", ["....", ".S..", "....", "B..."], [TL, FWD, FWD, FWD, TR, FWD, FWD]),
    predict("n3-algo2-c", SQUARE_4, [rep(2, FWD, FWD, TL)]),
  ]),
  step("n3-l3", "n3-algo3", "algo", "Répète et tourne", "histoire.an3.algo3", [
      challenge("n3-algo3-a", [".S...","...B.",".....","S....","P...."], {
        mode: "program",
        consigne: "defi.n3.repete2",
        tools: ["forward","turnLeft","turnRight","repeat"],
        maxBlocks: 5,
        solution: [rep(3, FWD), TR, rep(3, FWD)],
        heading: "down",
      }),
      challenge("n3-algo3-b", [".P...","..S..",".....","....B","...SS"], {
        mode: "program",
        consigne: "defi.n3.repete2",
        tools: ["forward","turnLeft","turnRight","repeat"],
        maxBlocks: 5,
        solution: [rep(3, FWD), TL, rep(3, FWD)],
        heading: "up",
      }),
      challenge("n3-algo3-c", ["....B",".....","....S","P....","SS..."], {
        mode: "program",
        consigne: "defi.n3.repete2",
        tools: ["forward","turnLeft","turnRight","repeat"],
        maxBlocks: 5,
        solution: [rep(4, FWD), TL, rep(3, FWD)],
        heading: "left",
      }),
  ]),
  step("n3-l4", "n3-algo4", "algo", "Le tour du fleuve", "histoire.an3.algo4", [
      challenge("n3-algo4-a", [".....","....B",".S...","...S.","P...S"], {
        mode: "program",
        consigne: "defi.n3.repete2",
        tools: ["forward","turnLeft","turnRight","repeat"],
        maxBlocks: 5,
        solution: [rep(4, FWD), TL, rep(3, FWD)],
        heading: "left",
      }),
      challenge("n3-algo4-b", ["...B.","S....",".....","S....","P...."], {
        mode: "program",
        consigne: "defi.n3.repete2",
        tools: ["forward","turnLeft","turnRight","repeat"],
        maxBlocks: 5,
        solution: [rep(4, FWD), TR, rep(3, FWD)],
        heading: "down",
      }),
      challenge("n3-algo4-c", [".B...","..S..","...S.",".....","....P"], {
        mode: "program",
        consigne: "defi.n3.repete2",
        tools: ["forward","turnLeft","turnRight","repeat"],
        maxBlocks: 5,
        solution: [rep(3, FWD), TR, rep(4, FWD)],
        heading: "right",
      }),
  ]),
  step("n3-l4", "n3-cit1", "citoyen", "Mes jeux, mon temps", "histoire.an3.cit1", [
    quiz(
      "n3-cit1-a",
      "defi.an3.manger",
      [
        { id: "encore", label: "Je joue encore une partie.", voice: "choix.an3.encore" },
        { id: "arrete", label: "J'arrête, et je vais manger.", voice: "choix.an3.arrete" },
      ],
      "arrete",
      "retour.an3.manger.bon",
      "retour.an3.manger.non",
    ),
    quiz(
      "n3-cit1-b",
      "defi.an3.cadeau",
      [
        { id: "revienne", label: "Pour que je revienne jouer.", voice: "choix.an3.revienne" },
        { id: "aime", label: "Parce que le jeu m'aime.", voice: "choix.an3.aime" },
      ],
      "revienne",
      "retour.an3.cadeau.bon",
      "retour.an3.cadeau.non",
    ),
  ]),
  step("n3-l5", "n3-projet1", "creer", "La pirogue de mes rêves", "histoire.an3.projet1", [
    free("n3-projet1-a", [...ARROWS, "pick", "repeat"], false),
  ]),
  step("n3-l6", "n3-algo5", "algo", "Le grand fleuve", "histoire.an3.algo5", [
      challenge("n3-algo5-a", ["..S..",".S...","B.S..",".S.SP","....."], {
        mode: "program",
        consigne: "defi.n3.tourne2",
        tools: ["forward","turnLeft","turnRight"],
        maxBlocks: 10,
        solution: [FWD, FWD, TL, FWD, FWD, FWD, FWD, TL, FWD],
        heading: "down",
        pathTools: ["forward","turn"],
      }),
      challenge("n3-algo5-b", ["S..S.",".SSSB",".S...","P....","....."], {
        mode: "program",
        consigne: "defi.n3.tourne2",
        tools: ["forward","turnLeft","turnRight"],
        maxBlocks: 10,
        solution: [TR, FWD, FWD, TR, FWD, FWD, FWD, FWD],
        heading: "right",
        pathTools: ["forward","turn"],
      }),
      challenge("n3-algo5-c", ["....S","S.S..",".S.B.","P.S..","....S"], {
        mode: "program",
        consigne: "defi.n3.tourne2",
        tools: ["forward","turnLeft","turnRight"],
        maxBlocks: 10,
        solution: [TR, FWD, FWD, TR, FWD, FWD, FWD, TR, FWD],
        heading: "right",
        pathTools: ["forward","turn"],
      }),
  ]),
  step("n3-l7", "n3-algo6", "algo", "Des consignes claires", "histoire.an3.algo6", [
    quiz(
      "n3-algo6-a",
      "defi.flou.1",
      [
        { id: "unpeu", label: "Tourne un peu.", voice: "flou.unpeu" },
        { id: "gauche", label: "Tourne à gauche.", voice: "flou.gauche" },
      ],
      "gauche",
      "retour.flou.bon",
      "retour.flou.non",
    ),
    quiz(
      "n3-algo6-b",
      "defi.flou.1",
      [
        { id: "precis", label: "Avance de deux cases, puis ramasse le boulon.", voice: "flou.ramasse" },
        { id: "trucs", label: "Va chercher des trucs.", voice: "flou.trucs" },
      ],
      "precis",
      "retour.flou.bon",
      "retour.flou.non",
    ),
  ]),
  step("n3-l8", "n3-bug1", "lecture", "Le virage oublié", "histoire.an3.bug1", [
    predict("n3-bug1-a", SQUARE_5, [rep(4, FWD), TL, rep(3, FWD), TL, FWD]),
    predict("n3-bug1-b", ["..S..", ".....", ".....", ".....", "B...."], [TL, rep(2, FWD), TR, rep(3, FWD), TR, FWD]),
    predict("n3-bug1-c", SQUARE_5, [rep(3, FWD, TL, FWD, TR)]),
  ]),
  step("n3-l8", "n3-bug2", "lecture", "Lire avant de lancer", "histoire.an3.bug2", [
    predict("n3-bug2-a", SQUARE_4, [rep(4, FWD, TL)]),
    predict("n3-bug2-b", SQUARE_5, [rep(2, FWD, FWD, TL, FWD, FWD, TR)]),
    predict("n3-bug2-c", [".....", ".....", "..S..", ".....", "B...."], [TL, FWD, TR, rep(4, FWD)]),
  ]),
  step("n3-gardien", "n3-bug3", "lecture", "Le pas de géant", "histoire.an3.bug3", [
    predict("n3-bug3-a", [".....", ".....", ".....", ".....", "B.S.."], [FWD, JUMP, FWD]),
    predict("n3-bug3-b", [".....", "...S.", ".....", ".S...", "B...."], [rep(4, FWD), TL, rep(4, FWD)]),
    predict("n3-bug3-c", SQUARE_5, [rep(2, rep(2, FWD), TL)]),
  ]),
  step("n3-gardien", "n3-cit2", "citoyen", "Les pièges des publicités", "histoire.an3.cit2", [
    quiz(
      "n3-cit2-a",
      "defi.an3.pub",
      [
        { id: "touche", label: "Je touche vite !", voice: "choix.an3.touche" },
        { id: "previens", label: "Je ne touche pas, et je préviens un adulte.", voice: "choix.an3.previens" },
      ],
      "previens",
      "retour.an3.pub.bon",
      "retour.an3.pub.non",
    ),
    quiz(
      "n3-cit2-b",
      "defi.an3.pieces",
      [
        { id: "demande", label: "Je demande d'abord à un adulte.", voice: "choix.an3.demande" },
        { id: "achete", label: "J'achète tout de suite.", voice: "choix.an3.achete" },
      ],
      "demande",
      "retour.an3.pieces.bon",
      "retour.an3.pieces.non",
    ),
  ]),
  step("n3-gardien", "n3-projet2", "creer", "L'invention du fleuve", "histoire.an3.projet2", [
    free("n3-projet2-a", [...ARROWS, "repeat"], true),
  ]),
];
