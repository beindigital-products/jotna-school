/**
 * « LES BOÎTES DE PIO » : DES VARIABLES, UN TAPIS QUI APPORTE DES NOMBRES.
 *
 * Inspiré de Human Resource Machine, en version enfant. Au marché, des paniers
 * de mangues arrivent sur le tapis ENTRÉE ; Bitou les prend un par un, les
 * range dans des boîtes étiquetées A, B, C, calcule, et les pose sur le tapis
 * SORTIE. L'enfant écrit le programme de Bitou avec des cartes.
 *
 * - `predict` (CE2, « suivre ») : un petit programme est donné, l'enfant
 *   prédit ce qu'il y a dans la boîte A à la fin ;
 * - `build` (CM1, CM2) : l'enfant compose le programme d'une tâche. Le jeu le
 *   teste sur l'exemple montré, PUIS sur trois clients cachés (l'épreuve
 *   surprise). Réussi seulement si tout passe.
 *
 * Règles de la machine (celles de Human Resource Machine, simplifiées) :
 * - `prends` met dans la main le premier nombre du tapis ; tapis vide, le
 *   programme s'arrête (c'est la seule fin normale, avec la dernière carte) ;
 * - `donne` pose la main sur la sortie : la main se vide ;
 * - `range dans A` copie la main dans A (la main garde son nombre) ;
 * - `copie A` copie A dans la main ;
 * - `+ A`, `− A`, `+ 1`, `− 1` changent la main ;
 * - une marque (★ ou ☾) ne fait rien : elle donne un endroit où sauter ;
 * - `saute à ★`, `si 0 saute à ★`, `si moins que 0 saute à ★`.
 *
 * Tout est pur et déterministe : le hasard vient de `seeded`.
 */

import type { PioConsigneKey } from "../consignes";
import { seeded } from "../generator";

export type BoxName = "A" | "B" | "C";
export type BoxMark = "star" | "moon";

/** Une carte, écrite en court (« store:A », « jz:star »). */
export type BoxCardCode =
  | "in"
  | "out"
  | "inc"
  | "dec"
  | `store:${BoxName}`
  | `load:${BoxName}`
  | `add:${BoxName}`
  | `sub:${BoxName}`
  | `mark:${BoxMark}`
  | `jump:${BoxMark}`
  | `jz:${BoxMark}`
  | `jn:${BoxMark}`;

/** Les familles de tâches, chacune avec sa solution écrite à la main. */
export type BoxTask =
  | "copy"
  | "plusOne"
  | "double"
  | "triple"
  | "pairSum"
  | "diff"
  | "nonzero"
  | "nonzeroDouble"
  | "countdown"
  | "max"
  | "min"
  | "gap";

interface BoxesBase {
  kind: "boxes";
  id: string;
  consigne: PioConsigneKey;
  /** Ce que Pio dit à la victoire. */
  bravo: PioConsigneKey;
  /** Les boîtes posées sur l'étal. */
  boxes: readonly BoxName[];
  /** Ce que le tapis apporte (l'exemple montré). */
  input: readonly number[];
}

export interface BoxesPredict extends BoxesBase {
  mode: "predict";
  /** Le programme donné. */
  program: readonly BoxCardCode[];
  /** Trois nombres à choisir, dont la bonne réponse. */
  choices: readonly number[];
}

export interface BoxesBuild extends BoxesBase {
  mode: "build";
  task: BoxTask;
  /** Les cartes de la réserve. */
  cards: readonly BoxCardCode[];
  /** Les trois clients cachés de l'épreuve surprise. */
  trials: readonly (readonly number[])[];
  /** Le nombre de cartes au plus dans le programme. */
  maxCards: number;
}

export type BoxesChallenge = BoxesPredict | BoxesBuild;

// ---------------------------------------------------------------------------
// Les cartes
// ---------------------------------------------------------------------------

export type BoxOp = "in" | "out" | "inc" | "dec" | "store" | "load" | "add" | "sub" | "mark" | "jump" | "jz" | "jn";

