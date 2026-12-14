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

/** Les couleurs de tapis qu'il peut lire (niveau 4) : `r` rouge, `g` vert, `y` jaune. */
export type MatColor = "r" | "g" | "y";

/**
 * Ce que Bitou peut tester (niveaux 4 à 6). Un objet plutôt qu'un mot : une
 * condition peut porter un réglage (la couleur, le compte).
 */
export type Cond =
  | { kind: "atGoal" }
  | { kind: "stoneAhead" }
  | { kind: "freeAhead" }
  | { kind: "boltHere" }
  | { kind: "onColor"; color: MatColor }
  | { kind: "count"; atLeast: number };

/**
 * LE CATALOGUE FERMÉ DES BLOCS.
 * - `move` : une flèche absolue (niveaux 1 et 2) ; Bitou se tourne vers elle.
 * - `forward`, `turn`, `jump` : Bitou a un avant (niveau 3 et plus).
 * - `repeat`, `until` : les boucles, avec un nombre ou jusqu'à une condition.
 * - `if` : la condition, avec ou sans « sinon ».
 * - `call` : un bloc que l'enfant a nommé et rempli lui-même (niveau 5).
 */
export type Block =
  | { kind: "move"; dir: Dir }
  | { kind: "forward" }
  | { kind: "turn"; side: "left" | "right" }
  | { kind: "jump" }
  | { kind: "pick" }
  | { kind: "repeat"; times: number; body: readonly Block[] }
  | { kind: "until"; cond: Cond; body: readonly Block[] }
  | { kind: "if"; cond: Cond; then: readonly Block[]; else?: readonly Block[] }
  | { kind: "call"; name: string };

export interface Level {
  id: string;
  rows: readonly string[];
  /** Le nombre de cartes que l'enfant peut poser. */
  maxBlocks: number;
  /** Où Bitou regarde au départ (défaut : à droite). */
  heading?: Dir;
  /**
   * Le nombre de boulons à rapporter (niveau 5, « la boîte à nombre ») : la
   * réussite est d'en porter exactement autant, pas de tout ramasser.
   */
  goalCount?: number;
}

export interface Cell {
  row: number;
  col: number;
}

export type StepKind = "move" | "turn" | "jump" | "bump" | "pick" | "pick-miss";

export interface Step {
  /** La carte de premier rang qui a produit ce pas (à partir de 0). */
  index: number;
  kind: StepKind;
  /** Où est Bitou APRÈS ce pas. Un choc ne le déplace pas. */
  pos: Cell;
  /** Où il regarde après ce pas. */
  heading: Dir;
  /** Combien de boulons il porte après ce pas. */
  bolts: number;
}

/**
 * - `success` : sur la pile, tous les boulons ramassés (ou le compte atteint).
 * - `bump` : Bitou s'est cogné (pierre ou bord) ; le programme s'arrête là.
 * - `incomplete` : le programme est fini et Bitou n'a pas réussi.
 * - `limit` : le programme dépasse une borne (trop de cartes, trop profond,
 *   trop de pas, un bloc qui s'appelle sans fin). Bitou s'arrête.
 */
export type Outcome = "success" | "bump" | "incomplete" | "limit";

export interface RunResult {
  outcome: Outcome;
  steps: Step[];
  /** Les boulons ramassés, et ceux de la grille. */
  bolts: number;
  boltsTotal: number;
}

export interface RunOptions {
  /** Les blocs nommés par l'enfant : leur nom, leur contenu. */
  functions?: Readonly<Record<string, readonly Block[]>>;
}

/** Les bornes dures : une boucle folle s'arrête, un programme géant ne part pas. */
export const MAX_BLOCKS = 200;
export const MAX_DEPTH = 6;
export const MAX_STEPS = 2000;
/** Les tours de boucle ou de condition sans pas : une boucle vide s'arrête aussi. */
const MAX_TICKS = 20000;
/** La profondeur des appels de blocs nommés. */
const MAX_CALLS = 24;

const DELTA: Record<Dir, Cell> = {
  up: { row: -1, col: 0 },
  down: { row: 1, col: 0 },
  left: { row: 0, col: -1 },
  right: { row: 0, col: 1 },
};

const TURN: Record<"left" | "right", Record<Dir, Dir>> = {
  left: { up: "left", left: "down", down: "right", right: "up" },
  right: { up: "right", right: "down", down: "left", left: "up" },
};

const key = (cell: Cell) => `${cell.row},${cell.col}`;
const ahead = (cell: Cell, dir: Dir, by = 1): Cell => ({
  row: cell.row + DELTA[dir].row * by,
  col: cell.col + DELTA[dir].col * by,
});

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

