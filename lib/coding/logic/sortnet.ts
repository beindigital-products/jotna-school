/**
 * « Le réseau de tri » : des cases de comparaison qui trient en parallèle
 * (CS Unplugged, « Sorting Networks »).
 *
 * Un dessin au sol : des couloirs verticaux, et des barres qui relient deux
 * couloirs. À chaque barre, les deux mangues se comparent : la plus petite part
 * à gauche, la plus grande à droite. Les barres d'une même étape travaillent en
 * même temps (elles ne partagent aucun couloir).
 *
 * Trois façons de jouer :
 * - `predict` (CE1) : prédire où arrive chaque mangue, puis lancer ;
 * - `run` (CE2) : placer les mangues au départ et lancer (tout sort rangé,
 *   quel que soit l'ordre), avec un but : plusieurs ordres, aucun échange, ou
 *   beaucoup d'échanges ;
 * - `fix` (CM) : une barre manque ; l'ajouter pour que la machine range
 *   toujours. La preuve : le principe des 0 et des 1 (une machine qui range
 *   toutes les entrées faites de 0 et de 1 range toutes les entrées).
 */

import type { PioConsigneKey } from "../consignes";
import { seeded } from "../generator";

/** Une barre de comparaison : deux couloirs, le plus petit à gauche (`a < b`). */
export type Comparator = readonly [number, number];
/** Un réseau : ses étapes, de haut en bas ; chaque étape a ses barres. */
export type Network = readonly (readonly Comparator[])[];

export type SortnetMode = "predict" | "run" | "fix";

/**
 * Le but d'un lancer en mode `run` :
 * - `runs` : lancer `count` fois, avec des ordres de départ tous différents ;
 * - `calm` : placer les mangues pour qu'aucune barre ne les échange ;
 * - `busy` : placer les mangues pour que les barres fassent au moins `atLeast` échanges.
 */
export type SortnetGoal = { kind: "runs"; count: number } | { kind: "calm" } | { kind: "busy"; atLeast: number };

export interface SortnetChallenge {
  kind: "sortnet";
  id: string;
  consigne: PioConsigneKey;
  mode: SortnetMode;
  /** Le nombre de couloirs (3 à 6). */
  lanes: number;
  /** Le réseau dessiné au sol (en mode `fix` : il lui manque une barre). */
  network: Network;
  /**
   * `predict` : la mangue de chaque couloir au départ ; `run` : les mangues du
   * panier, à placer ; `fix` : vide (on vérifie avec des 0 et des 1).
   */
  values: readonly number[];
  /** CE1 : des mangues de tailles différentes, sans nombre écrit. */
  sizes?: boolean;
  /** Mode `run` seulement. */
  goal?: SortnetGoal;
  /** Mode `fix` : une barre qui répare (pour l'aide), à l'étape `step`. */
  answer?: { step: number; pair: Comparator };
}

// ---------------------------------------------------------------------------
// Les réseaux qui rangent toujours (nombre de barres le plus petit connu)
// ---------------------------------------------------------------------------

export const SORTERS: Readonly<Record<number, Network>> = {
  2: [[[0, 1]]],
  3: [[[0, 1]], [[1, 2]], [[0, 1]]],
  4: [
    [
      [0, 1],
      [2, 3],
    ],
    [
      [0, 2],
      [1, 3],
    ],
    [[1, 2]],
  ],
  5: [
    [
      [0, 1],
      [3, 4],
    ],
    [[2, 4]],
    [
      [2, 3],
      [1, 4],
    ],
    [[0, 3]],
    [
      [0, 2],
      [1, 3],
    ],
    [[1, 2]],
  ],
  6: [
    [
      [1, 2],
      [4, 5],
    ],
    [
      [0, 2],
      [3, 5],
    ],
    [
      [0, 1],
      [3, 4],
      [2, 5],
    ],
    [
      [0, 3],
      [1, 4],
    ],
    [
      [2, 4],
      [1, 3],
    ],
    [[2, 3]],
  ],
};

