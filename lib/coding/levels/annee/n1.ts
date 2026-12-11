/**
 * L'ANNÉE DE CI (LE CAMP) : TREIZE ÉTAPES EN PLUS DES HUIT LEÇONS.
 *
 * | Fil | Étapes |
 * | --- | --- |
 * | Algorithmes | le jour de Bitou (ordre), encore des cartes-flèches, plus loin encore, la chasse aux boulons, ça pousse (ordre), des motifs plus longs |
 * | Lire et corriger | Bitou se trompe, encore un bug, le grand nettoyage |
 * | Citoyen du numérique | le soir, l'écran dort ; je le dis à un adulte |
 * | Créer | l'invention de la danse, le parcours de Bitou |
 *
 * Les grilles viennent du générateur (`lib/coding/generator.ts`), FIGÉES ici :
 * elles ne changent plus si le générateur change, et le serveur les rejoue
 * comme les autres. En CI, toute chose nommée a son image du catalogue et son
 * nom écrit (règle permanente du dépôt).
 */

import { ARROWS_AND_PICK, D, L, PICK, R, U, challenge } from "../../build";
import { pic, picChoice, quiz, step, type YearStep } from "./shared";

const MATIN = pic("matin", "le matin", "moment.matin");
const MIDI = pic("midi", "le midi", "moment.midi");
const SOIR = pic("soir", "le soir", "moment.soir");
const NUIT = pic("nuit", "la nuit", "moment.nuit");
const PETIT_DEJ = pic("petit-dejeuner", "le petit-déjeuner", "objet.petitdejeuner");
const DEJEUNER = pic("dejeuner", "le déjeuner", "objet.dejeuner");
const DINER = pic("diner", "le dîner", "objet.diner");
const GRAINE = pic("graine", "la graine", "objet.graine");
const PLANTE = pic("plante", "la plante", "objet.plante");
const ARBRE = pic("arbre", "l'arbre", "objet.arbre");
const OEUF = pic("oeuf", "l'œuf", "objet.oeuf");
const POUSSIN = pic("poussin", "le poussin", "train.poussin");
const POULE = pic("poule", "la poule", "train.poule");
const LIVRE = pic("livre", "le livre", "objet.livre");
const ORDINATEUR = pic("ordinateur", "l'ordinateur", "objet.ordinateur");
const BALLON = pic("ballon", "le ballon", "objet.ballon");
const MAMAN = pic("mere", "la maman", "objet.maman");

const item = (thing: ReturnType<typeof pic>) => ({ id: thing.id, image: thing.image, label: thing.name, voice: thing.voice });

/** Une grille libre, à remplir : l'invention de l'enfant (comme l'atelier). */
const free = (id: string, rows: string[], consigne: "atelier.boutons") => ({
  kind: "grid" as const,
  workshop: true as const,
  level: { id, rows, maxBlocks: 8 },
  mode: "program" as const,
  consigne,
  tools: ARROWS_AND_PICK,
  par: 0,
  solution: [],
});

