/**
 * L'ANNÉE DE CM2 (LA STATION DES ÉTOILES) : TREIZE ÉTAPES EN PLUS DES HUIT LEÇONS.
 *
 * | Fil | Étapes |
 * | --- | --- |
 * | Algorithmes | d'autres polygones, encore des listes, devine encore, le réseau de la station, du texte qui marche, j'écris mon programme |
 * | Lire et corriger | le texte qui coince, lire une boucle de la station, combien de pas ? |
 * | Citoyen du numérique | mon mot de passe, mes pièges ; l'IA et moi |
 * | Créer | la musique des étoiles, ma scène de la station |
 *
 * L'IA de CM2 reste SIMULÉE (aucun appel à un vrai modèle) : décision du
 * programme cible, notée dans la PR.
 */

import { FWD, TL, TR, rep } from "../../build";
import type { PredictChallenge } from "../../curriculum";
import type { Block } from "../../engine";
import type { CodeLine } from "../../station";
import { quiz, step, type YearStep } from "./shared";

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

const NODES = [
  { id: "A", x: 10, y: 35, name: "A" },
  { id: "B", x: 36, y: 13, name: "B" },
  { id: "C", x: 36, y: 57, name: "C" },
  { id: "D", x: 64, y: 13, name: "D" },
  { id: "F", x: 64, y: 57, name: "F" },
  { id: "E", x: 90, y: 35, name: "E" },
];

const avance = (count: number): CodeLine => ({ kind: "avance", n: count });
const gauche: CodeLine = { kind: "tourne", side: "gauche" };
const droite: CodeLine = { kind: "tourne", side: "droite" };
const saute: CodeLine = { kind: "saute" };
const PALETTE: readonly CodeLine[] = [avance(1), avance(2), avance(3), avance(4), gauche, droite, saute];

const predict = (id: string, rows: string[], program: Block[]): PredictChallenge => ({
  kind: "predict",
  id,
  consigne: "defi.predict",
  rows,
  program,
});

const n = (value: number) => ({ id: String(value), label: String(value), voice: `nombre.${value}` as "nombre.2" });

const SQUARE_5 = [".....", ".....", ".....", ".....", "B...."];

const BITOU_ACTOR = { id: "bitou", image: "", name: "Bitou", voice: "acteur.bitou" } as const;
const BIRD_ACTOR = { id: "oiseau", image: "/objets/oiseau.webp", name: "l'oiseau", voice: "acteur.oiseau" } as const;
const CROC_ACTOR = { id: "crocodile", image: "/objets/crocodile.webp", name: "le crocodile", voice: "acteur.crocodile" } as const;

