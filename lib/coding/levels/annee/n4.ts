/**
 * L'ANNÉE DE CE2 (LA FORÊT DES BAOBABS) : TREIZE ÉTAPES EN PLUS DES HUIT LEÇONS.
 *
 * | Fil | Étapes |
 * | --- | --- |
 * | Algorithmes | jusqu'à la pile, le bon chemin dans chaque forêt, des boucles dans les boucles (suite), et, ou, pas, les dessins de la forêt, un programme pour toutes les forêts |
 * | Lire et corriger | les cartes à l'envers, lire une boucle, combien de pas ? |
 * | Citoyen du numérique | un message qui fait mal ; ce que je publie reste |
 * | Créer | la forêt de mes rêves, la chanson des baobabs |
 */

import { ARROWS, AT_GOAL, FWD, HEADED, JUMP, PICK, STONE_AHEAD, TL, challenge, rep, until, when } from "../../build";
import type { PredictChallenge } from "../../curriculum";
import type { Block, Dir } from "../../engine";
import type { Tool } from "../../tools";
import { quiz, step, type YearStep } from "./shared";

const GENERAL: readonly Tool[] = ["forward", "jump", "until:goal", "ifelse:stone"];
const alley = (row: string) => [".....", ".....", row, ".....", "....."];

const predict = (id: string, rows: string[], program: Block[], heading?: Dir): PredictChallenge => ({
  kind: "predict",
  id,
  consigne: "defi.predict",
  rows,
  program,
  ...(heading ? { heading } : {}),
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

const n = (value: number) => ({ id: String(value), label: String(value), voice: `nombre.${value}` as "nombre.2" });

const GOAT = {
  bp: { id: "blanche-petite", image: "/images/code/chevre-1.webp", voice: "chevre.blanche.petite" },
  bg: { id: "blanche-grande", image: "/images/code/chevre-2.webp", voice: "chevre.blanche.grande" },
  np: { id: "noire-petite", image: "/images/code/chevre-3.webp", voice: "chevre.noire.petite" },
} as const;

const SQUARE_5 = [".....", ".....", ".....", ".....", "B...."];
const GOOD_BRANCHES = [until(AT_GOAL, when(STONE_AHEAD, [JUMP], [FWD]))];

export const YEAR_4: readonly YearStep[] = [
  step("n4-l2", "n4-algo1", "algo", "Jusqu'à la pile", "histoire.an4.algo1", [
      challenge("n4-algo1-a", ["B..P.",".....",".....",".....","....."], {
        mode: "program",
        consigne: "defi.n4.jusqua",
        tools: ["forward","until:goal"],
        maxBlocks: 2,
        solution: [until(AT_GOAL, FWD)],
        variants: [["B...P",".....",".....",".....","....."],["B.P..",".....",".....",".....","....."]],
      }),
      challenge("n4-algo1-b", ["...SS",".....",".....","B.P..","....."], {
        mode: "program",
        consigne: "defi.n4.jusqua",
        tools: ["forward","until:goal"],
        maxBlocks: 2,
        solution: [until(AT_GOAL, FWD)],
        variants: [[".....",".....",".....","B..P.","....."],[".....",".....",".....","B...P","....."]],
      }),
      challenge("n4-algo1-c", ["B.P..",".....","....S","S....","....."], {
        mode: "program",
        consigne: "defi.n4.jusqua",
        tools: ["forward","until:goal"],
        maxBlocks: 2,
        solution: [until(AT_GOAL, FWD)],
        variants: [["B..P.",".....",".....",".....","....."],["B...P",".....",".....",".....","....."]],
      }),
  ]),
  step("n4-l3", "n4-algo2", "algo", "Le bon chemin dans chaque forêt", "histoire.an4.algo2", [
      challenge("n4-algo2-a", ["BS..P",".....",".....",".....","....."], {
        mode: "program",
        consigne: "defi.n4.general",
        tools: ["forward","jump","until:goal","ifelse:stone"],
        maxBlocks: 4,
        solution: [until(AT_GOAL, when(STONE_AHEAD, [JUMP], [FWD]))],
        variants: [["B.S.P",".....",".....",".....","....."],["B..SP",".....",".....",".....","....."]],
      }),
      challenge("n4-algo2-b", ["BS.SP",".....",".....",".....","....."], {
        mode: "program",
        consigne: "defi.n4.general",
        tools: ["forward","jump","until:goal","ifelse:stone"],
        maxBlocks: 4,
        solution: [until(AT_GOAL, when(STONE_AHEAD, [JUMP], [FWD]))],
        variants: [["B.S.P",".....",".....",".....","....."],["B..SP",".....",".....",".....","....."]],
      }),
      challenge("n4-algo2-c", [".....",".....",".....",".....","B.S.P"], {
        mode: "program",
        consigne: "defi.n4.general",
        tools: ["forward","jump","until:goal","ifelse:stone"],
        maxBlocks: 4,
        solution: [until(AT_GOAL, when(STONE_AHEAD, [JUMP], [FWD]))],
        variants: [[".....",".....",".....",".....","BS..P"],[".....",".....",".....",".....","BS.SP"]],
      }),
  ]),
  step("n4-l4", "n4-algo3", "algo", "Des boucles dans les boucles, suite", "histoire.an4.algo3", [
    challenge("n4-algo3-a", ["o...o", ".....", "P....", ".....", "B...o"], {
      mode: "program",
      consigne: "defi.n4.imbrique",
      maxBlocks: 8,
      heading: "right",
      tools: [...HEADED, "pick", "repeat"],
      solution: [rep(3, rep(4, FWD), PICK, TL), FWD, FWD],
    }),
      challenge("n4-algo3-b", [".....",".....","B..P.",".S...","..S.."], {
        mode: "program",
        consigne: "defi.n4.jusqua",
        tools: ["forward","until:goal"],
        maxBlocks: 2,
        solution: [until(AT_GOAL, FWD)],
        variants: [[".....",".....","B.P..",".....","....."],[".....",".....","B...P",".....","....."]],
      }),
  ]),
  step("n4-l4", "n4-cit1", "citoyen", "Un message qui fait mal", "histoire.an4.cit1", [
    quiz(
      "n4-cit1-a",
      "defi.an4.moquerie",
      [
        { id: "ris", label: "Je ris avec eux.", voice: "choix.an4.ris" },
        { id: "parle", label: "Je ne participe pas, et j'en parle à un adulte.", voice: "choix.an4.parle" },
      ],
      "parle",
      "retour.an4.moquerie.bon",
      "retour.an4.moquerie.non",
    ),
    quiz(
      "n4-cit1-b",
      "defi.an4.colere",
      [
        { id: "excuse", label: "Je m'excuse.", voice: "choix.an4.excuse" },
        { id: "recommence", label: "J'en écris un autre, encore plus méchant.", voice: "choix.an4.recommence" },
      ],
      "excuse",
      "retour.an4.colere.bon",
      "retour.an4.colere.non",
    ),
  ]),
  step("n4-l5", "n4-projet1", "creer", "La forêt de mes rêves", "histoire.an4.projet1", [
    free("n4-projet1-a", [...ARROWS, "pick", "repeat"], false),
  ]),
  step("n4-l6", "n4-bug1", "lecture", "Les cartes à l'envers", "histoire.an4.bug1", [
    challenge("n4-bug1-a", alley("B.S.P"), {
      mode: "program",
      consigne: "defi.an4.inverse",
      maxBlocks: 4,
      tools: GENERAL,
      prefill: [until(AT_GOAL, when(STONE_AHEAD, [FWD], [JUMP]))],
      solution: GOOD_BRANCHES,
      variants: [alley("B..SP"), alley("BS..P")],
    }),
    predict("n4-bug1-b", alley("BS.S."), [rep(2, when(STONE_AHEAD, [JUMP], [FWD]))]),
    predict("n4-bug1-c", alley("B.S.."), [rep(3, when(STONE_AHEAD, [TL], [FWD]))]),
  ]),
  step("n4-l7", "n4-algo4", "algo", "Et, ou, pas", "histoire.an4.algo4", [
    quiz("n4-algo4-a", "defi.an4.et", [GOAT.bp, GOAT.np, GOAT.bg], "blanche-grande", "retour.et.bon", "retour.et.non"),
    {
      kind: "quiz",
      id: "n4-algo4-b",
      consigne: "defi.an4.ou",
      choices: [GOAT.bg, GOAT.bp, GOAT.np],
      answer: ["blanche-petite", "noire-petite"],
      right: "retour.ou.bon",
      wrong: "retour.ou.non",
    },
    quiz("n4-algo4-c", "defi.an4.pas", [GOAT.bg, GOAT.np, GOAT.bp], "noire-petite", "retour.an4.pas.bon", "retour.an4.pas.non"),
  ]),
  step("n4-l8", "n4-algo5", "algo", "Les dessins de la forêt", "histoire.an4.algo5", [
    { kind: "pixel", id: "n4-algo5-a", consigne: "defi.pixel.lignes", mode: "rows", target: ["..#..", ".###.", "#####", "..#..", "..#.."] },
    { kind: "pixel", id: "n4-algo5-b", consigne: "defi.pixel.lignes", mode: "rows", target: ["#...#", ".#.#.", "..#..", ".#.#.", "#...#"] },
  ]),
  step("n4-l8", "n4-bug2", "lecture", "Lire une boucle", "histoire.an4.bug2", [
    predict("n4-bug2-a", SQUARE_5, [rep(2, rep(3, FWD), TL)]),
    predict("n4-bug2-b", SQUARE_5, [rep(4, rep(2, FWD), TL)]),
  ]),
  step("n4-gardien", "n4-algo6", "algo", "Un programme pour toutes les forêts", "histoire.an4.algo6", [
      challenge("n4-algo6-a", [".....","B..SP",".....",".....","....."], {
        mode: "program",
        consigne: "defi.n4.general",
        tools: ["forward","jump","until:goal","ifelse:stone"],
        maxBlocks: 4,
        solution: [until(AT_GOAL, when(STONE_AHEAD, [JUMP], [FWD]))],
        variants: [[".....","B.S.P",".....",".....","....."],[".....","BS..P",".....",".....","....."]],
      }),
      challenge("n4-algo6-b", [".....",".....","B.S.P",".....","....."], {
        mode: "program",
        consigne: "defi.n4.general",
        tools: ["forward","jump","until:goal","ifelse:stone"],
        maxBlocks: 4,
        solution: [until(AT_GOAL, when(STONE_AHEAD, [JUMP], [FWD]))],
        variants: [[".....",".....","B..SP",".....","....."],[".....",".....","BS..P",".....","....."]],
      }),
  ]),
  step("n4-gardien", "n4-bug3", "lecture", "Combien de pas ?", "histoire.an4.bug3", [
    quiz("n4-bug3-a", "defi.an4.combien", [n(4), n(5), n(6)], "5", "retour.an4.combien.bon", "retour.an4.combien.non", [rep(2, FWD, FWD), FWD]),
    quiz("n4-bug3-b", "defi.an4.combien", [n(3), n(4), n(5)], "4", "retour.an4.combien.bon", "retour.an4.combien.non", [rep(3, FWD), TL, FWD]),
  ]),
  step("n4-gardien", "n4-cit2", "citoyen", "Ce que je publie reste", "histoire.an4.cit2", [
    quiz(
      "n4-cit2-a",
      "defi.an4.photo",
      [
        { id: "reste", label: "Elle peut être copiée, et rester très longtemps.", voice: "choix.an4.reste" },
        { id: "disparait", label: "Elle disparaît toute seule.", voice: "choix.an4.disparait" },
      ],
      "reste",
      "retour.an4.photo.bon",
      "retour.an4.photo.non",
    ),
    quiz(
      "n4-cit2-b",
      "defi.an4.ami",
      [
        { id: "vite", label: "Je l'envoie vite.", voice: "choix.an4.vite" },
        { id: "accord", label: "Je lui demande s'il est d'accord.", voice: "choix.an4.accord" },
      ],
      "accord",
      "retour.an4.ami.bon",
      "retour.an4.ami.non",
    ),
  ]),
  step("n4-gardien", "n4-projet2", "creer", "La chanson des baobabs", "histoire.an4.projet2", [
    free("n4-projet2-a", [...ARROWS, "repeat"], true),
  ]),
];

