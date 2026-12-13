/**
 * « LA GRUE DU PORT » : PROGRAMMER UNE GRUE AVEC DES CARTES, DES FONCTIONS
 * ET, EN CM2, LA RÉCURSION (inspiré de Cargo-Bot et de RoboZZle).
 *
 * Le port de Dakar : 3 à 5 piles de caisses colorées, une grue au-dessus.
 * Trois gestes : ⬅, ➡, ⬇ (descendre : la pince attrape la caisse du dessus
 * si elle est vide, pose la sienne sinon). Jusqu'à trois lignes de fonction
 * (F1, F2, F3) aux cases comptées. Une carte peut porter un drapeau : elle ne
 * joue que si la pince tient cette couleur (ou, en CM2, si elle est vide).
 *
 * LES RÈGLES DU SIMULATEUR (déterministe, rejouable au serveur) :
 * - la ligne PRINCIPALE joue de gauche à droite ; une carte F1 joue toute la
 *   ligne F1 puis revient (une pile d'appels) ;
 * - LE BUT EST VÉRIFIÉ APRÈS CHAQUE PAS, comme dans Cargo-Bot : dès que les
 *   piles ressemblent à l'image du but, pince vide, la grue s'arrête et c'est
 *   gagné. C'est ce qui permet à une fonction qui s'appelle elle-même de
 *   s'arrêter au bon moment ;
 * - la grue qui sort du port s'arrête (« mur »), une pile qui dépasserait
 *   `CRANE_MAX_HEIGHT` caisses aussi (« trop haut ») ;
 * - au-delà de `CRANE_STEP_CAP` pas, la grue « tourne en rond ».
 *
 * Le générateur ne tire JAMAIS un but au hasard libre (il pourrait ne pas
 * tenir dans les cases) : il tire une FAMILLE paramétrée, dont la solution
 * de référence est écrite d'avance, puis il fabrique le but en la jouant.
 */

import type { PioConsigneKey } from "../consignes";
import { seeded } from "../generator";

// ---------------------------------------------------------------------------
// Le type du défi
// ---------------------------------------------------------------------------

export type CraneColor = "r" | "b" | "y" | "g";
export type CraneFlag = CraneColor | "empty";
export type CraneOp = "left" | "right" | "down" | "f1" | "f2" | "f3";
export type CraneLineName = "main" | "f1" | "f2" | "f3";
export type CraneFn = Exclude<CraneLineName, "main">;

export interface CraneCard {
  op: CraneOp;
  flag?: CraneFlag;
}

export type CraneProgram = { main: readonly CraneCard[] } & Partial<Record<CraneFn, readonly CraneCard[]>>;

export type CraneFamily =
  | "move1"
  | "move2"
  | "stack"
  | "row"
  | "double"
  | "sort"
  | "recStack"
  | "recRow"
  | "recSort";

export interface CraneChallenge {
  kind: "crane";
  id: string;
  consigne: PioConsigneKey;
  family: CraneFamily;
  /** Les piles du départ, de gauche à droite, chaque pile du bas vers le haut. */
  stacks: readonly (readonly CraneColor[])[];
  /** L'image du but : les piles attendues, pince vide. */
  goal: readonly (readonly CraneColor[])[];
  /** La colonne où la grue commence. */
  start: number;
  /** Le nombre de cases de chaque ligne ; une fonction absente n'a pas de ligne. */
  slots: { main: number } & Partial<Record<CraneFn, number>>;
  /** Les drapeaux de la palette ([] : pas de drapeau dans ce défi). */
  flags: readonly CraneFlag[];
  /** Une fonction peut-elle appeler elle-même (ou une fonction d'avant) ? */
  recursion: boolean;
  /** La solution de référence : elle gagne, et son nombre de cartes donne la troisième étoile. */
  reference: CraneProgram;
  /** Ce que Pio dit à la première aide (le but, dit autrement). */
  help: PioConsigneKey;
}

export const CRANE_MAX_HEIGHT = 6;
export const CRANE_STEP_CAP = 200;
export const CRANE_FNS: readonly CraneFn[] = ["f1", "f2", "f3"];
export const CRANE_LINES_ORDER: readonly CraneLineName[] = ["main", "f1", "f2", "f3"];