export function parseCard(code: BoxCardCode): { op: BoxOp; box?: BoxName; mark?: BoxMark } {
  const [op, arg] = code.split(":") as [BoxOp, string | undefined];
  if (op === "store" || op === "load" || op === "add" || op === "sub") return { op, box: arg as BoxName };
  if (op === "mark" || op === "jump" || op === "jz" || op === "jn") return { op, mark: arg as BoxMark };
  return { op };
}

/** La clé de voix d'une carte (« boxes.carte.store.A »). */
export const cardVoiceKey = (code: BoxCardCode) => `boxes.carte.${code.replace(":", ".")}` as PioConsigneKey;

/** L'ordre des cartes dans la réserve. */
const CARD_ORDER: readonly BoxCardCode[] = [
  "in",
  "out",
  "store:A",
  "store:B",
  "store:C",
  "load:A",
  "load:B",
  "load:C",
  "add:A",
  "add:B",
  "add:C",
  "sub:A",
  "sub:B",
  "sub:C",
  "inc",
  "dec",
  "mark:star",
  "jump:star",
  "jz:star",
  "jn:star",
  "mark:moon",
  "jump:moon",
  "jz:moon",
  "jn:moon",
];
export const ALL_BOX_CARDS = CARD_ORDER;

export const sortCards = (cards: readonly BoxCardCode[]): BoxCardCode[] =>
  [...new Set(cards)].sort((a, b) => CARD_ORDER.indexOf(a) - CARD_ORDER.indexOf(b));

// ---------------------------------------------------------------------------
// La machine
// ---------------------------------------------------------------------------

export type BoxValues = Partial<Record<BoxName, number | null>>;

/** Une ligne de la mémoire de Bitou : l'état APRÈS une carte jouée. */
export interface BoxTraceRow {
  /** La place de la carte dans le programme. */
  pc: number;
  card: BoxCardCode;
  hand: number | null;
  boxes: BoxValues;
  /** Ce qui reste sur le tapis d'entrée. */
  inbox: readonly number[];
  outbox: readonly number[];
}

export type BoxStop =
  /** Le programme s'est arrêté normalement. */
  | "done"
  /** Une carte a besoin de la main, et elle est vide. */
  | "emptyHand"
  /** Une carte lit une boîte vide. */
  | "emptyBox"
  /** Un saut vers une marque absente du programme. */
  | "noMark"
  /** Trop de pas : Bitou tourne en rond. */
  | "tooLong";

export interface BoxRun {
  trace: BoxTraceRow[];
  stop: BoxStop;
  /** La carte qui a bloqué Bitou (sauf `done`, `tooLong`). */
  stuckAt: number | null;
  hand: number | null;
  boxes: BoxValues;
  outbox: number[];
}

/** Le plafond de pas : au-delà, Bitou tourne en rond. */
export const MAX_STEPS = 400;

export function runBoxes(
  program: readonly BoxCardCode[],
  input: readonly number[],
  boxNames: readonly BoxName[] = ["A", "B", "C"],
  maxSteps = MAX_STEPS,
): BoxRun {
  const boxes: BoxValues = Object.fromEntries(boxNames.map((name) => [name, null]));
  const inbox = [...input];
  const outbox: number[] = [];
  const trace: BoxTraceRow[] = [];
  let hand: number | null = null;
  let pc = 0;
  let steps = 0;
  const end = (stop: BoxStop, stuckAt: number | null = null): BoxRun => ({ trace, stop, stuckAt, hand, boxes: { ...boxes }, outbox });
  const markAt = (mark: BoxMark) => program.indexOf(`mark:${mark}`);

  while (pc < program.length) {
    const card = program[pc];
    const { op, box, mark } = parseCard(card);
    if (op === "mark") {
      pc++;
      continue;
    }
    if (steps >= maxSteps) return end("tooLong");
    steps++;
    let next = pc + 1;
    switch (op) {
      case "in":
        if (inbox.length === 0) return end("done");
        hand = inbox.shift()!;
        break;
      case "out":
        if (hand === null) return end("emptyHand", pc);
        outbox.push(hand);
        hand = null;
        break;
      case "store":
        if (hand === null) return end("emptyHand", pc);
        boxes[box!] = hand;
        break;
      case "load": {
        const value = boxes[box!];
        if (value === null || value === undefined) return end("emptyBox", pc);
        hand = value;
        break;
      }
      case "add":
      case "sub": {
        if (hand === null) return end("emptyHand", pc);
        const value = boxes[box!];
        if (value === null || value === undefined) return end("emptyBox", pc);
        hand = op === "add" ? hand + value : hand - value;
        break;
      }
      case "inc":
      case "dec":
        if (hand === null) return end("emptyHand", pc);
        hand += op === "inc" ? 1 : -1;
        break;
      case "jump":
      case "jz":
      case "jn": {
        if (op !== "jump" && hand === null) return end("emptyHand", pc);
        const jump = op === "jump" || (op === "jz" && hand === 0) || (op === "jn" && hand! < 0);
        if (jump) {
          const target = markAt(mark!);
          if (target < 0) return end("noMark", pc);
          next = target;
        }
        break;
      }
    }
    trace.push({ pc, card, hand, boxes: { ...boxes }, inbox: [...inbox], outbox: [...outbox] });
    pc = next;
  }
  return end("done");
}

