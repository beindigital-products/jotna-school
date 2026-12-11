/**
 * L'ANNÉE DE CP (LE MARCHÉ) : TREIZE ÉTAPES EN PLUS DES HUIT LEÇONS.
 *
 * | Fil | Étapes |
 * | --- | --- |
 * | Algorithmes | les courses du marché, répète encore, la danse qui revient, le chemin le plus court, les dessins du marché, de la mangue au jus |
 * | Lire et corriger | la chasse aux bugs continue, compter avant de lancer, le grand ménage |
 * | Citoyen du numérique | ce que je garde pour moi ; gentil sur l'écran aussi |
 * | Créer | l'invention de la chanson, le marché de mes rêves |
 *
 * Les grilles viennent du générateur, FIGÉES ici (voir `annee/n1.ts`).
 */

import { ARROWS, ARROWS_AND_PICK, D, L, PICK, R, U, challenge, rep } from "../../build";
import type { Tool } from "../../tools";
import { pic, quiz, step, type YearStep } from "./shared";

const WITH_REPEAT: readonly Tool[] = [...ARROWS, "repeat"];

const MANGUIER = pic("manguier", "le manguier", "objet.manguier");
const MANGUE = pic("mangue", "la mangue", "objet.mangue");
const JUS = pic("jus", "le jus", "objet.jus");
const VACHE = pic("vache", "la vache", "objet.vache");
const LAIT = pic("lait", "le lait", "objet.lait");
const LAIT_CAILLE = pic("lait-caille", "le lait caillé", "objet.laitcaille");

const item = (thing: ReturnType<typeof pic>) => ({ id: thing.id, image: thing.image, label: thing.name, voice: thing.voice });
const n = (value: number) => ({ id: String(value), label: String(value), voice: `nombre.${value}` as "nombre.2" });

const free = (id: string, music: boolean, tools: readonly Tool[], consigne: "atelier.musique" | "atelier.boutons") => ({
  kind: "grid" as const,
  workshop: true as const,
  ...(music ? { music: true as const } : {}),
  level: { id, rows: [".....", ".....", "..B..", ".....", "....."], maxBlocks: 8 },
  mode: "program" as const,
  consigne,
  tools,
  par: 0,
  solution: [],
});

