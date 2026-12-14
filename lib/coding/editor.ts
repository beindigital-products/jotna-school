/**
 * L'ÉDITEUR DE PROGRAMMES, SANS ÉCRAN.
 *
 * Un programme est un arbre : une boucle ou une condition contient d'autres
 * cartes. L'enfant pose ses cartes là où est le CURSEUR : à la fin du
 * programme (la racine), ou dans la boucle, le « alors » ou le « sinon » qu'il
 * a touché. Le curseur est la chaîne des conteneurs à traverser depuis la
 * racine : `[{ index: 1, branch: "body" }]` est le contenu de la deuxième
 * carte du programme.
 *
 * Fonctions PURES : elles rendent un nouveau programme, jamais elles ne
 * touchent à celui qu'elles reçoivent (React compare les références). Une
 * adresse qui ne mène nulle part ne change rien, ou retombe à la racine pour
 * une pose : l'écran ne peut pas casser le programme.
 */

import type { Block } from "./engine";

export type Branch = "body" | "then" | "else";

export interface CursorStep {
  /** La carte conteneur, dans la liste où l'on est. */
  index: number;
  /** Laquelle de ses listes : le contenu d'une boucle, le « alors », le « sinon ». */
  branch: Branch;
}

export type Cursor = readonly CursorStep[];

/** La racine : la liste principale du programme. */
export const ROOT: Cursor = [];

/** Le nombre de tours d'une boucle « répète » : de 2 à 9, montré en points. */
export const REPEAT_MIN = 2;
export const REPEAT_MAX = 9;

/** La liste d'un conteneur, si la carte en a une de ce nom. */
function listOf(block: Block, branch: Branch): readonly Block[] | null {
  if ((block.kind === "repeat" || block.kind === "until") && branch === "body") return block.body;
  if (block.kind === "if" && branch === "then") return block.then;
  if (block.kind === "if" && branch === "else") return block.else ?? [];
  return null;
}

/** Une copie de la carte, avec cette liste remplacée. */
function withList(block: Block, branch: Branch, list: readonly Block[]): Block {
  if ((block.kind === "repeat" || block.kind === "until") && branch === "body") return { ...block, body: list };
  if (block.kind === "if" && branch === "then") return { ...block, then: list };
  if (block.kind === "if" && branch === "else") return { ...block, else: list };
  return block;
}

/** La liste où mène le curseur, ou `null` s'il ne mène nulle part. */
export function listAt(program: readonly Block[], cursor: Cursor): readonly Block[] | null {
  let list: readonly Block[] = program;
  for (const step of cursor) {
    const block = list[step.index];
    const inner = block ? listOf(block, step.branch) : null;
    if (!inner) return null;
    list = inner;
  }
  return list;
}

/** Vrai quand le curseur mène bien à une liste. */
export const isValidCursor = (program: readonly Block[], cursor: Cursor) => listAt(program, cursor) !== null;

/** Remplace la liste au bout du curseur par ce que `edit` en fait. */
function editList(
  program: readonly Block[],
  cursor: Cursor,
  edit: (list: readonly Block[]) => readonly Block[],
): readonly Block[] {
  if (cursor.length === 0) return edit(program);
  const [step, ...rest] = cursor;
  const block = program[step.index];
  const inner = block ? listOf(block, step.branch) : null;
  if (!block || !inner) return program;
  const next = [...program];
  next[step.index] = withList(block, step.branch, editList(inner, rest, edit));
  return next;
}

/** Pose une carte à la fin de la liste du curseur (à la racine si le curseur ne mène nulle part). */
export function insertBlock(program: readonly Block[], cursor: Cursor, block: Block): Block[] {
  const target = isValidCursor(program, cursor) ? cursor : ROOT;
  return [...editList(program, target, (list) => [...list, block])];
}

/** Pose une carte à une place précise de la liste du curseur (un trou à combler). */
export function insertAt(program: readonly Block[], cursor: Cursor, at: number, block: Block): Block[] {
  const target = isValidCursor(program, cursor) ? cursor : ROOT;
  return [
    ...editList(program, target, (list) => {
      const place = Math.max(0, Math.min(at, list.length));
      return [...list.slice(0, place), block, ...list.slice(place)];
    }),
  ];
}

/** Retire la carte `index` de la liste du curseur (et tout ce qu'elle contient). */
export function removeAt(program: readonly Block[], cursor: Cursor, index: number): Block[] {
  return [
    ...editList(program, cursor, (list) =>
      index >= 0 && index < list.length ? [...list.slice(0, index), ...list.slice(index + 1)] : list,
    ),
  ];
}

/** La carte `index` de la liste du curseur, ou `null`. */
export function blockAt(program: readonly Block[], cursor: Cursor, index: number): Block | null {
  return listAt(program, cursor)?.[index] ?? null;
}

/** Règle le nombre de tours d'une boucle « répète », borné de 2 à 9. */
export function setRepeatTimes(program: readonly Block[], cursor: Cursor, index: number, times: number): Block[] {
  const clamped = Math.max(REPEAT_MIN, Math.min(REPEAT_MAX, Math.round(times)));
  return [
    ...editList(program, cursor, (list) => {
      const block = list[index];
      if (!block || block.kind !== "repeat") return list;
      const next = [...list];
      next[index] = { ...block, times: clamped };
      return next;
    }),
  ];
}

/** Le curseur qui entre dans une liste de la carte `index` de la liste du curseur. */
export const enter = (cursor: Cursor, index: number, branch: Branch): Cursor => [...cursor, { index, branch }];

/** Deux curseurs mènent-ils au même endroit ? */
export const sameCursor = (a: Cursor, b: Cursor) =>
  a.length === b.length && a.every((step, i) => step.index === b[i].index && step.branch === b[i].branch);
