/**
 * « Les couleurs des régions » : colorier une carte, deux voisins jamais de la même couleur.
 *
 * C'est le « cartographe pauvre » de CS Unplugged : le cartographe n'a que
 * trois ou quatre pots de peinture, et deux zones qui se touchent par une
 * frontière ne doivent jamais avoir la même couleur. Derrière la carte, il y a
 * un graphe (une zone = un point, une frontière = un trait) : en CM2 on le
 * montre tel quel, avec des classes qui veulent la salle de code.
 *
 * Une carte est faite de polygones qui partagent leurs sommets : deux zones
 * sont voisines quand elles partagent un même côté. Les cartes tirées au
 * hasard viennent d'une grille déformée dont on fusionne les cases ; la carte
 * du Sénégal est dessinée à la main sur la même grille (sans prétendre à
 * l'exactitude des frontières).
 *
 * Tout ici est pur : le jeu (`components/coding/logic/colors-game.tsx`) dessine
 * et demande le verdict.
 */

import type { PioConsigneKey } from "../consignes";
import { seeded } from "../generator";

export type ColorsPoint = readonly [number, number];
export type ColorsPoly = readonly ColorsPoint[];

export interface ColorsRegion {
  id: string;
  /** Les morceaux de la zone (une carte) ; absent pour un point du graphe. */
  polys?: readonly ColorsPoly[];
  /** Le centre (le point du graphe, ou l'endroit du nom sur la carte). */
  at: ColorsPoint;
  /** Le nom écrit (une région, une classe). Jamais en CI. */
  name?: string;
  /** Ce que Pio dit quand on touche la zone sans pot (son nom). */
  voice?: PioConsigneKey;
}

export type ColorsTheme = "champs" | "marche" | "carte" | "salles";

export interface ColorsChallenge {
  kind: "colors";
  id: string;
  consigne: PioConsigneKey;
  theme: ColorsTheme;
  width: number;
  height: number;
  regions: readonly ColorsRegion[];
  /** Les paires de voisins (indices dans `regions`, le plus petit d'abord). */
  edges: readonly (readonly [number, number])[];
  /** Le décor qu'on ne colorie pas (la Gambie). */
  decor?: readonly { polys: readonly ColorsPoly[]; at: ColorsPoint; name: string; voice: PioConsigneKey }[];
  /** Le nombre de pots de peinture (couleurs 0 … pots-1). */
  pots: number;
  /** « Avec le moins de couleurs possible » : finir avec au plus `target` couleurs. */
  target?: number;
  /** Les zones déjà peintes au départ (une couleur, ou null). */
  fixed?: readonly (number | null)[];
  bravo: PioConsigneKey;
}

/** Les pots, dans l'ordre. */
export const POTS = [
  { id: "rouge", hex: "#ef4444", dark: "#b91c1c" },
  { id: "bleu", hex: "#3b82f6", dark: "#1d4ed8" },
  { id: "jaune", hex: "#facc15", dark: "#ca8a04" },
  { id: "vert", hex: "#22c55e", dark: "#15803d" },
] as const;

// ---------------------------------------------------------------------------
// Les frontières
// ---------------------------------------------------------------------------

const round = (value: number) => Math.round(value * 100) / 100;
const pointKey = ([x, y]: ColorsPoint) => `${round(x)},${round(y)}`;
const segKey = (p: ColorsPoint, q: ColorsPoint) => {
  const a = pointKey(p);
  const b = pointKey(q);
  return a < b ? `${a}|${b}` : `${b}|${a}`;
};

export interface ColorsBorder {
  /** Les deux zones de part et d'autre ; `b` vaut -1 pour le bord de la carte (ou le décor). */
  a: number;
  b: number;
  p: ColorsPoint;
  q: ColorsPoint;
}

