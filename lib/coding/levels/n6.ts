/**
 * NIVEAU 6 · CM2 · « LA STATION DES ÉTOILES ».
 *
 * Abstraire, passer au texte, comprendre les données et l'IA
 * (`docs/module-code.md`, §3). Huit leçons, le Gardien final, le
 * chef-d'œuvre (un atelier libre), puis le diplôme « Codeur de Pio ».
 * Pas de capsule « Citoyen » ici : la leçon 8 (vrai ou faux sur Internet)
 * en tient lieu.
 */

import { AT_GOAL, FWD, STONE_AHEAD, call, challenge, until, when } from "../build";
import type { Lesson } from "../curriculum";

const alley = (row: string) => [".....", ".....", row, ".....", "....."];

/** Un polygone régulier de `sides` côtés : la cible d'un bloc à réglage. */
const polygon = (sides: number) => ({
  times: sides,
  body: [{ kind: "forward", steps: 40 }, { kind: "turn", angle: 360 / sides }] as const,
});

const FUSEE = [
  { id: "eau", image: "/objets/eau.webp", name: "l'eau", voice: "liste.eau" },
  { id: "pomme", image: "/objets/pomme.webp", name: "la pomme", voice: "liste.pomme" },
  { id: "lampe", image: "/objets/lampe.webp", name: "la lampe", voice: "liste.lampe" },
  { id: "etoile", image: "/objets/etoile.webp", name: "l'étoile", voice: "liste.etoile" },
] as const;

