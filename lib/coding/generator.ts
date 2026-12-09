/**
 * LE GÉNÉRATEUR DE DÉFIS : DES GRILLES NEUVES, SANS FIN, POUR CHAQUE NOTION.
 *
 * Le programme cible (`docs/module-code.md`, « Programme cible », décembre
 * 2026) demande une année de pratique par pays, alors que les leçons écrites
 * à la main n'en tiennent qu'une heure. Ce fichier fabrique des grilles de
 * grille en grille, pour trois usages :
 *
 * - l'ENTRAÎNEMENT d'une leçon finie : autant de défis que l'enfant veut, de
 *   plus en plus durs quand il réussit, plus simples quand il bute ;
 * - « JE MONTRE » : Pio résout une grille voisine avant la première de la leçon ;
 * - le DÉFI DU JOUR : deux grilles, les mêmes pour toute la classe ce jour-là.
 *
 * TOUT EST DÉTERMINÉ PAR LA GRAINE. La même graine rend la même grille, ici,
 * sur l'appareil hors ligne et sur le serveur. C'est ce qui permet au serveur
 * de REJOUER le défi du jour sans le stocker nulle part : il refabrique la
 * grille depuis son identifiant, puis rejoue le programme de l'enfant.
 *
 * CHAQUE GRILLE EST VÉRIFIÉE avant de sortir : la solution réussit, elle tient
 * dans les cartes permises, et pour une notion de boucle la grille ne se fait
 * pas plus court à plat. `lib/__tests__/codingGenerator.test.ts` le revérifie
 * sur des centaines de graines.
 *
 * Les énoncés sont ceux des leçons écrites (`defi.programme`, `defi.n2.court`…) :
 * chaque phrase a déjà sa voix, et dit exactement ce que la grille demande.
 */

import { ARROWS, ARROWS_AND_PICK, AT_GOAL, FWD, HEADED, JUMP, PICK, STONE_AHEAD, TL, TR, challenge, move, rep, until, when } from "./build";
import type { GridChallenge, Lesson } from "./curriculum";
import { countBlocks, runProgram, shortestLength, type Block, type Cell, type Dir, type Level, type PathTool } from "./engine";

// ---------------------------------------------------------------------------
// Le hasard, mais rejouable
// ---------------------------------------------------------------------------

/** Un nombre de 32 bits tiré d'un texte (FNV-1a). */
function hash(text: string): number {
  let value = 0x811c9dc5;
  for (let i = 0; i < text.length; i++) {
    value ^= text.charCodeAt(i);
    value = Math.imul(value, 0x01000193);
  }
  return value >>> 0;
}

/** Un tirage pseudo-aléatoire (mulberry32) : la même graine rend la même suite. */
export function seeded(seed: string) {
  let state = hash(seed);
  const next = () => {
    state = (state + 0x6d2b79f5) >>> 0;
    let t = state;
    t = Math.imul(t ^ (t >>> 15), t | 1);
    t ^= t + Math.imul(t ^ (t >>> 7), t | 61);
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
  };
  const int = (min: number, max: number) => min + Math.floor(next() * (max - min + 1));
  const pick = <T,>(items: readonly T[]): T => items[Math.floor(next() * items.length)];
  /** Mélange de Fisher-Yates : jamais `sort` au hasard, dont l'ordre change d'un moteur JavaScript à l'autre. */
  const shuffle = <T,>(items: readonly T[]): T[] => {
    const copy = [...items];
    for (let i = copy.length - 1; i > 0; i--) {
      const j = Math.floor(next() * (i + 1));
      [copy[i], copy[j]] = [copy[j], copy[i]];
    }
    return copy;
  };
  return { next, int, pick, shuffle };
}

type Rng = ReturnType<typeof seeded>;

// ---------------------------------------------------------------------------
// Le plus court programme, cette fois avec ses cartes
// ---------------------------------------------------------------------------