// ---------------------------------------------------------------------------
// Le simulateur
// ---------------------------------------------------------------------------

export interface CraneState {
  stacks: readonly (readonly CraneColor[])[];
  pos: number;
  held: CraneColor | null;
}

/** Ce que fait un pas, pour l'animer. */
export type CraneAction =
  | { kind: "move"; from: number; to: number }
  | { kind: "pick"; col: number; color: CraneColor }
  | { kind: "drop"; col: number; color: CraneColor }
  | { kind: "grabNothing"; col: number }
  | { kind: "skip" }
  | { kind: "call"; fn: CraneFn }
  | { kind: "wall"; dir: "left" | "right" }
  | { kind: "tooHigh"; col: number };

export interface CraneFrame {
  /** La carte jouée : sa ligne et sa place dans la ligne. */
  at: { line: CraneLineName; index: number };
  action: CraneAction;
  /** L'état APRÈS ce pas. */
  state: CraneState;
}

export type CraneOutcome = "win" | "end" | "wall" | "tooHigh" | "loop";

export interface CraneRun {
  outcome: CraneOutcome;
  frames: CraneFrame[];
  final: CraneState;
}

export const initialState = (challenge: Pick<CraneChallenge, "stacks" | "start">): CraneState => ({
  stacks: challenge.stacks.map((stack) => [...stack]),
  pos: challenge.start,
  held: null,
});

export function sameStacks(a: readonly (readonly CraneColor[])[], b: readonly (readonly CraneColor[])[]): boolean {
  return a.length === b.length && a.every((stack, i) => stack.length === b[i].length && stack.every((c, j) => c === b[i][j]));
}

export const atGoal = (state: CraneState, goal: readonly (readonly CraneColor[])[]) =>
  state.held === null && sameStacks(state.stacks, goal);

const flagHolds = (flag: CraneFlag | undefined, held: CraneColor | null) =>
  flag === undefined ? true : flag === "empty" ? held === null : held === flag;

/** Un pas de geste (⬅ ➡ ⬇) : le nouvel état, ou l'arrêt (mur, trop haut). */
function act(state: CraneState, op: "left" | "right" | "down"): { action: CraneAction; state: CraneState; stop?: CraneOutcome } {
  const width = state.stacks.length;
  if (op === "left" || op === "right") {
    const to = state.pos + (op === "left" ? -1 : 1);
    if (to < 0 || to >= width) return { action: { kind: "wall", dir: op }, state, stop: "wall" };
    return { action: { kind: "move", from: state.pos, to }, state: { ...state, pos: to } };
  }
  const col = state.pos;
  const stack = state.stacks[col];
  if (state.held === null) {
    if (stack.length === 0) return { action: { kind: "grabNothing", col }, state };
    const color = stack[stack.length - 1];
    const stacks = state.stacks.map((s, i) => (i === col ? s.slice(0, -1) : s));
    return { action: { kind: "pick", col, color }, state: { ...state, stacks, held: color } };
  }
  if (stack.length >= CRANE_MAX_HEIGHT) return { action: { kind: "tooHigh", col }, state, stop: "tooHigh" };
  const color = state.held;
  const stacks = state.stacks.map((s, i) => (i === col ? [...s, color] : s));
  return { action: { kind: "drop", col, color }, state: { ...state, stacks, held: null } };
}

/**
 * Joue un programme jusqu'au but, au bout des cartes, à un arrêt, ou au
 * plafond de pas. Chaque carte jouée (même sautée, même un appel) compte un pas.
 */