/** Chaque côté de polygone qui sépare deux zones différentes, ou une zone et le dehors. */
export function mapBorders(regions: readonly ColorsRegion[]): ColorsBorder[] {
  const seen = new Map<string, { owners: Set<number>; count: number; p: ColorsPoint; q: ColorsPoint }>();
  regions.forEach((region, index) => {
    for (const poly of region.polys ?? []) {
      poly.forEach((p, i) => {
        const q = poly[(i + 1) % poly.length];
        const key = segKey(p, q);
        const entry = seen.get(key) ?? { owners: new Set<number>(), count: 0, p, q };
        entry.owners.add(index);
        entry.count++;
        seen.set(key, entry);
      });
    }
  });
  const out: ColorsBorder[] = [];
  for (const { owners, count, p, q } of seen.values()) {
    const list = [...owners].sort((x, y) => x - y);
    if (list.length === 1 && count === 1) out.push({ a: list[0], b: -1, p, q });
    else if (list.length === 2) out.push({ a: list[0], b: list[1], p, q });
    // Un côté partagé à l'intérieur d'une même zone n'est pas une frontière.
  }
  return out;
}

/** Les voisins d'une carte, d'après ses polygones. */
export function mapEdges(regions: readonly ColorsRegion[]): [number, number][] {
  const set = new Set<string>();
  for (const border of mapBorders(regions)) if (border.b >= 0) set.add(`${border.a}-${border.b}`);
  return [...set].map((text) => text.split("-").map(Number) as [number, number]).sort((x, y) => x[0] - y[0] || x[1] - y[1]);
}

// ---------------------------------------------------------------------------
// Vérifier, résoudre
// ---------------------------------------------------------------------------

export type ColorsPaint = readonly (number | null)[];

/** Les paires de voisins de la même couleur. */
export function conflicts(edges: ColorsChallenge["edges"], paint: ColorsPaint): [number, number][] {
  return edges.filter(([a, b]) => paint[a] != null && paint[a] === paint[b]).map(([a, b]) => [a, b]);
}

export interface ColorsVerdict {
  complete: boolean;
  conflicts: [number, number][];
  /** Le nombre de couleurs différentes posées. */
  used: number;
  /** Tout est peint, sans voisins de même couleur, mais avec trop de couleurs. */
  tooMany: boolean;
  won: boolean;
}

export function checkColors(challenge: ColorsChallenge, paint: ColorsPaint): ColorsVerdict {
  const complete = challenge.regions.every((_, i) => paint[i] != null);
  const clash = conflicts(challenge.edges, paint);
  const used = new Set(paint.filter((color) => color != null)).size;
  const limit = challenge.target ?? challenge.pots;
  const tooMany = complete && clash.length === 0 && used > limit;
  return { complete, conflicts: clash, used, tooMany, won: complete && clash.length === 0 && used <= limit };
}

/**
 * Une coloration avec au plus `k` couleurs qui garde ce qui est déjà peint
 * (`keep`), ou null. Retour arrière : le plus contraint d'abord.
 */
export function colorGraph(n: number, edges: ColorsChallenge["edges"], k: number, keep: ColorsPaint = []): number[] | null {
  const neighbours: number[][] = Array.from({ length: n }, () => []);
  for (const [a, b] of edges) {
    neighbours[a].push(b);
    neighbours[b].push(a);
  }
  const color: number[] = Array.from({ length: n }, (_, i) => keep[i] ?? -1);
  for (const [a, b] of edges) if (color[a] >= 0 && color[a] === color[b]) return null;
  if (color.some((c) => c >= k)) return null;
  const order = [...Array(n).keys()].filter((i) => color[i] < 0).sort((x, y) => neighbours[y].length - neighbours[x].length || x - y);
  const place = (at: number): boolean => {
    if (at === order.length) return true;
    const node = order[at];
    const taken = new Set(neighbours[node].map((other) => color[other]));
    // On n'essaie qu'une seule couleur neuve : les couleurs pas encore posées se valent.
    const maxUsed = Math.max(-1, ...color);
    for (let c = 0; c < k; c++) {
      if (taken.has(c)) continue;
      if (c > maxUsed + 1) break;
      color[node] = c;
      if (place(at + 1)) return true;
      color[node] = -1;
    }
    return false;
  };
  return place(0) ? color : null;
}