const DIRS: readonly Dir[] = ["up", "right", "down", "left"];
const DELTA: Record<Dir, Cell> = {
  up: { row: -1, col: 0 },
  down: { row: 1, col: 0 },
  left: { row: 0, col: -1 },
  right: { row: 0, col: 1 },
};
const LEFT_OF: Record<Dir, Dir> = { up: "left", left: "down", down: "right", right: "up" };
const RIGHT_OF: Record<Dir, Dir> = { up: "right", right: "down", down: "left", left: "up" };

const at = (cell: Cell, dir: Dir, by = 1): Cell => ({ row: cell.row + DELTA[dir].row * by, col: cell.col + DELTA[dir].col * by });
const free = (rows: readonly string[], cell: Cell) => {
  const mark = rows[cell.row]?.[cell.col];
  return mark !== undefined && mark !== "S";
};
const find = (rows: readonly string[], mark: string): Cell[] =>
  rows.flatMap((line, row) => [...line].flatMap((char, col) => (char === mark ? [{ row, col }] : [])));

/**
 * Le plus court programme SANS BOUCLE avec ces cartes, ou `null`. Le même
 * parcours en largeur que `shortestLength` (`engine.ts`), qui garde en plus
 * la carte jouée à chaque pas pour rendre le programme.
 */
export function shortestProgram(level: Level, tools: readonly PathTool[]): Block[] | null {
  const [start] = find(level.rows, "B");
  const [goal] = find(level.rows, "P");
  if (!start || !goal) return null;
  const bolts = find(level.rows, "o").map((cell) => `${cell.row},${cell.col}`);
  const full = (1 << bolts.length) - 1;
  type State = { pos: Cell; heading: Dir; mask: number };
  const id = (state: State) => `${state.pos.row},${state.pos.col}|${state.heading}|${state.mask}`;
  const first: State = { pos: start, heading: level.heading ?? "right", mask: 0 };
  const parent = new Map<string, { from: string; block: Block } | null>([[id(first), null]]);
  let frontier: State[] = [first];
  while (frontier.length > 0) {
    const next: State[] = [];
    for (const state of frontier) {
      if (state.pos.row === goal.row && state.pos.col === goal.col && state.mask === full) {
        const program: Block[] = [];
        for (let key = id(state), link = parent.get(key); link; key = link.from, link = parent.get(key)) program.unshift(link.block);
        return program;
      }
      const moves: { state: State; block: Block }[] = [];
      const bolt = bolts.indexOf(`${state.pos.row},${state.pos.col}`);
      if (tools.includes("pick") && bolt >= 0 && (state.mask & (1 << bolt)) === 0) {
        moves.push({ state: { ...state, mask: state.mask | (1 << bolt) }, block: PICK });
      }
      if (tools.includes("arrows")) {
        for (const dir of DIRS) {
          const pos = at(state.pos, dir);
          if (free(level.rows, pos)) moves.push({ state: { pos, heading: dir, mask: state.mask }, block: move(dir) });
        }
      }
      if (tools.includes("forward")) {
        const pos = at(state.pos, state.heading);
        if (free(level.rows, pos)) moves.push({ state: { ...state, pos }, block: FWD });
      }
      if (tools.includes("jump")) {
        const pos = at(state.pos, state.heading, 2);
        if (free(level.rows, pos)) moves.push({ state: { ...state, pos }, block: JUMP });
      }
      if (tools.includes("turn")) {
        moves.push({ state: { ...state, heading: LEFT_OF[state.heading] }, block: TL });
        moves.push({ state: { ...state, heading: RIGHT_OF[state.heading] }, block: TR });
      }
      for (const candidate of moves) {
        const key = id(candidate.state);
        if (parent.has(key)) continue;
        parent.set(key, { from: id(state), block: candidate.block });
        next.push(candidate.state);
      }
    }
    frontier = next;
  }
  return null;
}

// ---------------------------------------------------------------------------
// Les notions
// ---------------------------------------------------------------------------

