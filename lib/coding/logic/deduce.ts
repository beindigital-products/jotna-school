/**
 * « Qui est qui ? » : une grille de déduction en images.
 *
 * Les enfants du camp (Awa, Moussa, Fatou, Ibou) sont assis en ligne, de gauche
 * à droite. Chacun a un fruit, un animal et un boubou, tous différents. Les
 * indices de Pio (« Awa ne mange pas la mangue », « L'enfant qui garde le chat
 * est assis à côté d'Ibou », « Si Awa mange la mangue, alors Ibou garde la
 * poule ») suffisent pour tout retrouver, et une seule réponse est possible.
 *
 * C'est l'énigme d'Einstein à hauteur d'enfant (Bebras, « logic grid ») : on
 * coche ✓ ce qui est sûr, ✗ ce qui est impossible, et ce qui reste se déduit.
 *
 * Tout ici est pur : le jeu (`components/coding/logic/deduce-game.tsx`) ne
 * fait que dessiner et demander le verdict.
 */

import type { PioConsigneKey } from "../consignes";
import { seeded } from "../generator";

// ---------------------------------------------------------------------------
// Les enfants, les choses, les couleurs
// ---------------------------------------------------------------------------

export type DeduceKid = "awa" | "moussa" | "fatou" | "ibou";
export type DeduceAttr = "fruit" | "animal" | "boubou";
export type DeduceFruit = "mangue" | "banane" | "orange" | "pasteque";
export type DeduceAnimal = "chevre" | "poule" | "chat" | "mouton";
export type DeduceColor = "bleu" | "rouge" | "jaune" | "vert";
export type DeduceValue = DeduceFruit | DeduceAnimal | DeduceColor;

export const DEDUCE_KIDS: readonly DeduceKid[] = ["awa", "moussa", "fatou", "ibou"];

/** Le prénom écrit (un nom propre : pas une chose du catalogue). */
export const KID_NAME: Record<DeduceKid, string> = { awa: "Awa", moussa: "Moussa", fatou: "Fatou", ibou: "Ibou" };
/** « d'Awa », « de Moussa » : le prénom après « à côté ». */
const KID_OF: Record<DeduceKid, string> = { awa: "d'Awa", moussa: "de Moussa", fatou: "de Fatou", ibou: "d'Ibou" };

export const ATTR_VALUES: Record<DeduceAttr, readonly DeduceValue[]> = {
  fruit: ["mangue", "banane", "orange", "pasteque"],
  animal: ["chevre", "poule", "chat", "mouton"],
  boubou: ["bleu", "rouge", "jaune", "vert"],
};

export const VALUE_ATTR: Record<DeduceValue, DeduceAttr> = {
  mangue: "fruit",
  banane: "fruit",
  orange: "fruit",
  pasteque: "fruit",
  chevre: "animal",
  poule: "animal",
  chat: "animal",
  mouton: "animal",
  bleu: "boubou",
  rouge: "boubou",
  jaune: "boubou",
  vert: "boubou",
};

/** Le nom écrit sous l'image : un mot du catalogue, avec son article. */
export const VALUE_NAME: Record<DeduceValue, string> = {
  mangue: "la mangue",
  banane: "la banane",
  orange: "l'orange",
  pasteque: "la pastèque",
  chevre: "la chèvre",
  poule: "la poule",
  chat: "le chat",
  mouton: "le mouton",
  bleu: "bleu",
  rouge: "rouge",
  jaune: "jaune",
  vert: "vert",
};

/** L'image du catalogue (`public/objets/`), ou la couleur du boubou. */
export const valueImage = (value: DeduceValue): string | null =>
  VALUE_ATTR[value] === "boubou" ? null : `/objets/${value}.webp`;

export const BOUBOU_COLOR: Record<DeduceColor, string> = {
  bleu: "#2563eb",
  rouge: "#dc2626",
  jaune: "#facc15",
  vert: "#16a34a",
};

const VERB: Record<DeduceAttr, { yes: string; no: string }> = {
  fruit: { yes: "mange", no: "ne mange pas" },
  animal: { yes: "garde", no: "ne garde pas" },
  boubou: { yes: "porte", no: "ne porte pas" },
};
const thing = (value: DeduceValue) => (VALUE_ATTR[value] === "boubou" ? `le boubou ${value}` : VALUE_NAME[value]);

// ---------------------------------------------------------------------------
// Les indices
// ---------------------------------------------------------------------------

/**
 * Un indice. `kid` est toujours un enfant de la ligne ; `value` une chose.
 * - `is` : l'enfant a cette chose ; `not` : il ne l'a pas ;
 * - `left` : l'enfant qui a la chose est assis quelque part à gauche de `kid` ;
 * - `next` : l'enfant qui a la chose est assis juste à côté de `kid` ;
 * - `if` : si `kid` a `value`, alors `then.kid` a `then.value`.
 */