/** Le plus petit nombre de couleurs qui suffit (force brute, n ≤ 16). */
export function chromaticNumber(n: number, edges: ColorsChallenge["edges"]): number {
  for (let k = 1; k <= n; k++) if (colorGraph(n, edges, k)) return k;
  return n;
}

// ---------------------------------------------------------------------------
// Les cartes en grille déformée
// ---------------------------------------------------------------------------

type Rng = ReturnType<typeof seeded>;

/** Les sommets d'une grille, un peu bougés à l'intérieur (des champs, pas un damier). */
function jitteredGrid(cols: number, rows: number, cell: number, wobble: number, rng: Rng | null): ColorsPoint[][] {
  const out: ColorsPoint[][] = [];
  for (let r = 0; r <= rows; r++) {
    const line: ColorsPoint[] = [];
    for (let c = 0; c <= cols; c++) {
      const inside = r > 0 && r < rows && c > 0 && c < cols;
      const dx = inside && rng ? (rng.next() - 0.5) * 2 * wobble : 0;
      const dy = inside && rng ? (rng.next() - 0.5) * 2 * wobble : 0;
      line.push([round(c * cell + dx + 4), round(r * cell + dy + 4)]);
    }
    out.push(line);
  }
  return out;
}

const cellPoly = (grid: ColorsPoint[][], r: number, c: number): ColorsPoly => [grid[r][c], grid[r][c + 1], grid[r + 1][c + 1], grid[r + 1][c]];
const cellCenter = (grid: ColorsPoint[][], r: number, c: number): ColorsPoint => {
  const poly = cellPoly(grid, r, c);
  return [round(poly.reduce((s, p) => s + p[0], 0) / 4), round(poly.reduce((s, p) => s + p[1], 0) / 4)];
};

/** Les zones d'une carte faite de cases : chaque zone, ses cases, et le centre de la case la plus centrale. */
function regionsFromCells(grid: ColorsPoint[][], owner: (number | null)[][], count: number): { polys: ColorsPoly[]; at: ColorsPoint }[] {
  const out: { polys: ColorsPoly[]; at: ColorsPoint }[] = [];
  for (let z = 0; z < count; z++) {
    const cells: [number, number][] = [];
    owner.forEach((line, r) => line.forEach((o, c) => o === z && cells.push([r, c])));
    const centers = cells.map(([r, c]) => cellCenter(grid, r, c));
    const mx = centers.reduce((s, p) => s + p[0], 0) / centers.length;
    const my = centers.reduce((s, p) => s + p[1], 0) / centers.length;
    let best = centers[0];
    for (const p of centers) if ((p[0] - mx) ** 2 + (p[1] - my) ** 2 < (best[0] - mx) ** 2 + (best[1] - my) ** 2) best = p;
    out.push({ polys: cells.map(([r, c]) => cellPoly(grid, r, c)), at: best });
  }
  return out;
}

/** Fusionne les cases d'une grille en `count` zones d'un seul tenant (croissance au hasard). */
function growZones(rng: Rng, cols: number, rows: number, count: number): number[][] {
  const owner: number[][] = Array.from({ length: rows }, () => Array.from({ length: cols }, () => -1));
  const all = [...Array(rows * cols).keys()];
  const seeds = rng.shuffle(all).slice(0, count);
  seeds.forEach((cell, z) => (owner[Math.floor(cell / cols)][cell % cols] = z));
  let left = rows * cols - count;
  while (left > 0) {
    const z = rng.int(0, count - 1);
    const frontier: [number, number][] = [];
    for (let r = 0; r < rows; r++) {
      for (let c = 0; c < cols; c++) {
        if (owner[r][c] !== -1) continue;
        const touches = [[r - 1, c], [r + 1, c], [r, c - 1], [r, c + 1]].some(([y, x]) => owner[y]?.[x] === z);
        if (touches) frontier.push([r, c]);
      }
    }
    if (frontier.length === 0) continue;
    const [r, c] = rng.pick(frontier);
    owner[r][c] = z;
    left--;
  }
  return owner;
}

