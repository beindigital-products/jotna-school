/**
 * « Prépare l'attaya » : des tâches qui dépendent les unes des autres
 * (tri topologique, Bebras « Party Guests »).
 *
 * Des tâches en images, reliées par des flèches « doit venir avant ».
 * L'enfant les pose sur une frise. TOUTES les frises qui respectent les
 * flèches gagnent (il y en a souvent plusieurs).
 *
 * Au CM, deux aides travaillent en même temps : deux couloirs, un tour par
 * colonne ; une tâche peut prendre deux tours. Il faut finir en un nombre de
 * tours minimal (ordonnancement à deux machines) ; tout plan qui finit au
 * drapeau ou avant gagne.
 */

import type { PioConsigneKey } from "../consignes";
import { seeded } from "../generator";

export interface PlanTask {
  id: string;
  /** Le nom écrit sous l'image : un mot du catalogue avec son article (« le seau »). */
  name: string;
  /** L'image du catalogue (`/objets/<image>.webp`). */
  image?: string;
  /** Hors CI seulement : un émoji quand la chose n'est pas au catalogue. */
  emoji?: string;
  /** Ce que Pio dit quand on touche la tâche (« Prendre le seau. »). */
  voice: PioConsigneKey;
  /** Mode `duo` : le nombre de tours (1 ou 2). */
  turns?: number;
}

/** Une flèche : la première tâche doit venir avant la seconde. */
export type PlanEdge = readonly [string, string];

export type PlanMode = "order" | "duo";

export interface PlanChallenge {
  kind: "plan";
  id: string;
  consigne: PioConsigneKey;
  mode: PlanMode;
  tasks: readonly PlanTask[];
  edges: readonly PlanEdge[];
  /** Mode `duo` : le plus petit nombre de tours à deux aides (le drapeau). */
  best?: number;
  /** Mode `duo` : le nombre de colonnes de la frise (`duoColumns(best)`). */
  columns?: number;
}

// ---------------------------------------------------------------------------
// Les ordres
// ---------------------------------------------------------------------------

const turnsOf = (task: PlanTask) => task.turns ?? 1;

/** Les flèches que cet ordre ne respecte pas (une tâche absente n'en casse aucune). */
export function brokenEdges(order: readonly string[], edges: readonly PlanEdge[]): PlanEdge[] {
  const rank = new Map(order.map((id, k) => [id, k]));
  return edges.filter(([a, b]) => rank.has(a) && rank.has(b) && rank.get(a)! > rank.get(b)!);
}

/** Juste : chaque tâche une fois, et toutes les flèches respectées. */
export function orderOk(challenge: PlanChallenge, order: readonly string[]): boolean {
  const ids = challenge.tasks.map((task) => task.id);
  return order.length === ids.length && new Set(order).size === ids.length && ids.every((id) => order.includes(id)) && brokenEdges(order, challenge.edges).length === 0;
}

/** Un ordre juste (le premier possible, dans l'ordre des tâches), ou `null` s'il y a un cycle. */
export function topoOrder(tasks: readonly PlanTask[], edges: readonly PlanEdge[]): string[] | null {
  const order: string[] = [];
  const left = tasks.map((task) => task.id);
  while (left.length > 0) {
    const next = left.find((id) => edges.every(([a, b]) => b !== id || order.includes(a)));
    if (next === undefined) return null;
    order.push(next);
    left.splice(left.indexOf(next), 1);
  }
  return order;
}

/** Le nombre d'ordres justes (sur les sous-ensembles déjà faits ; 8 tâches au plus). */
export function countOrders(tasks: readonly PlanTask[], edges: readonly PlanEdge[]): number {
  const ids = tasks.map((task) => task.id);
  const need = ids.map((id) => edges.filter(([, b]) => b === id).reduce((mask, [a]) => mask | (1 << ids.indexOf(a)), 0));
  const ways = new Array<number>(1 << ids.length).fill(0);
  ways[0] = 1;
  for (let mask = 0; mask < ways.length; mask++) {
    if (ways[mask] === 0) continue;
    ids.forEach((_, k) => {
      if (!(mask & (1 << k)) && (need[k] & mask) === need[k]) ways[mask | (1 << k)] += ways[mask];
    });
  }
  return ways[ways.length - 1];
}

/** Les flèches sans les raccourcis (a→c quand a→b→c existe déjà). */
export function reduceEdges(edges: readonly PlanEdge[]): PlanEdge[] {
  const reaches = (from: string, to: string, skip: PlanEdge): boolean => {
    const seen = new Set<string>();
    const stack = [from];
    while (stack.length > 0) {
      const at = stack.pop()!;
      for (const edge of edges) {
        if (edge === skip || edge[0] !== at || seen.has(edge[1])) continue;
        if (edge[1] === to) return true;
        seen.add(edge[1]);
        stack.push(edge[1]);
      }
    }
    return false;
  };
  return edges.filter((edge) => !reaches(edge[0], edge[1], edge));
}

