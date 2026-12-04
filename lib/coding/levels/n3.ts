/**
 * NIVEAU 3 · CE1 · « LE FLEUVE ».
 *
 * Se mettre à la place du robot, répéter avec un nombre, réagir à un
 * événement (`docs/module-code.md`, §3). Bitou a un avant : « avance »,
 * « tourne à gauche », « tourne à droite ». Les crocodiles ferment les cases.
 */

import { FWD, HEADED, JUMP, PICK, TL, TR, challenge, rep } from "../build";
import type { Lesson } from "../curriculum";
import type { Tool } from "../tools";

const HEADED_REPEAT: readonly Tool[] = [...HEADED, "repeat"];
const PIRATE: readonly Tool[] = [...HEADED, "pick", "repeat"];
const JUMPING: readonly Tool[] = [...HEADED, "jump"];

const BITOU_ACTOR = { id: "bitou", image: "", name: "Bitou", voice: "acteur.bitou" } as const;
const FISH_ACTOR = { id: "poisson", image: "/objets/poisson.webp", name: "le poisson", voice: "acteur.poisson" } as const;
const BIRD_ACTOR = { id: "oiseau", image: "/objets/oiseau.webp", name: "l'oiseau", voice: "acteur.oiseau" } as const;
const CROC_ACTOR = { id: "crocodile", image: "/objets/crocodile.webp", name: "le crocodile", voice: "acteur.crocodile" } as const;