/**
 * La pile à atteindre. Un niveau sans `P` n'a pas de pile : la réussite est
 * alors le compte de boulons (`goalCount`). Sans l'un ni l'autre, c'est une
 * faute d'écriture du niveau.
 */
export function goalOf(level: Level): Cell | null {
  const [goal] = findAll(level, "P");
  if (!goal && level.goalCount === undefined) throw new Error(`Niveau ${level.id} : pas de pile (P)`);
  return goal ?? null;
}

export const stonesOf = (level: Level): Cell[] => findAll(level, "S");
export const boltsOf = (level: Level): Cell[] => findAll(level, "o");

/** La couleur du tapis d'une case, ou `null`. */
export function colorAt(level: Level, cell: Cell): MatColor | null {
  const mark = level.rows[cell.row]?.[cell.col];
  return mark === "r" || mark === "g" || mark === "y" ? mark : null;
}

/** Vrai quand Bitou ne peut pas entrer dans cette case. */
function blocked(level: Level, cell: Cell): boolean {
  const line = level.rows[cell.row];
  if (line === undefined) return true;
  const mark = line[cell.col];
  return mark === undefined || mark === "S";
}

/** Vrai quand une PIERRE est dans la case (le bord n'est pas une pierre). */
function stone(level: Level, cell: Cell): boolean {
  return level.rows[cell.row]?.[cell.col] === "S";
}

const bodiesOf = (block: Block): (readonly Block[])[] =>
  block.kind === "repeat" || block.kind === "until"
    ? [block.body]
    : block.kind === "if"
      ? [block.then, block.else ?? []]
      : [];

/** Le nombre de cartes d'un programme : une boucle compte, et ce qu'elle contient aussi. */
export function countBlocks(program: readonly Block[]): number {
  return program.reduce(
    (total, block) => total + 1 + bodiesOf(block).reduce((sum, body) => sum + countBlocks(body), 0),
    0,
  );
}

function depthOf(program: readonly Block[]): number {
  return program.reduce(
    (deepest, block) =>
      Math.max(deepest, 1 + bodiesOf(block).reduce((most, body) => Math.max(most, depthOf(body)), 0)),
    0,
  );
}

export function runProgram(
  level: Level,
  program: readonly Block[],
  options: RunOptions = {},
): RunResult {
  const goal = goalOf(level);
  const remaining = new Set(boltsOf(level).map(key));
  const boltsTotal = remaining.size;
  const steps: Step[] = [];
  let pos = startOf(level);
  let heading: Dir = level.heading ?? "right";
  let outcome: Outcome | null = null;
  let ticks = 0;
  const functions = options.functions ?? {};

  const carried = () => boltsTotal - remaining.size;
  const result = (final: Outcome): RunResult => ({
    outcome: final,
    steps,
    bolts: carried(),
    boltsTotal,
  });

  const tooBig = (blocks: readonly Block[]) => countBlocks(blocks) > MAX_BLOCKS || depthOf(blocks) > MAX_DEPTH;
  if (tooBig(program) || Object.values(functions).some(tooBig)) return result("limit");

  const succeeded = () => {
    if (level.goalCount !== undefined) {
      const atPile = goal === null || (pos.row === goal.row && pos.col === goal.col);
      return carried() === level.goalCount && atPile;
    }
    return goal !== null && pos.row === goal.row && pos.col === goal.col && remaining.size === 0;
  };

  const test = (cond: Cond): boolean => {
    switch (cond.kind) {
      case "atGoal":
        return goal !== null && pos.row === goal.row && pos.col === goal.col;
      case "stoneAhead":
        return stone(level, ahead(pos, heading));
      case "freeAhead":
        return !blocked(level, ahead(pos, heading));
      case "boltHere":
        return remaining.has(key(pos));
      case "onColor":
        return colorAt(level, pos) === cond.color;
      case "count":
        return carried() >= cond.atLeast;
    }
  };

  const push = (index: number, kind: StepKind) => {
    steps.push({ index, kind, pos, heading, bolts: carried() });
    if (steps.length >= MAX_STEPS) outcome = "limit";
  };

  const tick = () => {
    ticks++;
    if (ticks > MAX_TICKS) outcome = "limit";
    return outcome === null;
  };

  const go = (index: number, target: Cell, kind: "move" | "jump") => {
    if (blocked(level, target)) {
      push(index, "bump");
      outcome = "bump";
    } else {
      pos = target;
      push(index, kind);
    }
  };

  const exec = (blocks: readonly Block[], top: number | null, calls: number) => {
    for (let i = 0; i < blocks.length && outcome === null; i++) {
      if (!tick()) return;
      const block = blocks[i];
      const index = top ?? i;
      switch (block.kind) {
        case "repeat": {
          const times = Math.max(0, Math.floor(block.times));
          for (let n = 0; n < times && outcome === null && tick(); n++) exec(block.body, index, calls);
          break;
        }
        case "until":
          while (outcome === null && !test(block.cond) && tick()) exec(block.body, index, calls);
          break;
        case "if":
          exec(test(block.cond) ? block.then : (block.else ?? []), index, calls);
          break;
        case "call": {
          // `Object.hasOwn` : un nom comme « constructor » ne doit pas tomber
          // sur ce qu'un objet hérite.
          const body = Object.hasOwn(functions, block.name) ? functions[block.name] : undefined;
          if (!Array.isArray(body)) break;
          if (calls >= MAX_CALLS) {
            outcome = "limit";
            break;
          }
          exec(body, index, calls + 1);
          break;
        }
        case "pick": {
          const here = key(pos);
          if (remaining.has(here)) {
            remaining.delete(here);
            push(index, "pick");
          } else {
            push(index, "pick-miss");
          }
          break;
        }
        case "turn":
          heading = TURN[block.side][heading];
          push(index, "turn");
          break;
        case "forward":
          go(index, ahead(pos, heading), "move");
          break;
        case "jump":
          go(index, ahead(pos, heading, 2), "jump");
          break;
        case "move":
          heading = block.dir;
          go(index, ahead(pos, block.dir), "move");
          break;
      }
      if (outcome === null && succeeded()) outcome = "success";
    }
  };

  if (succeeded()) return result("success");
  exec(program, null, 0);
  return result(outcome ?? "incomplete");
}