/** Toutes les tâches tiennent ensemble par des flèches (un seul morceau). */
export function connected(tasks: readonly PlanTask[], edges: readonly PlanEdge[]): boolean {
  if (tasks.length === 0) return true;
  const seen = new Set([tasks[0].id]);
  let grew = true;
  while (grew) {
    grew = false;
    for (const [a, b] of edges) {
      if (seen.has(a) !== seen.has(b)) {
        seen.add(a);
        seen.add(b);
        grew = true;
      }
    }
  }
  return tasks.every((task) => seen.has(task.id));
}

// ---------------------------------------------------------------------------
// Deux aides en même temps
// ---------------------------------------------------------------------------

/** Où commence chaque tâche : son couloir (0 ou 1) et sa colonne (base 0). */
export type PlanPlacement = Readonly<Record<string, { lane: number; start: number }>>;

/** Les tâches qui occupent chaque case : `cells[lane][column]`. */
export function occupancy(challenge: PlanChallenge, placement: PlanPlacement, columns: number): (string | null)[][] {
  const cells: (string | null)[][] = [new Array(columns).fill(null), new Array(columns).fill(null)];
  for (const task of challenge.tasks) {
    const at = placement[task.id];
    if (!at) continue;
    for (let k = 0; k < turnsOf(task); k++) if (at.start + k < columns) cells[at.lane][at.start + k] = task.id;
  }
  return cells;
}

/**
 * Le verdict d'un plan à deux aides : les tâches pas encore posées, les flèches
 * cassées (une tâche commence avant la fin d'une tâche qui doit venir avant),
 * deux tâches sur la même case, et le tour où tout est fini.
 */
export function judgeSchedule(
  challenge: PlanChallenge,
  placement: PlanPlacement,
): { missing: string[]; broken: PlanEdge[]; overlap: boolean; makespan: number } {
  const byId = new Map(challenge.tasks.map((task) => [task.id, task]));
  const missing = challenge.tasks.filter((task) => !placement[task.id]).map((task) => task.id);
  const end = (id: string) => placement[id].start + turnsOf(byId.get(id)!);
  const broken = challenge.edges.filter(([a, b]) => placement[a] && placement[b] && placement[b].start < end(a));
  const taken = new Set<string>();
  let overlap = false;
  for (const task of challenge.tasks) {
    const at = placement[task.id];
    if (!at) continue;
    for (let k = 0; k < turnsOf(task); k++) {
      const key = `${at.lane}:${at.start + k}`;
      if (taken.has(key)) overlap = true;
      taken.add(key);
    }
  }
  const makespan = Math.max(0, ...challenge.tasks.filter((task) => placement[task.id]).map((task) => end(task.id)));
  return { missing, broken, overlap, makespan };
}

export function scheduleOk(challenge: PlanChallenge, placement: PlanPlacement): boolean {
  const verdict = judgeSchedule(challenge, placement);
  return verdict.missing.length === 0 && verdict.broken.length === 0 && !verdict.overlap && verdict.makespan <= (challenge.best ?? Infinity);
}

/**
 * Le plan le plus court à deux aides : une recherche en largeur, tour par
 * tour, sur (tâches finies, ce que fait chaque aide). Exacte pour 8 tâches.
 */
