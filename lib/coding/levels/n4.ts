/**
 * NIVEAU 4 · CE2 · « LA FORÊT DES BAOBABS ».
 *
 * Décider, répéter sans savoir combien de fois, écrire un programme qui
 * marche partout (`docs/module-code.md`, §3). Les baobabs ferment les cases.
 * Plusieurs défis ont des `variants` : d'autres forêts, que le MÊME programme
 * doit aussi traverser. Un programme écrit « à plat » pour une forêt échoue
 * dans l'autre : il faut une condition ou une boucle.
 */

import {
  AT_GOAL,
  FREE_AHEAD,
  FWD,
  JUMP,
  PICK,
  STONE_AHEAD,
  TL,
  TR,
  challenge,
  onColor,
  rep,
  until,
  when,
} from "../build";
import type { Lesson } from "../curriculum";
import type { Tool } from "../tools";

/** Une forêt d'une seule allée, au milieu d'une grille de 5 × 5. */
const alley = (row: string) => [".....", ".....", row, ".....", "....."];

const JUMP_OR_WALK: readonly Tool[] = ["forward", "jump", "repeat", "ifelse:stone"];
const GENERAL: readonly Tool[] = ["forward", "jump", "until:goal", "ifelse:stone"];

export const LEVEL_4: readonly Lesson[] = [
  {
    id: "n4-l1",
    number: 1,
    title: "Si… alors",
    kind: "lesson",
    story: "histoire.n4.l1",
    challenges: [
      challenge("n4-l1-a", alley("B.S.P"), {
        mode: "program",
        consigne: "defi.n4.si",
        maxBlocks: 4,
        tools: JUMP_OR_WALK,
        solution: [rep(3, when(STONE_AHEAD, [JUMP], [FWD]))],
        variants: [alley("BS.SP"), alley("B..SP")],
      }),
    ],
  },
  {
    id: "n4-l2",
    number: 2,
    title: "Répète jusqu'à",
    kind: "lesson",
    story: "histoire.n4.l2",
    challenges: [
      challenge("n4-l2-a", alley("B...P"), {
        mode: "program",
        consigne: "defi.n4.jusqua",
        maxBlocks: 2,
        tools: ["forward", "until:goal"],
        solution: [until(AT_GOAL, FWD)],
        variants: [alley("B.P.."), alley("B..P.")],
      }),
      challenge("n4-l2-b", ["S....", "....P", ".....", ".....", "B...."], {
        mode: "program",
        consigne: "defi.n4.jusqua2",
        maxBlocks: 5,
        heading: "up",
        tools: ["forward", "turnLeft", "turnRight", "until:stone", "until:goal"],
        solution: [until(STONE_AHEAD, FWD), TR, until(AT_GOAL, FWD)],
        variants: [[".....", "S....", "....P", ".....", "B...."]],
      }),
    ],
  },
  {
    id: "n4-l3",
    number: 3,
    title: "Bitou regarde",
    kind: "lesson",
    story: "histoire.n4.l3",
    challenges: [
      challenge("n4-l3-a", [".....", "...gP", ".....", ".....", "B..r."], {
        mode: "program",
        consigne: "defi.n4.couleur",
        maxBlocks: 6,
        tools: ["forward", "turnLeft", "turnRight", "if:red", "if:green", "until:goal"],
        solution: [until(AT_GOAL, when(onColor("r"), [TL]), when(onColor("g"), [TR]), FWD)],
        variants: [[".....", ".....", ".gP..", ".....", "Br..."]],
      }),
    ],
  },
  {
    id: "n4-l4",
    number: 4,
    title: "Des boucles dans les boucles",
    kind: "lesson",
    story: "histoire.n4.l4",
    challenges: [
      challenge("n4-l4-a", ["B..o", ".SS.", ".SS.", "o..o"], {
        mode: "program",
        consigne: "defi.n4.imbrique",
        maxBlocks: 5,
        goalCount: 3,
        tools: ["forward", "turnLeft", "turnRight", "pick", "repeat"],
        solution: [rep(4, rep(3, FWD), PICK, TR)],
      }),
    ],
  },
  {
    id: "n4-l5",
    number: 5,
    title: "Un programme pour toutes les forêts",
    kind: "lesson",
    story: "histoire.n4.l5",
    challenges: [
      challenge("n4-l5-a", alley("BS..P"), {
        mode: "program",
        consigne: "defi.n4.general",
        maxBlocks: 4,
        tools: GENERAL,
        solution: [until(AT_GOAL, when(STONE_AHEAD, [JUMP], [FWD]))],
        variants: [alley("B..SP"), alley("BS.SP")],
      }),
    ],
  },
  {
    id: "n4-l6",
    number: 6,
    title: "La condition cassée",
    kind: "lesson",
    story: "histoire.n4.l6",
    challenges: [
      challenge("n4-l6-a", alley("B.S.P"), {
        mode: "program",
        consigne: "defi.n4.condition",
        maxBlocks: 4,
        tools: [...GENERAL, "ifelse:free"],
        solution: [until(AT_GOAL, when(STONE_AHEAD, [JUMP], [FWD]))],
        // La condition regarde « la voie est libre » au lieu de « un baobab est devant ».
        prefill: [until(AT_GOAL, when(FREE_AHEAD, [JUMP], [FWD]))],
      }),
    ],
  },
  {
    id: "n4-l7",
    number: 7,
    title: "Vrai ou faux ?",
    kind: "lesson",
    story: "histoire.n4.l7",
    challenges: [
      {
        kind: "quiz",
        id: "n4-l7-a",
        consigne: "defi.etou.1",
        choices: [
          { id: "blanche-grande", image: "/images/code/chevre-2.webp", voice: "chevre.blanche.grande" },
          { id: "blanche-petite", image: "/images/code/chevre-1.webp", voice: "chevre.blanche.petite" },
          { id: "noire-petite", image: "/images/code/chevre-3.webp", voice: "chevre.noire.petite" },
        ],
        answer: "blanche-petite",
        right: "retour.et.bon",
        wrong: "retour.et.non",
      },
      {
        kind: "quiz",
        id: "n4-l7-b",
        consigne: "defi.etou.2",
        choices: [
          { id: "blanche-petite", image: "/images/code/chevre-1.webp", voice: "chevre.blanche.petite" },
          { id: "noire-petite", image: "/images/code/chevre-3.webp", voice: "chevre.noire.petite" },
          { id: "blanche-grande", image: "/images/code/chevre-2.webp", voice: "chevre.blanche.grande" },
        ],
        answer: ["noire-petite", "blanche-grande"],
        right: "retour.ou.bon",
        wrong: "retour.ou.non",
      },
    ],
  },
  {
    id: "n4-l8",
    number: 8,
    title: "Mon premier jeu",
    kind: "lesson",
    story: "histoire.n4.l8",
    challenges: [{ kind: "catch", id: "n4-l8-a", consigne: "defi.catch", target: 5 }],
  },
  {
    id: "n4-gardien",
    number: null,
    title: "Le Gardien de la forêt",
    kind: "guardian",
    story: "histoire.n4.gardien",
    challenges: [
      challenge("n4-gardien-a", ["P....", ".....", ".....", ".....", "B.S.."], {
        mode: "program",
        consigne: "defi.n4.gardien",
        maxBlocks: 5,
        tools: ["forward", "turnLeft", "turnRight", "until:goal", "ifelse:free"],
        solution: [until(AT_GOAL, when(FREE_AHEAD, [FWD], [TL]))],
        variants: [
          ["..P..", ".....", ".....", ".....", "B...."],
          [".....", "...P.", ".....", ".....", "B...S"],
        ],
      }),
    ],
  },
  {
    id: "n4-atelier",
    number: null,
    title: "Ma scène de la forêt",
    kind: "workshop",
    story: "histoire.n4.projet",
    challenges: [
      {
        kind: "event",
        id: "n4-atelier-a",
        consigne: "event.libre",
        actors: [
          { id: "bitou", image: "", name: "Bitou", voice: "acteur.bitou" },
          { id: "singe", image: "/objets/singe.webp", name: "le singe", voice: "acteur.singe" },
          { id: "elephant", image: "/objets/elephant.webp", name: "l'éléphant", voice: "acteur.elephant" },
        ],
        reactions: ["jump", "dive", "spin", "sing"],
      },
    ],
  },
  {
    id: "n4-citoyen",
    number: null,
    title: "En ligne aussi, on est gentil",
    kind: "citizen",
    story: "histoire.n4.citoyen",
    challenges: [
      {
        kind: "quiz",
        id: "n4-citoyen-a",
        consigne: "defi.citoyen1",
        choices: [
          { id: "adulte", image: "/images/code/citoyen-4-1.webp", voice: "citoyen4.a" },
          { id: "mechant", image: "/images/code/citoyen-4-2.webp", voice: "citoyen4.b" },
        ],
        answer: "adulte",
        right: "retour.citoyen4.bon",
        wrong: "retour.citoyen4.non",
      },
    ],
  },
];
