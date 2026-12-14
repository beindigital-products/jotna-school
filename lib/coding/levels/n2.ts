/**
 * NIVEAU 2 · CP · « LE MARCHÉ DE BITOU ».
 *
 * Des programmes plus longs, la répétition, chercher l'erreur
 * (`docs/module-code.md`, §3). Au marché, les obstacles sont des charrettes.
 * Du CP au CM2, la troisième étoile va au programme le plus court : `par`.
 */

import {
  ARROWS,
  ARROWS_AND_PICK,
  D,
  L,
  PICK,
  R,
  U,
  challenge,
  rep,
} from "../build";
import type { Lesson } from "../curriculum";
import type { Tool } from "../tools";

const WITH_REPEAT: readonly Tool[] = [...ARROWS, "repeat"];
const WITH_REPEAT_AND_PICK: readonly Tool[] = [...ARROWS_AND_PICK, "repeat"];

export const LEVEL_2: readonly Lesson[] = [
  {
    id: "n2-l1",
    number: 1,
    title: "Les grandes courses",
    kind: "lesson",
    story: "histoire.n2.l1",
    challenges: [
      challenge("n2-l1-a", ["B.S.P", "..S..", ".....", "SSSSS", "SSSSS"], {
        mode: "program",
        consigne: "defi.n2.long",
        maxBlocks: 8,
        solution: [D, D, R, R, R, R, U, U],
      }),
      challenge("n2-l1-b", ["Bo.S", "SS.S", "Po..", "SS.."], {
        mode: "program",
        consigne: "defi.n2.courses",
        maxBlocks: 9,
        tools: ARROWS_AND_PICK,
        solution: [R, PICK, R, D, D, L, PICK, L],
      }),
    ],
  },
  {
    id: "n2-l2",
    number: 2,
    title: "Encore et encore",
    kind: "lesson",
    story: "histoire.n2.l2",
    challenges: [
      {
        kind: "quiz",
        id: "n2-l2-a",
        consigne: "defi.n2.compte",
        program: [R, R, R, U],
        choices: [
          { id: "2", label: "2", voice: "nombre.2" },
          { id: "3", label: "3", voice: "nombre.3" },
          { id: "4", label: "4", voice: "nombre.4" },
        ],
        answer: "3",
        right: "retour.compte.bon",
        wrong: "retour.compte.non",
      },
      {
        kind: "quiz",
        id: "n2-l2-b",
        consigne: "defi.n2.compte.haut",
        program: [R, U, U, U, U, R],
        choices: [
          { id: "3", label: "3", voice: "nombre.3" },
          { id: "4", label: "4", voice: "nombre.4" },
          { id: "5", label: "5", voice: "nombre.5" },
        ],
        answer: "4",
        right: "retour.compte.bon",
        wrong: "retour.compte.non",
      },
      challenge("n2-l2-c", [".....", ".....", "B...P", ".....", "....."], {
        mode: "program",
        consigne: "defi.n2.ligne",
        maxBlocks: 6,
        solution: [R, R, R, R],
      }),
    ],
  },
  {
    id: "n2-l3",
    number: 3,
    title: "La carte « répète »",
    kind: "lesson",
    story: "histoire.n2.l3",
    challenges: [
      challenge("n2-l3-a", ["P....", ".S.S.", ".....", ".S.S.", "B...."], {
        mode: "program",
        consigne: "defi.n2.repete",
        maxBlocks: 2,
        tools: WITH_REPEAT,
        solution: [rep(4, U)],
      }),
      challenge("n2-l3-b", ["B....", "SSSS.", ".....", ".SSS.", "....P"], {
        mode: "program",
        consigne: "defi.n2.repete2",
        maxBlocks: 4,
        tools: WITH_REPEAT,
        solution: [rep(4, R), rep(4, D)],
      }),
    ],
  },
  {
    id: "n2-l4",
    number: 4,
    title: "Un pas de danse",
    kind: "lesson",
    story: "histoire.n2.l4",
    challenges: [
      challenge("n2-l4-a", ["SSSSP", "SSS..", "SS..S", "S..SS", "B.SSS"], {
        mode: "program",
        consigne: "defi.n2.danse",
        maxBlocks: 3,
        tools: WITH_REPEAT,
        solution: [rep(4, R, U)],
      }),
      challenge("n2-l4-b", [".....", ".....", "BoooP", ".....", "....."], {
        mode: "program",
        consigne: "defi.n2.danse2",
        maxBlocks: 4,
        tools: WITH_REPEAT_AND_PICK,
        solution: [rep(3, R, PICK), R],
      }),
    ],
  },
  {
    id: "n2-l5",
    number: 5,
    title: "La chasse aux bugs",
    kind: "lesson",
    story: "histoire.n2.l5",
    challenges: [
      challenge("n2-l5-a", ["B..SS", "SS.SS", "S....", "SSSS.", "SSSSP"], {
        mode: "program",
        consigne: "defi.n2.bugs",
        maxBlocks: 8,
        solution: [R, R, D, D, R, R, D, D],
        // Deux cartes fausses : la quatrième (à droite au lieu d'en bas) et la septième.
        prefill: [R, R, D, R, R, R, U, D],
      }),
      challenge("n2-l5-b", ["Bo..", "SSS.", "P.o.", "...."], {
        mode: "program",
        consigne: "defi.n2.bugs",
        maxBlocks: 10,
        tools: ARROWS_AND_PICK,
        solution: [R, PICK, R, R, D, D, L, PICK, L, L],
        // Les deux « ramasse » ont été remplacées par des flèches qui cognent.
        prefill: [R, D, R, R, D, D, L, U, L, L],
      }),
    ],
  },
  {
    id: "n2-l6",
    number: 6,
    title: "Le chemin le plus court",
    kind: "lesson",
    story: "histoire.n2.l6",
    challenges: [
      challenge("n2-l6-a", ["....P", ".....", ".....", ".....", "B...."], {
        mode: "program",
        consigne: "defi.n2.court",
        maxBlocks: 10,
        tools: WITH_REPEAT,
        // Le plus court : un pas de danse répété, trois cartes.
        solution: [rep(4, U, R)],
      }),
      challenge("n2-l6-b", ["BoooP", ".....", ".....", ".....", "....."], {
        mode: "program",
        consigne: "defi.n2.court",
        maxBlocks: 10,
        tools: WITH_REPEAT_AND_PICK,
        // Bitou s'arrête dès qu'il est sur la pile avec ses boulons : le dernier « ramasse » ne se joue pas.
        solution: [rep(4, R, PICK)],
      }),
    ],
  },
  {
    id: "n2-l7",
    number: 7,
    title: "Les dessins secrets",
    kind: "lesson",
    story: "histoire.n2.l7",
    challenges: [
      {
        kind: "pixel",
        id: "n2-l7-a",
        consigne: "defi.pixel.symboles",
        mode: "symbols",
        target: [".#.#.", "#####", "#####", ".###.", "..#.."],
      },
      {
        kind: "pixel",
        id: "n2-l7-b",
        consigne: "defi.pixel.lignes",
        mode: "rows",
        target: ["..#..", ".###.", "#####", ".#.#.", ".###."],
      },
      {
        kind: "pixel",
        id: "n2-l7-c",
        consigne: "defi.pixel.copie",
        mode: "copy",
        target: [".....", "..#..", ".##..", "#####", ".###."],
      },
    ],
  },
  {
    id: "n2-l8",
    number: 8,
    title: "Planter une graine",
    kind: "lesson",
    story: "histoire.n2.l8",
    challenges: [
      {
        kind: "order",
        id: "n2-l8-a",
        consigne: "defi.ordre.graine",
        bravo: "retour.bravo.graine",
        items: [
          { id: "creuser", image: "/images/code/graine-1.webp", voice: "graine.1" },
          { id: "planter", image: "/images/code/graine-2.webp", voice: "graine.2" },
          { id: "arroser", image: "/images/code/graine-3.webp", voice: "graine.3" },
          { id: "pousser", image: "/images/code/graine-4.webp", voice: "graine.4" },
        ],
      },
    ],
  },
  {
    id: "n2-gardien",
    number: null,
    title: "Le Gardien du marché",
    kind: "guardian",
    story: "histoire.n2.gardien",
    challenges: [
      challenge("n2-gardien-a", ["....P", ".SSSS", ".....", "SSSS.", "B...."], {
        mode: "program",
        consigne: "defi.n2.gardien",
        maxBlocks: 10,
        tools: WITH_REPEAT,
        solution: [rep(4, R), rep(2, U), rep(4, L), rep(2, U), rep(4, R)],
      }),
    ],
  },
  {
    id: "n2-atelier",
    number: null,
    title: "L'atelier musique",
    kind: "workshop",
    story: "histoire.n2.atelier",
    challenges: [
      {
        kind: "grid",
        workshop: true,
        music: true,
        level: { id: "n2-atelier-a", rows: [".....", ".....", "..B..", ".....", "....."], maxBlocks: 8 },
        mode: "program",
        consigne: "atelier.musique",
        tools: WITH_REPEAT,
        par: 0,
        solution: [],
      },
    ],
  },
  {
    id: "n2-citoyen",
    number: null,
    title: "Mon nom et mon adresse sont à moi",
    kind: "citizen",
    story: "histoire.n2.citoyen",
    challenges: [
      {
        kind: "quiz",
        id: "n2-citoyen-a",
        consigne: "defi.citoyen1",
        choices: [
          { id: "non", image: "/images/code/citoyen-2-1.webp", voice: "citoyen2.a" },
          { id: "donne", image: "/images/code/citoyen-2-2.webp", voice: "citoyen2.b" },
        ],
        answer: "non",
        right: "retour.citoyen2.bon",
        wrong: "retour.citoyen2.non",
      },
    ],
  },
];