export function bestSchedule(tasks: readonly PlanTask[], edges: readonly PlanEdge[]): { turns: number; placement: Record<string, { lane: number; start: number }> } {
  const ids = tasks.map((task) => task.id);
  const all = (1 << ids.length) - 1;
  const preds = ids.map((id) => edges.filter(([, b]) => b === id).reduce((mask, [a]) => mask | (1 << ids.indexOf(a)), 0));
  type Lane = { task: number; left: number } | null;
  type State = { done: number; lanes: [Lane, Lane]; placement: Record<string, { lane: number; start: number }> };
  const keyOf = (state: State) => {
    const lanes = state.lanes.map((lane) => (lane ? `${lane.task}.${lane.left}` : "-")).sort();
    return `${state.done}|${lanes.join(",")}`;
  };
  let frontier: State[] = [{ done: 0, lanes: [null, null], placement: {} }];
  const seen = new Set<string>([keyOf(frontier[0])]);
  for (let time = 0; time <= tasks.reduce((sum, task) => sum + turnsOf(task), 0); time++) {
    const next: State[] = [];
    for (const state of frontier) {
      if (state.done === all && state.lanes.every((lane) => lane === null)) return { turns: time, placement: state.placement };
      const busy = new Set(state.lanes.filter((lane): lane is { task: number; left: number } => lane !== null).map((lane) => lane.task));
      const ready = ids.map((_, k) => k).filter((k) => !(state.done & (1 << k)) && !busy.has(k) && (preds[k] & state.done) === preds[k]);
      const free = [0, 1].filter((lane) => state.lanes[lane] === null);
      // Chaque aide libre prend une tâche prête, ou attend.
      const choices: (number | null)[][] = [[]];
      for (let f = 0; f < free.length; f++) {
        const grown: (number | null)[][] = [];
        for (const choice of choices) {
          grown.push([...choice, null]);
          for (const k of ready) if (!choice.includes(k)) grown.push([...choice, k]);
        }
        choices.splice(0, choices.length, ...grown);
      }
      for (const choice of choices) {
        const lanes: [Lane, Lane] = [state.lanes[0], state.lanes[1]];
        const placement = { ...state.placement };
        choice.forEach((k, f) => {
          if (k === null) return;
          lanes[free[f]] = { task: k, left: turnsOf(tasks[k]) };
          placement[ids[k]] = { lane: free[f], start: time };
        });
        if (lanes.every((lane) => lane === null) && state.done !== all) continue;
        let done = state.done;
        const after = lanes.map((lane) => {
          if (!lane) return null;
          if (lane.left === 1) {
            done |= 1 << lane.task;
            return null;
          }
          return { task: lane.task, left: lane.left - 1 };
        }) as [Lane, Lane];
        const state2: State = { done, lanes: after, placement };
        const key = keyOf(state2);
        if (seen.has(key)) continue;
        seen.add(key);
        next.push(state2);
      }
    }
    frontier = next;
  }
  throw new Error("plan sans fin : un cycle dans les flèches ?");
}

/**
 * Les colonnes de la frise à deux aides : le drapeau, plus une colonne pour
 * qu'un plan trop lent se voie (sauf au-delà de 5 tours : l'écran de 360 px
 * n'a pas la place, et la frise s'arrête au drapeau).
 */
export const duoColumns = (best: number): number => (best <= 5 ? best + 1 : best);

// ---------------------------------------------------------------------------
// Les histoires : des tâches de la vie de tous les jours
// ---------------------------------------------------------------------------

interface Scenario {
  id: string;
  /** Toutes les images sont au catalogue : jouable en CI. */
  ci: boolean;
  tasks: readonly PlanTask[];
  /** Les flèches vraies dans la vie : toute frise qui les suit a du sens. */
  edges: readonly PlanEdge[];
}

const task = (scenario: string, id: string, name: string, extra: Partial<PlanTask> = {}): PlanTask => ({
  id,
  name,
  image: extra.emoji ? undefined : id,
  voice: `plan.${scenario}.${id}` as PioConsigneKey,
  ...extra,
});

export const PLAN_SCENARIOS: readonly Scenario[] = [
  {
    id: "jardin",
    ci: true,
    tasks: [
      task("jardin", "seau", "le seau"),
      task("jardin", "eau", "l'eau"),
      task("jardin", "graine", "la graine"),
      task("jardin", "arrosoir", "l'arrosoir"),
      task("jardin", "plante", "la plante"),
      task("jardin", "manguier", "le manguier"),
      task("jardin", "mangue", "la mangue"),
    ],
    edges: [
      ["seau", "eau"],
      ["eau", "arrosoir"],
      ["graine", "arrosoir"],
      ["arrosoir", "plante"],
      ["plante", "manguier"],
      ["manguier", "mangue"],
    ],
  },
  {
    id: "ecole",
    ci: true,
    tasks: [
      task("ecole", "lit", "le lit"),
      task("ecole", "savon", "le savon"),
      task("ecole", "petit-dejeuner", "le petit-déjeuner"),
      task("ecole", "cahier", "le cahier"),
      task("ecole", "cartable", "le cartable"),
      task("ecole", "ecole", "l'école"),
    ],
    edges: [
      ["lit", "savon"],
      ["lit", "petit-dejeuner"],
      ["cahier", "cartable"],
      ["savon", "ecole"],
      ["petit-dejeuner", "ecole"],
      ["cartable", "ecole"],
    ],
  },
  {
    id: "thieb",
    ci: true,
    tasks: [
      task("thieb", "marche", "le marché"),
      task("thieb", "poisson", "le poisson"),
      task("thieb", "riz", "le riz"),
      task("thieb", "tomate", "la tomate"),
      task("thieb", "thieboudienne", "le thiéboudienne"),
      task("thieb", "assiette", "l'assiette"),
    ],
    edges: [
      ["marche", "poisson"],
      ["marche", "tomate"],
      ["marche", "riz"],
      ["poisson", "thieboudienne"],
      ["tomate", "thieboudienne"],
      ["riz", "thieboudienne"],
      ["thieboudienne", "assiette"],
    ],
  },
  {
    id: "maison",
    ci: true,
    tasks: [
      task("maison", "sable", "le sable"),
      task("maison", "pierre", "la pierre"),
      task("maison", "porte", "la porte"),
      task("maison", "fenetre", "la fenêtre"),
      task("maison", "toit", "le toit"),
      task("maison", "maison", "la maison"),
    ],
    edges: [
      ["sable", "pierre"],
      ["pierre", "porte"],
      ["pierre", "fenetre"],
      ["pierre", "toit"],
      ["porte", "maison"],
      ["fenetre", "maison"],
      ["toit", "maison"],
    ],
  },
  {
    id: "attaya",
    ci: false,
    tasks: [
      task("attaya", "eau", "l'eau"),
      task("attaya", "feu", "le feu", { emoji: "🔥" }),
      task("attaya", "the", "le thé", { emoji: "🫖" }),
      task("attaya", "menthe", "la menthe", { emoji: "🌿" }),
      task("attaya", "mousse", "la mousse", { emoji: "🫧" }),
      task("attaya", "verres", "les verres", { emoji: "🍵" }),
    ],
    edges: [
      ["eau", "the"],
      ["feu", "the"],
      ["the", "menthe"],
      ["menthe", "mousse"],
      ["mousse", "verres"],
    ],
  },
];