export type DeduceClue =
  | { type: "is"; kid: DeduceKid; value: DeduceValue }
  | { type: "not"; kid: DeduceKid; value: DeduceValue }
  | { type: "left"; kid: DeduceKid; value: DeduceValue }
  | { type: "next"; kid: DeduceKid; value: DeduceValue }
  | { type: "if"; kid: DeduceKid; value: DeduceValue; then: { kid: DeduceKid; value: DeduceValue } };

export type DeduceClueType = DeduceClue["type"];

export interface DeduceChallenge {
  kind: "deduce";
  id: string;
  consigne: PioConsigneKey;
  /** Les enfants, assis de gauche à droite. */
  kids: readonly DeduceKid[];
  /** Pour chaque sorte de chose, les choses en jeu (autant que d'enfants). */
  attrs: readonly { attr: DeduceAttr; values: readonly DeduceValue[] }[];
  clues: readonly DeduceClue[];
  /** La réponse : `solution[a][k]` est la chose de sorte `a` de l'enfant `k`. */
  solution: readonly (readonly DeduceValue[])[];
  /** Ce que Pio dit à la victoire. */
  bravo: PioConsigneKey;
}

/** La clé de voix propre à un indice (elle n'existe que pour les indices du contenu figé). */
export function clueKey(clue: DeduceClue): string {
  switch (clue.type) {
    case "is":
      return `deduce.c.${clue.kid}.${clue.value}`;
    case "not":
      return `deduce.c.${clue.kid}.pas.${clue.value}`;
    case "left":
      return `deduce.c.gauche.${clue.kid}.${clue.value}`;
    case "next":
      return `deduce.c.cote.${clue.kid}.${clue.value}`;
    case "if":
      return `deduce.c.si.${clue.kid}.${clue.value}.${clue.then.kid}.${clue.then.value}`;
  }
}

/** La clé générique d'un type d'indice : ce que Pio dit d'un indice tiré au hasard. */
export const genericClueKey = (clue: DeduceClue): string => `deduce.indice.${clue.type}`;

/** La phrase d'un indice, en français. */
export function clueText(clue: DeduceClue): string {
  const name = KID_NAME[clue.kid];
  const verb = VERB[VALUE_ATTR[clue.value]];
  switch (clue.type) {
    case "is":
      return `${name} ${verb.yes} ${thing(clue.value)}.`;
    case "not":
      return `${name} ${verb.no} ${thing(clue.value)}.`;
    case "left":
      return `L'enfant qui ${verb.yes} ${thing(clue.value)} est assis à gauche ${KID_OF[clue.kid]}.`;
    case "next":
      return `L'enfant qui ${verb.yes} ${thing(clue.value)} est assis à côté ${KID_OF[clue.kid]}.`;
    case "if": {
      const then = VERB[VALUE_ATTR[clue.then.value]];
      return `Si ${name} ${verb.yes} ${thing(clue.value)}, alors ${KID_NAME[clue.then.kid]} ${then.yes} ${thing(clue.then.value)}.`;
    }
  }
}

// ---------------------------------------------------------------------------
// Vérifier, résoudre
// ---------------------------------------------------------------------------

/** Une répartition : `world[a][k]` = la chose de sorte `a` de l'enfant `k`. */
export type DeduceWorld = readonly (readonly DeduceValue[])[];

/** La place (de gauche à droite) de l'enfant qui a cette chose, ou -1. */
export function holder(challenge: Pick<DeduceChallenge, "attrs">, world: DeduceWorld, value: DeduceValue): number {
  const a = challenge.attrs.findIndex((entry) => entry.attr === VALUE_ATTR[value]);
  return a < 0 ? -1 : world[a].indexOf(value);
}

/** L'indice est-il vrai dans cette répartition ? */
export function clueHolds(challenge: Pick<DeduceChallenge, "attrs" | "kids">, world: DeduceWorld, clue: DeduceClue): boolean {
  const at = challenge.kids.indexOf(clue.kid);
  const h = holder(challenge, world, clue.value);
  switch (clue.type) {
    case "is":
      return h === at;
    case "not":
      return h !== at;
    case "left":
      return h >= 0 && h < at;
    case "next":
      return Math.abs(h - at) === 1;
    case "if":
      return h !== at || holder(challenge, world, clue.then.value) === challenge.kids.indexOf(clue.then.kid);
  }
}

function permutations<T>(items: readonly T[]): T[][] {
  if (items.length <= 1) return [[...items]];
  const out: T[][] = [];
  items.forEach((item, i) => {
    for (const rest of permutations([...items.slice(0, i), ...items.slice(i + 1)])) out.push([item, ...rest]);
  });
  return out;
}

