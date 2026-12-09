/**
 * NIVEAU 1 · CI · « BITOU SE RÉVEILLE » (LE CAMP).
 *
 * Comprendre qu'une instruction fait une action, et qu'on les donne dans
 * l'ordre (`docs/module-code.md`, §3). Huit leçons, le Gardien du camp,
 * l'atelier et la capsule « Un écran, un adulte pas loin ».
 */

import { ARROWS_AND_PICK, D, L, PICK, R, U, challenge } from "../build";
import type { Lesson } from "../curriculum";

export const LEVEL_1: readonly Lesson[] = [
  {
    id: "n1-l1",
    number: 1,
    title: "Bitou écoute",
    kind: "lesson",
    story: "histoire.l1",
    challenges: [
      challenge("n1-l1-a", ["...", ".P.", ".B."], {
        mode: "direct",
        consigne: "defi.monte",
        maxBlocks: 6,
        solution: [U],
      }),
      challenge("n1-l1-b", ["...", "B.P", "..."], {
        mode: "direct",
        consigne: "defi.droite",
        maxBlocks: 6,
        solution: [R, R],
      }),
      challenge("n1-l1-c", ["P..", "...", "..B"], {
        mode: "direct",
        consigne: "defi.direct",
        maxBlocks: 8,
        solution: [L, L, U, U],
      }),
    ],
  },
  {
    id: "n1-l2",
    number: 2,
    title: "Le chemin de la pile",
    kind: "lesson",
    story: "histoire.l2",
    challenges: [
      challenge("n1-l2-a", [".P.", ".S.", "B.."], {
        mode: "direct",
        consigne: "defi.direct",
        maxBlocks: 8,
        solution: [U, U, R],
      }),
      challenge("n1-l2-b", ["..P", "S..", "B.S"], {
        mode: "direct",
        consigne: "defi.direct",
        maxBlocks: 8,
        solution: [R, U, U, R],
      }),
      challenge("n1-l2-c", ["P.S", ".S.", "..B"], {
        mode: "direct",
        consigne: "defi.direct",
        maxBlocks: 8,
        solution: [L, L, U, U],
      }),
    ],
  },
  {
    id: "n1-l3",
    number: 3,
    title: "Les cartes-flèches",
    kind: "lesson",
    story: "histoire.l3",
    challenges: [
      challenge("n1-l3-a", ["...", "B.P", "..."], {
        mode: "program",
        consigne: "defi.programme",
        maxBlocks: 6,
        solution: [R, R],
      }),
      challenge("n1-l3-b", [".P.", ".S.", "B.."], {
        mode: "program",
        consigne: "defi.programme",
        maxBlocks: 6,
        solution: [U, U, R],
      }),
      challenge("n1-l3-c", ["..P", ".S.", "B.."], {
        mode: "program",
        consigne: "defi.programme",
        maxBlocks: 6,
        solution: [U, U, R, R],
      }),
      challenge("n1-l3-d", ["P..", "S..", "..B"], {
        mode: "program",
        consigne: "defi.programme",
        maxBlocks: 6,
        solution: [L, U, U, L],
      }),
      challenge("n1-l3-e", ["B.S", "..S", "S.P"], {
        mode: "program",
        consigne: "defi.programme",
        maxBlocks: 6,
        solution: [R, D, D, R],
      }),
    ],
  },
  {
    id: "n1-l4",
    number: 4,
    title: "Le matin de Bitou",
    kind: "lesson",
    story: "histoire.l4",
    challenges: [
      {
        kind: "order",
        id: "n1-l4-a",
        consigne: "defi.ordre",
        // Recharger sa pile et se laver peuvent se faire dans un sens ou dans l'autre.
        swappable: [["pile", "toilette"]],
        items: [
          { id: "reveil", image: "/images/code/routine-1.webp", voice: "routine.1" },
          { id: "pile", image: "/images/code/routine-2.webp", voice: "routine.2" },
          { id: "toilette", image: "/images/code/routine-3.webp", voice: "routine.3" },
        ],
      },
      {
        kind: "order",
        id: "n1-l4-b",
        consigne: "defi.ordre",
        // Recharger sa pile et se laver peuvent se faire dans un sens ou dans l'autre.
        swappable: [["pile", "toilette"]],
        items: [
          { id: "reveil", image: "/images/code/routine-1.webp", voice: "routine.1" },
          { id: "pile", image: "/images/code/routine-2.webp", voice: "routine.2" },
          { id: "toilette", image: "/images/code/routine-3.webp", voice: "routine.3" },
          { id: "depart", image: "/images/code/routine-4.webp", voice: "routine.4" },
        ],
      },
    ],
  },
  {
    id: "n1-l5",
    number: 5,
    title: "Plus loin",
    kind: "lesson",
    story: "histoire.l5",
    challenges: [
      challenge("n1-l5-a", ["...P", ".SS.", "....", "B..."], {
        mode: "program",
        consigne: "defi.programme",
        maxBlocks: 6,
        solution: [U, U, U, R, R, R],
      }),
      challenge("n1-l5-b", ["P.S.", ".S..", "...S", "S..B"], {
        mode: "program",
        consigne: "defi.programme",
        maxBlocks: 6,
        solution: [L, L, U, L, U, U],
      }),
      challenge("n1-l5-c", ["..SP", ".S..", "...S", "B.S."], {
        mode: "program",
        consigne: "defi.programme",
        maxBlocks: 6,
        solution: [R, U, R, U, R, U],
      }),
    ],
  },
  {
    id: "n1-l6",
    number: 6,
    title: "Oups !",
    kind: "lesson",
    story: "histoire.l6",
    challenges: [
      challenge("n1-l6-a", ["...", "BSP", "..."], {
        mode: "program",
        consigne: "defi.bug",
        maxBlocks: 6,
        prefill: [U, R, U, D],
        solution: [U, R, R, D],
      }),
      challenge("n1-l6-b", ["....", "...P", "..S.", "B..."], {
        mode: "program",
        consigne: "defi.bug",
        maxBlocks: 6,
        prefill: [R, R, R, U, L],
        solution: [R, R, R, U, U],
      }),
      challenge("n1-l6-c", ["P..", ".S.", "..B"], {
        mode: "program",
        consigne: "defi.bug",
        maxBlocks: 6,
        prefill: [L, L, U, R],
        solution: [L, L, U, U],
      }),
    ],
  },
  {
    id: "n1-l7",
    number: 7,
    title: "Tout ramasser",
    kind: "lesson",
    story: "histoire.l7",
    challenges: [
      challenge("n1-l7-a", ["...", "BoP", "..."], {
        mode: "program",
        consigne: "defi.ramasse",
        maxBlocks: 6,
        tools: ARROWS_AND_PICK,
        solution: [R, PICK, R],
      }),
      challenge("n1-l7-b", ["o.P", "...", "B.."], {
        mode: "program",
        consigne: "defi.ramasse",
        maxBlocks: 6,
        tools: ARROWS_AND_PICK,
        solution: [U, U, PICK, R, R],
      }),
      challenge("n1-l7-c", ["ooP.", "o...", "B...", "...."], {
        mode: "program",
        consigne: "defi.ramasse",
        maxBlocks: 8,
        tools: ARROWS_AND_PICK,
        solution: [U, PICK, U, PICK, R, PICK, R],
      }),
    ],
  },
  {
    id: "n1-l8",
    number: 8,
    title: "Les motifs",
    kind: "lesson",
    story: "histoire.l8",
    challenges: [
      {
        kind: "pattern",
        id: "n1-l8-a",
        consigne: "defi.motif",
        sequence: ["r", "b", "r", "b", "r", null],
        options: ["r", "b", "y"],
        answer: ["b"],
      },
      {
        kind: "pattern",
        id: "n1-l8-b",
        consigne: "defi.motif",
        sequence: ["y", "y", "g", "y", "y", "g", "y", null],
        options: ["y", "g", "r"],
        answer: ["y"],
      },
      {
        kind: "pattern",
        id: "n1-l8-c",
        consigne: "defi.motif",
        sequence: ["r", "b", "y", "r", "b", "y", "r", null, null],
        options: ["r", "b", "y", "g"],
        answer: ["b", "y"],
      },
    ],
  },
  {
    id: "n1-gardien",
    number: null,
    title: "Le Gardien du camp",
    kind: "guardian",
    story: "histoire.gardien",
    challenges: [
      challenge("n1-gardien-a", ["..oP.", ".So.S", "B.o..", ".S...", "....S"], {
        mode: "program",
        consigne: "defi.gardien",
        maxBlocks: 8,
        tools: ARROWS_AND_PICK,
        solution: [R, R, PICK, U, PICK, U, PICK, R],
      }),
    ],
  },
  {
    id: "n1-atelier",
    number: null,
    title: "L'atelier de Bitou",
    kind: "workshop",
    story: "histoire.atelier",
    challenges: [
      {
        kind: "grid",
        workshop: true,
        level: { id: "n1-atelier-a", rows: [".....", ".....", ".....", ".....", "B...."], maxBlocks: 8 },
        mode: "program",
        consigne: "atelier.boutons",
        tools: ARROWS_AND_PICK,
        par: 0,
        solution: [],
      },
    ],
  },
  {
    id: "n1-citoyen",
    number: null,
    title: "Un écran, un adulte pas loin",
    kind: "citizen",
    story: "histoire.citoyen1",
    challenges: [
      {
        kind: "quiz",
        id: "n1-citoyen-a",
        consigne: "defi.citoyen1",
        choices: [
          { id: "maman", image: "/images/code/citoyen-1-1.webp", voice: "citoyen1.a" },
          { id: "nuit", image: "/images/code/citoyen-1-2.webp", voice: "citoyen1.b" },
        ],
        answer: "maman",
        right: "retour.citoyen1.bon",
        wrong: "retour.citoyen1.non",
      },
    ],
  },
];