/**
 * Ce qu'une grille fait travailler :
 * - `arrows` : des flèches dans l'ordre (CI) ;
 * - `arrowsPick` : des flèches et la carte « ramasse » (CI, CP) ;
 * - `debug` : un programme déjà posé, avec une flèche fausse (CI, CP) ;
 * - `repeat` : la carte « répète », moins de cartes pour plus d'étoiles (CP) ;
 * - `turns` : avance et tourne, entre les crocodiles (CE1) ;
 * - `turnsRepeat` : deux cartes répète et un virage (CE1) ;
 * - `until` : « répète jusqu'à », un programme pour trois forêts (CE2).
 */
export type Notion = "arrows" | "arrowsPick" | "debug" | "repeat" | "turns" | "turnsRepeat" | "until";

/** La difficulté : 0 la plus douce, 2 la plus dure. */
export type Tier = 0 | 1 | 2;

export const NOTIONS: readonly Notion[] = ["arrows", "arrowsPick", "debug", "repeat", "turns", "turnsRepeat", "until"];

const empty = (size: number) => Array.from({ length: size }, () => ".".repeat(size));

function put(rows: readonly string[], cell: Cell, mark: string): string[] {
  return rows.map((line, row) => (row === cell.row ? line.slice(0, cell.col) + mark + line.slice(cell.col + 1) : line));
}

function randomCell(rng: Rng, size: number): Cell {
  return { row: rng.int(0, size - 1), col: rng.int(0, size - 1) };
}

/** Des pierres posées au hasard sur des cases vides, ni sur `keep`. */
function scatter(rng: Rng, rows: string[], count: number, keep: ReadonlySet<string> = new Set()): string[] {
  let result = rows;
  for (let tries = 0, placed = 0; placed < count && tries < 60; tries++) {
    const cell = randomCell(rng, rows.length);
    if (result[cell.row][cell.col] !== "." || keep.has(`${cell.row},${cell.col}`)) continue;
    result = put(result, cell, "S");
    placed++;
  }
  return result;
}

/** Une grille « départ, pile, pierres, boulons » prise au hasard. */
function looseGrid(rng: Rng, size: number, stones: number, bolts: number): string[] {
  let rows = empty(size);
  const start = randomCell(rng, size);
  rows = put(rows, start, "B");
  let goal = randomCell(rng, size);
  while (goal.row === start.row && goal.col === start.col) goal = randomCell(rng, size);
  rows = put(rows, goal, "P");
  for (let placed = 0, tries = 0; placed < bolts && tries < 40; tries++) {
    const cell = randomCell(rng, size);
    if (rows[cell.row][cell.col] !== ".") continue;
    rows = put(rows, cell, "o");
    placed++;
  }
  return scatter(rng, rows, stones);
}

interface Built {
  rows: string[];
  solution: Block[];
  maxBlocks: number;
  heading?: Dir;
  prefill?: Block[];
  variants?: string[][];
}

/** Les réglages d'une notion à plat : la taille, les pierres, la longueur voulue, les cartes permises. */
const FLAT: Record<"arrows" | "arrowsPick" | "turns", readonly { size: number; stones: [number, number]; bolts: number; par: [number, number]; max: number }[]> = {
  // En CI, six flèches au plus ; huit quand la carte « ramasse » s'ajoute (`docs/module-code.md`, §2).
  arrows: [
    { size: 3, stones: [0, 1], bolts: 0, par: [2, 4], max: 6 },
    { size: 4, stones: [1, 3], bolts: 0, par: [4, 6], max: 6 },
    { size: 5, stones: [3, 6], bolts: 0, par: [5, 6], max: 6 },
  ],
  arrowsPick: [
    { size: 3, stones: [0, 1], bolts: 1, par: [3, 5], max: 6 },
    { size: 4, stones: [1, 2], bolts: 2, par: [5, 8], max: 8 },
    { size: 5, stones: [2, 4], bolts: 3, par: [7, 8], max: 8 },
  ],
  turns: [
    { size: 4, stones: [1, 2], bolts: 0, par: [3, 5], max: 7 },
    { size: 4, stones: [2, 4], bolts: 0, par: [5, 8], max: 10 },
    { size: 5, stones: [4, 7], bolts: 0, par: [7, 10], max: 10 },
  ],
};