export function runCrane(
  challenge: Pick<CraneChallenge, "stacks" | "start" | "goal">,
  program: CraneProgram,
  cap = CRANE_STEP_CAP,
): CraneRun {
  let state = initialState(challenge);
  const frames: CraneFrame[] = [];
  const stack: { line: CraneLineName; pc: number }[] = [{ line: "main", pc: 0 }];
  const lineOf = (name: CraneLineName) => (name === "main" ? program.main : program[name] ?? []);
  if (atGoal(state, challenge.goal)) return { outcome: "win", frames, final: state };
  while (stack.length > 0) {
    const top = stack[stack.length - 1];
    const cards = lineOf(top.line);
    if (top.pc >= cards.length) {
      stack.pop();
      continue;
    }
    if (frames.length >= cap) return { outcome: "loop", frames, final: state };
    const index = top.pc;
    const card = cards[index];
    top.pc++;
    const at = { line: top.line, index };
    if (!flagHolds(card.flag, state.held)) {
      frames.push({ at, action: { kind: "skip" }, state });
      continue;
    }
    if (card.op === "f1" || card.op === "f2" || card.op === "f3") {
      frames.push({ at, action: { kind: "call", fn: card.op }, state });
      // Un appel en dernière carte ne garde pas la ligne finie sur la pile :
      // une récursion terminale ne fait pas grossir la pile d'appels.
      if (top.pc >= cards.length) stack.pop();
      stack.push({ line: card.op, pc: 0 });
      continue;
    }
    const result = act(state, card.op);
    state = result.state;
    frames.push({ at, action: result.action, state });
    if (result.stop) return { outcome: result.stop, frames, final: state };
    if (atGoal(state, challenge.goal)) return { outcome: "win", frames, final: state };
  }
  return { outcome: "end", frames, final: state };
}

/** Le nombre de cartes d'un programme (toutes lignes comprises). */
export const cardCount = (program: CraneProgram) =>
  program.main.length + CRANE_FNS.reduce((sum, fn) => sum + (program[fn]?.length ?? 0), 0);

/** Les lignes que ce défi propose, dans l'ordre. */
export const craneLines = (challenge: Pick<CraneChallenge, "slots">): CraneLineName[] =>
  CRANE_LINES_ORDER.filter((line) => line === "main" || challenge.slots[line as CraneFn] !== undefined);

/** Les cartes de la palette : les trois gestes, puis une carte par fonction. */
export const cranePalette = (challenge: Pick<CraneChallenge, "slots">): CraneOp[] => [
  "left",
  "right",
  "down",
  ...CRANE_FNS.filter((fn) => challenge.slots[fn] !== undefined),
];

/**
 * Cette carte peut-elle aller dans cette ligne ? Sans récursion, une fonction
 * n'appelle que les fonctions APRÈS elle (F1 appelle F2, jamais F1) : aucune
 * boucle possible. La ligne principale appelle toutes les fonctions.
 */
export function cardAllowed(challenge: Pick<CraneChallenge, "slots" | "recursion">, line: CraneLineName, op: CraneOp): boolean {
  if (op === "left" || op === "right" || op === "down") return true;
  if (challenge.slots[op] === undefined) return false;
  if (line === "main" || challenge.recursion) return true;
  return CRANE_FNS.indexOf(op) > CRANE_FNS.indexOf(line);
}

/** Le programme tient-il dans les cases, avec des cartes et des drapeaux permis ? */
export function programFits(challenge: CraneChallenge, program: CraneProgram): boolean {
  return craneLines(challenge).every((line) => {
    const cards = line === "main" ? program.main : program[line as CraneFn] ?? [];
    const room = line === "main" ? challenge.slots.main : challenge.slots[line as CraneFn] ?? 0;
    return (
      cards.length <= room &&
      cards.every((card) => cardAllowed(challenge, line, card.op) && (card.flag === undefined || challenge.flags.includes(card.flag)))
    );
  }) && CRANE_FNS.every((fn) => challenge.slots[fn] !== undefined || (program[fn]?.length ?? 0) === 0);
}

/** Les colonnes qui changent entre le départ et le but (l'aide n° 2 les fait briller). */
export const changedColumns = (challenge: Pick<CraneChallenge, "stacks" | "goal">): number[] =>
  challenge.stacks.flatMap((stack, i) => (sameStacks([stack], [challenge.goal[i]]) ? [] : [i]));

/**
 * Les k premières cartes de la référence, ligne après ligne (principale, F1,
 * F2, F3) : l'aide n° 3 et suivantes les posent, une de plus à chaque appui.
 */