// ---------------------------------------------------------------------------
// Faire couler les valeurs
// ---------------------------------------------------------------------------

/** Ce que fait une étape : les valeurs après, et pour chaque barre, si elle a échangé. */
export function applyStep(values: readonly number[], step: readonly Comparator[]): { values: number[]; swapped: boolean[] } {
  const out = [...values];
  const swapped = step.map(([a, b]) => {
    if (out[a] > out[b]) {
      [out[a], out[b]] = [out[b], out[a]];
      return true;
    }
    return false;
  });
  return { values: out, swapped };
}

export function applyNetwork(values: readonly number[], network: Network): number[] {
  return network.reduce<number[]>((current, step) => applyStep(current, step).values, [...values]);
}

/**
 * Le trajet de chaque mangue : `lanes[k][t]` est le couloir de la mangue `t`
 * (son couloir de départ) après `k` étapes ; `swaps[k]` dit, pour chaque barre
 * de l'étape `k`, si elle a échangé. À égalité, rien ne bouge.
 */
export function traceNetwork(values: readonly number[], network: Network): { lanes: number[][]; swaps: boolean[][] } {
  // `at[lane]` : la mangue (son rang de départ) dans ce couloir.
  let at = values.map((_, lane) => lane);
  const where = (current: number[]) => {
    const lanes = new Array<number>(current.length);
    current.forEach((token, lane) => (lanes[token] = lane));
    return lanes;
  };
  const lanes = [where(at)];
  const swaps: boolean[][] = [];
  for (const step of network) {
    const next = [...at];
    swaps.push(
      step.map(([a, b]) => {
        if (values[next[a]] > values[next[b]]) {
          [next[a], next[b]] = [next[b], next[a]];
          return true;
        }
        return false;
      }),
    );
    at = next;
    lanes.push(where(at));
  }
  return { lanes, swaps };
}

/** Le nombre de barres qui ont échangé deux mangues. */
export const countSwaps = (values: readonly number[], network: Network): number =>
  traceNetwork(values, network).swaps.reduce((sum, step) => sum + step.filter(Boolean).length, 0);

export const isSorted = (values: readonly number[]): boolean => values.every((value, rank) => rank === 0 || values[rank - 1] <= value);

/** Toutes les entrées faites de 0 et de 1, de 000… à 111…. */
export function binaryInputs(lanes: number): number[][] {
  return Array.from({ length: 2 ** lanes }, (_, code) => Array.from({ length: lanes }, (_, lane) => (code >> (lanes - 1 - lane)) & 1));
}

/** La première entrée de 0 et de 1 que la machine ne range pas, ou `null` si elle range tout. */
export function firstFailure(lanes: number, network: Network): number[] | null {
  return binaryInputs(lanes).find((input) => !isSorted(applyNetwork(input, network))) ?? null;
}

/** Le principe des 0 et des 1 : la machine range toujours si elle range toutes les entrées binaires. */
export const sortsAll = (lanes: number, network: Network): boolean => firstFailure(lanes, network) === null;

// ---------------------------------------------------------------------------
// Ajouter une barre (mode `fix`)
// ---------------------------------------------------------------------------

/** Peut-on poser une barre entre `a` et `b` à cette étape (deux couloirs libres, différents) ? */
export function canAdd(network: Network, lanes: number, step: number, a: number, b: number): boolean {
  if (a === b || step < 0 || step >= network.length) return false;
  if (Math.min(a, b) < 0 || Math.max(a, b) >= lanes) return false;
  return network[step].every(([x, y]) => x !== a && x !== b && y !== a && y !== b);
}

export function addComparator(network: Network, step: number, a: number, b: number): Network {
  const pair: Comparator = [Math.min(a, b), Math.max(a, b)];
  return network.map((layer, rank) => (rank === step ? [...layer, pair] : layer));
}