export const LEVEL_3: readonly Lesson[] = [
  {
    id: "n3-l1",
    number: 1,
    title: "Bitou tourne",
    kind: "lesson",
    story: "histoire.n3.l1",
    challenges: [
      challenge("n3-l1-a", ["..P", "...", "B.."], {
        mode: "program",
        consigne: "defi.n3.tourne",
        maxBlocks: 6,
        tools: HEADED,
        solution: [FWD, FWD, TL, FWD, FWD],
        pathTools: ["forward", "turn"],
      }),
      challenge("n3-l1-b", ["SS.P", "SS.S", "...S", "B.SS"], {
        mode: "program",
        consigne: "defi.n3.tourne2",
        maxBlocks: 10,
        tools: HEADED,
        solution: [FWD, TL, FWD, TR, FWD, TL, FWD, FWD, TR, FWD],
        pathTools: ["forward", "turn"],
      }),
    ],
  },
  {
    id: "n3-l2",
    number: 2,
    title: "Où va-t-il arriver ?",
    kind: "lesson",
    story: "histoire.n3.l2",
    challenges: [
      { kind: "predict", id: "n3-l2-a", consigne: "defi.predict", rows: ["....", "....", "....", "B..."], program: [FWD, FWD, TL, FWD] },
      { kind: "predict", id: "n3-l2-b", consigne: "defi.predict", rows: ["....", "..S.", "....", "B..."], program: [TL, FWD, FWD, TR, FWD, FWD, FWD] },
      { kind: "predict", id: "n3-l2-c", consigne: "defi.predict", rows: ["....", "....", "....", "B..."], program: [rep(3, FWD, TL)] },
    ],
  },
  {
    id: "n3-l3",
    number: 3,
    title: "Répète 4 fois",
    kind: "lesson",
    story: "histoire.n3.l3",
    challenges: [
      challenge("n3-l3-a", ["P....", ".SSSS", ".....", ".SSSS", "B...."], {
        mode: "program",
        consigne: "defi.n3.repete",
        maxBlocks: 2,
        heading: "up",
        tools: HEADED_REPEAT,
        solution: [rep(4, FWD)],
        pathTools: ["forward", "turn"],
      }),
      challenge("n3-l3-b", ["....P", "SSSS.", "SSSS.", "SSSS.", "B...."], {
        mode: "program",
        consigne: "defi.n3.repete2",
        maxBlocks: 5,
        tools: HEADED_REPEAT,
        solution: [rep(4, FWD), TL, rep(4, FWD)],
        pathTools: ["forward", "turn"],
      }),
    ],
  },
  {
    id: "n3-l4",
    number: 4,
    title: "Le carré de la pirogue",
    kind: "lesson",
    story: "histoire.n3.l4",
    challenges: [
      challenge("n3-l4-a", ["B...o", ".SSS.", ".SSS.", ".SSS.", "o...o"], {
        mode: "program",
        consigne: "defi.n3.carre",
        maxBlocks: 7,
        goalCount: 3,
        tools: PIRATE,
        // Chaque côté : quatre pas, ramasser, tourner. Le dernier tour s'arrête au troisième boulon.
        solution: [rep(4, FWD, FWD, FWD, FWD, PICK, TR)],
        pathTools: ["forward", "turn", "pick"],
      }),
    ],
  },
  {
    id: "n3-l5",
    number: 5,
    title: "Quand je touche…",
    kind: "lesson",
    story: "histoire.n3.l5",
    challenges: [
      {
        kind: "event",
        id: "n3-l5-a",
        consigne: "defi.event.1",
        actors: [BITOU_ACTOR, FISH_ACTOR],
        reactions: ["jump", "dive", "spin", "sing"],
        goal: { bitou: "jump", poisson: "dive" },
      },
      {
        kind: "event",
        id: "n3-l5-b",
        consigne: "defi.event.2",
        actors: [BIRD_ACTOR, CROC_ACTOR, BITOU_ACTOR],
        reactions: ["jump", "dive", "spin", "sing"],
        goal: { oiseau: "sing", crocodile: "dive", bitou: "spin" },
      },
    ],
  },
  {
    id: "n3-l6",
    number: 6,
    title: "Chacun son programme",
    kind: "lesson",
    story: "histoire.n3.l6",
    challenges: [
      {
        kind: "duo",
        id: "n3-l6-a",
        consigne: "defi.duo",
        rows: ["....", "....", "....", "...."],
        maxBlocks: 6,
        tools: HEADED,
        actors: [
          {
            id: "bitou",
            name: "Bitou",
            image: null,
            goalImage: "/images/code/pile.webp",
            goalName: "La pile",
            start: { row: 0, col: 0 },
            goal: { row: 0, col: 3 },
            heading: "right",
            solution: [FWD, FWD, FWD],
          },
          {
            id: "poisson",
            name: "Le poisson",
            image: "/objets/poisson.webp",
            goalImage: "/objets/etoile-de-mer.webp",
            goalName: "L'étoile de mer",
            start: { row: 3, col: 0 },
            goal: { row: 3, col: 3 },
            heading: "right",
            solution: [FWD, FWD, FWD],
          },
        ],
      },
      {
        kind: "duo",
        id: "n3-l6-b",
        consigne: "defi.duo",
        rows: ["....", "S..S", "S..S", "...."],
        maxBlocks: 6,
        tools: HEADED,
        actors: [
          {
            id: "bitou",
            name: "Bitou",
            image: null,
            goalImage: "/images/code/pile.webp",
            goalName: "La pile",
            start: { row: 0, col: 0 },
            goal: { row: 3, col: 1 },
            heading: "right",
            solution: [FWD, TR, FWD, FWD, FWD],
          },
          {
            id: "poisson",
            name: "Le poisson",
            image: "/objets/poisson.webp",
            goalImage: "/objets/etoile-de-mer.webp",
            goalName: "L'étoile de mer",
            start: { row: 3, col: 3 },
            goal: { row: 0, col: 2 },
            heading: "left",
            solution: [FWD, TR, FWD, FWD, FWD],
          },
        ],
      },
    ],
  },
  {
    id: "n3-l7",
    number: 7,
    title: "Bitou fait ce qu'on dit",
    kind: "lesson",
    story: "histoire.n3.l7",
    challenges: [
      {
        kind: "quiz",
        id: "n3-l7-a",
        consigne: "defi.flou.1",
        choices: [
          { id: "labas", label: "Va là-bas.", voice: "flou.labas" },
          { id: "precis", label: "Avance de trois cases.", voice: "flou.precis" },
        ],
        answer: "precis",
        right: "retour.flou.bon",
        wrong: "retour.flou.non",
      },
      {
        kind: "quiz",
        id: "n3-l7-b",
        consigne: "defi.flou.1",
        choices: [
          { id: "carre", label: "Avance de deux cases, puis tourne à droite.", voice: "flou.carre" },
          { id: "joli", label: "Fais un joli dessin.", voice: "flou.joli" },
        ],
        answer: "carre",
        right: "retour.flou.bon",
        wrong: "retour.flou.non",
      },
    ],
  },
  {
    id: "n3-l8",
    number: 8,
    title: "Lire, prédire, corriger",
    kind: "lesson",
    story: "histoire.n3.l8",
    challenges: [
      challenge("n3-l8-a", ["..P", "...", "B.."], {
        mode: "program",
        consigne: "defi.n3.bug",
        maxBlocks: 5,
        tools: HEADED,
        solution: [FWD, FWD, TL, FWD, FWD],
        // Le virage est à droite au lieu d'à gauche : Bitou sort de la grille.
        prefill: [FWD, FWD, TR, FWD, FWD],
        pathTools: ["forward", "turn"],
      }),
      challenge("n3-l8-b", ["SS.P", "SS.S", "...S", "B.SS"], {
        mode: "program",
        consigne: "defi.n3.bug",
        maxBlocks: 10,
        tools: HEADED,
        solution: [FWD, TL, FWD, TR, FWD, TL, FWD, FWD, TR, FWD],
        prefill: [FWD, TR, FWD, TR, FWD, TL, FWD, FWD, TL, FWD],
        pathTools: ["forward", "turn"],
      }),
      { kind: "predict", id: "n3-l8-c", consigne: "defi.predict", rows: ["S...", "....", "..S.", "B..."], program: [FWD, FWD, TL, FWD, FWD, TL, FWD] },
    ],
  },
  {
    id: "n3-gardien",
    number: null,
    title: "Le Gardien du fleuve",
    kind: "guardian",
    story: "histoire.n3.gardien",
    challenges: [
      challenge("n3-gardien-a", ["PS.S.", "SSSSS", "SSSS.", "SSSSS", "BS.S."], {
        mode: "program",
        consigne: "defi.n3.gardien",
        maxBlocks: 8,
        tools: JUMPING,
        solution: [JUMP, JUMP, TL, JUMP, JUMP, TL, JUMP, JUMP],
        pathTools: ["forward", "turn", "jump"],
      }),
    ],
  },
  {
    id: "n3-atelier",
    number: null,
    title: "Ma scène du fleuve",
    kind: "workshop",
    story: "histoire.n3.projet",
    challenges: [
      {
        kind: "event",
        id: "n3-atelier-a",
        consigne: "event.libre",
        actors: [BITOU_ACTOR, FISH_ACTOR, BIRD_ACTOR],
        reactions: ["jump", "dive", "spin", "sing"],
      },
    ],
  },
  {
    id: "n3-citoyen",
    number: null,
    title: "Le temps d'écran",
    kind: "citizen",
    story: "histoire.n3.citoyen",
    challenges: [
      {
        kind: "quiz",
        id: "n3-citoyen-a",
        consigne: "defi.citoyen1",
        choices: [
          { id: "dehors", image: "/images/code/citoyen-3-1.webp", voice: "citoyen3.a" },
          { id: "journee", image: "/images/code/citoyen-3-2.webp", voice: "citoyen3.b" },
        ],
        answer: "dehors",
        right: "retour.citoyen3.bon",
        wrong: "retour.citoyen3.non",
      },
    ],
  },
];