export function referencePrefix(reference: CraneProgram, k: number): CraneProgram {
  let left = k;
  const take = (cards: readonly CraneCard[] | undefined) => {
    if (!cards) return undefined;
    const part = cards.slice(0, Math.max(0, left));
    left -= part.length;
    return part;
  };
  const main = take(reference.main) ?? [];
  const result: { main: readonly CraneCard[] } & Partial<Record<CraneFn, readonly CraneCard[]>> = { main };
  for (const fn of CRANE_FNS) {
    const cards = take(reference[fn]);
    if (cards) result[fn] = cards;
  }
  return result;
}

// ---------------------------------------------------------------------------
// Le générateur : des familles paramétrées, chacune avec sa référence
// ---------------------------------------------------------------------------

type Rng = ReturnType<typeof seeded>;
const COLORS: readonly CraneColor[] = ["r", "b", "y", "g"];
const L: CraneCard = { op: "left" };
const R: CraneCard = { op: "right" };
const D: CraneCard = { op: "down" };
const F1: CraneCard = { op: "f1" };
const F2: CraneCard = { op: "f2" };
const times = <T,>(n: number, item: T): T[] => Array.from({ length: n }, () => item);
const walk = (from: number, to: number): CraneCard[] => times(Math.abs(to - from), to > from ? R : L);

interface Draft {
  family: CraneFamily;
  stacks: CraneColor[][];
  start: number;
  slots: CraneChallenge["slots"];
  flags: CraneFlag[];
  recursion: boolean;
  reference: CraneProgram;
  /** Un programme qui s'arrête et mène au même but (la référence récursive, elle, ne s'arrête qu'au but). */
  goalBy?: CraneProgram;
}

const CONSIGNE: Record<CraneFamily, PioConsigneKey> = {
  move1: "crane.c.move1",
  move2: "crane.c.move2",
  stack: "crane.c.stack",
  row: "crane.c.row",
  double: "crane.c.double",
  sort: "crane.c.sort",
  recStack: "crane.c.recStack",
  recRow: "crane.c.recRow",
  recSort: "crane.c.recSort",
};

const HELP: Record<CraneFamily, PioConsigneKey> = {
  move1: "crane.aide.move",
  move2: "crane.aide.move",
  stack: "crane.aide.repeat",
  row: "crane.aide.repeat",
  double: "crane.aide.double",
  sort: "crane.aide.sort",
  recStack: "crane.aide.rec",
  recRow: "crane.aide.rec",
  recSort: "crane.aide.recSort",
};

/** Une pile au hasard de 0 à `max` caisses. */
const randomStack = (rng: Rng, max: number): CraneColor[] => times(rng.int(0, max), 0).map(() => rng.pick(COLORS));

/** CE1 : déplacer une caisse (ou deux), cartes seules. */
function draftMove(rng: Rng, moves: 1 | 2): Draft | null {
  const width = rng.int(3, 4);
  const stacks = times(width, 0).map(() => randomStack(rng, 2));
  const start = rng.int(0, width - 1);
  const main: CraneCard[] = [];
  let pos = start;
  const sim = stacks.map((s) => [...s]);
  for (let m = 0; m < moves; m++) {
    // Deux caisses DIFFÉRENTES bougent : on ne reprend pas celle qu'on vient de poser.
    const sources = sim.flatMap((s, i) => (s.length > 0 && !(m > 0 && i === pos) ? [i] : []));
    if (sources.length === 0) return null;
    const a = rng.pick(sources);
    const b = rng.pick(sim.flatMap((s, i) => (i !== a && s.length < 3 ? [i] : [])));
    if (b === undefined) return null;
    main.push(...walk(pos, a), D, ...walk(a, b), D);
    sim[b].push(sim[a].pop()!);
    pos = b;
  }
  if (main.length > 10) return null;
  return {
    family: moves === 1 ? "move1" : "move2",
    stacks,
    start,
    slots: { main: Math.min(10, main.length + 2) },
    flags: [],
    recursion: false,
    reference: { main },
  };
}