/** Toutes les barres qui, posées seules, font ranger la machine. */
export function fixes(network: Network, lanes: number): { step: number; pair: Comparator }[] {
  const found: { step: number; pair: Comparator }[] = [];
  network.forEach((_, step) => {
    for (let a = 0; a < lanes; a++) {
      for (let b = a + 1; b < lanes; b++) {
        if (canAdd(network, lanes, step, a, b) && sortsAll(lanes, addComparator(network, step, a, b))) found.push({ step, pair: [a, b] });
      }
    }
  });
  return found;
}

// ---------------------------------------------------------------------------
// Les vérifications
// ---------------------------------------------------------------------------

/**
 * Mode `predict` : `guess[lane]` est le couloir de départ de la mangue que
 * l'enfant voit arriver dans ce couloir. Juste si chaque couloir a la bonne
 * valeur (deux mangues égales s'échangent sans dommage).
 */
export function predictOk(challenge: SortnetChallenge, guess: readonly number[]): boolean {
  const out = applyNetwork(challenge.values, challenge.network);
  return guess.length === challenge.lanes && guess.every((start, lane) => challenge.values[start] === out[lane]);
}

/** Mode `predict` : les couloirs dont la prédiction ne colle pas. */
export function predictMisses(challenge: SortnetChallenge, guess: readonly number[]): number[] {
  const out = applyNetwork(challenge.values, challenge.network);
  return out.flatMap((value, lane) => (guess[lane] === undefined || challenge.values[guess[lane]] !== value ? [lane] : []));
}

/** Le plus d'échanges possible, sur tous les ordres de départ (6 couloirs : 720 ordres). */
export function maxSwaps(values: readonly number[], network: Network): number {
  let best = 0;
  const walk = (left: number[], built: number[]) => {
    if (left.length === 0) {
      best = Math.max(best, countSwaps(built, network));
      return;
    }
    left.forEach((value, rank) => walk([...left.slice(0, rank), ...left.slice(rank + 1)], [...built, value]));
  };
  walk([...values], []);
  return best;
}

/**
 * Mode `run` : le verdict d'un lancer. `start` est l'ordre de départ, `seen`
 * les ordres déjà lancés avec succès (but `runs`).
 * - `won` : le but est atteint ;
 * - `progress` : un lancer de plus compte (but `runs`, pas encore assez) ;
 * - `seen` : cet ordre a déjà été lancé ;
 * - `short` : le but n'est pas atteint (trop ou pas assez d'échanges).
 */
export function judgeRun(
  challenge: SortnetChallenge,
  start: readonly number[],
  seen: readonly string[],
): { verdict: "won" | "progress" | "seen" | "short"; swaps: number } {
  const swaps = countSwaps(start, challenge.network);
  const goal = challenge.goal ?? { kind: "runs", count: 1 };
  if (goal.kind === "calm") return { verdict: swaps === 0 ? "won" : "short", swaps };
  if (goal.kind === "busy") return { verdict: swaps >= goal.atLeast ? "won" : "short", swaps };
  const key = start.join(",");
  if (seen.includes(key)) return { verdict: "seen", swaps };
  return { verdict: seen.length + 1 >= goal.count ? "won" : "progress", swaps };
}

/** Un ordre de départ qui atteint le but (pour l'aide et les tests). */
export function runSolution(challenge: SortnetChallenge): number[] {
  const sorted = [...challenge.values].sort((x, y) => x - y);
  const goal = challenge.goal ?? { kind: "runs", count: 1 };
  if (goal.kind === "calm") return sorted;
  if (goal.kind === "runs") return [...challenge.values];
  let best = sorted;
  let most = -1;
  const walk = (left: number[], built: number[]) => {
    if (most >= goal.atLeast) return;
    if (left.length === 0) {
      const swaps = countSwaps(built, challenge.network);
      if (swaps > most) {
        most = swaps;
        best = built;
      }
      return;
    }
    // Les grandes d'abord : on trouve vite un ordre très agité.
    const order = left.map((value, rank) => ({ value, rank })).sort((x, y) => y.value - x.value);
    order.forEach(({ rank }) => walk([...left.slice(0, rank), ...left.slice(rank + 1)], [...built, left[rank]]));
  };
  walk([...challenge.values], []);
  return best;
}