// ---------------------------------------------------------------------------
// Les tâches
// ---------------------------------------------------------------------------

/** Ce que le client veut voir sortir. */
export function taskOutput(task: BoxTask, input: readonly number[]): number[] {
  const pairs = () => Array.from({ length: Math.floor(input.length / 2) }, (_, i) => [input[2 * i], input[2 * i + 1]] as const);
  switch (task) {
    case "copy":
      return [...input];
    case "plusOne":
      return input.map((n) => n + 1);
    case "double":
      return input.map((n) => n * 2);
    case "triple":
      return input.map((n) => n * 3);
    case "pairSum":
      return pairs().map(([a, b]) => a + b);
    case "diff":
      return pairs().map(([a, b]) => b - a);
    case "max":
      return pairs().map(([a, b]) => Math.max(a, b));
    case "min":
      return pairs().map(([a, b]) => Math.min(a, b));
    case "nonzero":
      return input.filter((n) => n !== 0);
    case "nonzeroDouble":
      return input.filter((n) => n !== 0).map((n) => n * 2);
    case "gap":
      return pairs().map(([a, b]) => Math.abs(b - a));
    case "countdown":
      return input.flatMap((n) => Array.from({ length: n + 1 }, (_, i) => n - i));
  }
}

/** Les solutions de référence, écrites à la main. */
export const REFERENCE: Readonly<Record<BoxTask, readonly BoxCardCode[]>> = {
  copy: ["mark:star", "in", "out", "jump:star"],
  plusOne: ["mark:star", "in", "inc", "out", "jump:star"],
  double: ["mark:star", "in", "store:A", "add:A", "out", "jump:star"],
  triple: ["mark:star", "in", "store:A", "add:A", "add:A", "out", "jump:star"],
  pairSum: ["mark:star", "in", "store:A", "in", "add:A", "out", "jump:star"],
  diff: ["mark:star", "in", "store:A", "in", "sub:A", "out", "jump:star"],
  nonzero: ["mark:star", "in", "jz:star", "out", "jump:star"],
  nonzeroDouble: ["mark:star", "in", "jz:star", "store:A", "add:A", "out", "jump:star"],
  countdown: ["mark:star", "in", "mark:moon", "store:A", "out", "load:A", "jz:star", "dec", "jump:moon"],
  max: ["mark:star", "in", "store:A", "in", "store:B", "sub:A", "jn:moon", "load:B", "out", "jump:star", "mark:moon", "load:A", "out", "jump:star"],
  min: ["mark:star", "in", "store:A", "in", "store:B", "sub:A", "jn:moon", "load:A", "out", "jump:star", "mark:moon", "load:B", "out", "jump:star"],
  gap: ["mark:star", "in", "store:A", "in", "store:B", "sub:A", "jn:moon", "out", "jump:star", "mark:moon", "load:A", "sub:B", "out", "jump:star"],
};