interface GridTier {
  cols: number;
  rows: number;
  zones: readonly [number, number];
  pots: number;
  /** Le nombre de couleurs nécessaire exigé (au moins). */
  needs: number;
  theme: ColorsTheme;
  consigne: PioConsigneKey;
}

/** Les paliers 0 à 3 : des champs et des cases de marché, de plus en plus de zones. */
const GRID_TIERS: readonly GridTier[] = [
  { cols: 3, rows: 2, zones: [3, 4], pots: 3, needs: 3, theme: "champs", consigne: "colors.consigne.ci" },
  { cols: 3, rows: 3, zones: [5, 5], pots: 3, needs: 3, theme: "champs", consigne: "colors.consigne" },
  { cols: 4, rows: 3, zones: [6, 6], pots: 3, needs: 3, theme: "marche", consigne: "colors.consigne" },
  { cols: 4, rows: 4, zones: [8, 8], pots: 3, needs: 3, theme: "marche", consigne: "colors.consigne" },
];

/** Le nombre de paliers : 0-3 cartes en grille, 4 la carte du Sénégal, 5 le graphe des classes. */
export const COLORS_TIER_COUNT = 6;

function generateGridMap(seed: string, tier: number): ColorsChallenge {
  const spec = GRID_TIERS[tier];
  const rng = seeded(`colors:${seed}:${tier}`);
  const cell = Math.floor(300 / spec.cols);
  for (let attempt = 0; attempt < 200; attempt++) {
    const count = rng.int(spec.zones[0], spec.zones[1]);
    const owner = growZones(rng, spec.cols, spec.rows, count);
    const grid = jitteredGrid(spec.cols, spec.rows, cell, cell * 0.16, rng);
    const regions: ColorsRegion[] = regionsFromCells(grid, owner, count).map((zone, z) => ({ id: `z${z}`, ...zone }));
    const edges = mapEdges(regions);
    const chi = chromaticNumber(regions.length, edges);
    if (chi > spec.pots || chi < spec.needs) continue;
    return {
      kind: "colors",
      id: `gen-colors-${tier}-${seed}`,
      consigne: spec.consigne,
      theme: spec.theme,
      width: spec.cols * cell + 8,
      height: spec.rows * cell + 8,
      regions,
      edges,
      pots: spec.pots,
      bravo: "colors.bravo",
    };
  }
  throw new Error(`colors: aucune carte pour ${seed}/${tier}`);
}

// ---------------------------------------------------------------------------
// La carte des régions du Sénégal (CM1)
// ---------------------------------------------------------------------------

/**
 * Le Sénégal sur une grille de 14 × 10 cases (nord en haut). Une lettre par
 * région, « g » la Gambie (un autre pays, qu'on ne colorie pas), « . » la mer
 * ou l'étranger. Les frontières sont approximatives : ce qui compte, ce sont
 * les voisins.
 */
const SENEGAL_ROWS = [
  "..SSSSS.......",
  "..LSSSSMMM....",
  ".TLLLLLMMMM...",
  "DTBLLLLMMMMC..",
  "DTBBAAACCCCCC.",
  ".TFFKAACCCCCC.",
  "..FKKAACCCCCC.",
  "..gggggggCCCC.",
  ".ZZHHOOOOOEEE.",
  ".ZZHHOOOOOEEE.",
] as const;