function flat(rng: Rng, notion: "arrows" | "arrowsPick" | "turns", tier: Tier): Built | null {
  const setting = FLAT[notion][tier];
  const tools: PathTool[] = notion === "turns" ? ["forward", "turn"] : notion === "arrowsPick" ? ["arrows", "pick"] : ["arrows"];
  const rows = looseGrid(rng, setting.size, rng.int(...setting.stones), setting.bolts);
  const heading = notion === "turns" ? rng.pick(DIRS) : undefined;
  const solution = shortestProgram({ id: "g", rows, maxBlocks: 99, heading }, tools);
  if (!solution || solution.length < setting.par[0] || solution.length > setting.par[1]) return null;
  return { rows, solution, maxBlocks: setting.max, heading };
}

/** Le programme d'à côté : une flèche changée, et Bitou n'arrive plus. */
function debug(rng: Rng, tier: Tier): Built | null {
  const base = flat(rng, "arrows", tier);
  if (!base || base.solution.length < 3) return null;
  const rank = rng.int(0, base.solution.length - 1);
  const right = base.solution[rank];
  if (right.kind !== "move") return null;
  const wrong = move(rng.pick(DIRS.filter((dir) => dir !== right.dir)));
  const prefill = base.solution.map((block, index) => (index === rank ? wrong : block));
  const level = { id: "g", rows: base.rows, maxBlocks: base.maxBlocks };
  if (runProgram(level, prefill).outcome === "success") return null;
  return { ...base, prefill };
}

/**
 * Bitou suit un trajet fait de lignes droites : on le trace sur une grille
 * vide, puis on pose le départ, la pile et des pierres à côté. Rend `null`
 * quand le trajet ne tient pas dans la grille ou se recoupe.
 */
function traced(rng: Rng, size: number, legs: readonly { dir: Dir; length: number }[], stones: number) {
  const offsets: Cell[] = [{ row: 0, col: 0 }];
  for (const leg of legs) {
    for (let step = 0; step < leg.length; step++) offsets.push(at(offsets[offsets.length - 1], leg.dir));
  }
  const rowsUsed = offsets.map((cell) => cell.row);
  const colsUsed = offsets.map((cell) => cell.col);
  const height = Math.max(...rowsUsed) - Math.min(...rowsUsed);
  const width = Math.max(...colsUsed) - Math.min(...colsUsed);
  if (height >= size || width >= size) return null;
  const top = rng.int(0, size - 1 - height) - Math.min(...rowsUsed);
  const left = rng.int(0, size - 1 - width) - Math.min(...colsUsed);
  const path = offsets.map((cell) => ({ row: cell.row + top, col: cell.col + left }));
  const keys = new Set(path.map((cell) => `${cell.row},${cell.col}`));
  if (keys.size !== path.length) return null;
  let rows = put(empty(size), path[0], "B");
  rows = put(rows, path[path.length - 1], "P");
  return scatter(rng, rows, stones, keys);
}

