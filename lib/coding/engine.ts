/**
 * LE MOTEUR DE « CODE AVEC PIO » : UN NIVEAU ET UN PROGRAMME ENTRENT, LES PAS
 * DE BITOU ET UN VERDICT SORTENT.
 *
 * Ce fichier est PUR : ni React, ni Convex, ni horloge. L'écran s'en sert pour
 * animer Bitou pas à pas ; le serveur s'en servira pour rejouer le programme et
 * juger la réussite lui-même (`docs/module-code.md`, §8.2). Aucun code d'enfant
 * n'est exécuté : un programme est une liste de blocs d'un catalogue fermé.
 *
 * LA GRILLE s'écrit en lignes de caractères, ce qui la rend lisible en revue :
 * `B` le départ de Bitou, `P` la pile à atteindre, `S` une pierre, `o` un
 * boulon à ramasser, `.` une case libre.
 *
 * LA RÈGLE DE RÉUSSITE : Bitou est sur la pile ET il a ramassé tous les boulons
 * de la grille. Le programme s'arrête à cet instant, même s'il reste des
 * cartes : un enfant qui a posé une flèche de trop après la pile a réussi.
 */

export type Dir = "up" | "down" | "left" | "right";

export type Block =
  | { kind: "move"; dir: Dir }
  | { kind: "pick" }
  | { kind: "repeat"; times: number; body: readonly Block[] };

export interface Level {
  id: string;
  rows: readonly string[];
  /** Le nombre de cartes que l'enfant peut poser. */
  maxBlocks: number;
}

export interface Cell {
  row: number;
  col: number;
}

export type StepKind = "move" | "bump" | "pick" | "pick-miss";

export interface Step {
  /** La carte de premier rang qui a produit ce pas (à partir de 0). */
  index: number;
  kind: StepKind;
  /** Où est Bitou APRÈS ce pas. Un choc ne le déplace pas. */
  pos: Cell;
  /** Combien de boulons il porte après ce pas. */
  bolts: number;
}

/**
 * - `success` : sur la pile, tous les boulons ramassés.
 * - `bump` : Bitou s'est cogné (pierre ou bord) ; le programme s'arrête là.
 * - `incomplete` : le programme est fini et Bitou n'a pas réussi.
 * - `limit` : le programme dépasse une borne (trop de cartes, trop profond,
 *   trop de pas). Bitou ne bouge pas, ou s'arrête.
 */
export type Outcome = "success" | "bump" | "incomplete" | "limit";

export interface RunResult {
  outcome: Outcome;
  steps: Step[];
  /** Les boulons ramassés, et ceux de la grille. */
  bolts: number;
  boltsTotal: number;
}

/** Les bornes dures : une boucle folle s'arrête, un programme géant ne part pas. */
export const MAX_BLOCKS = 200;
export const MAX_DEPTH = 6;
export const MAX_STEPS = 2000;

const DELTA: Record<Dir, Cell> = {
  up: { row: -1, col: 0 },
  down: { row: 1, col: 0 },
  left: { row: 0, col: -1 },
  right: { row: 0, col: 1 },
};

const key = (cell: Cell) => `${cell.row},${cell.col}`;

/** Toutes les cases qui portent ce caractère. */
function findAll(level: Level, mark: string): Cell[] {
  const cells: Cell[] = [];
  level.rows.forEach((line, row) => {
    for (let col = 0; col < line.length; col++) {
      if (line[col] === mark) cells.push({ row, col });
    }
  });
  return cells;
}

/** Où Bitou commence. Un niveau sans `B` est une faute d'écriture du niveau. */
export function startOf(level: Level): Cell {
  const [start] = findAll(level, "B");
  if (!start) throw new Error(`Niveau ${level.id} : pas de départ (B)`);
  return start;
}

/** La pile à atteindre. Un niveau sans `P` est une faute d'écriture du niveau. */
export function goalOf(level: Level): Cell {
  const [goal] = findAll(level, "P");
  if (!goal) throw new Error(`Niveau ${level.id} : pas de pile (P)`);
  return goal;
}

export const stonesOf = (level: Level): Cell[] => findAll(level, "S");
export const boltsOf = (level: Level): Cell[] => findAll(level, "o");

/** Vrai quand Bitou ne peut pas entrer dans cette case. */
function blocked(level: Level, cell: Cell): boolean {
  const line = level.rows[cell.row];
  if (line === undefined) return true;
  const mark = line[cell.col];
  return mark === undefined || mark === "S";
}

