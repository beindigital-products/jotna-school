/**
 * LES OUTILS DE LA VILLE (niveau 5, CM1) : la tortue qui dessine, le
 * binaire, le tri à la balance. Fonctions pures : l'écran et les tests s'en
 * servent, le verdict ne dépend jamais de l'affichage.
 */

// ---------------------------------------------------------------------------
// La tortue
// ---------------------------------------------------------------------------

/** Une commande de tortue : avancer de `steps` pas, ou tourner à droite de `angle` degrés. */
export type TurtleCmd = { kind: "forward"; steps: number } | { kind: "turn"; angle: number };

/** Un programme de tortue : une suite de commandes, répétée `times` fois. */
export interface TurtleProgram {
  times: number;
  body: readonly TurtleCmd[];
}

/** Un trait dessiné, d'un point à un autre. */
export type Segment = readonly [number, number, number, number];

const MAX_SEGMENTS = 200;

/**
 * Le dessin d'un programme : la tortue part de (0, 0), regarde vers la
 * droite, et tourne dans le sens des aiguilles d'une montre.
 */
export function drawTurtle(program: TurtleProgram): Segment[] {
  const segments: Segment[] = [];
  let x = 0;
  let y = 0;
  let heading = 0;
  for (let round = 0; round < program.times; round++) {
    for (const cmd of program.body) {
      if (cmd.kind === "turn") {
        heading = (heading + cmd.angle) % 360;
        continue;
      }
      const rad = (heading * Math.PI) / 180;
      const nx = x + Math.cos(rad) * cmd.steps;
      const ny = y + Math.sin(rad) * cmd.steps;
      segments.push([x, y, nx, ny]);
      x = nx;
      y = ny;
      if (segments.length >= MAX_SEGMENTS) return segments;
    }
  }
  return segments;
}

const round1 = (value: number) => Math.round(value * 10) / 10 + 0;

/** Un trait sans sens de parcours, arrondi : (A, B) et (B, A) sont le même trait. */
function segmentKey([x1, y1, x2, y2]: Segment): string {
  const a = `${round1(x1)},${round1(y1)}`;
  const b = `${round1(x2)},${round1(y2)}`;
  return a < b ? `${a}|${b}` : `${b}|${a}`;
}

/** Vrai quand deux dessins ont exactement les mêmes traits, quel que soit l'ordre. */
export function sameDrawing(a: readonly Segment[], b: readonly Segment[]): boolean {
  const left = new Set(a.map(segmentKey));
  const right = new Set(b.map(segmentKey));
  if (left.size !== right.size) return false;
  for (const key of left) if (!right.has(key)) return false;
  return true;
}

/** Le cadre d'un dessin, pour le mettre à l'échelle de l'écran. */
export function drawingBox(segments: readonly Segment[]): { minX: number; minY: number; maxX: number; maxY: number } {
  const xs = segments.flatMap(([x1, , x2]) => [x1, x2]);
  const ys = segments.flatMap(([, y1, , y2]) => [y1, y2]);
  return {
    minX: Math.min(0, ...xs),
    minY: Math.min(0, ...ys),
    maxX: Math.max(0, ...xs),
    maxY: Math.max(0, ...ys),
  };
}

// ---------------------------------------------------------------------------
// Le binaire
// ---------------------------------------------------------------------------

/** Les cartes à points, de gauche à droite : 8, 4, 2, 1. */
export const BINARY_CARDS = [8, 4, 2, 1] as const;

/** Le nombre que montrent les cartes retournées (vraies : face points visible). */
export function binaryValue(faceUp: readonly boolean[]): number {
  return faceUp.reduce((sum, up, rank) => sum + (up ? BINARY_CARDS[rank] : 0), 0);
}

/** L'écriture en 0 et 1 des cartes, comme on la lit : « 0101 » pour 5. */
export const binaryDigits = (faceUp: readonly boolean[]) => faceUp.map((up) => (up ? "1" : "0")).join("");

// ---------------------------------------------------------------------------
// Le tri à la balance
// ---------------------------------------------------------------------------

/** Vrai quand les sacs sont rangés du plus léger au plus lourd. */
export function isSortedLightToHeavy(weights: readonly number[]): boolean {
  return weights.every((weight, rank) => rank === 0 || weights[rank - 1] <= weight);
}

/** Les sacs après l'échange de deux places. */
export function swapBags<T>(bags: readonly T[], a: number, b: number): T[] {
  const next = [...bags];
  [next[a], next[b]] = [next[b], next[a]];
  return next;
}