// ---------------------------------------------------------------------------
// Le générateur
// ---------------------------------------------------------------------------

/** Les flèches de l'histoire, ramenées aux tâches gardées (par les chemins qui passent ailleurs). */
function restrict(scenario: Scenario, keep: readonly string[]): PlanEdge[] {
  const closure: PlanEdge[] = [];
  for (const from of keep) {
    const seen = new Set<string>();
    const stack = [from];
    while (stack.length > 0) {
      const at = stack.pop()!;
      for (const [a, b] of scenario.edges) {
        if (a !== at || seen.has(b)) continue;
        seen.add(b);
        stack.push(b);
      }
    }
    for (const to of keep) if (seen.has(to)) closure.push([from, to]);
  }
  return reduceEdges(closure);
}

/**
 * Un défi déterministe.
 * - palier 0 (CI) : 3 images du catalogue, une chaîne (un seul ordre) ;
 * - palier 1 (CP) : 4 tâches, d'un seul morceau, 1 à 3 ordres justes ;
 * - palier 2 (CE) : 5 tâches, au moins 2 ordres justes ;
 * - palier 3 (CM) : 6 tâches, deux aides, des tâches de 1 ou 2 tours ; deux aides finissent plus tôt qu'une.
 */
export function generatePlan(seed: string, tier: number): PlanChallenge {
  const rng = seeded(`plan:${seed}:${tier}`);
  const size = tier <= 0 ? 3 : tier === 1 ? 4 : tier === 2 ? 5 : 6;
  const pool = PLAN_SCENARIOS.filter((scenario) => (tier <= 0 ? scenario.ci : true) && scenario.tasks.length >= size);
  for (;;) {
    const scenario = rng.pick(pool);
    const keep = rng.shuffle(scenario.tasks.map((t) => t.id)).slice(0, size);
    const edges = restrict(scenario, keep);
    // Les tâches dans un ordre mélangé : l'ordre d'affichage ne donne pas la réponse.
    let tasks = rng.shuffle(scenario.tasks.filter((t) => keep.includes(t.id)));
    if (!connected(tasks, edges)) continue;
    const orders = countOrders(tasks, edges);
    // Une rangée déjà juste se retourne (une flèche, au moins, casse alors).
    if (brokenEdges(tasks.map((t) => t.id), edges).length === 0) tasks = [...tasks].reverse();
    const base = { kind: "plan" as const, id: `plan-${seed}-${tier}`, tasks, edges };
    if (tier <= 0) {
      if (orders !== 1) continue;
      return { ...base, consigne: "plan.order.ci", mode: "order" };
    }
    if (tier === 1) {
      if (orders > 3) continue;
      return { ...base, consigne: "plan.order", mode: "order" };
    }
    if (tier === 2) {
      if (orders < 2) continue;
      return { ...base, consigne: "plan.order", mode: "order" };
    }
    const timed = tasks.map((t) => ({ ...t, turns: rng.next() < 0.4 ? 2 : 1 }));
    const { turns } = bestSchedule(timed, edges);
    const alone = timed.reduce((sum, t) => sum + (t.turns ?? 1), 0);
    if (turns >= alone || turns > 5) continue;
    return { ...base, tasks: timed, consigne: "plan.duo.long", mode: "duo", best: turns, columns: duoColumns(turns) };
  }
}