export const YEAR_6: readonly YearStep[] = [
  step("n6-l1", "n6-algo1", "algo", "D'autres polygones", "histoire.an6.algo1", [
    { kind: "turtle", id: "n6-algo1-a", consigne: "defi.an6.polygone", target: polygon(3), lengths: [40], angles: [], maxCards: 0, polygon: true },
    { kind: "turtle", id: "n6-algo1-b", consigne: "defi.an6.polygone", target: polygon(4), lengths: [40], angles: [], maxCards: 0, polygon: true },
    { kind: "turtle", id: "n6-algo1-c", consigne: "defi.an6.polygone", target: polygon(10), lengths: [40], angles: [], maxCards: 0, polygon: true },
  ]),
  step("n6-l2", "n6-algo2", "algo", "Encore des listes", "histoire.an6.algo2", [
    { kind: "list", id: "n6-algo2-a", consigne: "defi.liste.1", items: FUSEE, start: [], target: ["pomme", "eau", "etoile", "lampe"], bestOps: 4 },
    { kind: "list", id: "n6-algo2-b", consigne: "defi.liste.2", items: FUSEE, start: ["lampe", "eau", "pomme"], target: ["eau", "pomme", "etoile"], bestOps: 2 },
  ]),
  step("n6-l2", "n6-bug2", "lecture", "Lire une boucle de la station", "histoire.an6.bug2", [
    predict("n6-bug2-a", SQUARE_5, [rep(2, FWD, TL, FWD, TR), FWD, FWD]),
    predict("n6-bug2-b", SQUARE_5, [rep(4, FWD), TL, rep(4, FWD), TL, rep(2, FWD)]),
  ]),
  step("n6-l3", "n6-algo3", "algo", "Devine encore", "histoire.an6.algo3", [
    { kind: "guess", id: "n6-algo3-a", consigne: "defi.devine", secret: 64, max: 100 },
    { kind: "guess", id: "n6-algo3-b", consigne: "defi.devine", secret: 9, max: 100 },
  ]),
  step("n6-l4", "n6-algo4", "algo", "Le réseau de la station", "histoire.an6.algo4", [
    {
      kind: "network",
      id: "n6-algo4-a",
      consigne: "defi.reseau",
      nodes: NODES,
      roads: [
        { from: "A", to: "B", length: 2 },
        { from: "A", to: "C", length: 4 },
        { from: "B", to: "D", length: 5 },
        { from: "B", to: "C", length: 1 },
        { from: "C", to: "F", length: 2 },
        { from: "F", to: "E", length: 2 },
        { from: "D", to: "E", length: 2 },
        { from: "C", to: "D", length: 3 },
      ],
      from: "A",
      to: "E",
    },
    {
      kind: "network",
      id: "n6-algo4-b",
      consigne: "defi.reseau",
      nodes: NODES,
      roads: [
        { from: "A", to: "B", length: 1 },
        { from: "A", to: "C", length: 3 },
        { from: "B", to: "D", length: 6 },
        { from: "B", to: "C", length: 3 },
        { from: "C", to: "D", length: 1 },
        { from: "D", to: "E", length: 2 },
        { from: "C", to: "F", length: 4 },
        { from: "F", to: "E", length: 4 },
      ],
      from: "A",
      to: "E",
    },
  ]),
  step("n6-l4", "n6-projet1", "creer", "La musique des étoiles", "histoire.an6.projet1", [
    {
      kind: "grid",
      workshop: true,
      music: true,
      level: { id: "n6-projet1-a", rows: [".....", ".....", "..B..", ".....", "....."], maxBlocks: 8 },
      mode: "program",
      consigne: "atelier.musique",
      tools: ["up", "down", "left", "right", "repeat"],
      par: 0,
      solution: [],
    },
  ]),
  step("n6-l5", "n6-algo5", "algo", "Du texte qui marche", "histoire.an6.algo5", [
    {
      kind: "code",
      id: "n6-algo5-a",
      consigne: "defi.texte.change",
      mode: "edit",
      rows: ["P....", ".....", ".....", ".....", "....B"],
      start: [droite, avance(4), droite, avance(4)],
      solution: [gauche, avance(4), gauche, avance(4)],
      maxLines: 4,
      palette: [],
    },
    {
      kind: "code",
      id: "n6-algo5-b",
      consigne: "defi.texte.change",
      mode: "edit",
      rows: [".....", ".P...", ".....", ".....", "...B."],
      heading: "up",
      start: [avance(2), droite, avance(2)],
      solution: [avance(3), gauche, avance(2)],
      maxLines: 3,
      palette: [],
    },
  ]),
  step("n6-l5", "n6-cit1", "citoyen", "Mon mot de passe, mes pièges", "histoire.an6.cit1", [
    quiz(
      "n6-cit1-a",
      "defi.an6.mdp",
      [
        { id: "parents", label: "À personne, sauf à mes parents.", voice: "choix.an6.parents" },
        { id: "ami", label: "À mon meilleur ami.", voice: "choix.an6.ami" },
      ],
      "parents",
      "retour.an6.mdp.bon",
      "retour.an6.mdp.non",
    ),
    quiz(
      "n6-cit1-b",
      "defi.an6.piege",
      [
        { id: "clique", label: "Je clique, et je donne mon mot de passe.", voice: "choix.an6.clique" },
        { id: "piege", label: "C'est un piège : je ne clique pas, et je préviens un adulte.", voice: "choix.an6.piege" },
      ],
      "piege",
      "retour.an6.piege.bon",
      "retour.an6.piege.non",
    ),
  ]),
  step("n6-l6", "n6-algo6", "algo", "J'écris mon programme", "histoire.an6.algo6", [
    {
      kind: "code",
      id: "n6-algo6-a",
      consigne: "defi.texte.ecris",
      mode: "compose",
      rows: ["....P", ".....", ".....", ".....", "B...."],
      solution: [avance(4), gauche, avance(4)],
      maxLines: 4,
      palette: PALETTE,
    },
    {
      kind: "code",
      id: "n6-algo6-b",
      consigne: "defi.an6.saute",
      mode: "compose",
      rows: ["..P..", ".....", ".....", "..S..", "..B.."],
      heading: "up",
      solution: [saute, avance(2)],
      maxLines: 4,
      palette: PALETTE,
    },
  ]),
  step("n6-l7", "n6-bug1", "lecture", "Le texte qui coince", "histoire.an6.bug1", [
    {
      kind: "code",
      id: "n6-bug1-a",
      consigne: "defi.texte.change",
      mode: "edit",
      rows: [".....", "...P.", ".....", "..S..", "..B.."],
      heading: "up",
      start: [gauche, avance(1), gauche, avance(3)],
      solution: [droite, avance(1), gauche, avance(3)],
      maxLines: 4,
      palette: [],
    },
  ]),
  step("n6-l8", "n6-bug3", "lecture", "Combien de pas ?", "histoire.an6.bug3", [
    quiz("n6-bug3-a", "defi.an4.combien", [n(4), n(6), n(8)], "8", "retour.an4.combien.bon", "retour.an4.combien.non", [rep(4, FWD, FWD, TL)]),
    quiz("n6-bug3-b", "defi.an4.combien", [n(5), n(6), n(7)], "6", "retour.an4.combien.bon", "retour.an4.combien.non", [rep(3, FWD, TL, FWD, TR)]),
  ]),
  step("n6-gardien", "n6-cit2", "citoyen", "L'IA et moi", "histoire.an6.cit2", [
    quiz(
      "n6-cit2-a",
      "defi.an6.expose",
      [
        { id: "recopie", label: "Je la recopie sans la lire.", voice: "choix.an6.recopie" },
        { id: "verifie", label: "Je la lis, je la vérifie, et je l'écris avec mes mots.", voice: "choix.an6.verifie" },
      ],
      "verifie",
      "retour.an6.expose.bon",
      "retour.an6.expose.non",
    ),
    quiz(
      "n6-cit2-b",
      "defi.an6.trompe",
      [
        { id: "oui", label: "Oui. Elle peut inventer des choses fausses.", voice: "choix.an6.oui" },
        { id: "non", label: "Non, jamais.", voice: "choix.an6.non" },
      ],
      "oui",
      "retour.an6.trompe.bon",
      "retour.an6.trompe.non",
    ),
  ]),
  step("n6-gardien", "n6-projet2", "creer", "Ma scène de la station", "histoire.an6.projet2", [
    { kind: "event", id: "n6-projet2-a", consigne: "event.libre", actors: [BITOU_ACTOR, BIRD_ACTOR, CROC_ACTOR], reactions: ["jump", "dive", "spin", "sing"] },
  ]),
];