/** Les boîtes dont la tâche a besoin. */
export const TASK_BOXES: Readonly<Record<BoxTask, readonly BoxName[]>> = {
  copy: ["A"],
  plusOne: ["A"],
  double: ["A"],
  triple: ["A"],
  pairSum: ["A"],
  diff: ["A"],
  nonzero: ["A"],
  nonzeroDouble: ["A"],
  countdown: ["A"],
  max: ["A", "B"],
  min: ["A", "B"],
  gap: ["A", "B"],
};

export const sameNumbers = (a: readonly number[], b: readonly number[]) => a.length === b.length && a.every((n, i) => n === b[i]);

export interface BoxVerdict {
  ok: boolean;
  /** Ce qui a bloqué : -1 l'exemple, 0 à 2 un client de l'épreuve surprise, null si tout passe. */
  failedOn: number | null;
  /** L'exécution qui a bloqué (ou celle de l'exemple si tout passe). */
  run: BoxRun;
  want: number[];
}

/** Le programme fait-il la tâche ? D'abord l'exemple, puis les clients cachés. */
export function checkBoxes(challenge: BoxesBuild, program: readonly BoxCardCode[]): BoxVerdict {
  const inputs = [challenge.input, ...challenge.trials];
  let first: BoxRun | null = null;
  for (let i = 0; i < inputs.length; i++) {
    const run = runBoxes(program, inputs[i], challenge.boxes);
    first ??= run;
    const want = taskOutput(challenge.task, inputs[i]);
    if (run.stop !== "done" || !sameNumbers(run.outbox, want)) return { ok: false, failedOn: i - 1, run, want };
  }
  return { ok: true, failedOn: null, run: first!, want: taskOutput(challenge.task, challenge.input) };
}

/** La valeur de A à la fin d'un programme à suivre. */
export function predictAnswer(challenge: BoxesPredict): number | null {
  const run = runBoxes(challenge.program, challenge.input, challenge.boxes);
  if (run.stop !== "done") return null;
  return run.boxes.A ?? null;
}

// ---------------------------------------------------------------------------
// Le générateur
// ---------------------------------------------------------------------------

const BRAVOS: readonly PioConsigneKey[] = ["boxes.bravo.1", "boxes.bravo.2", "boxes.bravo.3"];

/** L'entrée d'une tâche : des nombres de mangues, au plus 9. */
function inputFor(task: BoxTask, rng: ReturnType<typeof seeded>, length: number): number[] {
  const digit = (min = 1, max = 9) => rng.int(min, max);
  switch (task) {
    case "countdown":
      return Array.from({ length }, () => digit(1, 4));
    case "nonzero":
    case "nonzeroDouble": {
      const values: number[] = Array.from({ length }, () => (rng.next() < 0.4 ? 0 : digit()));
      // Au moins un zéro et un non-zéro, sinon le filtre ne se voit pas.
      values[rng.int(0, length - 1)] = 0;
      if (!values.some((n) => n !== 0)) values[0] = digit();
      return values;
    }
    case "diff":
      // Le second au moins aussi grand que le premier : pas de nombre négatif.
      return Array.from({ length }, () => {
        const first = digit(0, 5);
        return [first, digit(first, 9)];
      }).flat();
    case "pairSum":
    case "max":
    case "min":
    case "gap":
      return Array.from({ length: length * 2 }, () => digit());
    default:
      return Array.from({ length }, () => digit());
  }
}

/** Les cartes de trop, celles qui font réfléchir. */
const DISTRACTORS: Readonly<Record<BoxTask, readonly BoxCardCode[]>> = {
  copy: ["store:A", "inc"],
  plusOne: ["store:A", "dec", "add:A"],
  double: ["inc", "load:A"],
  triple: ["inc", "load:A"],
  pairSum: ["load:A", "inc"],
  diff: ["add:A", "load:A", "dec"],
  nonzero: ["store:A", "jn:star"],
  nonzeroDouble: ["inc", "jn:star"],
  countdown: ["inc", "jump:star"],
  max: ["add:A", "jz:moon"],
  min: ["add:A", "jz:moon"],
  gap: ["add:A", "load:B"],
};