/** La carte « répète » au marché (CP) : une ligne, deux lignes, ou un escalier. */
function repeat(rng: Rng, tier: Tier): Built | null {
  const first = rng.pick(DIRS);
  const turn = rng.pick([LEFT_OF[first], RIGHT_OF[first]]);
  let solution: Block[];
  let legs: { dir: Dir; length: number }[];
  if (tier === 0) {
    const length = rng.int(3, 4);
    legs = [{ dir: first, length }];
    solution = [rep(length, move(first))];
  } else if (tier === 1) {
    const a = rng.int(3, 4);
    const b = rng.int(3, 4);
    legs = [{ dir: first, length: a }, { dir: turn, length: b }];
    solution = [rep(a, move(first)), rep(b, move(turn))];
  } else {
    const times = rng.int(3, 4);
    legs = Array.from({ length: times }, () => [{ dir: first, length: 1 }, { dir: turn, length: 1 }]).flat();
    solution = [rep(times, move(first), move(turn))];
  }
  const rows = traced(rng, 5, legs, rng.int(2, 4));
  if (!rows) return null;
  // Le but de la leçon : la carte répète fait gagner des cartes. À plat, il en faut plus.
  const level = { id: "g", rows, maxBlocks: 10 };
  const flatLength = shortestLength(level, ["arrows"]);
  if (flatLength === null || flatLength <= countBlocks(solution)) return null;
  return { rows, solution, maxBlocks: 10 };
}

/** Deux cartes répète et un virage (CE1). */
function turnsRepeat(rng: Rng, tier: Tier): Built | null {
  const heading = rng.pick(DIRS);
  const side = rng.pick(["left", "right"] as const);
  const a = tier === 0 ? 3 : rng.int(3, 4);
  const b = tier === 2 ? rng.int(3, 4) : rng.int(2, 3);
  const second = side === "left" ? LEFT_OF[heading] : RIGHT_OF[heading];
  const rows = traced(rng, 5, [{ dir: heading, length: a }, { dir: second, length: b }], rng.int(2, 3 + tier));
  if (!rows) return null;
  const solution = [rep(a, FWD), side === "left" ? TL : TR, rep(b, FWD)];
  return { rows, solution, maxBlocks: countBlocks(solution), heading };
}

/**
 * « Répète jusqu'à » (CE2) : un couloir, trois forêts, le même programme.
 * Aux paliers 0 et 1, avancer jusqu'à la pile ; au palier 2, sauter les
 * baobabs en chemin (la condition « si un obstacle est devant »).
 */
function untilGoal(rng: Rng, tier: Tier): Built | null {
  const row = rng.int(0, 4);
  const line = (body: string) => Array.from({ length: 5 }, (_, at) => (at === row ? body : "....."));
  if (tier < 2) {
    const ends = rng.shuffle([2, 3, 4]);
    const forest = (end: number) => line(`B${".".repeat(end - 1)}P${".".repeat(4 - end)}`);
    const [main, ...variants] = ends.map(forest);
    const rows = tier === 0 ? main : scatter(rng, main, 2, new Set(Array.from({ length: 5 }, (_, col) => `${row},${col}`)));
    return { rows, solution: [until(AT_GOAL, FWD)], maxBlocks: 2, variants };
  }
  // Des baobabs jamais côte à côte : Bitou retombe toujours sur une case libre.
  const layouts = ["BS.SP", "B.S.P", "BS..P", "B..SP", "B.S.P"].filter((layout, rank, all) => all.indexOf(layout) === rank);
  const [main, ...variants] = rng.shuffle(layouts).slice(0, 3).map(line);
  return { rows: main, solution: [until(AT_GOAL, when(STONE_AHEAD, [JUMP], [FWD]))], maxBlocks: 4, variants };
}

/** Les cartes, l'énoncé et le mode de chaque notion. */
const SHAPE: Record<Notion, (tier: Tier) => Pick<GridChallenge, "tools" | "consigne"> & { pathTools?: readonly PathTool[] }> = {
  arrows: () => ({ tools: ARROWS, consigne: "defi.programme" }),
  arrowsPick: () => ({ tools: ARROWS_AND_PICK, consigne: "defi.ramasse" }),
  debug: () => ({ tools: ARROWS, consigne: "defi.bug" }),
  repeat: () => ({ tools: [...ARROWS, "repeat"], consigne: "defi.n2.court" }),
  turns: () => ({ tools: HEADED, consigne: "defi.n3.tourne2", pathTools: ["forward", "turn"] }),
  turnsRepeat: () => ({ tools: [...HEADED, "repeat"], consigne: "defi.n3.repete2" }),
  until: (tier) =>
    tier < 2
      ? { tools: ["forward", "until:goal"], consigne: "defi.n4.jusqua" }
      : { tools: ["forward", "jump", "until:goal", "ifelse:stone"], consigne: "defi.n4.general" },
};