export const SENEGAL_REGIONS = [
  { letter: "D", id: "dakar", name: "Dakar" },
  { letter: "T", id: "thies", name: "Thiès" },
  { letter: "B", id: "diourbel", name: "Diourbel" },
  { letter: "F", id: "fatick", name: "Fatick" },
  { letter: "K", id: "kaolack", name: "Kaolack" },
  { letter: "A", id: "kaffrine", name: "Kaffrine" },
  { letter: "L", id: "louga", name: "Louga" },
  { letter: "S", id: "saint-louis", name: "Saint-Louis" },
  { letter: "M", id: "matam", name: "Matam" },
  { letter: "C", id: "tambacounda", name: "Tambacounda" },
  { letter: "E", id: "kedougou", name: "Kédougou" },
  { letter: "O", id: "kolda", name: "Kolda" },
  { letter: "H", id: "sedhiou", name: "Sédhiou" },
  { letter: "Z", id: "ziguinchor", name: "Ziguinchor" },
] as const;

/** Un nom long dans une région étroite : on le décale pour qu'il ne mange pas la voisine. */
const LABEL_NUDGE: Partial<Record<string, readonly [number, number]>> = { ziguinchor: [-13, 0], dakar: [3, 0] };

/** La carte du Sénégal : 14 régions, la Gambie en décor. `fixed` : des régions déjà peintes. */
export function senegalMap(id: string, fixed?: readonly (number | null)[]): ColorsChallenge {
  const cell = 24;
  const rows = SENEGAL_ROWS.length;
  const cols = SENEGAL_ROWS[0].length;
  // Une déformation fixe (la même graine) : la carte est toujours la même.
  const grid = jitteredGrid(cols, rows, cell, cell * 0.14, seeded("senegal"));
  const owner = SENEGAL_ROWS.map((line) =>
    [...line].map((letter) => {
      const at = SENEGAL_REGIONS.findIndex((region) => region.letter === letter);
      return at >= 0 ? at : letter === "g" ? SENEGAL_REGIONS.length : null;
    }),
  );
  const zones = regionsFromCells(grid, owner, SENEGAL_REGIONS.length + 1);
  const regions: ColorsRegion[] = SENEGAL_REGIONS.map((region, i) => {
    const nudge = LABEL_NUDGE[region.id] ?? [0, 0];
    return {
      id: region.id,
      name: region.name,
      voice: `colors.region.${region.id}` as PioConsigneKey,
      ...zones[i],
      at: [round(zones[i].at[0] + nudge[0]), round(zones[i].at[1] + nudge[1])] as const,
    };
  });
  const gambia = zones[SENEGAL_REGIONS.length];
  return {
    kind: "colors",
    id,
    consigne: "colors.consigne.senegal",
    theme: "carte",
    width: cols * cell + 8,
    height: rows * cell + 8,
    regions,
    edges: mapEdges(regions),
    decor: [{ polys: gambia.polys, at: gambia.at, name: "Gambie", voice: "colors.gambie" }],
    pots: 4,
    fixed,
    bravo: "colors.bravo.senegal",
  };
}

// ---------------------------------------------------------------------------
// Le graphe des classes (CM2) : le moins de couleurs possible
// ---------------------------------------------------------------------------

export const CLASS_NODES = [
  { id: "ci", name: "CI" },
  { id: "cp", name: "CP" },
  { id: "ce1", name: "CE1" },
  { id: "ce2", name: "CE2" },
  { id: "cm1", name: "CM1" },
  { id: "cm2", name: "CM2" },
  { id: "ci-b", name: "CI B" },
  { id: "cp-b", name: "CP B" },
] as const;

