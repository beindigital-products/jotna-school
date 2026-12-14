import { describe, expect, it } from "vitest";
import {
  ROOT,
  blockAt,
  insertAt,
  insertBlock,
  removeAt,
  setRepeatTimes,
  type Cursor,
} from "@/lib/coding/editor";
import type { Block } from "@/lib/coding/engine";

/**
 * L'ÉDITEUR DE PROGRAMMES, SANS ÉCRAN : poser une carte où l'enfant a mis le
 * curseur (à la fin du programme, ou dans une boucle, ou dans le « sinon »
 * d'une condition), en retirer une, régler le nombre de tours.
 */

const fwd: Block = { kind: "forward" };
const pick: Block = { kind: "pick" };
const loop = (times: number, ...body: Block[]): Block => ({ kind: "repeat", times, body });

describe("poser une carte", () => {
  it("à la racine, la carte va à la fin du programme", () => {
    expect(insertBlock([fwd], ROOT, pick)).toEqual([fwd, pick]);
  });

  it("dans une boucle, la carte va à la fin de son contenu", () => {
    const program = [fwd, loop(3)];
    const inLoop: Cursor = [{ index: 1, branch: "body" }];
    expect(insertBlock(program, inLoop, pick)).toEqual([fwd, loop(3, pick)]);
  });

  it("dans le « sinon » d'une condition", () => {
    const program: Block[] = [{ kind: "if", cond: { kind: "stoneAhead" }, then: [fwd] }];
    const elseBranch: Cursor = [{ index: 0, branch: "else" }];
    expect(insertBlock(program, elseBranch, pick)).toEqual([
      { kind: "if", cond: { kind: "stoneAhead" }, then: [fwd], else: [pick] },
    ]);
  });

  it("dans une boucle elle-même dans une boucle", () => {
    const program = [loop(2, loop(3))];
    const inner: Cursor = [
      { index: 0, branch: "body" },
      { index: 0, branch: "body" },
    ];
    expect(insertBlock(program, inner, fwd)).toEqual([loop(2, loop(3, fwd))]);
  });

  it("un curseur qui ne mène nulle part pose la carte à la racine", () => {
    expect(insertBlock([fwd], [{ index: 5, branch: "body" }], pick)).toEqual([fwd, pick]);
  });

  it("poser à une place précise remplit un trou au milieu", () => {
    expect(insertAt([fwd, fwd], ROOT, 1, pick)).toEqual([fwd, pick, fwd]);
  });

  it("ne modifie jamais le programme reçu", () => {
    const program = [loop(2)];
    insertBlock(program, [{ index: 0, branch: "body" }], fwd);
    expect(program).toEqual([loop(2)]);
  });
});

describe("retirer une carte", () => {
  it("retire la carte à cette adresse, et ce qu'elle contient avec elle", () => {
    const program = [fwd, loop(2, pick, fwd), pick];
    expect(removeAt(program, ROOT, 1)).toEqual([fwd, pick]);
    expect(removeAt(program, [{ index: 1, branch: "body" }], 0)).toEqual([fwd, loop(2, fwd), pick]);
  });

  it("une adresse fausse ne change rien", () => {
    expect(removeAt([fwd], ROOT, 4)).toEqual([fwd]);
  });
});

describe("lire et régler", () => {
  it("trouve la carte à une adresse", () => {
    const program = [loop(2, pick)];
    expect(blockAt(program, [{ index: 0, branch: "body" }], 0)).toEqual(pick);
    expect(blockAt(program, ROOT, 3)).toBeNull();
  });

  it("règle le nombre de tours entre 2 et 9", () => {
    const program = [loop(3, fwd)];
    expect(setRepeatTimes(program, ROOT, 0, 5)).toEqual([loop(5, fwd)]);
    expect(setRepeatTimes(program, ROOT, 0, 1)).toEqual([loop(2, fwd)]);
    expect(setRepeatTimes(program, ROOT, 0, 30)).toEqual([loop(9, fwd)]);
  });
});