/** Une pile de `n` caisses à décaler d'une colonne (vers la droite ou la gauche). */
function draftStack(rng: Rng, recursive: boolean): Draft {
  const n = recursive ? rng.int(4, 6) : rng.int(2, 4);
  const width = 3;
  const toRight = rng.next() < 0.5;
  const from = toRight ? rng.int(0, 1) : rng.int(1, 2);
  const stacks: CraneColor[][] = times(width, 0).map(() => []);
  stacks[from] = times(n, 0).map(() => rng.pick(COLORS));
  const go = toRight ? R : L;
  const back = toRight ? L : R;
  const f1 = [D, go, D, back];
  return recursive
    ? {
        family: "recStack",
        stacks,
        start: from,
        slots: { main: 1, f1: 5 },
        flags: [],
        recursion: true,
        reference: { main: [F1], f1: [...f1, F1] },
        goalBy: { main: times(n, F1), f1 },
      }
    : { family: "stack", stacks, start: from, slots: { main: n, f1: 4 }, flags: [], recursion: false, reference: { main: times(n, F1), f1 } };
}

/** Une rangée de `n` caisses, une par colonne : chacune avance d'une place vers la droite. */
function draftRow(rng: Rng, recursive: boolean): Draft {
  const n = recursive ? rng.int(3, 4) : rng.int(2, 3);
  const width = n + 1;
  const stacks: CraneColor[][] = times(width, 0).map((_, i) => (i < n ? [rng.pick(COLORS)] : []));
  const f1 = [D, R, D, L, L];
  // La dernière caisse posée, la grue repartirait vers le bord : le but se fabrique sans ce retour.
  const goalBy: CraneProgram = { main: [...times(n - 1, F1), D, R, D], f1 };
  return recursive
    ? {
        family: "recRow",
        stacks,
        start: n - 1,
        slots: { main: 1, f1: 6 },
        flags: [],
        recursion: true,
        reference: { main: [F1], f1: [...f1, F1] },
        goalBy,
      }
    : { family: "row", stacks, start: n - 1, slots: { main: n, f1: 5 }, flags: [], recursion: false, reference: { main: times(n, F1), f1 }, goalBy };
}

/** CM1 : deux (ou trois) piles de `m` caisses, chacune décalée d'une place. F2 déplace une caisse, F1 une pile. */
function draftDouble(rng: Rng): Draft {
  const m = rng.int(2, 3);
  const k = 2;
  const width = 2 * k;
  const stacks: CraneColor[][] = times(width, 0).map((_, i) => (i % 2 === 0 ? times(m, 0).map(() => rng.pick(COLORS)) : []));
  return {
    family: "double",
    stacks,
    start: 0,
    slots: { main: k, f1: m + 2, f2: 4 },
    flags: [],
    recursion: false,
    reference: { main: times(k, F1), f1: [...times(m, F2), R, R], f2: [D, R, D, L] },
    // La dernière pile posée, la grue repartirait vers le bord : le but se fabrique sans ce dernier trajet.
    goalBy: { main: [...times(k - 1, F1), ...times(m, F2)], f1: [...times(m, F2), R, R], f2: [D, R, D, L] },
  };
}

/** Une pile mélangée de deux couleurs, au milieu : chaque couleur va de son côté. */
function draftSort(rng: Rng, recursive: boolean): Draft {
  const [left, right] = rng.shuffle(COLORS).slice(0, 2);
  const n = recursive ? rng.int(4, 6) : rng.int(3, 4);
  let pile: CraneColor[] = [];
  while (!(pile.includes(left) && pile.includes(right))) pile = times(n, 0).map(() => rng.pick([left, right]));
  const stacks: CraneColor[][] = [[], pile, []];
  const f2 = [L, D, R];
  const f3 = [R, D, L];
  const call: CraneCard[] = [D, { op: "f2", flag: left }, { op: "f3", flag: right }];
  return recursive
    ? {
        family: "recSort",
        stacks,
        start: 1,
        slots: { main: 1, f1: 4, f2: 3, f3: 3 },
        flags: [left, right, "empty"],
        recursion: true,
        reference: { main: [F1], f1: [...call, F1], f2, f3 },
        goalBy: { main: times(n, F1), f1: call, f2, f3 },
      }
    : {
        family: "sort",
        stacks,
        start: 1,
        slots: { main: n, f1: 3, f2: 3, f3: 3 },
        flags: [left, right],
        recursion: false,
        reference: { main: times(n, F1), f1: call, f2, f3 },
      };
}