/** Les cartes dont le plus court chemin peut se servir. */
export type PathTool = "arrows" | "forward" | "turn" | "jump" | "pick";

/**
 * LE PLUS COURT PROGRAMME SANS BOUCLE : combien de cartes il faut au minimum
 * avec ces outils (par défaut, les flèches et « ramasse »). Sert à vérifier
 * qu'un niveau a une solution, et à fixer la troisième étoile. `null` : le
 * niveau est impossible, donc mal écrit.
 *
 * Un parcours en largeur sur (case, regard, boulons ramassés). Les grilles
 * ont 36 cases et 4 boulons au plus : quelques milliers d'états.
 */
export function shortestLength(
  level: Level,
  tools: readonly PathTool[] = ["arrows", "pick"],
): number | null {
  const goal = goalOf(level);
  const bolts = boltsOf(level).map(key);
  const full = (1 << bolts.length) - 1;
  const start = startOf(level);
  const has = (tool: PathTool) => tools.includes(tool);
  const pickAllowed = has("pick");
  type State = { pos: Cell; heading: Dir; mask: number };
  const id = (state: State) => `${key(state.pos)}|${state.heading}|${state.mask}`;
  const startState: State = { pos: start, heading: level.heading ?? "right", mask: 0 };
  const seen = new Set<string>([id(startState)]);
  let frontier: State[] = [startState];
  let length = 0;
  const count = (mask: number) => bolts.filter((_, bit) => mask & (1 << bit)).length;
  const done = (state: State) => {
    if (level.goalCount !== undefined) {
      const atPile = goal === null || (state.pos.row === goal.row && state.pos.col === goal.col);
      return count(state.mask) === level.goalCount && atPile;
    }
    return goal !== null && state.pos.row === goal.row && state.pos.col === goal.col && state.mask === full;
  };

  while (frontier.length > 0 && length <= 60) {
    const next: State[] = [];
    for (const state of frontier) {
      if (done(state)) return length;
      const candidates: State[] = [];
      const bolt = bolts.indexOf(key(state.pos));
      if (pickAllowed && bolt >= 0 && (state.mask & (1 << bolt)) === 0) {
        candidates.push({ ...state, mask: state.mask | (1 << bolt) });
      }
      if (has("arrows")) {
        for (const dir of Object.keys(DELTA) as Dir[]) {
          const pos = ahead(state.pos, dir);
          if (!blocked(level, pos)) candidates.push({ pos, heading: dir, mask: state.mask });
        }
      }
      if (has("forward")) {
        const pos = ahead(state.pos, state.heading);
        if (!blocked(level, pos)) candidates.push({ ...state, pos });
      }
      if (has("jump")) {
        const pos = ahead(state.pos, state.heading, 2);
        if (!blocked(level, pos)) candidates.push({ ...state, pos });
      }
      if (has("turn")) {
        candidates.push({ ...state, heading: TURN.left[state.heading] });
        candidates.push({ ...state, heading: TURN.right[state.heading] });
      }
      for (const candidate of candidates) {
        const cid = id(candidate);
        if (!seen.has(cid)) {
          seen.add(cid);
          next.push(candidate);
        }
      }
    }
    frontier = next;
    length++;
  }
  return null;
}
