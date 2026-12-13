/**
 * LES NOUVEAUX FILS DU PROGRAMME CI–CM2 (étape 2) : LES DONNÉES, LES
 * MACHINES, L'IA.
 *
 * Le module ne travaillait presque que « algorithmes et programmes ». Le
 * programme cible (« Code avec Pio : programme CI–CM2, existant et cible »)
 * ajoute trois fils qui reviennent chaque année, un cran plus haut :
 *
 * | Classe | Données | Machines | IA |
 * | --- | --- | --- | --- |
 * | CI | trier et compter | machine ou pas machine | faire comme la machine (exemples) |
 * | CP | le tableau du marché (pictogramme) | entrées et sorties | trier avec une règle |
 * | CE1 | le sondage (diagramme en barres) | les capteurs du téléphone | règle ou exemples |
 * | CE2 | le tableau à deux entrées | un message en paquets | entraîner une machine |
 * | CM1 | une image en raccourci (compresser) | routeurs et adresses | une machine injuste (biais) |
 * | CM2 | enquêter puis décider | le message secret (César) | une IA qui parle |
 *
 * Chaque étape est en plus du chemin, comme la capsule « Citoyen » : elle
 * s'ouvre avec les leçons d'avant, ne bloque rien, donne une pile la première
 * fois et jamais de boulon. Elle est posée après la leçon du trimestre où le
 * programme la place (`after`).
 *
 * En CI, toute chose nommée a son image du catalogue (`/objets/`), et son nom
 * écrit (règle permanente du dépôt). Dès le CP, un émoji suffit pour les
 * parties de machine, qui ne sont pas au catalogue.
 */

import { LOGIC } from "./logique";
import type { ClassifyChallenge, Lesson, Thing } from "../curriculum";
import type { PioConsigneKey } from "../consignes";
import { YEAR_1 } from "./annee/n1";
import { YEAR_2 } from "./annee/n2";
import { YEAR_3 } from "./annee/n3";
import { YEAR_4 } from "./annee/n4";
import { YEAR_5 } from "./annee/n5";
import { YEAR_6 } from "./annee/n6";
import type { YearStep } from "./annee/shared";

/** Les étapes de l'année (étape 3), pays par pays : `lib/coding/levels/annee/`. */
export const YEAR: Record<number, readonly YearStep[]> = { 1: YEAR_1, 2: YEAR_2, 3: YEAR_3, 4: YEAR_4, 5: YEAR_5, 6: YEAR_6 };

/** Une chose du catalogue d'images : `/objets/<id>.webp`. */
const obj = (id: string, name: string, voice: PioConsigneKey): Thing => ({ id, name, image: `/objets/${id}.webp`, voice });

const MANGUE = obj("mangue", "la mangue", "objet.mangue");
const BANANE = obj("banane", "la banane", "objet.banane");
const ORANGE = obj("orange", "l'orange", "objet.orange");
const PASTEQUE = obj("pasteque", "la pastèque", "objet.pasteque");
const CHAT = obj("chat", "le chat", "train.chat");
const CHIEN = obj("chien", "le chien", "train.chien");
const POULE = obj("poule", "la poule", "train.poule");
const CHEVRE = obj("chevre", "la chèvre", "objet.chevre");

const into = (thing: Thing, bin: string) => ({ ...thing, bin });

/** Les paniers des machines qui apprennent : sans nom qui donnerait la règle. */
const BLEU: Thing = { id: "bleu", name: "le panier bleu", emoji: "🟦", voice: "panier.bleu" };
const JAUNE: Thing = { id: "jaune", name: "le panier jaune", emoji: "🟨", voice: "panier.jaune" };

const classify = (
  id: string,
  consigne: PioConsigneKey,
  bins: readonly Thing[],
  items: ClassifyChallenge["items"],
  bravo: PioConsigneKey,
  help: PioConsigneKey,
  examples?: readonly string[],
): ClassifyChallenge => ({ kind: "classify", id, consigne, bins, items, bravo, help, ...(examples ? { examples } : {}) });

const MOST = { consigne: "question.plus", right: "retour.plus.bon", wrong: "retour.plus.non" } as const;
const LEAST = { consigne: "question.moins", right: "retour.moins.bon", wrong: "retour.moins.non" } as const;