function build(notion: Notion, rng: Rng, tier: Tier): Built | null {
  switch (notion) {
    case "arrows":
    case "arrowsPick":
    case "turns":
      return flat(rng, notion, tier);
    case "debug":
      return debug(rng, tier);
    case "repeat":
      return repeat(rng, tier);
    case "turnsRepeat":
      return turnsRepeat(rng, tier);
    case "until":
      return untilGoal(rng, tier);
  }
}

/** Les grilles de secours, si le hasard n'a rien donné de bon (ça n'arrive pas en pratique). */
const FALLBACK: Record<Notion, Built> = {
  arrows: { rows: ["...", "B.P", "..."], solution: [move("right"), move("right")], maxBlocks: 6 },
  arrowsPick: { rows: ["...", "BoP", "..."], solution: [move("right"), PICK, move("right")], maxBlocks: 6 },
  debug: { rows: ["...", "B.P", "..."], solution: [move("right"), move("right")], maxBlocks: 6, prefill: [move("right"), move("up")] },
  repeat: { rows: [".....", ".....", "B...P", ".....", "....."], solution: [rep(4, move("right"))], maxBlocks: 10 },
  turns: { rows: ["....", "B..P", "....", "...."], solution: [FWD, FWD, FWD], maxBlocks: 7, heading: "right" },
  turnsRepeat: {
    rows: ["B....", ".....", ".....", "...P.", "....."],
    solution: [rep(3, FWD), TR, rep(3, FWD)],
    maxBlocks: 5,
    heading: "right",
  },
  until: { rows: [".....", ".....", "B...P", ".....", "....."], solution: [until(AT_GOAL, FWD)], maxBlocks: 2, variants: [] },
};

/**
 * Une grille neuve pour cette notion. `id` devient l'identifiant de la grille :
 * il doit changer d'une grille à l'autre (l'écran s'en sert pour repartir de zéro).
 */
export function generateChallenge(notion: Notion, id: string, tier: Tier = 0): GridChallenge {
  const rng = seeded(`${id}|${notion}|${tier}`);
  let built: Built | null = null;
  for (let tries = 0; tries < 400 && !built; tries++) built = build(notion, rng, tier);
  const result = built ?? FALLBACK[notion];
  const shape = SHAPE[notion](tier);
  return challenge(id, result.rows, {
    mode: "program",
    consigne: shape.consigne,
    tools: shape.tools,
    maxBlocks: result.maxBlocks,
    solution: result.solution,
    ...(result.heading ? { heading: result.heading } : {}),
    ...(result.prefill ? { prefill: result.prefill } : {}),
    ...(result.variants && result.variants.length > 0 ? { variants: result.variants } : {}),
    ...(shape.pathTools ? { pathTools: shape.pathTools } : {}),
  });
}

// ---------------------------------------------------------------------------
// Où l'on s'entraîne, et à quoi
// ---------------------------------------------------------------------------

/**
 * La notion de chaque leçon de grille, et le palier où son entraînement
 * commence. Une leçon absente n'a pas d'entraînement (un mini-jeu, une
 * capsule, ou une notion que le générateur ne sait pas encore fabriquer).
 */