export const YEAR_1: readonly YearStep[] = [
  step("n1-l3", "n1-algo2", "algo", "Encore des cartes-flèches", "histoire.an1.algo2", [
      challenge("n1-algo2-a", ["..P","...","..B"], {
        mode: "program",
        consigne: "defi.programme",
        tools: ["up","down","left","right"],
        maxBlocks: 6,
        solution: [U, U],
      }),
      challenge("n1-algo2-b", [".PS","...","B.."], {
        mode: "program",
        consigne: "defi.programme",
        tools: ["up","down","left","right"],
        maxBlocks: 6,
        solution: [U, U, R],
      }),
      challenge("n1-algo2-c", ["....","...S",".S.P","B..S"], {
        mode: "program",
        consigne: "defi.programme",
        tools: ["up","down","left","right"],
        maxBlocks: 6,
        solution: [R, R, U, R],
      }),
  ]),
  step("n1-l4", "n1-algo1", "algo", "Le jour de Bitou", "histoire.an1.algo1", [
    { kind: "order", id: "n1-algo1-a", consigne: "defi.ordre", items: [item(MATIN), item(MIDI), item(SOIR), item(NUIT)] },
    { kind: "order", id: "n1-algo1-b", consigne: "defi.ordre", items: [item(PETIT_DEJ), item(DEJEUNER), item(DINER)] },
  ]),
  step("n1-l4", "n1-cit1", "citoyen", "Le soir, l'écran dort", "histoire.an1.cit1", [
    quiz("n1-cit1-a", "defi.an1.soir", [picChoice(ORDINATEUR), picChoice(LIVRE)], "livre", "retour.an1.soir.bon", "retour.an1.soir.non"),
    quiz("n1-cit1-b", "defi.an1.bouge", [picChoice(BALLON), picChoice(ORDINATEUR)], "ballon", "retour.an1.bouge.bon", "retour.an1.bouge.non"),
  ]),
  step("n1-l4", "n1-projet1", "creer", "L'invention de la danse", "histoire.an1.projet1", [
    free("n1-projet1-a", [".....", ".....", "..B..", ".....", "....."], "atelier.boutons"),
  ]),
  step("n1-l5", "n1-algo4", "algo", "Plus loin encore", "histoire.an1.algo4", [
      challenge("n1-algo4-a", ["....",".SB.","..S.",".P.."], {
        mode: "program",
        consigne: "defi.programme",
        tools: ["up","down","left","right"],
        maxBlocks: 6,
        solution: [R, D, D, L, L],
      }),
      challenge("n1-algo4-b", [".B...",".S...","....S","S....",".P..."], {
        mode: "program",
        consigne: "defi.programme",
        tools: ["up","down","left","right"],
        maxBlocks: 6,
        solution: [R, D, D, D, D, L],
      }),
      challenge("n1-algo4-c", [".....","BSS.P","S....",".S...","S...."], {
        mode: "program",
        consigne: "defi.programme",
        tools: ["up","down","left","right"],
        maxBlocks: 6,
        solution: [U, R, R, R, R, D],
      }),
  ]),
  step("n1-l6", "n1-bug1", "lecture", "Bitou se trompe", "histoire.an1.bug1", [
      challenge("n1-bug1-a", ["..P","...","B.."], {
        mode: "program",
        consigne: "defi.bug",
        tools: ["up","down","left","right"],
        maxBlocks: 6,
        solution: [U, U, R, R],
        prefill: [U, L, R, R],
      }),
      challenge("n1-bug1-b", ["..P","B..","..."], {
        mode: "program",
        consigne: "defi.bug",
        tools: ["up","down","left","right"],
        maxBlocks: 6,
        solution: [U, R, R],
        prefill: [D, R, R],
      }),
      challenge("n1-bug1-c", [".S..","...P","B...","S..."], {
        mode: "program",
        consigne: "defi.bug",
        tools: ["up","down","left","right"],
        maxBlocks: 6,
        solution: [U, R, R, R],
        prefill: [U, R, D, R],
      }),
  ]),
  step("n1-l7", "n1-algo5", "algo", "La chasse aux boulons", "histoire.an1.algo5", [
      challenge("n1-algo5-a", ["P..",".o.",".B."], {
        mode: "program",
        consigne: "defi.ramasse",
        tools: ["up","down","left","right","pick"],
        maxBlocks: 6,
        solution: [U, PICK, U, L],
      }),
      challenge("n1-algo5-b", ["....",".o..","o.B.","P..S"], {
        mode: "program",
        consigne: "defi.ramasse",
        tools: ["up","down","left","right","pick"],
        maxBlocks: 8,
        solution: [U, L, PICK, D, L, PICK, D],
      }),
      challenge("n1-algo5-c", ["...","BoP","..."], {
        mode: "program",
        consigne: "defi.ramasse",
        tools: ["up","down","left","right","pick"],
        maxBlocks: 6,
        solution: [R, PICK, R],
      }),
  ]),
  step("n1-l7", "n1-cit2", "citoyen", "Je le dis à un adulte", "histoire.an1.cit2", [
    quiz("n1-cit2-a", "defi.an1.peur", [picChoice(MAMAN), picChoice(ORDINATEUR)], "mere", "retour.an1.peur.bon", "retour.an1.peur.non"),
    quiz("n1-cit2-b", "defi.an1.nom", [picChoice(ORDINATEUR), picChoice(MAMAN)], "mere", "retour.an1.nom.bon", "retour.an1.nom.non"),
  ]),
  step("n1-l8", "n1-algo3", "algo", "Ça pousse !", "histoire.an1.algo3", [
    { kind: "order", id: "n1-algo3-a", consigne: "defi.ordre", items: [item(GRAINE), item(PLANTE), item(ARBRE)] },
    { kind: "order", id: "n1-algo3-b", consigne: "defi.ordre", items: [item(OEUF), item(POUSSIN), item(POULE)] },
  ]),
  step("n1-l8", "n1-algo6", "algo", "Des motifs plus longs", "histoire.an1.algo6", [
    { kind: "pattern", id: "n1-algo6-a", consigne: "defi.motif", sequence: ["g", "g", "r", "g", "g", "r", "g", null], options: ["g", "r", "b"], answer: ["g"] },
    {
      kind: "pattern",
      id: "n1-algo6-b",
      consigne: "defi.motif",
      sequence: ["b", "y", "y", "b", "y", "y", "b", null, null],
      options: ["b", "y", "r"],
      answer: ["y", "y"],
    },
    {
      kind: "pattern",
      id: "n1-algo6-c",
      consigne: "defi.motif",
      sequence: ["r", "y", "b", "g", "r", "y", null, "g"],
      options: ["r", "y", "b", "g"],
      answer: ["b"],
    },
  ]),
  step("n1-l8", "n1-bug2", "lecture", "Encore un bug", "histoire.an1.bug2", [
      challenge("n1-bug2-a", ["B...","....","S...",".P.S"], {
        mode: "program",
        consigne: "defi.bug",
        tools: ["up","down","left","right"],
        maxBlocks: 6,
        solution: [R, D, D, D],
        prefill: [R, D, R, D],
      }),
      challenge("n1-bug2-b", ["....",".S.B","....",".P.."], {
        mode: "program",
        consigne: "defi.bug",
        tools: ["up","down","left","right"],
        maxBlocks: 6,
        solution: [D, D, L, L],
        prefill: [R, D, L, L],
      }),
      challenge("n1-bug2-c", ["...P.",".....","S...S",".B...",".SSS."], {
        mode: "program",
        consigne: "defi.bug",
        tools: ["up","down","left","right"],
        maxBlocks: 6,
        solution: [U, U, U, R, R],
        prefill: [L, U, U, R, R],
      }),
  ]),
  step("n1-gardien", "n1-bug3", "lecture", "Le grand nettoyage", "histoire.an1.bug3", [
    quiz(
      "n1-bug3-a",
      "defi.n2.compte",
      [
        { id: "2", label: "2", voice: "nombre.2" },
        { id: "3", label: "3", voice: "nombre.3" },
        { id: "4", label: "4", voice: "nombre.4" },
      ],
      "2",
      "retour.compte.bon",
      "retour.compte.non",
      [R, U, R, U],
    ),
      challenge("n1-bug3-b", [".....","B.S..",".....","S..SP","SS.S."], {
        mode: "program",
        consigne: "defi.bug",
        tools: ["up","down","left","right"],
        maxBlocks: 6,
        solution: [R, D, R, R, R, D],
        prefill: [R, D, U, R, R, D],
      }),
      challenge("n1-bug3-c", [".....",".S.SP","B....","S....","....."], {
        mode: "program",
        consigne: "defi.bug",
        tools: ["up","down","left","right"],
        maxBlocks: 6,
        solution: [R, R, R, R, U],
        prefill: [L, R, R, R, U],
      }),
  ]),
  step("n1-gardien", "n1-projet2", "creer", "Le parcours de Bitou", "histoire.an1.projet2", [
    free("n1-projet2-a", [".....", ".....", ".....", ".....", "B...."], "atelier.boutons"),
  ]),
];