/** Le nombre de cartes d'un programme : une boucle compte, et ce qu'elle contient aussi. */
export function countBlocks(program: readonly Block[]): number {
  return program.reduce(
    (total, block) =>
      total + 1 + (block.kind === "repeat" ? countBlocks(block.body) : 0),
    0,
  );
}

function depthOf(program: readonly Block[]): number {
  return program.reduce(
    (deepest, block) =>
      Math.max(deepest, block.kind === "repeat" ? 1 + depthOf(block.body) : 1),
    0,
  );
}

export function runProgram(level: Level, program: readonly Block[]): RunResult {
  const goal = goalOf(level);
  const remaining = new Set(boltsOf(level).map(key));
  const boltsTotal = remaining.size;
  const steps: Step[] = [];
  let pos = startOf(level);
  let outcome: Outcome | null = null;

  const result = (final: Outcome): RunResult => ({
    outcome: final,
    steps,
    bolts: boltsTotal - remaining.size,
    boltsTotal,
  });

  if (countBlocks(program) > MAX_BLOCKS || depthOf(program) > MAX_DEPTH) {
    return result("limit");
  }

  const push = (index: number, kind: StepKind) => {
    steps.push({ index, kind, pos, bolts: boltsTotal - remaining.size });
    if (steps.length >= MAX_STEPS) outcome = "limit";
  };

  const exec = (blocks: readonly Block[], top: number | null) => {
    for (let i = 0; i < blocks.length && outcome === null; i++) {
      const block = blocks[i];
      const index = top ?? i;
      if (block.kind === "repeat") {
        const times = Math.max(0, Math.floor(block.times));
        for (let n = 0; n < times && outcome === null; n++) {
          exec(block.body, index);
        }
      } else if (block.kind === "pick") {
        const here = key(pos);
        if (remaining.has(here)) {
          remaining.delete(here);
          push(index, "pick");
        } else {
          push(index, "pick-miss");
        }
      } else {
        const delta = DELTA[block.dir];
        const next = { row: pos.row + delta.row, col: pos.col + delta.col };
        if (blocked(level, next)) {
          push(index, "bump");
          outcome = "bump";
        } else {
          pos = next;
          push(index, "move");
        }
      }
      const arrived = pos.row === goal.row && pos.col === goal.col;
      if (outcome === null && arrived && remaining.size === 0) {
        outcome = "success";
      }
    }
  };

  exec(program, null);
  return result(outcome ?? "incomplete");
}

/**
 * LE PLUS COURT PROGRAMME SANS BOUCLE : combien de cartes (flèches et
 * « ramasse ») il faut au minimum. Sert à vérifier qu'un niveau a une
 * solution, et à fixer la troisième étoile. `null` : le niveau est
 * impossible, donc mal écrit.
 *
 * Un parcours en largeur sur (case, boulons ramassés). Les grilles ont 25
 * cases et 3 boulons au plus : quelques centaines d'états.
 */
export function shortestLength(level: Level): number | null {
  const goal = goalOf(level);
  const bolts = boltsOf(level).map(key);
  const full = (1 << bolts.length) - 1;
  const start = startOf(level);
  const seen = new Set<string>([`${key(start)}|0`]);
  let frontier: { pos: Cell; mask: number }[] = [{ pos: start, mask: 0 }];
  let length = 0;

  while (frontier.length > 0) {
    const next: typeof frontier = [];
    for (const state of frontier) {
      const arrived =
        state.pos.row === goal.row && state.pos.col === goal.col;
      if (arrived && state.mask === full) return length;

      const candidates: typeof frontier = [];
      const bolt = bolts.indexOf(key(state.pos));
      if (bolt >= 0 && (state.mask & (1 << bolt)) === 0) {
        candidates.push({ pos: state.pos, mask: state.mask | (1 << bolt) });
      }
      for (const delta of Object.values(DELTA)) {
        const pos = {
          row: state.pos.row + delta.row,
          col: state.pos.col + delta.col,
        };
        if (!blocked(level, pos)) candidates.push({ pos, mask: state.mask });
      }
      for (const candidate of candidates) {
        const id = `${key(candidate.pos)}|${candidate.mask}`;
        if (!seen.has(id)) {
          seen.add(id);
          next.push(candidate);
        }
      }
    }
    frontier = next;
    length++;
  }
  return null;
}