export const LEVEL_6: readonly Lesson[] = [
  {
    id: "n6-l1",
    number: 1,
    title: "Des blocs avec un réglage",
    kind: "lesson",
    story: "histoire.n6.l1",
    challenges: [
      { kind: "turtle", id: "n6-l1-a", consigne: "defi.polygone.6", target: polygon(6), lengths: [40], angles: [], maxCards: 0, polygon: true },
      { kind: "turtle", id: "n6-l1-b", consigne: "defi.polygone.5", target: polygon(5), lengths: [40], angles: [], maxCards: 0, polygon: true },
      { kind: "turtle", id: "n6-l1-c", consigne: "defi.polygone.8", target: polygon(8), lengths: [40], angles: [], maxCards: 0, polygon: true },
    ],
  },
  {
    id: "n6-l2",
    number: 2,
    title: "Les listes",
    kind: "lesson",
    story: "histoire.n6.l2",
    challenges: [
      { kind: "list", id: "n6-l2-a", consigne: "defi.liste.1", items: FUSEE, start: [], target: ["eau", "lampe", "pomme"], bestOps: 3 },
      { kind: "list", id: "n6-l2-b", consigne: "defi.liste.2", items: FUSEE, start: ["pomme", "eau", "lampe"], target: ["eau", "lampe", "etoile"], bestOps: 2 },
    ],
  },
  {
    id: "n6-l3",
    number: 3,
    title: "Devine le nombre",
    kind: "lesson",
    story: "histoire.n6.l3",
    challenges: [
      { kind: "guess", id: "n6-l3-a", consigne: "defi.devine", secret: 37, max: 100 },
      { kind: "guess", id: "n6-l3-b", consigne: "defi.devine", secret: 82, max: 100 },
    ],
  },
  {
    id: "n6-l4",
    number: 4,
    title: "Le plus court chemin",
    kind: "lesson",
    story: "histoire.n6.l4",
    challenges: [
      {
        kind: "network",
        id: "n6-l4-a",
        consigne: "defi.reseau",
        nodes: [
          { id: "A", x: 10, y: 35, name: "A" },
          { id: "B", x: 36, y: 13, name: "B" },
          { id: "C", x: 36, y: 57, name: "C" },
          { id: "D", x: 64, y: 13, name: "D" },
          { id: "F", x: 64, y: 57, name: "F" },
          { id: "E", x: 90, y: 35, name: "E" },
        ],
        roads: [
          { from: "A", to: "B", length: 3 },
          { from: "A", to: "C", length: 2 },
          { from: "B", to: "D", length: 4 },
          { from: "C", to: "F", length: 2 },
          { from: "F", to: "E", length: 3 },
          { from: "D", to: "E", length: 2 },
          { from: "B", to: "C", length: 2 },
          { from: "C", to: "D", length: 6 },
        ],
        from: "A",
        to: "E",
      },
      {
        kind: "network",
        id: "n6-l4-b",
        consigne: "defi.reseau",
        nodes: [
          { id: "A", x: 10, y: 35, name: "A" },
          { id: "B", x: 36, y: 13, name: "B" },
          { id: "C", x: 36, y: 57, name: "C" },
          { id: "D", x: 64, y: 13, name: "D" },
          { id: "F", x: 64, y: 57, name: "F" },
          { id: "E", x: 90, y: 35, name: "E" },
        ],
        roads: [
          { from: "A", to: "B", length: 2 },
          { from: "A", to: "C", length: 1 },
          { from: "B", to: "D", length: 2 },
          { from: "C", to: "F", length: 5 },
          { from: "F", to: "E", length: 2 },
          { from: "D", to: "E", length: 2 },
          { from: "C", to: "D", length: 4 },
        ],
        from: "A",
        to: "E",
      },
    ],
  },
  {
    id: "n6-l5",
    number: 5,
    title: "Des blocs au texte",
    kind: "lesson",
    story: "histoire.n6.l5",
    challenges: [
      {
        kind: "code",
        id: "n6-l5-a",
        consigne: "defi.texte.change",
        mode: "edit",
        rows: [".....", "...P.", ".....", ".....", "B...."],
        start: [{ kind: "avance", n: 1 }, { kind: "tourne", side: "droite" }, { kind: "avance", n: 1 }],
        solution: [{ kind: "avance", n: 3 }, { kind: "tourne", side: "gauche" }, { kind: "avance", n: 3 }],
        maxLines: 3,
        palette: [],
      },
      {
        kind: "code",
        id: "n6-l5-b",
        consigne: "defi.texte.change",
        mode: "edit",
        rows: ["....P", ".....", ".....", ".....", ".B..."],
        heading: "up",
        start: [
          { kind: "avance", n: 1 },
          { kind: "tourne", side: "gauche" },
          { kind: "avance", n: 1 },
          { kind: "tourne", side: "gauche" },
          { kind: "avance", n: 1 },
        ],
        solution: [
          { kind: "avance", n: 2 },
          { kind: "tourne", side: "droite" },
          { kind: "avance", n: 3 },
          { kind: "tourne", side: "gauche" },
          { kind: "avance", n: 2 },
        ],
        maxLines: 5,
        palette: [],
      },
    ],
  },
  {
    id: "n6-l6",
    number: 6,
    title: "Mes premières lignes",
    kind: "lesson",
    story: "histoire.n6.l6",
    challenges: [
      {
        kind: "code",
        id: "n6-l6-a",
        consigne: "defi.texte.ecris",
        mode: "compose",
        rows: [".....", "...P.", ".....", ".....", "B...."],
        solution: [{ kind: "avance", n: 3 }, { kind: "tourne", side: "gauche" }, { kind: "avance", n: 3 }],
        maxLines: 4,
        palette: [
          { kind: "avance", n: 1 },
          { kind: "avance", n: 2 },
          { kind: "avance", n: 3 },
          { kind: "tourne", side: "gauche" },
          { kind: "tourne", side: "droite" },
          { kind: "saute" },
          { kind: "avance", n: 4 },
        ],
      },
      {
        kind: "code",
        id: "n6-l6-b",
        consigne: "defi.texte.saute",
        mode: "compose",
        rows: alley("B.S.P"),
        solution: [{ kind: "avance", n: 1 }, { kind: "saute" }, { kind: "avance", n: 1 }],
        maxLines: 4,
        palette: [
          { kind: "avance", n: 1 },
          { kind: "avance", n: 2 },
          { kind: "avance", n: 3 },
          { kind: "tourne", side: "gauche" },
          { kind: "tourne", side: "droite" },
          { kind: "saute" },
          { kind: "avance", n: 4 },
        ],
      },
    ],
  },
  {
    id: "n6-l7",
    number: 7,
    title: "Apprendre à une machine",
    kind: "lesson",
    story: "histoire.n6.l7",
    challenges: [
      {
        kind: "train",
        id: "n6-l7-a",
        consigne: "defi.train",
        labels: [
          { id: "chat", name: "chat", voice: "label.chat" },
          { id: "paschat", name: "pas chat", voice: "label.paschat" },
        ],
        // Ce que la machine voit : félin, oreilles pointues, taille.
        training: [
          { id: "chat", image: "/objets/chat.webp", features: [1, 1, 0.3], label: "chat", voice: "train.chat" },
          { id: "chien", image: "/objets/chien.webp", features: [0, 0.3, 0.5], label: "paschat", voice: "train.chien" },
          { id: "souris", image: "/objets/souris.webp", features: [0, 0.5, 0.1], label: "paschat", voice: "train.souris" },
          { id: "poule", image: "/objets/poule.webp", features: [0, 0, 0.3], label: "paschat", voice: "train.poule" },
        ],
        // Une photo nouvelle près de chaque exemple : une seule étiquette fausse,
        // et la machine se trompe sur la photo qui lui ressemble.
        tests: [
          { id: "chaton", image: "/objets/chaton.webp", features: [1, 1, 0.2], label: "chat", voice: "train.chaton" },
          { id: "mouton", image: "/objets/mouton.webp", features: [0, 0.2, 0.6], label: "paschat", voice: "train.mouton" },
          { id: "rat", image: "/objets/rat.webp", features: [0, 0.5, 0.15], label: "paschat", voice: "train.rat" },
          { id: "poussin", image: "/objets/poussin.webp", features: [0, 0, 0.15], label: "paschat", voice: "train.poussin" },
        ],
      },
    ],
  },
  {
    id: "n6-l8",
    number: 8,
    title: "Vrai ou faux sur Internet",
    kind: "lesson",
    story: "histoire.n6.l8",
    challenges: [
      {
        kind: "quiz",
        id: "n6-l8-a",
        consigne: "defi.infox.1",
        choices: [
          { id: "partage", label: "Je le partage vite à tout le monde.", voice: "infox.partage" },
          { id: "verifie", label: "Je vérifie avec un adulte.", voice: "infox.verifie" },
        ],
        answer: "verifie",
        right: "retour.infox.bon",
        wrong: "retour.infox.non",
      },
      {
        kind: "quiz",
        id: "n6-l8-b",
        consigne: "defi.infox.2",
        choices: [
          { id: "premier", label: "Le premier message que j'ai reçu.", voice: "infox.premier" },
          { id: "sources", label: "Un livre, un adulte, plusieurs sites sérieux.", voice: "infox.sources" },
        ],
        answer: "sources",
        right: "retour.infox2.bon",
        wrong: "retour.infox2.non",
      },
    ],
  },
  {
    id: "n6-gardien",
    number: null,
    title: "Le Gardien final",
    kind: "guardian",
    story: "histoire.n6.gardien",
    challenges: [
      challenge("n6-gardien-a", alley("B.S.P"), {
        mode: "program",
        consigne: "defi.n6.gardien",
        maxBlocks: 4,
        tools: ["forward", "until:goal", "ifelse:stone", "call:vole"],
        functions: { vole: [{ kind: "jump" }] },
        solution: [until(AT_GOAL, when(STONE_AHEAD, [call("vole")], [FWD]))],
        variants: [alley("BS.SP"), alley("B..SP")],
      }),
      // La liste du retour : le Gardien final demande aussi les listes (§3).
      { kind: "list", id: "n6-gardien-b", consigne: "defi.n6.gardien.liste", items: FUSEE, start: ["lampe", "eau"], target: ["eau", "lampe", "etoile", "pomme"], bestOps: 4 },
    ],
  },
  {
    id: "n6-atelier",
    number: null,
    title: "Mon chef-d'œuvre",
    kind: "workshop",
    story: "histoire.n6.projet",
    challenges: [
      {
        kind: "grid",
        workshop: true,
        music: true,
        level: { id: "n6-atelier-a", rows: [".....", ".....", "..B..", ".....", "....."], maxBlocks: 8 },
        mode: "program",
        consigne: "atelier.chefdoeuvre",
        tools: ["up", "down", "left", "right", "pick", "repeat"],
        par: 0,
        solution: [],
      },
    ],
  },
];