export function buildChallenge(id: string, task: BoxTask, seed: string, consigne?: PioConsigneKey): BoxesBuild {
  const rng = seeded(`${seed}:${task}`);
  const pairs = task === "pairSum" || task === "diff" || task === "max" || task === "min" || task === "gap";
  const short = task === "countdown";
  const lengthOf = () => (short ? rng.int(1, 2) : pairs ? rng.int(2, 3) : rng.int(3, 4));
  const input = inputFor(task, rng, short ? 2 : pairs ? 2 : 3);
  const trials: number[][] = [];
  while (trials.length < 3) {
    const trial = inputFor(task, rng, lengthOf());
    if (!sameNumbers(trial, input) && !trials.some((t) => sameNumbers(t, trial))) trials.push(trial);
  }
  const reference = REFERENCE[task];
  const cards = sortCards([...reference, ...DISTRACTORS[task]]);
  return {
    kind: "boxes",
    id,
    consigne: consigne ?? (`boxes.defi.${task}` as PioConsigneKey),
    bravo: rng.pick(BRAVOS),
    mode: "build",
    task,
    boxes: TASK_BOXES[task],
    input,
    trials,
    cards,
    maxCards: reference.length + 4,
  };
}

/** Un programme à suivre, sans boucle : 3 à 6 cartes. */
export function predictChallenge(id: string, seed: string, length: number): BoxesPredict {
  const rng = seeded(seed);
  for (let attempt = 0; ; attempt++) {
    const input = [rng.int(1, 6), rng.int(1, 6)];
    const program: BoxCardCode[] = ["in", "store:A"];
    let usedSecond = false;
    while (program.length < length) {
      const options: BoxCardCode[] = ["inc", "dec", "add:A", "store:A", "load:A"];
      if (!usedSecond) options.push("in", "in");
      const card = rng.pick(options);
      if (card === "in") usedSecond = true;
      if (card === program[program.length - 1]) continue;
      program.push(card);
    }
    // La dernière carte range : la réponse se lit dans A.
    if (program[program.length - 1] !== "store:A") program.push("store:A");
    const run = runBoxes(program, input, ["A"]);
    const answer = run.boxes.A;
    if (run.stop !== "done" || answer === null || answer === undefined || answer < 0 || answer > 20) continue;
    // Une réponse qui n'est pas le nombre de départ : il faut vraiment suivre.
    if (answer === input[0] && attempt < 30) continue;
    const distractors = [...new Set([input[0], answer + 1, answer - 1, input[1], answer + 2])].filter((n) => n !== answer && n >= 0);
    const [d1, d2] = rng.shuffle(distractors);
    const choices = [answer, d1, d2].sort((a, b) => a - b);
    return {
      kind: "boxes",
      id,
      consigne: "boxes.defi.suivre",
      bravo: "boxes.bravo.suivre",
      mode: "predict",
      boxes: ["A"],
      input: input.slice(0, program.filter((card) => card === "in").length),
      program,
      choices,
    };
  }
}

const TIER_TASKS: readonly (readonly BoxTask[])[] = [
  [],
  ["copy", "plusOne", "double"],
  ["triple", "pairSum", "diff", "nonzero"],
  ["nonzeroDouble", "countdown", "max", "min", "gap"],
];

/**
 * Un défi au hasard, rejouable. Palier 0 : suivre (CE2) ; 1 : recopier,
 * ajouter 1, doubler (CM1) ; 2 : tripler, deux par deux, filtrer ; 3 : filtrer
 * et doubler, à rebours, le plus grand, le plus petit, l'écart (CM2).
 */
export function generateBoxes(seed: string, tier: number): BoxesChallenge {
  const level = Math.max(0, Math.min(3, Math.round(tier)));
  const rng = seeded(seed);
  if (level === 0) return predictChallenge(`boxes-${seed}-0`, seed, rng.int(3, 5));
  const task = rng.pick(TIER_TASKS[level]);
  return buildChallenge(`boxes-${seed}-${level}`, task, seed);
}
