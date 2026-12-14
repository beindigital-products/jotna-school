/**
 * « Qui est qui ? » : les étapes prêtes à poser sur le chemin, du CI au CM2.
 *
 * Défis FIGÉS (copiés de la sortie de `generateDeduce`, sauf le deuxième du CI,
 * écrit à la main) : `lib/__tests__/logicDeduce.test.ts` vérifie que chacun a
 * une seule solution, la sienne, et que chaque indice a sa phrase.
 */

import type { DeduceChallenge } from "./deduce";

export interface LogicStepSpec {
  /** 1 = CI (6 ans), 2 = CP, 3 = CE1, 4 = CE2, 5 = CM1, 6 = CM2. */
  level: number;
  /** Identifiant unique, de la forme `lg-<g>-n<level>-<lettre>`. */
  id: string;
  /** Titre court affiché sur le chemin (non dit : les titres restent muets). */
  title: string;
  /** La clé de l'histoire dite avant le premier défi (dans DEDUCE_LINES). */
  story: string;
  /** 3 à 4 défis, difficulté croissante. Ids `lg-<g>-n<level>-<lettre>-<1..4>`. */
  challenges: readonly DeduceChallenge[];
}

export const DEDUCE_STEPS: readonly LogicStepSpec[] = [
  {
    level: 1,
    id: "lg-deduce-n1-a",
    title: "Les fruits du camp",
    story: "deduce.story.n1",
    challenges: [
      {
        kind: "deduce",
        id: "lg-deduce-n1-a-1",
        consigne: "deduce.consigne.ci",
        kids: ["moussa", "awa"],
        attrs: [{ attr: "fruit", values: ["banane", "orange"] }],
        clues: [{ type: "is", kid: "moussa", value: "banane" }],
        solution: [["banane", "orange"]],
        bravo: "deduce.bravo",
      },
      {
        kind: "deduce",
        id: "lg-deduce-n1-a-2",
        consigne: "deduce.consigne.ci",
        kids: ["fatou", "moussa"],
        attrs: [{ attr: "animal", values: ["chat", "poule"] }],
        clues: [{ type: "is", kid: "fatou", value: "chat" }],
        solution: [["chat", "poule"]],
        bravo: "deduce.bravo.2",
      },
      {
        kind: "deduce",
        id: "lg-deduce-n1-a-3",
        consigne: "deduce.consigne.ci",
        kids: ["moussa", "ibou"],
        attrs: [{ attr: "fruit", values: ["pasteque", "mangue"] }],
        clues: [{ type: "is", kid: "ibou", value: "mangue" }],
        solution: [["pasteque", "mangue"]],
        bravo: "deduce.bravo.3",
      },
    ],
  },
  {
    level: 2,
    id: "lg-deduce-n2-a",
    title: "Le fruit et l'animal",
    story: "deduce.story.n2",
    challenges: [
      {
        kind: "deduce",
        id: "lg-deduce-n2-a-1",
        consigne: "deduce.consigne.ci",
        kids: ["ibou", "awa"],
        attrs: [
          { attr: "fruit", values: ["banane", "orange"] },
          { attr: "animal", values: ["mouton", "chat"] },
        ],
        clues: [
          { type: "is", kid: "awa", value: "banane" },
          { type: "is", kid: "awa", value: "chat" },
        ],
        solution: [
          ["orange", "banane"],
          ["mouton", "chat"],
        ],
        bravo: "deduce.bravo",
      },
      {
        kind: "deduce",
        id: "lg-deduce-n2-a-2",
        consigne: "deduce.consigne.ci",
        kids: ["ibou", "awa"],
        attrs: [
          { attr: "fruit", values: ["mangue", "orange"] },
          { attr: "animal", values: ["poule", "chevre"] },
        ],
        clues: [
          { type: "is", kid: "awa", value: "mangue" },
          { type: "is", kid: "ibou", value: "poule" },
        ],
        solution: [
          ["orange", "mangue"],
          ["poule", "chevre"],
        ],
        bravo: "deduce.bravo.2",
      },
      {
        kind: "deduce",
        id: "lg-deduce-n2-a-3",
        consigne: "deduce.consigne.ci",
        kids: ["fatou", "awa"],
        attrs: [
          { attr: "fruit", values: ["orange", "banane"] },
          { attr: "animal", values: ["mouton", "chevre"] },
        ],
        clues: [
          { type: "is", kid: "fatou", value: "chevre" },
          { type: "is", kid: "awa", value: "banane" },
        ],
        solution: [
          ["orange", "banane"],
          ["chevre", "mouton"],
        ],
        bravo: "deduce.bravo.3",
      },
    ],
  },
  {
    level: 3,
    id: "lg-deduce-n3-a",
    title: "Trois amis, trois fruits",
    story: "deduce.story.n3",
    challenges: [
      {
        kind: "deduce",
        id: "lg-deduce-n3-a-1",
        consigne: "deduce.consigne",
        kids: ["awa", "moussa", "ibou"],
        attrs: [{ attr: "fruit", values: ["banane", "mangue", "pasteque"] }],
        clues: [
          { type: "is", kid: "awa", value: "pasteque" },
          { type: "not", kid: "moussa", value: "mangue" },
        ],
        solution: [["pasteque", "banane", "mangue"]],
        bravo: "deduce.bravo",
      },
      {
        kind: "deduce",
        id: "lg-deduce-n3-a-2",
        consigne: "deduce.consigne",
        kids: ["awa", "ibou", "fatou"],
        attrs: [{ attr: "fruit", values: ["mangue", "banane", "orange"] }],
        clues: [
          { type: "is", kid: "ibou", value: "orange" },
          { type: "not", kid: "awa", value: "banane" },
        ],
        solution: [["mangue", "orange", "banane"]],
        bravo: "deduce.bravo.2",
      },
      {
        kind: "deduce",
        id: "lg-deduce-n3-a-3",
        consigne: "deduce.consigne",
        kids: ["fatou", "ibou", "moussa"],
        attrs: [{ attr: "fruit", values: ["banane", "orange", "mangue"] }],
        clues: [
          { type: "not", kid: "moussa", value: "banane" },
          { type: "not", kid: "ibou", value: "banane" },
          { type: "not", kid: "ibou", value: "orange" },
        ],
        solution: [["banane", "mangue", "orange"]],
        bravo: "deduce.bravo.3",
      },
    ],
  },
  {
    level: 4,
    id: "lg-deduce-n4-a",
    title: "Ce qui n'est pas vrai",
    story: "deduce.story.n4",
    challenges: [
      {
        kind: "deduce",
        id: "lg-deduce-n4-a-1",
        consigne: "deduce.consigne",
        kids: ["awa", "ibou", "fatou"],
        attrs: [
          { attr: "fruit", values: ["mangue", "orange", "banane"] },
          { attr: "animal", values: ["poule", "chat", "mouton"] },
        ],
        clues: [
          { type: "is", kid: "fatou", value: "mouton" },
          { type: "is", kid: "fatou", value: "banane" },
          { type: "not", kid: "ibou", value: "mangue" },
          { type: "not", kid: "awa", value: "poule" },
        ],
        solution: [
          ["mangue", "orange", "banane"],
          ["chat", "poule", "mouton"],
        ],
        bravo: "deduce.bravo",
      },
      {
        kind: "deduce",
        id: "lg-deduce-n4-a-2",
        consigne: "deduce.consigne",
        kids: ["moussa", "fatou", "awa"],
        attrs: [
          { attr: "fruit", values: ["pasteque", "orange", "mangue"] },
          { attr: "animal", values: ["poule", "mouton", "chevre"] },
        ],
        clues: [
          { type: "is", kid: "awa", value: "chevre" },
          { type: "not", kid: "moussa", value: "orange" },
          { type: "not", kid: "fatou", value: "poule" },
          { type: "not", kid: "fatou", value: "orange" },
          { type: "not", kid: "fatou", value: "mangue" },
        ],
        solution: [
          ["mangue", "pasteque", "orange"],
          ["poule", "mouton", "chevre"],
        ],
        bravo: "deduce.bravo.2",
      },
      {
        kind: "deduce",
        id: "lg-deduce-n4-a-3",
        consigne: "deduce.consigne",
        kids: ["moussa", "ibou", "fatou"],
        attrs: [
          { attr: "fruit", values: ["pasteque", "banane", "orange"] },
          { attr: "animal", values: ["chat", "poule", "chevre"] },
        ],
        clues: [
          { type: "is", kid: "fatou", value: "chevre" },
          { type: "not", kid: "moussa", value: "banane" },
          { type: "not", kid: "fatou", value: "orange" },
          { type: "not", kid: "fatou", value: "banane" },
          { type: "not", kid: "ibou", value: "poule" },
        ],
        solution: [
          ["orange", "banane", "pasteque"],
          ["poule", "chat", "chevre"],
        ],
        bravo: "deduce.bravo.3",
      },
    ],
  },
  {
    level: 5,
    id: "lg-deduce-n5-a",
    title: "Le jour de fête",
    story: "deduce.story.n5",
    challenges: [
      {
        kind: "deduce",
        id: "lg-deduce-n5-a-1",
        consigne: "deduce.consigne",
        kids: ["fatou", "awa", "ibou"],
        attrs: [
          { attr: "fruit", values: ["pasteque", "orange", "mangue"] },
          { attr: "animal", values: ["poule", "chat", "chevre"] },
          { attr: "boubou", values: ["vert", "bleu", "jaune"] },
        ],
        clues: [
          { type: "is", kid: "awa", value: "chat" },
          { type: "is", kid: "awa", value: "mangue" },
          { type: "not", kid: "ibou", value: "orange" },
          { type: "left", kid: "ibou", value: "vert" },
          { type: "left", kid: "awa", value: "poule" },
          { type: "left", kid: "awa", value: "jaune" },
        ],
        solution: [
          ["orange", "mangue", "pasteque"],
          ["poule", "chat", "chevre"],
          ["jaune", "vert", "bleu"],
        ],
        bravo: "deduce.bravo",
      },
      {
        kind: "deduce",
        id: "lg-deduce-n5-a-2",
        consigne: "deduce.consigne",
        kids: ["moussa", "fatou", "awa"],
        attrs: [
          { attr: "fruit", values: ["mangue", "orange", "pasteque"] },
          { attr: "animal", values: ["chevre", "mouton", "chat"] },
          { attr: "boubou", values: ["jaune", "bleu", "vert"] },
        ],
        clues: [
          { type: "is", kid: "awa", value: "pasteque" },
          { type: "is", kid: "moussa", value: "chat" },
          { type: "not", kid: "fatou", value: "mouton" },
          { type: "left", kid: "awa", value: "jaune" },
          { type: "left", kid: "fatou", value: "vert" },
          { type: "left", kid: "fatou", value: "mangue" },
        ],
        solution: [
          ["mangue", "orange", "pasteque"],
          ["chat", "chevre", "mouton"],
          ["vert", "jaune", "bleu"],
        ],
        bravo: "deduce.bravo.2",
      },
      {
        kind: "deduce",
        id: "lg-deduce-n5-a-3",
        consigne: "deduce.consigne",
        kids: ["moussa", "fatou", "ibou"],
        attrs: [
          { attr: "fruit", values: ["orange", "banane", "pasteque"] },
          { attr: "animal", values: ["chat", "poule", "mouton"] },
          { attr: "boubou", values: ["bleu", "rouge", "vert"] },
        ],
        clues: [
          { type: "is", kid: "fatou", value: "pasteque" },
          { type: "is", kid: "moussa", value: "rouge" },
          { type: "not", kid: "fatou", value: "chat" },
          { type: "left", kid: "fatou", value: "poule" },
          { type: "left", kid: "ibou", value: "vert" },
          { type: "left", kid: "ibou", value: "banane" },
        ],
        solution: [
          ["banane", "pasteque", "orange"],
          ["poule", "mouton", "chat"],
          ["rouge", "vert", "bleu"],
        ],
        bravo: "deduce.bravo.3",
      },
    ],
  },
  {
    level: 6,
    id: "lg-deduce-n6-a",
    title: "Sous le baobab",
    story: "deduce.story.n6",
    challenges: [
      {
        kind: "deduce",
        id: "lg-deduce-n6-a-1",
        consigne: "deduce.consigne.cm2",
        kids: ["moussa", "awa", "fatou", "ibou"],
        attrs: [
          { attr: "fruit", values: ["orange", "mangue", "banane", "pasteque"] },
          { attr: "animal", values: ["poule", "chat", "chevre", "mouton"] },
        ],
        clues: [
          { type: "not", kid: "moussa", value: "mangue" },
          { type: "next", kid: "ibou", value: "poule" },
          { type: "next", kid: "awa", value: "chevre" },
          { type: "next", kid: "moussa", value: "orange" },
          { type: "next", kid: "fatou", value: "pasteque" },
          {
            type: "if",
            kid: "moussa",
            value: "banane",
            then: { kid: "ibou", value: "chat" },
          },
        ],
        solution: [
          ["banane", "orange", "mangue", "pasteque"],
          ["chevre", "mouton", "poule", "chat"],
        ],
        bravo: "deduce.bravo",
      },
      {
        kind: "deduce",
        id: "lg-deduce-n6-a-2",
        consigne: "deduce.consigne.cm2",
        kids: ["moussa", "ibou", "fatou", "awa"],
        attrs: [
          { attr: "fruit", values: ["mangue", "orange", "pasteque", "banane"] },
          { attr: "animal", values: ["mouton", "chevre", "chat", "poule"] },
        ],
        clues: [
          { type: "not", kid: "awa", value: "banane" },
          { type: "not", kid: "awa", value: "chevre" },
          { type: "next", kid: "ibou", value: "chat" },
          { type: "next", kid: "awa", value: "mangue" },
          { type: "next", kid: "ibou", value: "orange" },
          {
            type: "if",
            kid: "awa",
            value: "pasteque",
            then: { kid: "moussa", value: "mouton" },
          },
        ],
        solution: [
          ["orange", "banane", "mangue", "pasteque"],
          ["mouton", "chevre", "chat", "poule"],
        ],
        bravo: "deduce.bravo.2",
      },
      {
        kind: "deduce",
        id: "lg-deduce-n6-a-3",
        consigne: "deduce.consigne.cm2",
        kids: ["fatou", "moussa", "ibou", "awa"],
        attrs: [
          { attr: "fruit", values: ["banane", "mangue", "orange", "pasteque"] },
          { attr: "animal", values: ["poule", "mouton", "chevre", "chat"] },
        ],
        clues: [
          { type: "is", kid: "fatou", value: "mangue" },
          { type: "next", kid: "moussa", value: "poule" },
          { type: "next", kid: "ibou", value: "pasteque" },
          { type: "next", kid: "fatou", value: "orange" },
          {
            type: "if",
            kid: "ibou",
            value: "banane",
            then: { kid: "moussa", value: "mouton" },
          },
          {
            type: "if",
            kid: "moussa",
            value: "orange",
            then: { kid: "ibou", value: "chevre" },
          },
        ],
        solution: [
          ["mangue", "orange", "banane", "pasteque"],
          ["poule", "mouton", "chevre", "chat"],
        ],
        bravo: "deduce.bravo.3",
      },
    ],
  },
];