/** Toutes les répartitions possibles (au plus 4!³ = 13 824). */
export function allWorlds(challenge: Pick<DeduceChallenge, "attrs">): DeduceWorld[] {
  let worlds: DeduceValue[][][] = [[]];
  for (const { values } of challenge.attrs) {
    const perms = permutations(values);
    worlds = worlds.flatMap((world) => perms.map((perm) => [...world, perm]));
  }
  return worlds;
}

/** Les répartitions où tous les indices sont vrais (`limit` pour s'arrêter tôt). */
export function solveDeduce(
  challenge: Pick<DeduceChallenge, "attrs" | "kids" | "clues">,
  limit = Infinity,
  worlds: readonly DeduceWorld[] = allWorlds(challenge),
): DeduceWorld[] {
  const out: DeduceWorld[] = [];
  for (const world of worlds) {
    if (challenge.clues.every((clue) => clueHolds(challenge, world, clue))) {
      out.push(world);
      if (out.length >= limit) break;
    }
  }
  return out;
}

/** La grille de l'enfant : une case = « attr:enfant:chose », cochée oui ou non. */
export type DeduceMark = "yes" | "no";
export const cellKey = (a: number, k: number, value: DeduceValue) => `${a}:${k}:${value}`;

export interface DeduceVerdict {
  /** Chaque enfant a sa bonne chose cochée oui, pour chaque sorte. */
  complete: boolean;
  /** Les cases cochées à tort (oui où c'est non, non où c'est oui). */
  wrong: string[];
  won: boolean;
}

export function checkDeduce(challenge: DeduceChallenge, marks: Readonly<Record<string, DeduceMark>>): DeduceVerdict {
  const wrong: string[] = [];
  let complete = true;
  challenge.attrs.forEach(({ values }, a) => {
    challenge.kids.forEach((_, k) => {
      for (const value of values) {
        const key = cellKey(a, k, value);
        const truth = challenge.solution[a][k] === value;
        const mark = marks[key];
        if (truth && mark !== "yes") complete = false;
        if ((mark === "yes" && !truth) || (mark === "no" && truth)) wrong.push(key);
      }
    });
  });
  return { complete, wrong, won: complete && wrong.length === 0 };
}

// ---------------------------------------------------------------------------
// Le générateur
// ---------------------------------------------------------------------------

interface TierSpec {
  kids: number;
  attrs: readonly DeduceAttr[];
  /** Les types permis, et leur poids (plus lourd = tiré plus tôt). */
  weights: Partial<Record<DeduceClueType, number>>;
  /** Les types qui doivent apparaître au moins une fois. */
  must: readonly DeduceClueType[];
  /** Le nombre d'indices visé au plus. */
  max: number;
  /** Au plus tant d'indices de ce type (au-delà, l'essai est moins bien noté). */
  cap?: Partial<Record<DeduceClueType, number>>;
  consigne: PioConsigneKey;
}

/** Un palier par classe : 0 = CI … 5 = CM2. */
export const DEDUCE_TIERS: readonly TierSpec[] = [
  { kids: 2, attrs: ["fruit"], weights: { is: 1 }, must: [], max: 1, consigne: "deduce.consigne.ci" },
  { kids: 2, attrs: ["fruit", "animal"], weights: { is: 1 }, must: [], max: 2, consigne: "deduce.consigne.ci" },
  { kids: 3, attrs: ["fruit"], weights: { is: 1, not: 1 }, must: [], max: 3, consigne: "deduce.consigne" },
  { kids: 3, attrs: ["fruit", "animal"], weights: { is: 1, not: 3 }, must: ["not"], max: 5, consigne: "deduce.consigne" },
  { kids: 3, attrs: ["fruit", "animal", "boubou"], weights: { is: 1, not: 3, left: 3 }, must: ["not", "left"], max: 7, consigne: "deduce.consigne" },
  { kids: 4, attrs: ["fruit", "animal"], weights: { is: 0.4, not: 2, next: 3, if: 1.5 }, must: ["next", "if"], max: 7, cap: { if: 2 }, consigne: "deduce.consigne.cm2" },
];

const TYPE_ORDER: readonly DeduceClueType[] = ["is", "not", "left", "next", "if"];

