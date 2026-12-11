/**
 * L'ANNÉE DE CM1 (LA VILLE) : QUATORZE ÉTAPES EN PLUS DES HUIT LEÇONS.
 *
 * | Fil | Étapes |
 * | --- | --- |
 * | Algorithmes | compter avec la boîte, si vert sinon jaune, un bloc pour une maison, les adresses de la ville, la tortue, encore ; d'autres nombres en 0 et 1, peser et ranger |
 * | Lire et corriger | le carrefour piégé, lire un programme à couleurs, combien de pas ? |
 * | Citoyen du numérique | mes données, mes traces ; vrai ou truqué ? |
 * | Créer | la ville de mes rêves, ma scène de la ville |
 */

import { AT_GOAL, FWD, PICK, TL, TR, call, challenge, onColor, rep, until, when } from "../../build";
import type { PredictChallenge } from "../../curriculum";
import type { Block, Dir } from "../../engine";
import type { Tool } from "../../tools";
import { quiz, step, type YearStep } from "./shared";

const alley = (row: string) => [".....", ".....", row, ".....", "....."];

/** Le bloc « contourne » de la leçon 3 : monter, passer, redescendre, et repartir dans le même sens. */
const CONTOURNE = [TL, FWD, TR, FWD, FWD, TR, FWD, TL];

const predict = (id: string, rows: string[], program: Block[], heading?: Dir): PredictChallenge => ({
  kind: "predict",
  id,
  consigne: "defi.predict",
  rows,
  program,
  ...(heading ? { heading } : {}),
});

const n = (value: number) => ({ id: String(value), label: String(value), voice: `nombre.${value}` as "nombre.2" });

const CROSSING_G = ["SSSSS", "..g.P", "SS.SS", "SS.SS", "SSBSS"];
const CROSSING_Y = ["SSSSS", "P.y..", "SS.SS", "SS.SS", "SSBSS"];
const TURN_ON_GREEN: Block[] = [rep(3, FWD), when(onColor("g"), [TR], [TL]), rep(2, FWD)];
const COLOR_TOOLS: readonly Tool[] = ["forward", "turnLeft", "turnRight", "repeat", "ifelse:green"];

const BITOU_ACTOR = { id: "bitou", image: "", name: "Bitou", voice: "acteur.bitou" } as const;
const FISH_ACTOR = { id: "poisson", image: "/objets/poisson.webp", name: "le poisson", voice: "acteur.poisson" } as const;
const BIRD_ACTOR = { id: "oiseau", image: "/objets/oiseau.webp", name: "l'oiseau", voice: "acteur.oiseau" } as const;