/** Les familles de chaque palier : 0 = CE1, 1 = CE2, 2 = CM1, 3 = CM2. */
const TIER_FAMILIES: readonly (readonly CraneFamily[])[] = [
  ["move1", "move2"],
  ["stack", "row"],
  ["double", "sort"],
  ["recStack", "recRow", "recSort"],
];

function draftFamily(family: CraneFamily, rng: Rng): Draft | null {
  switch (family) {
    case "move1":
      return draftMove(rng, 1);
    case "move2":
      return draftMove(rng, 2);
    case "stack":
      return draftStack(rng, false);
    case "recStack":
      return draftStack(rng, true);
    case "row":
      return draftRow(rng, false);
    case "recRow":
      return draftRow(rng, true);
    case "double":
      return draftDouble(rng);
    case "sort":
      return draftSort(rng, false);
    case "recSort":
      return draftSort(rng, true);
  }
}

/** Fabrique le but en jouant la référence ; refuse un défi déjà résolu au départ. */
function finish(draft: Draft, id: string): CraneChallenge | null {
  const base = { stacks: draft.stacks, start: draft.start, goal: [] as CraneColor[][] };
  // Sans but (vide, jamais atteint), la référence se joue jusqu'au bout.
  const played = runCrane({ ...base, goal: [[], [], [], [], [], [], [], [], []] }, draft.goalBy ?? draft.reference);
  if (played.outcome !== "end" || played.final.held !== null) return null;
  const goal = played.final.stacks.map((stack) => [...stack]);
  if (sameStacks(goal, draft.stacks)) return null;
  const challenge: CraneChallenge = {
    kind: "crane",
    id,
    consigne: CONSIGNE[draft.family],
    family: draft.family,
    stacks: draft.stacks,
    goal,
    start: draft.start,
    slots: draft.slots,
    flags: draft.flags,
    recursion: draft.recursion,
    reference: draft.reference,
    help: HELP[draft.family],
  };
  return craneChallengeOk(challenge) ? challenge : null;
}

/** Un défi d'une famille donnée (le contenu figé en vient). */
export function generateCraneFamily(seed: string, family: CraneFamily, id = `crane-${family}-${seed}`): CraneChallenge {
  const rng = seeded(`${seed}|crane|${family}`);
  for (let tries = 0; tries < 200; tries++) {
    const draft = draftFamily(family, rng);
    const made = draft && finish(draft, id);
    if (made) return made;
  }
  throw new Error(`crane: aucune grille pour ${family}`);
}

/** Un défi neuf, déterminé par la graine : palier 0 (CE1) à 3 (CM2). */
export function generateCrane(seed: string, tier: number): CraneChallenge {
  const rank = Math.max(0, Math.min(3, Math.round(tier)));
  const family = seeded(`${seed}|crane-family|${rank}`).pick(TIER_FAMILIES[rank]);
  return generateCraneFamily(seed, family, `crane-${rank}-${seed}`);
}

/**
 * Le défi tient-il debout ? La référence tient dans les cases, gagne, et le
 * départ n'est pas déjà le but. Sans récursion, le programme à plat ne tient
 * pas dans la ligne principale dès qu'il y a une fonction (sinon F1 ne sert à rien).
 */
export function craneChallengeOk(challenge: CraneChallenge): boolean {
  if (challenge.stacks.length !== challenge.goal.length) return false;
  if (challenge.stacks.length < 3 || challenge.stacks.length > 5) return false;
  if (challenge.start < 0 || challenge.start >= challenge.stacks.length) return false;
  if (sameStacks(challenge.stacks, challenge.goal)) return false;
  if (challenge.stacks.some((s) => s.length > CRANE_MAX_HEIGHT) || challenge.goal.some((s) => s.length > CRANE_MAX_HEIGHT)) return false;
  if (!programFits(challenge, challenge.reference)) return false;
  if (runCrane(challenge, challenge.reference).outcome !== "win") return false;
  if (challenge.slots.f1 !== undefined) {
    const flat = runCrane(challenge, challenge.reference).frames.filter((f) => f.action.kind !== "call" && f.action.kind !== "skip").length;
    if (flat <= challenge.slots.main) return false;
  }
  return true;
}