// ---------------------------------------------------------------------------
// Le générateur
// ---------------------------------------------------------------------------

const distinctValues = (rng: ReturnType<typeof seeded>, count: number, max = 9): number[] =>
  rng.shuffle(Array.from({ length: max }, (_, k) => k + 1)).slice(0, count);

/** Enlève une barre (ses étapes restent, même vides). */
function withoutComparator(network: Network, step: number, rank: number): Network {
  return network.map((layer, s) => (s === step ? layer.filter((_, r) => r !== rank) : layer));
}

/**
 * Un défi déterministe.
 * - palier 0 : prédire, 3 couloirs, la machine complète, des mangues de tailles (CE1) ;
 * - palier 1 : prédire, 3 ou 4 couloirs, une machine INCOMPLÈTE (il faut suivre chaque barre) ;
 * - palier 2 : lancer, 6 couloirs, un but (plusieurs ordres, aucun échange, beaucoup d'échanges) ;
 * - palier 3 : réparer, 4 ou 5 couloirs, une barre manque.
 */
export function generateSortnet(seed: string, tier: number): SortnetChallenge {
  const rng = seeded(`sortnet:${seed}:${tier}`);
  const base = { kind: "sortnet" as const, id: `sortnet-${seed}-${tier}` };
  if (tier <= 0) {
    let values = rng.shuffle([1, 2, 3]);
    if (isSorted(values)) values = [3, 1, 2];
    return { ...base, consigne: "sortnet.predict", mode: "predict", lanes: 3, network: SORTERS[3], values, sizes: true };
  }
  if (tier === 1) {
    const lanes = rng.pick([3, 4]);
    const full = SORTERS[lanes];
    // Garder une partie des barres, assez pour que suivre compte.
    const all = full.flatMap((layer, step) => layer.map((pair, rank) => ({ step, rank, pair })));
    for (;;) {
      const keep = new Set(rng.shuffle(all).slice(0, rng.int(2, all.length - 1)).map(({ step, rank }) => `${step}:${rank}`));
      const network = full.map((layer, step) => layer.filter((_, rank) => keep.has(`${step}:${rank}`))).filter((layer) => layer.length > 0);
      const values = distinctValues(rng, lanes);
      if (countSwaps(values, network) >= 2) {
        return { ...base, consigne: "sortnet.predict.partial", mode: "predict", lanes, network, values };
      }
    }
  }
  if (tier === 2) {
    const values = distinctValues(rng, 6);
    const network = SORTERS[6];
    const goal = rng.pick<SortnetGoal["kind"]>(["runs", "calm", "busy"]);
    if (goal === "runs") return { ...base, consigne: "sortnet.run.runs", mode: "run", lanes: 6, network, values, goal: { kind: "runs", count: 2 } };
    if (goal === "calm") return { ...base, consigne: "sortnet.run.calm", mode: "run", lanes: 6, network, values, goal: { kind: "calm" } };
    const reversed = [...values].sort((x, y) => y - x);
    return { ...base, consigne: "sortnet.run.busy", mode: "run", lanes: 6, network, values, goal: { kind: "busy", atLeast: countSwaps(reversed, network) } };
  }
  const lanes = rng.pick([4, 5]);
  const full = SORTERS[lanes];
  const step = rng.int(0, full.length - 1);
  const rank = rng.int(0, full[step].length - 1);
  const network = withoutComparator(full, step, rank);
  return { ...base, consigne: "sortnet.fix", mode: "fix", lanes, network, values: [], answer: { step, pair: full[step][rank] } };
}