export const PRACTICE: Readonly<Record<string, { notion: Notion; tier: Tier }>> = {
  "n1-l3": { notion: "arrows", tier: 0 },
  "n1-l5": { notion: "arrows", tier: 1 },
  "n1-l6": { notion: "debug", tier: 0 },
  "n1-l7": { notion: "arrowsPick", tier: 0 },
  "n1-gardien": { notion: "arrowsPick", tier: 1 },
  "n2-l1": { notion: "arrowsPick", tier: 1 },
  "n2-l3": { notion: "repeat", tier: 0 },
  "n2-l4": { notion: "repeat", tier: 2 },
  "n2-l5": { notion: "debug", tier: 1 },
  "n2-l6": { notion: "repeat", tier: 1 },
  "n2-gardien": { notion: "repeat", tier: 1 },
  "n3-l1": { notion: "turns", tier: 0 },
  "n3-l3": { notion: "turnsRepeat", tier: 0 },
  "n3-l4": { notion: "turnsRepeat", tier: 1 },
  "n4-l2": { notion: "until", tier: 0 },
  "n4-l1": { notion: "until", tier: 2 },
  "n4-l5": { notion: "until", tier: 2 },
};

export const practiceOf = (lessonId: string) => PRACTICE[lessonId] ?? null;

/** Le palier suivant : plus dur après une réussite nette, plus doux après un blocage. */
export function nextTier(tier: Tier, run: { attempts: number; hints: number }): Tier {
  if (run.hints >= 2 || run.attempts >= 4) return Math.max(0, tier - 1) as Tier;
  if (run.hints === 0 && run.attempts <= 1) return Math.min(2, tier + 1) as Tier;
  return tier;
}

// ---------------------------------------------------------------------------
// Le défi du jour
// ---------------------------------------------------------------------------

/** Les deux grilles du jour de chaque pays : une notion, un palier. */
const DAILY: Readonly<Record<number, readonly [Notion, Tier][]>> = {
  1: [["arrows", 1], ["arrowsPick", 1]],
  2: [["repeat", 0], ["repeat", 1]],
  3: [["turns", 1], ["turnsRepeat", 1]],
  4: [["until", 1], ["until", 2]],
  5: [["turnsRepeat", 2], ["until", 2]],
  6: [["turns", 2], ["until", 2]],
};

const DAILY_ID = /^jour-(\d{4})-(\d{2})-(\d{2})-([1-6])$/;

/** L'identifiant du défi du jour : sa date (jour de l'appareil) et le pays. */
export const dailyId = (date: string, country: number) => `jour-${date}-${country}`;

/** La date du jour, « 2026-12-09 », à l'heure de l'appareil. */
export function todayKey(now = new Date()): string {
  const pad = (value: number) => String(value).padStart(2, "0");
  return `${now.getFullYear()}-${pad(now.getMonth() + 1)}-${pad(now.getDate())}`;
}

/** La date et le pays d'un défi du jour, ou `null` si l'identifiant n'en est pas un. */
export function parseDailyId(id: string): { date: string; country: number; day: number } | null {
  const match = DAILY_ID.exec(id);
  if (!match) return null;
  const [, year, month, day, country] = match;
  const time = Date.UTC(Number(year), Number(month) - 1, Number(day));
  const back = new Date(time);
  if (back.getUTCMonth() !== Number(month) - 1 || back.getUTCDate() !== Number(day)) return null;
  return { date: `${year}-${month}-${day}`, country: Number(country), day: Math.floor(time / 86_400_000) };
}

/**
 * Le défi du jour est-il de ce jour-là ? Le serveur ne compte que celui du
 * jour où l'enfant a joué, à un jour près pour les fuseaux horaires : un
 * enfant ne fabrique pas les défis de toute l'année à l'avance.
 */
export function dailyFitsTime(id: string, at: number): boolean {
  const parsed = parseDailyId(id);
  return parsed !== null && Math.abs(Math.floor(at / 86_400_000) - parsed.day) <= 1;
}

/** Le défi du jour de cet identifiant : la même leçon ici, hors ligne et au serveur. */
export function dailyLesson(id: string): Lesson | null {
  const parsed = parseDailyId(id);
  if (!parsed) return null;
  return {
    id,
    number: null,
    title: "Le défi du jour",
    kind: "daily",
    from: parsed.country,
    story: null,
    challenges: DAILY[parsed.country].map(([notion, tier], rank) => generateChallenge(notion, `${id}-${rank + 1}`, tier)),
  };
}
