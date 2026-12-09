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

import type { ClassifyChallenge, Lesson, Thing } from "../curriculum";
import type { PioConsigneKey } from "../consignes";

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
};

/** Les étapes d'un pays, les fils posés à leur place. */
export function weave(lessons: readonly Lesson[], level: number): readonly Lesson[] {
  const steps = STRANDS[level] ?? [];
  const out: Lesson[] = [];
  for (const lesson of lessons) {
    out.push(lesson);
    for (const step of steps) if (step.after === lesson.id) out.push(step.lesson);
  }
  return out;
}