export const YEAR_5: readonly YearStep[] = [
  step("n5-l1", "n5-algo1", "algo", "Compter avec la boîte", "histoire.an5.algo1", [
    challenge("n5-algo1-a", alley("BoooP"), {
      mode: "program",
      consigne: "defi.an5.trois",
      maxBlocks: 5,
      goalCount: 3,
      tools: ["forward", "pick", "until:count3", "until:goal"],
      solution: [until({ kind: "count", atLeast: 3 }, FWD, PICK), until(AT_GOAL, FWD)],
      pathTools: ["forward", "turn", "pick"],
    }),
    challenge("n5-algo1-b", ["..P..", "..o..", "..o..", "..o..", "..B.."], {
      mode: "program",
      consigne: "defi.n5.boite",
      maxBlocks: 5,
      heading: "up",
      goalCount: 2,
      tools: ["forward", "pick", "until:count2", "until:goal"],
      solution: [until({ kind: "count", atLeast: 2 }, FWD, PICK), until(AT_GOAL, FWD)],
      pathTools: ["forward", "turn", "pick"],
    }),
  ]),
  step("n5-l2", "n5-algo2", "algo", "Si vert, sinon jaune", "histoire.an5.algo2", [
    challenge("n5-algo2-a", CROSSING_G, {
      mode: "program",
      consigne: "defi.n5.sinon",
      maxBlocks: 7,
      heading: "up",
      tools: COLOR_TOOLS,
      solution: TURN_ON_GREEN,
      variants: [CROSSING_Y],
    }),
  ]),
  step("n5-l2", "n5-bug1", "lecture", "Le carrefour piégé", "histoire.an5.bug1", [
    challenge("n5-bug1-a", CROSSING_Y, {
      mode: "program",
      consigne: "defi.an5.inverse",
      maxBlocks: 7,
      heading: "up",
      tools: COLOR_TOOLS,
      prefill: [rep(3, FWD), when(onColor("g"), [TL], [TR]), rep(2, FWD)],
      solution: TURN_ON_GREEN,
      variants: [CROSSING_G],
    }),
  ]),
  step("n5-l3", "n5-algo3", "algo", "Un bloc pour une maison", "histoire.an5.algo3", [
    challenge("n5-algo3-a", alley("B.S.P"), {
      mode: "program",
      consigne: "defi.an5.bloc",
      maxBlocks: 3,
      tools: ["forward", "turnLeft", "turnRight", "call:contourne"],
      functions: { contourne: CONTOURNE },
      solution: [FWD, call("contourne"), FWD],
    }),
  ]),
  step("n5-l4", "n5-algo4", "algo", "Les adresses de la ville", "histoire.an5.algo4", [
    {
      kind: "coords",
      id: "n5-algo4-a",
      consigne: "defi.coord",
      size: 5,
      targets: [
        { x: 2, y: 1, voice: "coord.2.1" },
        { x: 4, y: 4, voice: "coord.4.4" },
        { x: 0, y: 3, voice: "coord.0.3" },
      ],
    },
    {
      kind: "coords",
      id: "n5-algo4-b",
      consigne: "defi.coord",
      size: 5,
      targets: [
        { x: 4, y: 0, voice: "coord.4.0" },
        { x: 3, y: 2, voice: "coord.3.2" },
        { x: 1, y: 4, voice: "coord.1.4" },
      ],
    },
  ]),
  step("n5-l4", "n5-cit1", "citoyen", "Mes données, mes traces", "histoire.an5.cit1", [
    quiz(
      "n5-cit1-a",
      "defi.an5.appli",
      [
        { id: "tout", label: "Je dis oui à tout.", voice: "choix.an5.tout" },
        { id: "refuse", label: "Je demande à un adulte, et je refuse ce qui ne sert pas au jeu.", voice: "choix.an5.refuse" },
      ],
      "refuse",
      "retour.an5.appli.bon",
      "retour.an5.appli.non",
    ),
    quiz(
      "n5-cit1-b",
      "defi.an5.public",
      [
        { id: "tous", label: "Tout le monde, même des inconnus.", voice: "choix.an5.tous" },
        { id: "amis", label: "Seulement mes amis.", voice: "choix.an5.amis" },
      ],
      "tous",
      "retour.an5.public.bon",
      "retour.an5.public.non",
    ),
  ]),
  step("n5-l5", "n5-algo5", "algo", "La tortue, encore", "histoire.an5.algo5", [
    {
      kind: "turtle",
      id: "n5-algo5-a",
      consigne: "defi.an5.tortue",
      target: { times: 4, body: [{ kind: "forward", steps: 100 }, { kind: "turn", angle: 90 }] },
      lengths: [50, 100],
      angles: [90, 120],
      maxCards: 4,
    },
    {
      kind: "turtle",
      id: "n5-algo5-b",
      consigne: "defi.an5.tortue",
      target: { times: 3, body: [{ kind: "forward", steps: 100 }, { kind: "turn", angle: 120 }] },
      lengths: [50, 100],
      angles: [90, 120],
      maxCards: 4,
    },
    {
      kind: "turtle",
      id: "n5-algo5-c",
      consigne: "defi.an5.tortue",
      target: { times: 6, body: [{ kind: "forward", steps: 50 }, { kind: "turn", angle: 60 }] },
      lengths: [50, 100],
      angles: [60, 90],
      maxCards: 4,
    },
  ]),
  step("n5-l5", "n5-projet1", "creer", "La ville de mes rêves", "histoire.an5.projet1", [
    {
      kind: "grid",
      workshop: true,
      level: { id: "n5-projet1-a", rows: [".....", ".....", "..B..", ".....", "....."], maxBlocks: 8 },
      mode: "program",
      consigne: "atelier.boutons",
      tools: ["up", "down", "left", "right", "pick", "repeat"],
      par: 0,
      solution: [],
    },
  ]),
  step("n5-l6", "n5-algo6", "algo", "D'autres nombres en 0 et 1", "histoire.an5.algo6", [
    { kind: "binary", id: "n5-algo6-a", consigne: "defi.binaire.6", target: 6 },
    { kind: "binary", id: "n5-algo6-b", consigne: "defi.binaire.9", target: 9 },
    { kind: "binary", id: "n5-algo6-c", consigne: "defi.binaire.13", target: 13 },
  ]),
  step("n5-l6", "n5-bug2", "lecture", "Lire un programme à couleurs", "histoire.an5.bug2", [
    predict("n5-bug2-a", [".....", ".....", "..g..", ".....", "..B.."], [FWD, FWD, when(onColor("g"), [TR], [TL]), FWD], "up"),
    predict("n5-bug2-b", [".....", "..y..", ".....", ".....", "..B.."], [rep(3, FWD), when(onColor("g"), [TR], [TL]), rep(2, FWD)], "up"),
  ]),
  step("n5-l7", "n5-algo7", "algo", "Peser et ranger", "histoire.an5.algo7", [
    { kind: "sort", id: "n5-algo7-a", consigne: "defi.tri", weights: [4, 2, 5, 1, 3] },
    { kind: "sort", id: "n5-algo7-b", consigne: "defi.tri", weights: [2, 5, 1, 4, 3] },
  ]),
  step("n5-l8", "n5-bug3", "lecture", "Combien de pas ?", "histoire.an5.bug3", [
    quiz("n5-bug3-a", "defi.an4.combien", [n(3), n(5), n(6)], "5", "retour.an4.combien.bon", "retour.an4.combien.non", [rep(3, FWD), TL, rep(2, FWD)]),
    quiz("n5-bug3-b", "defi.an4.combien", [n(4), n(5), n(6)], "6", "retour.an4.combien.bon", "retour.an4.combien.non", [rep(2, rep(3, FWD), TL)]),
  ]),
  step("n5-gardien", "n5-cit2", "citoyen", "Vrai ou truqué ?", "histoire.an5.cit2", [
    quiz(
      "n5-cit2-a",
      "defi.an5.truque",
      [
        { id: "vrai", label: "C'est vrai, puisque c'est une photo.", voice: "choix.an5.vrai" },
        { id: "verifie", label: "Une photo peut être truquée : je vérifie.", voice: "choix.an5.verifie" },
      ],
      "verifie",
      "retour.an5.truque.bon",
      "retour.an5.truque.non",
    ),
    quiz(
      "n5-cit2-b",
      "defi.an5.sources",
      [
        { id: "sources", label: "Plusieurs sources sérieuses.", voice: "choix.an5.sources" },
        { id: "jaime", label: "Le nombre de « j'aime ».", voice: "choix.an5.jaime" },
      ],
      "sources",
      "retour.an5.sources.bon",
      "retour.an5.sources.non",
    ),
  ]),
  step("n5-gardien", "n5-projet2", "creer", "Ma scène de la ville", "histoire.an5.projet2", [
    { kind: "event", id: "n5-projet2-a", consigne: "event.libre", actors: [BITOU_ACTOR, BIRD_ACTOR, FISH_ACTOR], reactions: ["jump", "dive", "spin", "sing"] },
  ]),
];