/** Tous les indices vrais d'une répartition, des types permis. */
function trueClues(challenge: Pick<DeduceChallenge, "attrs" | "kids">, world: DeduceWorld, types: ReadonlySet<DeduceClueType>): DeduceClue[] {
  const out: DeduceClue[] = [];
  const { kids, attrs } = challenge;
  attrs.forEach(({ values }, a) => {
    for (const value of values) {
      const h = world[a].indexOf(value);
      kids.forEach((kid, k) => {
        if (types.has("is") && h === k) out.push({ type: "is", kid, value });
        if (types.has("not") && h !== k) out.push({ type: "not", kid, value });
        if (types.has("left") && h < k) out.push({ type: "left", kid, value });
        if (types.has("next") && Math.abs(h - k) === 1) out.push({ type: "next", kid, value });
        if (types.has("if") && h === k) {
          // Si … alors … : les deux moitiés vraies, sur deux enfants différents.
          attrs.forEach((_, b) => {
            if (b === a && attrs.length > 1) return;
            kids.forEach((kid2, k2) => {
              if (k2 === k) return;
              out.push({ type: "if", kid, value, then: { kid: kid2, value: world[b][k2] } });
            });
          });
        }
      });
    }
  });
  return out;
}

/**
 * Un puzzle neuf, toujours le même pour la même graine. On cache une
 * répartition, on tire des indices vrais jusqu'à ce qu'une seule répartition
 * reste, puis on retire ceux qui ne servent plus. Plusieurs essais : on garde
 * le plus court qui a les types voulus.
 */
export function generateDeduce(seed: string, tier: number): DeduceChallenge {
  const t = Math.max(0, Math.min(DEDUCE_TIERS.length - 1, Math.floor(tier)));
  const spec = DEDUCE_TIERS[t];
  const rng = seeded(`deduce:${seed}:${t}`);
  const types = new Set(Object.keys(spec.weights) as DeduceClueType[]);

  let best: DeduceChallenge | null = null;
  let bestScore = Infinity;
  for (let attempt = 0; attempt < 40; attempt++) {
    const kids = rng.shuffle(DEDUCE_KIDS).slice(0, spec.kids);
    const attrs = spec.attrs.map((attr) => ({ attr, values: rng.shuffle(ATTR_VALUES[attr]).slice(0, spec.kids) }));
    const solution = attrs.map(({ values }) => rng.shuffle(values));
    const base = { kids, attrs };
    const worlds = allWorlds(base);

    // Un tirage pondéré sans remise (Efraimidis–Spirakis) : clé = u^(1/poids).
    const pool = trueClues(base, solution, types)
      .map((clue) => ({ clue, key: rng.next() ** (1 / (spec.weights[clue.type] ?? 1)) }))
      .sort((x, y) => y.key - x.key)
      .map((entry) => entry.clue);

    const chosen: DeduceClue[] = [];
    let alive = worlds;
    for (const clue of pool) {
      if (alive.length <= 1) break;
      const next = alive.filter((world) => clueHolds(base, world, clue));
      if (next.length === alive.length) continue; // n'apprend rien de neuf
      chosen.push(clue);
      alive = next;
    }
    if (alive.length !== 1) continue;

    // Retirer ce qui ne sert plus, du dernier au premier.
    let clues = chosen;
    for (let i = clues.length - 1; i >= 0; i--) {
      const without = clues.filter((_, j) => j !== i);
      if (solveDeduce({ ...base, clues: without }, 2, worlds).length === 1) clues = without;
    }
    clues = [...clues].sort((x, y) => TYPE_ORDER.indexOf(x.type) - TYPE_ORDER.indexOf(y.type));

    const missing =
      spec.must.filter((type) => !clues.some((clue) => clue.type === type)).length +
      Object.entries(spec.cap ?? {}).reduce((sum, [type, most]) => sum + Math.max(0, clues.filter((clue) => clue.type === type).length - (most ?? 0)), 0);
    const score = missing * 100 + Math.max(0, clues.length - spec.max) * 10 + clues.length;
    if (score < bestScore) {
      bestScore = score;
      best = {
        kind: "deduce",
        id: `gen-deduce-${t}-${seed}`,
        consigne: spec.consigne,
        kids,
        attrs,
        clues,
        solution,
        bravo: "deduce.bravo",
      };
    }
    if (missing === 0 && clues.length <= spec.max) break;
  }
  if (!best) throw new Error(`deduce: aucun puzzle pour ${seed}/${t}`);
  return best;
}

/** Les cases que l'aide peut montrer : la prochaine bonne case « oui » pas encore cochée. */
export function nextYesCell(challenge: DeduceChallenge, marks: Readonly<Record<string, DeduceMark>>): string | null {
  // D'abord ce qu'un indice « est » dit tout droit.
  for (const clue of challenge.clues) {
    if (clue.type !== "is") continue;
    const a = challenge.attrs.findIndex((entry) => entry.attr === VALUE_ATTR[clue.value]);
    const key = cellKey(a, challenge.kids.indexOf(clue.kid), clue.value);
    if (marks[key] !== "yes") return key;
  }
  for (let a = 0; a < challenge.attrs.length; a++) {
    for (let k = 0; k < challenge.kids.length; k++) {
      const key = cellKey(a, k, challenge.solution[a][k]);
      if (marks[key] !== "yes") return key;
    }
  }
  return null;
}