export const YEAR_2: readonly YearStep[] = [
  step("n2-l1", "n2-algo1", "algo", "Les courses du marché", "histoire.an2.algo1", [
      challenge("n2-algo1-a", ["....","...S","o..o","P..B"], {
        mode: "program",
        consigne: "defi.ramasse",
        tools: ["up","down","left","right","pick"],
        maxBlocks: 8,
        solution: [U, PICK, L, L, L, PICK, D],
      }),
      challenge("n2-algo1-b", [".....","S.S..",".....",".ooo.","..BPS"], {
        mode: "program",
        consigne: "defi.ramasse",
        tools: ["up","down","left","right","pick"],
        maxBlocks: 8,
        solution: [U, PICK, L, PICK, R, R, PICK, D],
      }),
      challenge("n2-algo1-c", [".S.S.",".B..S",".oo..",".oP..","....S"], {
        mode: "program",
        consigne: "defi.ramasse",
        tools: ["up","down","left","right","pick"],
        maxBlocks: 8,
        solution: [R, D, PICK, L, PICK, D, PICK, R],
      }),
  ]),
  step("n2-l3", "n2-algo2", "algo", "Répète, encore", "histoire.an2.algo2", [
      challenge("n2-algo2-a", [".S.SS","B..P.",".....","....S","....."], {
        mode: "program",
        consigne: "defi.n2.court",
        tools: ["up","down","left","right","repeat"],
        maxBlocks: 10,
        solution: [rep(3, R)],
      }),
      challenge("n2-algo2-b", [".....","..P..",".....","....S",".SB.."], {
        mode: "program",
        consigne: "defi.n2.court",
        tools: ["up","down","left","right","repeat"],
        maxBlocks: 10,
        solution: [rep(3, U)],
      }),
      challenge("n2-algo2-c", ["...B.",".....",".S..S",".....","P...."], {
        mode: "program",
        consigne: "defi.n2.court",
        tools: ["up","down","left","right","repeat"],
        maxBlocks: 10,
        solution: [rep(4, D), rep(3, L)],
      }),
  ]),
  step("n2-l4", "n2-algo3", "algo", "La danse qui revient", "histoire.an2.algo3", [
      challenge("n2-algo3-a", ["....B",".....","....S","PS...","S...."], {
        mode: "program",
        consigne: "defi.n2.court",
        tools: ["up","down","left","right","repeat"],
        maxBlocks: 10,
        solution: [rep(4, L), rep(3, D)],
      }),
      challenge("n2-algo3-b", ["...S.","B....","..S..","...S.","...P."], {
        mode: "program",
        consigne: "defi.n2.court",
        tools: ["up","down","left","right","repeat"],
        maxBlocks: 10,
        solution: [rep(3, D, R)],
      }),
      challenge("n2-algo3-c", [".....","....P",".....",".....","SB.S."], {
        mode: "program",
        consigne: "defi.n2.court",
        tools: ["up","down","left","right","repeat"],
        maxBlocks: 10,
        solution: [rep(3, R, U)],
      }),
  ]),
  step("n2-l4", "n2-cit1", "citoyen", "Ce que je garde pour moi", "histoire.an2.cit1", [
    quiz(
      "n2-cit1-a",
      "defi.an2.adresse",
      [
        { id: "dis", label: "Je lui dis où j'habite.", voice: "choix.an2.dis" },
        { id: "previens", label: "Je ne dis rien, et je préviens un adulte.", voice: "choix.an2.previens" },
      ],
      "previens",
      "retour.an2.adresse.bon",
      "retour.an2.adresse.non",
    ),
    quiz(
      "n2-cit1-b",
      "defi.an2.photo",
      [
        { id: "demande", label: "On demande d'abord à un adulte.", voice: "choix.an2.demande" },
        { id: "oui", label: "Je dis oui tout de suite.", voice: "choix.an2.oui" },
      ],
      "demande",
      "retour.an2.photo.bon",
      "retour.an2.photo.non",
    ),
  ]),
  step("n2-l4", "n2-projet1", "creer", "L'invention de la chanson", "histoire.an2.projet1", [
    free("n2-projet1-a", true, WITH_REPEAT, "atelier.musique"),
  ]),
  step("n2-l5", "n2-bug1", "lecture", "La chasse aux bugs continue", "histoire.an2.bug1", [
      challenge("n2-bug1-a", [".P..","S...",".S..","..B."], {
        mode: "program",
        consigne: "defi.bug",
        tools: ["up","down","left","right"],
        maxBlocks: 6,
        solution: [U, U, U, L],
        prefill: [U, U, U, R],
      }),
      challenge("n2-bug1-b", ["B...","...S",".SP.",".S.."], {
        mode: "program",
        consigne: "defi.bug",
        tools: ["up","down","left","right"],
        maxBlocks: 6,
        solution: [R, R, D, D],
        prefill: [R, R, D, R],
      }),
      challenge("n2-bug1-c", ["S.S.P",".B.S.",".....","S..S.","..S.."], {
        mode: "program",
        consigne: "defi.bug",
        tools: ["up","down","left","right"],
        maxBlocks: 6,
        solution: [R, D, R, R, U, U],
        prefill: [R, U, R, R, U, U],
      }),
  ]),
  step("n2-l6", "n2-algo4", "algo", "Le chemin le plus court", "histoire.an2.algo4", [
      challenge("n2-algo4-a", ["...BS",".....","...S.","P....","....S"], {
        mode: "program",
        consigne: "defi.n2.court",
        tools: ["up","down","left","right","repeat"],
        maxBlocks: 10,
        solution: [rep(3, L, D)],
      }),
      challenge("n2-algo4-b", ["P.S..",".....","....S",".S...","S...B"], {
        mode: "program",
        consigne: "defi.n2.court",
        tools: ["up","down","left","right","repeat"],
        maxBlocks: 10,
        solution: [rep(4, U, L)],
      }),
      challenge("n2-algo4-c", [".S..P","S....",".....",".....","BSS.."], {
        mode: "program",
        consigne: "defi.n2.court",
        tools: ["up","down","left","right","repeat"],
        maxBlocks: 10,
        solution: [rep(4, U, R)],
      }),
  ]),
  step("n2-l6", "n2-bug2", "lecture", "Compter avant de lancer", "histoire.an2.bug2", [
    quiz("n2-bug2-a", "defi.n2.compte", [n(4), n(5), n(6)], "5", "retour.compte.bon", "retour.compte.non", [R, R, U, R, R, R]),
    quiz("n2-bug2-b", "defi.n2.compte.haut", [n(2), n(3), n(4)], "2", "retour.compte.bon", "retour.compte.non", [U, R, R, U, L]),
      challenge("n2-bug2-c", ["....S","...P.","...S.",".SS..","..B.."], {
        mode: "program",
        consigne: "defi.bug",
        tools: ["up","down","left","right"],
        maxBlocks: 6,
        solution: [R, U, R, U, U, L],
        prefill: [R, U, R, R, U, L],
      }),
      challenge("n2-bug2-d", [".P...","S....","..SSS","S..B.","....S"], {
        mode: "program",
        consigne: "defi.bug",
        tools: ["up","down","left","right"],
        maxBlocks: 6,
        solution: [L, L, U, U, U],
        prefill: [L, R, U, U, U],
      }),
  ]),
  step("n2-l7", "n2-algo5", "algo", "Les dessins du marché", "histoire.an2.algo5", [
    { kind: "pixel", id: "n2-algo5-a", consigne: "defi.pixel.symboles", mode: "symbols", target: ["#...#", ".#.#.", "..#..", ".#.#.", "#...#"] },
    { kind: "pixel", id: "n2-algo5-b", consigne: "defi.pixel.lignes", mode: "rows", target: ["..#..", ".###.", "#####", "..#..", "..#.."] },
    { kind: "pixel", id: "n2-algo5-c", consigne: "defi.pixel.copie", mode: "copy", target: ["#####", "#...#", "#.#.#", "#...#", "#####"] },
  ]),
  step("n2-l8", "n2-algo6", "algo", "De la mangue au jus", "histoire.an2.algo6", [
    { kind: "order", id: "n2-algo6-a", consigne: "defi.ordre", items: [item(MANGUIER), item(MANGUE), item(JUS)] },
    { kind: "order", id: "n2-algo6-b", consigne: "defi.ordre", items: [item(VACHE), item(LAIT), item(LAIT_CAILLE)] },
    {
      kind: "pattern",
      id: "n2-algo6-c",
      consigne: "defi.motif",
      sequence: ["r", "r", "b", "y", "r", "r", "b", null, "r", null],
      options: ["r", "b", "y", "g"],
      answer: ["y", "r"],
    },
  ]),
  step("n2-gardien", "n2-bug3", "lecture", "Le grand ménage", "histoire.an2.bug3", [
    quiz("n2-bug3-a", "defi.n2.compte", [n(3), n(4), n(5)], "4", "retour.compte.bon", "retour.compte.non", [R, U, R, R, D, R]),
      challenge("n2-bug3-b", ["...B.","..S..","PS...","SSS..","....."], {
        mode: "program",
        consigne: "defi.bug",
        tools: ["up","down","left","right"],
        maxBlocks: 6,
        solution: [L, L, D, L, D],
        prefill: [U, L, D, L, D],
      }),
      challenge("n2-bug3-c", ["...S.",".....","B...S","S....","..S.P"], {
        mode: "program",
        consigne: "defi.bug",
        tools: ["up","down","left","right"],
        maxBlocks: 6,
        solution: [R, R, R, D, R, D],
        prefill: [U, R, R, D, R, D],
      }),
  ]),
  step("n2-gardien", "n2-cit2", "citoyen", "Gentil sur l'écran aussi", "histoire.an2.cit2", [
    quiz(
      "n2-cit2-a",
      "defi.an2.perdu",
      [
        { id: "nul", label: "« Tu es nul ! »", voice: "choix.an2.nul" },
        { id: "bravo", label: "« Bien joué, tu feras mieux la prochaine fois ! »", voice: "choix.an2.bravo" },
      ],
      "bravo",
      "retour.an2.perdu.bon",
      "retour.an2.perdu.non",
    ),
    quiz(
      "n2-cit2-b",
      "defi.an2.mechant",
      [
        { id: "montre", label: "Je le montre à un adulte.", voice: "choix.an2.montre" },
        { id: "reponds", label: "Je réponds méchamment.", voice: "choix.an2.reponds" },
      ],
      "montre",
      "retour.an2.mechant.bon",
      "retour.an2.mechant.non",
    ),
  ]),
  step("n2-gardien", "n2-projet2", "creer", "Le marché de mes rêves", "histoire.an2.projet2", [
    free("n2-projet2-a", false, [...ARROWS_AND_PICK, "repeat"], "atelier.boutons"),
  ]),
];