/** Une étape d'un fil, et la leçon après laquelle elle se pose. */
export interface StrandStep {
  after: string;
  lesson: Lesson;
}

export const STRANDS: Readonly<Record<number, readonly StrandStep[]>> = {
  // -------------------------------------------------------------------------
  // CI · Le camp
  // -------------------------------------------------------------------------
  1: [
    {
      after: "n1-l4",
      lesson: {
        id: "n1-donnees",
        number: null,
        title: "Compter au camp",
        kind: "strand",
        strand: "donnees",
        story: "histoire.fil1.donnees",
        challenges: [
          {
            kind: "tally",
            id: "n1-donnees-a",
            consigne: "defi.fil1.fruits",
            mode: "collect",
            categories: [MANGUE, BANANE, ORANGE],
            items: ["mangue", "orange", "banane", "mangue", "orange", "mangue", "banane", "mangue", "orange"],
            question: { ...MOST, answer: "mangue" },
            help: "aide.compte",
          },
          {
            kind: "tally",
            id: "n1-donnees-b",
            consigne: "defi.fil1.animaux",
            mode: "collect",
            categories: [CHAT, POULE, CHEVRE],
            items: ["poule", "chat", "poule", "chevre", "poule", "chat", "chevre", "poule", "chevre"],
            question: { ...LEAST, answer: "chat" },
            help: "aide.compte",
          },
        ],
      },
    },
    {
      after: "n1-l4",
      lesson: {
        id: "n1-machines",
        number: null,
        title: "Machine ou pas machine ?",
        kind: "strand",
        strand: "machines",
        story: "histoire.fil1.machines",
        challenges: (() => {
          const bins: Thing[] = [
            { id: "machine", name: "machine", image: "/images/code/bitou-1.webp", voice: "panier.machine" },
            { id: "pas", name: "pas machine", emoji: "🍃", voice: "panier.pasmachine" },
          ];
          return [
            classify(
              "n1-machines-a",
              "defi.fil1.machines",
              bins,
              [
                into(obj("radio", "la radio", "objet.radio"), "machine"),
                into(obj("pierre", "la pierre", "objet.pierre"), "pas"),
                into(obj("ordinateur", "l'ordinateur", "objet.ordinateur"), "machine"),
                into(obj("arbre", "l'arbre", "objet.arbre"), "pas"),
                into(obj("voiture", "la voiture", "objet.voiture"), "machine"),
              ],
              "retour.bravo.fil1.machines",
              "aide.fil1.machines",
            ),
            classify(
              "n1-machines-b",
              "defi.fil1.machines",
              bins,
              [
                into(obj("livre", "le livre", "objet.livre"), "pas"),
                into(obj("lampe", "la lampe", "objet.lampe"), "machine"),
                into(obj("chaise", "la chaise", "objet.chaise"), "pas"),
                into(obj("moto", "la moto", "objet.moto"), "machine"),
                into(MANGUE, "pas"),
              ],
              "retour.bravo.fil1.machines",
              "aide.fil1.machines",
            ),
          ];
        })(),
      },
    },
    {
      after: "n1-l7",
      lesson: {
        id: "n1-ia",
        number: null,
        title: "Fais comme la machine",
        kind: "strand",
        strand: "ia",
        story: "histoire.fil1.ia",
        challenges: [
          classify(
            "n1-ia-a",
            "defi.fil1.ia",
            [BLEU, JAUNE],
            [
              into(CHAT, "bleu"),
              into(BANANE, "jaune"),
              into(CHIEN, "bleu"),
              into(MANGUE, "jaune"),
              into(POULE, "bleu"),
              into(ORANGE, "jaune"),
              into(obj("lion", "le lion", "objet.lion"), "bleu"),
              into(obj("ananas", "l'ananas", "objet.ananas"), "jaune"),
            ],
            "retour.bravo.fil1.ia",
            "aide.fil1.ia",
            ["chat", "banane"],
          ),
          classify(
            "n1-ia-b",
            "defi.fil1.ia",
            [BLEU, JAUNE],
            [
              into(obj("voiture", "la voiture", "objet.voiture"), "bleu"),
              into(obj("vache", "la vache", "objet.vache"), "jaune"),
              into(obj("bus", "le bus", "objet.bus"), "bleu"),
              into(obj("cheval", "le cheval", "objet.cheval"), "jaune"),
              into(obj("bateau", "le bateau", "objet.bateau"), "bleu"),
              into(obj("elephant", "l'éléphant", "objet.elephant"), "jaune"),
              into(obj("moto", "la moto", "objet.moto"), "bleu"),
              into(CHEVRE, "jaune"),
            ],
            "retour.bravo.fil1.ia2",
            "aide.fil1.ia",
            ["voiture", "vache"],
          ),
        ],
      },
    },
  ],

  // -------------------------------------------------------------------------
  // CP · Le marché
  // -------------------------------------------------------------------------
  2: [
    {
      after: "n2-l4",
      lesson: {
        id: "n2-donnees",
        number: null,
        title: "Le tableau du marché",
        kind: "strand",
        strand: "donnees",
        story: "histoire.fil2.donnees",
        challenges: [
          {
            kind: "tally",
            id: "n2-donnees-a",
            consigne: "defi.fil2.marche",
            mode: "collect",
            categories: [MANGUE, ORANGE, BANANE, PASTEQUE],
            items: ["orange", "mangue", "orange", "banane", "orange", "pasteque", "mangue", "orange", "banane", "mangue", "orange"],
            question: { ...MOST, answer: "orange" },
            help: "aide.compte",
          },
          {
            kind: "tally",
            id: "n2-donnees-b",
            consigne: "defi.fil2.marche2",
            mode: "collect",
            categories: [MANGUE, ORANGE, BANANE, PASTEQUE],
            items: ["banane", "mangue", "pasteque", "banane", "mangue", "banane", "pasteque", "mangue", "banane", "orange", "banane"],
            question: { ...LEAST, answer: "orange" },
            help: "aide.compte",
          },
        ],
      },
    },
    {
      after: "n2-l6",
      lesson: {
        id: "n2-machines",
        number: null,
        title: "Qui écoute, qui parle ?",
        kind: "strand",
        strand: "machines",
        story: "histoire.fil2.machines",
        challenges: [
          classify(
            "n2-machines-a",
            "defi.fil2.entrees",
            [
              { id: "entree", name: "entrée", emoji: "👂", voice: "panier.entree" },
              { id: "sortie", name: "sortie", emoji: "📣", voice: "panier.sortie" },
            ],
            [
              { id: "bouton", name: "le bouton", emoji: "🔘", voice: "partie.bouton", bin: "entree" },
              { id: "ecran", name: "l'écran", emoji: "🖥️", voice: "partie.ecran", bin: "sortie" },
              { id: "micro", name: "le micro", emoji: "🎤", voice: "partie.micro", bin: "entree" },
              { id: "hautparleur", name: "le haut-parleur", emoji: "🔊", voice: "partie.hautparleur", bin: "sortie" },
              { id: "clavier", name: "le clavier", emoji: "⌨️", voice: "partie.clavier", bin: "entree" },
              { id: "lumiere", name: "la lumière", emoji: "💡", voice: "partie.lumiere", bin: "sortie" },
            ],
            "retour.bravo.fil2.entrees",
            "aide.fil2.entrees",
          ),
        ],
      },
    },
    {
      after: "n2-l6",
      lesson: {
        id: "n2-ia",
        number: null,
        title: "La machine à trier",
        kind: "strand",
        strand: "ia",
        story: "histoire.fil2.ia",
        challenges: [
          classify(
            "n2-ia-a",
            "defi.fil2.pattes",
            [
              { id: "deux", name: "deux pattes", emoji: "✌️", voice: "panier.deuxpattes" },
              { id: "quatre", name: "quatre pattes", emoji: "🍀", voice: "panier.quatrepattes" },
            ],
            [
              into(CHAT, "quatre"),
              into(POULE, "deux"),
              into(CHIEN, "quatre"),
              into(obj("oiseau", "l'oiseau", "objet.oiseau"), "deux"),
              into(obj("vache", "la vache", "objet.vache"), "quatre"),
              into(obj("poussin", "le poussin", "train.poussin"), "deux"),
              into(CHEVRE, "quatre"),
              into(obj("lion", "le lion", "objet.lion"), "quatre"),
            ],
            "retour.bravo.fil2.pattes",
            "aide.fil2.pattes",
          ),
        ],
      },
    },
  ],

  // -------------------------------------------------------------------------
  // CE1 · Le fleuve
  // -------------------------------------------------------------------------
  3: [
    {
      after: "n3-l4",
      lesson: {
        id: "n3-donnees",
        number: null,
        title: "Le sondage de la classe",
        kind: "strand",
        strand: "donnees",
        story: "histoire.fil3.donnees",
        challenges: [
          {
            kind: "tally",
            id: "n3-donnees-a",
            consigne: "defi.fil3.sondage",
            mode: "bars",
            categories: [MANGUE, BANANE, ORANGE, PASTEQUE],
            items: ["mangue", "banane", "mangue", "pasteque", "orange", "mangue", "banane", "mangue", "pasteque", "mangue", "orange", "banane"],
            question: { ...MOST, answer: "mangue" },
            help: "aide.barres",
          },
          {
            kind: "tally",
            id: "n3-donnees-b",
            consigne: "defi.fil3.sondage2",
            mode: "bars",
            categories: [CHAT, CHIEN, POULE, CHEVRE],
            items: ["chien", "chat", "chien", "poule", "chien", "chat", "chevre", "chien", "chat", "chevre", "chien", "chat", "chevre"],
            question: { ...LEAST, answer: "poule" },
            help: "aide.barres",
          },
        ],
      },
    },
    {
      after: "n3-l6",
      lesson: {
        id: "n3-machines",
        number: null,
        title: "Les sens du téléphone",
        kind: "strand",
        strand: "machines",
        story: "histoire.fil3.machines",
        challenges: [
          classify(
            "n3-machines-a",
            "defi.fil3.capteurs",
            [
              { id: "micro", name: "le micro", emoji: "🎤", voice: "capteur.micro" },
              { id: "ecran", name: "l'écran tactile", emoji: "👆", voice: "capteur.ecran" },
              { id: "camera", name: "la caméra", emoji: "📷", voice: "capteur.camera" },
              { id: "mouvement", name: "le capteur de mouvement", emoji: "📳", voice: "capteur.mouvement" },
            ],
            [
              { id: "parle", name: "on parle", emoji: "🗣️", voice: "geste.parle", bin: "micro" },
              { id: "photo", name: "on prend une photo", emoji: "🤳", voice: "geste.photo", bin: "camera" },
              { id: "secoue", name: "on secoue", emoji: "🫨", voice: "geste.secoue", bin: "mouvement" },
              { id: "touche", name: "on touche une image", emoji: "🖼️", voice: "geste.touche", bin: "ecran" },
              { id: "chante", name: "on chante", emoji: "🎵", voice: "geste.chante", bin: "micro" },
              { id: "penche", name: "on penche", emoji: "↪️", voice: "geste.penche", bin: "mouvement" },
            ],
            "retour.bravo.fil3.capteurs",
            "aide.fil3.capteurs",
          ),
        ],
      },
    },
    {
      after: "n3-l8",
      lesson: {
        id: "n3-ia",
        number: null,
        title: "Règle ou exemples ?",
        kind: "strand",
        strand: "ia",
        story: "histoire.fil3.ia",
        challenges: [
          classify(
            "n3-ia-a",
            "defi.fil3.ia",
            [BLEU, JAUNE],
            [
              into(obj("arbre", "l'arbre", "objet.arbre"), "bleu"),
              into(obj("chaise", "la chaise", "objet.chaise"), "jaune"),
              into(obj("fleur", "la fleur", "objet.fleur"), "bleu"),
              into(obj("table", "la table", "objet.table"), "jaune"),
              into(obj("baobab", "le baobab", "objet.baobab"), "bleu"),
              into(obj("seau", "le seau", "objet.seau"), "jaune"),
              into(obj("manguier", "le manguier", "objet.manguier"), "bleu"),
              into(obj("ballon", "le ballon", "objet.ballon"), "jaune"),
            ],
            "retour.bravo.fil3.ia",
            "aide.fil3.ia",
            ["arbre", "chaise"],
          ),
          {
            kind: "quiz",
            id: "n3-ia-b",
            consigne: "defi.fil3.quiz",
            choices: [
              { id: "une", label: "Une seule photo", voice: "choix.exemples.une" },
              { id: "beaucoup", label: "Beaucoup de photos variées", voice: "choix.exemples.beaucoup" },
              { id: "chats", label: "Des photos de chats", voice: "choix.exemples.chats" },
            ],
            answer: "beaucoup",
            right: "retour.exemples.bon",
            wrong: "retour.exemples.non",
          },
        ],
      },
    },
  ],

  // -------------------------------------------------------------------------
  // CE2 · La forêt
  // -------------------------------------------------------------------------
  4: [
    {
      after: "n4-l3",
      lesson: {
        id: "n4-donnees",
        number: null,
        title: "Le tableau des ventes",
        kind: "strand",
        strand: "donnees",
        story: "histoire.fil4.donnees",
        challenges: (() => {
          const table = {
            columns: ["Lundi", "Mardi", "Mercredi"],
            rows: [
              { thing: MANGUE, cells: [4, 2, 5] },
              { thing: BANANE, cells: [3, 6, 1] },
              { thing: ORANGE, cells: [2, 3, 4] },
            ],
          };
          const right = "retour.tableau.bon" as const;
          const wrong = "retour.tableau.non" as const;
          return [
            {
              kind: "quiz" as const,
              id: "n4-donnees-a",
              consigne: "defi.fil4.tableau1" as const,
              table,
              choices: [
                { id: "5", label: "5", voice: "nombre.5" as const },
                { id: "2", label: "2", voice: "nombre.2" as const },
                { id: "6", label: "6", voice: "nombre.6" as const },
              ],
              answer: "2",
              right,
              wrong,
            },
            {
              kind: "quiz" as const,
              id: "n4-donnees-b",
              consigne: "defi.fil4.tableau2" as const,
              table,
              choices: [
                { id: "lundi", label: "Lundi", voice: "jour.lundi" as const },
                { id: "mardi", label: "Mardi", voice: "jour.mardi" as const },
                { id: "mercredi", label: "Mercredi", voice: "jour.mercredi" as const },
              ],
              answer: "mardi",
              right,
              wrong,
            },
          ];
        })(),
      },
    },
    {
      after: "n4-l6",
      lesson: {
        id: "n4-machines",
        number: null,
        title: "Un message en morceaux",
        kind: "strand",
        strand: "machines",
        story: "histoire.fil4.machines",
        challenges: [
          {
            kind: "order",
            id: "n4-machines-a",
            consigne: "defi.fil4.paquets",
            bravo: "retour.bravo.paquets",
            items: [
              { id: "p1", label: "1 · Pio", voice: "paquet.1a" },
              { id: "p2", label: "2 · attend", voice: "paquet.2a" },
              { id: "p3", label: "3 · Bitou", voice: "paquet.3a" },
              { id: "p4", label: "4 · au marché", voice: "paquet.4a" },
            ],
          },
          {
            kind: "order",
            id: "n4-machines-b",
            consigne: "defi.fil4.paquets",
            bravo: "retour.bravo.paquets",
            items: [
              { id: "p1", label: "1 · Les", voice: "paquet.1b" },
              { id: "p2", label: "2 · paquets", voice: "paquet.2b" },
              { id: "p3", label: "3 · ont", voice: "paquet.3b" },
              { id: "p4", label: "4 · des", voice: "paquet.4b" },
              { id: "p5", label: "5 · numéros", voice: "paquet.5b" },
            ],
          },
        ],
      },
    },
    {
      after: "n4-l8",
      lesson: {
        id: "n4-ia",
        number: null,
        title: "Entraîne la machine du marché",
        kind: "strand",
        strand: "ia",
        story: "histoire.fil4.ia",
        challenges: [
          {
            kind: "train",
            id: "n4-ia-a",
            consigne: "defi.fil4.train",
            help: "aide.fil4.train",
            labels: [
              { id: "fruit", name: "fruit", voice: "label.fruit" },
              { id: "legume", name: "légume", voice: "label.legume" },
            ],
            // Ce que la machine voit : sucré, couleur vive, long.
            training: [
              { id: "mangue", image: "/objets/mangue.webp", features: [1, 1, 0.3], label: "fruit", voice: "objet.mangue" },
              { id: "carotte", image: "/objets/carotte.webp", features: [0, 0.9, 0.6], label: "legume", voice: "objet.carotte" },
              { id: "banane", image: "/objets/banane.webp", features: [1, 0.8, 1], label: "fruit", voice: "objet.banane" },
              { id: "aubergine", image: "/objets/aubergine.webp", features: [0, 0.3, 0.7], label: "legume", voice: "objet.aubergine" },
            ],
            // Chaque photo nouvelle ressemble à un exemple : une étiquette fausse, et la machine se trompe.
            tests: [
              { id: "orange", image: "/objets/orange.webp", features: [1, 1, 0.1], label: "fruit", voice: "objet.orange" },
              { id: "brocoli", image: "/objets/brocoli.webp", features: [0, 0.6, 0.5], label: "legume", voice: "objet.brocoli" },
              { id: "ananas", image: "/objets/ananas.webp", features: [1, 0.7, 0.8], label: "fruit", voice: "objet.ananas" },
              { id: "concombre", image: "/objets/concombre.webp", features: [0, 0.2, 0.9], label: "legume", voice: "objet.concombre" },
            ],
          },
        ],
      },
    },
  ],

  // -------------------------------------------------------------------------
  // CM1 · La ville
  // -------------------------------------------------------------------------
  5: [
    {
      after: "n5-l5",
      lesson: {
        id: "n5-machines",
        number: null,
        title: "Routeurs et adresses",
        kind: "strand",
        strand: "machines",
        story: "histoire.fil5.machines",
        challenges: [
          {
            kind: "network",
            id: "n5-machines-a",
            consigne: "defi.fil5.routeurs",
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
        ],
      },
    },
    {
      after: "n5-l8",
      lesson: {
        id: "n5-donnees",
        number: null,
        title: "Une image en raccourci",
        kind: "strand",
        strand: "donnees",
        story: "histoire.fil5.donnees",
        challenges: [
          {
            kind: "pixel",
            id: "n5-donnees-a",
            consigne: "defi.fil5.compresse",
            mode: "rows",
            target: ["..##..", ".####.", "######", "######", ".####.", "..##.."],
          },
          {
            kind: "pixel",
            id: "n5-donnees-b",
            consigne: "defi.fil5.compresse",
            mode: "rows",
            target: ["##....", "####..", "######", "######", "####..", "##...."],
          },
        ],
      },
    },
    {
      after: "n5-l8",
      lesson: {
        id: "n5-ia",
        number: null,
        title: "Une machine injuste",
        kind: "strand",
        strand: "ia",
        story: "histoire.fil5.ia",
        challenges: [
          {
            kind: "quiz",
            id: "n5-ia-a",
            consigne: "defi.fil5.biais1",
            choices: [
              { id: "reconnait", label: "Elle la reconnaît", voice: "choix.biais.reconnait" },
              { id: "trompe", label: "Elle se trompe", voice: "choix.biais.trompe" },
            ],
            answer: "trompe",
            right: "retour.biais1.bon",
            wrong: "retour.biais1.non",
          },
          {
            kind: "quiz",
            id: "n5-ia-b",
            consigne: "defi.fil5.biais2",
            choices: [
              { id: "vertes", label: "Plus de mangues vertes", voice: "choix.biais.vertes" },
              { id: "varies", label: "Des mangues de toutes les couleurs", voice: "choix.biais.varies" },
              { id: "eteindre", label: "L'éteindre", voice: "choix.biais.eteindre" },
            ],
            answer: "varies",
            right: "retour.biais2.bon",
            wrong: "retour.biais2.non",
          },
        ],
      },
    },
  ],

  // -------------------------------------------------------------------------
  // CM2 · La station des étoiles
  // -------------------------------------------------------------------------
  6: [
    {
      after: "n6-l2",
      lesson: {
        id: "n6-donnees",
        number: null,
        title: "Enquête sur le bruit",
        kind: "strand",
        strand: "donnees",
        story: "histoire.fil6.donnees",
        challenges: [
          {
            kind: "tally",
            id: "n6-donnees-a",
            consigne: "defi.fil6.bruit",
            mode: "bars",
            categories: [
              obj("matin", "le matin", "moment.matin"),
              obj("midi", "midi", "moment.midi"),
              obj("apres-midi", "l'après-midi", "moment.apresmidi"),
            ],
            items: ["midi", "matin", "midi", "apres-midi", "midi", "midi", "matin", "apres-midi", "midi", "apres-midi", "midi"],
            question: { ...MOST, answer: "midi" },
            help: "aide.barres",
          },
          {
            kind: "quiz",
            id: "n6-donnees-b",
            consigne: "defi.fil6.decision",
            choices: [
              { id: "matin", label: "Parler doucement le matin", voice: "choix.bruit.matin" },
              { id: "midi", label: "Parler doucement à midi", voice: "choix.bruit.midi" },
              { id: "rien", label: "Ne rien changer", voice: "choix.bruit.rien" },
            ],
            answer: "midi",
            right: "retour.decision.bon",
            wrong: "retour.decision.non",
          },
        ],
      },
    },
    {
      after: "n6-l4",
      lesson: {
        id: "n6-machines",
        number: null,
        title: "Le message secret",
        kind: "strand",
        strand: "machines",
        story: "histoire.fil6.machines",
        challenges: [
          { kind: "cipher", id: "n6-machines-a", consigne: "defi.fil6.cesar1", plain: "BITOU", shift: 1, bravo: "retour.bravo.cesar1" },
          { kind: "cipher", id: "n6-machines-b", consigne: "defi.fil6.cesar2", plain: "SALUT", shift: 3, bravo: "retour.bravo.cesar2" },
        ],
      },
    },
    {
      after: "n6-l8",
      lesson: {
        id: "n6-ia",
        number: null,
        title: "Une IA qui parle",
        kind: "strand",
        strand: "ia",
        story: "histoire.fil6.ia",
        challenges: [
          {
            kind: "quiz",
            id: "n6-ia-a",
            consigne: "defi.fil6.ia1",
            choices: [
              { id: "crois", label: "Je la crois", voice: "choix.ia.crois" },
              { id: "verifie", label: "Je vérifie", voice: "choix.ia.verifie" },
            ],
            answer: "verifie",
            right: "retour.ia1.bon",
            wrong: "retour.ia1.non",
          },
          {
            kind: "quiz",
            id: "n6-ia-b",
            consigne: "defi.fil6.ia2",
            choices: [
              { id: "vague", label: "« Raconte. »", voice: "choix.ia.vague" },
              { id: "precis", label: "« Une histoire courte de Leuk le lièvre, pour un enfant de 10 ans. »", voice: "choix.ia.precis" },
            ],
            answer: "precis",
            right: "retour.ia2.bon",
            wrong: "retour.ia2.non",
          },
          {
            kind: "quiz",
            id: "n6-ia-c",
            consigne: "defi.fil6.ia3",
            choices: [
              { id: "planetes", label: "Une question sur les planètes", voice: "choix.ia.planetes" },
              { id: "motdepasse", label: "Mon mot de passe", voice: "choix.ia.motdepasse" },
            ],
            answer: "motdepasse",
            right: "retour.ia3.bon",
            wrong: "retour.ia3.non",
          },
        ],
      },
    },
  ],
};

/** Les étapes d'un pays, les fils posés à leur place. */
export function weave(lessons: readonly Lesson[], level: number): readonly Lesson[] {
  const steps = [...(STRANDS[level] ?? []), ...(YEAR[level] ?? []), ...(LOGIC[level] ?? [])];
  const out: Lesson[] = [];
  for (const lesson of lessons) {
    out.push(lesson);
    for (const step of steps) if (step.after === lesson.id) out.push(step.lesson);
  }
  return out;
}