/** Les classes posées en rond, un peu bougées. */
export function classGraph(id: string, count: number, edges: readonly (readonly [number, number])[], rng?: Rng): ColorsChallenge {
  const width = 320;
  const height = 260;
  const regions: ColorsRegion[] = CLASS_NODES.slice(0, count).map((node, i) => {
    const angle = -Math.PI / 2 + (i * 2 * Math.PI) / count;
    const wobble = rng ? (rng.next() - 0.5) * 14 : 0;
    return {
      id: node.id,
      name: node.name,
      voice: `colors.classe.${node.id}` as PioConsigneKey,
      at: [round(width / 2 + (118 + wobble) * Math.cos(angle)), round(height / 2 + (96 + wobble) * Math.sin(angle))],
    };
  });
  const sorted = edges.map(([a, b]) => (a < b ? [a, b] : [b, a]) as [number, number]).sort((x, y) => x[0] - y[0] || x[1] - y[1]);
  return {
    kind: "colors",
    id,
    consigne: "colors.consigne.salles",
    theme: "salles",
    width,
    height,
    regions,
    edges: sorted,
    pots: 4,
    target: chromaticNumber(count, sorted),
    bravo: "colors.bravo.salles",
  };
}

function connected(n: number, edges: readonly (readonly [number, number])[]): boolean {
  const seen = new Set([0]);
  const stack = [0];
  while (stack.length) {
    const node = stack.pop()!;
    for (const [a, b] of edges) {
      const other = a === node ? b : b === node ? a : -1;
      if (other >= 0 && !seen.has(other)) {
        seen.add(other);
        stack.push(other);
      }
    }
  }
  return seen.size === n;
}

function generateClassGraph(seed: string): ColorsChallenge {
  const rng = seeded(`colors:${seed}:5`);
  for (let attempt = 0; attempt < 200; attempt++) {
    const count = rng.int(6, 8);
    const edges: [number, number][] = [];
    for (let i = 0; i < count; i++) {
      if (rng.next() < 0.8) edges.push([i, (i + 1) % count]);
      if (rng.next() < 0.45) edges.push([i, (i + 2) % count]);
    }
    const unique = [...new Map(edges.map(([a, b]) => [a < b ? `${a}-${b}` : `${b}-${a}`, [a, b] as [number, number]])).values()];
    if (!connected(count, unique)) continue;
    const chi = chromaticNumber(count, unique);
    if (chi !== 3) continue;
    return classGraph(`gen-colors-5-${seed}`, count, unique, rng);
  }
  throw new Error(`colors: aucun graphe pour ${seed}`);
}

/**
 * Un défi neuf, le même pour la même graine. Paliers : 0 CI (3-4 zones),
 * 1 CP (5), 2 CE1 (6), 3 CE2 (8, trois pots), 4 CM1 (le Sénégal, quelques
 * régions déjà peintes), 5 CM2 (le graphe des classes, le moins de couleurs).
 */
export function generateColors(seed: string, tier: number): ColorsChallenge {
  const t = Math.max(0, Math.min(COLORS_TIER_COUNT - 1, Math.floor(tier)));
  if (t <= 3) return generateGridMap(seed, t);
  if (t === 5) return generateClassGraph(seed);
  // Le Sénégal : une coloration à 4 couleurs, mélangée, dont on montre 3 à 5 régions.
  const rng = seeded(`colors:${seed}:4`);
  const base = senegalMap(`gen-colors-4-${seed}`);
  const full = colorGraph(base.regions.length, base.edges, 4)!;
  const swap = rng.shuffle([0, 1, 2, 3]);
  const shown = new Set(rng.shuffle([...base.regions.keys()]).slice(0, rng.int(3, 5)));
  return { ...base, fixed: full.map((color, i) => (shown.has(i) ? swap[color] : null)) };
}

/** L'aide : une coloration complète qui garde ce qui est bien peint (sinon, une neuve). */
export function solveColors(challenge: ColorsChallenge, paint: ColorsPaint): number[] | null {
  const k = challenge.target ?? challenge.pots;
  const clash = new Set(conflicts(challenge.edges, paint).flat());
  const keep = paint.map((color, i) => (color != null && !clash.has(i) && color < k ? color : null));
  return (
    colorGraph(challenge.regions.length, challenge.edges, k, keep) ??
    colorGraph(challenge.regions.length, challenge.edges, k, challenge.fixed ?? [])
  );
}
