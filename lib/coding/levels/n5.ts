/**
 * NIVEAU 5 · CM1 · « LA VILLE ».
 *
 * Retenir une valeur, inventer ses blocs, relier le code aux mathématiques
 * (`docs/module-code.md`, §3). Les maisons ferment les cases. La boîte à
 * nombre (une variable), le si… sinon, le bloc nommé, les coordonnées, la
 * tortue et ses angles, le binaire, un algorithme de tri, un jeu à score.
 */

import { AT_GOAL, FWD, PICK, TL, TR, call, challenge, onColor, rep, until, when } from "../build";
import type { Lesson } from "../curriculum";

/** Le bloc « contourne » : monter, passer, redescendre, et repartir dans le même sens. */
const CONTOURNE = [TL, FWD, TR, FWD, FWD, TR, FWD, TL];

export const LEVEL_5: readonly Lesson[] = [
  {
    id: "n5-l1",
    number: 1,
    title: "La boîte à nombre",
    kind: "lesson",
    story: "histoire.n5.l1",
    challenges: [
      challenge("n5-l1-a", [".....", ".....", "BoooP", ".....", "....."], {
        mode: "program",
        consigne: "defi.n5.boite",
        maxBlocks: 5,
        goalCount: 2,
        tools: ["forward", "pick", "until:count2", "until:goal"],
        solution: [until({ kind: "count", atLeast: 2 }, FWD, PICK), until(AT_GOAL, FWD)],
        pathTools: ["forward", "turn", "pick"],
      }),
    ],
  },
  {
    id: "n5-l2",
    number: 2,
    title: "Si… sinon",
    kind: "lesson",
    story: "histoire.n5.l2",
    challenges: [
      challenge("n5-l2-a", ["SSSSS", "SSSSS", "..g.P", "SS.SS", "SSBSS"], {
        mode: "program",
        consigne: "defi.n5.sinon",
        maxBlocks: 7,
        heading: "up",
        tools: ["forward", "turnLeft", "turnRight", "ifelse:green"],
        solution: [FWD, FWD, when(onColor("g"), [TR], [TL]), FWD, FWD],
        variants: [["SSSSS", "SSSSS", "P.y..", "SS.SS", "SSBSS"]],
      }),
    ],
  },
  {
    id: "n5-l3",
    number: 3,
    title: "Mes propres blocs",
    kind: "lesson",
    story: "histoire.n5.l3",
    challenges: [
      challenge("n5-l3-a", [".....", ".....", "BS.SP", ".....", "....."], {
        mode: "program",
        consigne: "defi.n5.bloc",
        maxBlocks: 3,
        tools: ["forward", "turnLeft", "turnRight", "call:contourne"],
        functions: { contourne: CONTOURNE },
        solution: [call("contourne"), call("contourne")],
      }),
    ],
  },
  {
    id: "n5-l4",
    number: 4,
    title: "Le plan de la ville",
    kind: "lesson",
    story: "histoire.n5.l4",
    challenges: [
      {
        kind: "coords",
        id: "n5-l4-a",
        consigne: "defi.coord",
        size: 5,
        targets: [
          { x: 3, y: 2, voice: "coord.3.2" },
          { x: 1, y: 4, voice: "coord.1.4" },
          { x: 4, y: 0, voice: "coord.4.0" },
        ],
      },
      {
        kind: "coords",
        id: "n5-l4-b",
        consigne: "defi.coord",
        size: 5,
        targets: [
          { x: 0, y: 3, voice: "coord.0.3" },
          { x: 2, y: 1, voice: "coord.2.1" },
          { x: 4, y: 4, voice: "coord.4.4" },
        ],
      },
    ],
  },
  {
    id: "n5-l5",
    number: 5,
    title: "La tortue dessine",
    kind: "lesson",
    story: "histoire.n5.l5",
    challenges: [
      {
        kind: "turtle",
        id: "n5-l5-a",
        consigne: "defi.tortue.carre",
        target: { times: 4, body: [{ kind: "forward", steps: 50 }, { kind: "turn", angle: 90 }] },
        lengths: [50, 100],
        angles: [90, 120],
        maxCards: 4,
      },
      {
        kind: "turtle",
        id: "n5-l5-b",
        consigne: "defi.tortue.triangle",
        target: { times: 3, body: [{ kind: "forward", steps: 50 }, { kind: "turn", angle: 120 }] },
        lengths: [50, 100],
        angles: [90, 120],
        maxCards: 4,
      },
      {
        kind: "turtle",
        id: "n5-l5-c",
        consigne: "defi.tortue.etoile",
        target: { times: 5, body: [{ kind: "forward", steps: 100 }, { kind: "turn", angle: 144 }] },
        lengths: [50, 100],
        angles: [72, 144],
        maxCards: 4,
      },
    ],
  },
  {
    id: "n5-l6",
    number: 6,
    title: "Le langage des 0 et des 1",
    kind: "lesson",
    story: "histoire.n5.l6",
    challenges: [
      { kind: "binary", id: "n5-l6-a", consigne: "defi.binaire.5", target: 5 },
      { kind: "binary", id: "n5-l6-b", consigne: "defi.binaire.11", target: 11 },
      {
        kind: "pixel",
        id: "n5-l6-c",
        consigne: "defi.pixel.binaire",
        mode: "binary",
        target: [".#.#.", ".....", "#...#", ".###.", "....."],
      },
    ],
  },
  {
    id: "n5-l7",
    number: 7,
    title: "Ranger les sacs",
    kind: "lesson",
    story: "histoire.n5.l7",
    challenges: [
      { kind: "sort", id: "n5-l7-a", consigne: "defi.tri", weights: [3, 1, 4, 2] },
      { kind: "sort", id: "n5-l7-b", consigne: "defi.tri", weights: [5, 2, 4, 1, 3] },
    ],
  },
  {
    id: "n5-l8",
    number: 8,
    title: "Un jeu avec un score",
    kind: "lesson",
    story: "histoire.n5.l8",
    challenges: [{ kind: "catch", id: "n5-l8-a", consigne: "defi.score", target: 5, score: true }],
  },
  {
    id: "n5-gardien",
    number: null,
    title: "Le Gardien de la ville",
    kind: "guardian",
    story: "histoire.n5.gardien",
    challenges: [
      challenge("n5-gardien-a", ["B...o", ".SSS.", ".SSS.", ".SSS.", "P...o"], {
        mode: "program",
        consigne: "defi.n5.gardien",
        maxBlocks: 7,
        tools: ["forward", "turnLeft", "turnRight", "pick", "repeat"],
        solution: [rep(2, rep(4, FWD), PICK, TR), rep(4, FWD)],
      }),
    ],
  },
  {
    id: "n5-atelier",
    number: null,
    title: "Mon jeu à score",
    kind: "workshop",
    story: "histoire.n5.projet",
    challenges: [{ kind: "catch", id: "n5-atelier-a", consigne: "defi.score.libre", target: 5, score: true, free: true }],
  },
  {
    id: "n5-citoyen",
    number: null,
    title: "Mon mot de passe est à moi",
    kind: "citizen",
    story: "histoire.n5.citoyen",
    challenges: [
      {
        kind: "quiz",
        id: "n5-citoyen-a",
        consigne: "defi.citoyen1",
        choices: [
          { id: "cache", image: "/images/code/citoyen-5-1.webp", voice: "citoyen5.a" },
          { id: "donne", image: "/images/code/citoyen-5-2.webp", voice: "citoyen5.b" },
        ],
        answer: "cache",
        right: "retour.citoyen5.bon",
        wrong: "retour.citoyen5.non",
      },
      {
        kind: "quiz",
        id: "n5-citoyen-b",
        consigne: "defi.motdepasse",
        choices: [
          { id: "faible", label: "1234", voice: "mdp.faible" },
          { id: "fort", label: "Baobab-Lune-27", voice: "mdp.fort" },
        ],
        answer: "fort",
        right: "retour.mdp.bon",
        wrong: "retour.mdp.non",
      },
    ],
  },
];
