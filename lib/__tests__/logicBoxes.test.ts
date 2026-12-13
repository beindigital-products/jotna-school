import { describe, expect, it } from "vitest";
import {
  ALL_BOX_CARDS,
  REFERENCE,
  TASK_BOXES,
  cardVoiceKey,
  checkBoxes,
  generateBoxes,
  predictAnswer,
  runBoxes,
  taskOutput,
  type BoxTask,
  type BoxesBuild,
} from "@/lib/coding/logic/boxes";
import { BOXES_LINES } from "@/lib/coding/logic/boxes.voix";
import { BOXES_STEPS } from "@/lib/coding/logic/boxes.content";

const TASKS = Object.keys(REFERENCE) as BoxTask[];
const lineKeys = new Set(Object.keys(BOXES_LINES));

describe("la machine de Bitou", () => {
  it("prend, range, ajoute, donne, et s'arrête quand le tapis est vide", () => {
    const run = runBoxes(["mark:star", "in", "store:A", "add:A", "out", "jump:star"], [2, 5]);
    expect(run.stop).toBe("done");
    expect(run.outbox).toEqual([4, 10]);
    expect(run.boxes.A).toBe(5);
    expect(run.hand).toBeNull();
    // Les marques ne sont pas des pas : 2 × 5 cartes, puis le dernier « prends ».
    expect(run.trace).toHaveLength(10);
    expect(run.trace[0]).toMatchObject({ pc: 1, card: "in", hand: 2, inbox: [5] });
  });

  it("dit pourquoi Bitou bloque, et sur quelle carte", () => {
    expect(runBoxes(["out"], [1])).toMatchObject({ stop: "emptyHand", stuckAt: 0 });
    expect(runBoxes(["in", "add:A"], [1])).toMatchObject({ stop: "emptyBox", stuckAt: 1 });
    expect(runBoxes(["load:B"], [1])).toMatchObject({ stop: "emptyBox", stuckAt: 0 });
    expect(runBoxes(["in", "jump:moon"], [1])).toMatchObject({ stop: "noMark", stuckAt: 1 });
    expect(runBoxes(["mark:star", "jump:star"], [1]).stop).toBe("tooLong");
    expect(runBoxes(["in", "jz:star"], [0])).toMatchObject({ stop: "noMark" });
    expect(runBoxes(["in", "jz:star", "out"], [3]).outbox).toEqual([3]);
  });

  it("les sauts conditionnels regardent la main", () => {
    expect(runBoxes(["in", "jn:star", "out", "mark:star"], [-1]).outbox).toEqual([]);
    expect(runBoxes(["in", "jn:star", "out", "mark:star"], [0]).outbox).toEqual([0]);
    expect(runBoxes(["in", "jz:star", "out", "mark:star"], [0]).outbox).toEqual([]);
  });

  it("chaque solution de référence fait sa tâche", () => {
    const inputs = [[3, 0, 5, 2], [7, 7], [0, 9, 1, 4, 6, 6], [1, 2]];
    for (const task of TASKS) {
      for (const input of inputs) {
        const run = runBoxes(REFERENCE[task], input, TASK_BOXES[task]);
        expect(run.stop, task).toBe("done");
        expect(run.outbox, `${task} ${input}`).toEqual(taskOutput(task, input));
      }
    }
  });

  it("l'épreuve surprise attrape le programme sans boucle", () => {
    const challenge: BoxesBuild = {
      kind: "boxes",
      id: "t",
      consigne: "boxes.defi.copy",
      bravo: "boxes.bravo.1",
      mode: "build",
      task: "copy",
      boxes: ["A"],
      input: [1, 2],
      trials: [[3, 4], [5, 6, 7], [8]],
      cards: ["in", "out"],
      maxCards: 6,
    };
    const flat = checkBoxes(challenge, ["in", "out", "in", "out"]);
    expect(flat).toMatchObject({ ok: false, failedOn: 1 });
    expect(checkBoxes(challenge, ["in", "out"])).toMatchObject({ ok: false, failedOn: -1 });
    expect(checkBoxes(challenge, REFERENCE.copy)).toMatchObject({ ok: true, failedOn: null });
  });
});

describe("le générateur", () => {
  it("est déterministe", () => {
    for (const tier of [0, 1, 2, 3]) expect(generateBoxes("graine", tier)).toEqual(generateBoxes("graine", tier));
  });

  for (const tier of [0, 1, 2, 3]) {
    it(`palier ${tier} : 60 défis, tous jouables`, () => {
      for (let i = 0; i < 60; i++) {
        const challenge = generateBoxes(`g${i}`, tier);
        expect(lineKeys.has(challenge.consigne), challenge.consigne).toBe(true);
        expect(lineKeys.has(challenge.bravo)).toBe(true);
        if (tier === 0) {
          expect(challenge.mode).toBe("predict");
          if (challenge.mode !== "predict") continue;
          const answer = predictAnswer(challenge);
          expect(answer).not.toBeNull();
          expect(challenge.choices).toContain(answer);
          expect(new Set(challenge.choices).size).toBe(3);
          expect(challenge.choices.every((n) => n >= 0)).toBe(true);
          expect(challenge.program.length).toBeGreaterThanOrEqual(3);
          expect(challenge.program.length).toBeLessThanOrEqual(7);
          expect(challenge.program).not.toContain("jump:star");
        } else {
          expect(challenge.mode).toBe("build");
          if (challenge.mode !== "build") continue;
          const reference = REFERENCE[challenge.task];
          // La solution est faisable avec les cartes de la réserve, dans la place donnée.
          expect(reference.every((card) => challenge.cards.includes(card))).toBe(true);
          expect(reference.length).toBeLessThanOrEqual(challenge.maxCards);
          expect(checkBoxes(challenge, reference).ok).toBe(true);
          expect(challenge.trials).toHaveLength(3);
          // Toutes les sorties attendues sont des nombres positifs ou nuls.
          for (const input of [challenge.input, ...challenge.trials]) {
            expect(taskOutput(challenge.task, input).every((n) => n >= 0)).toBe(true);
          }
        }
      }
    });
  }
});

describe("le contenu figé", () => {
  const all = BOXES_STEPS.flatMap((step) => step.challenges);

  it("des ids uniques, de la bonne forme", () => {
    const ids = [...BOXES_STEPS.map((step) => step.id), ...all.map((c) => c.id)];
    expect(new Set(ids).size).toBe(ids.length);
    for (const step of BOXES_STEPS) {
      expect(step.id).toMatch(new RegExp(`^lg-boxes-n${step.level}-[a-z]$`));
      expect(step.challenges.length).toBeGreaterThanOrEqual(3);
      expect(step.challenges.length).toBeLessThanOrEqual(4);
      step.challenges.forEach((c, i) => expect(c.id).toBe(`${step.id}-${i + 1}`));
    }
  });

  it("chaque clé de voix existe", () => {
    for (const step of BOXES_STEPS) expect(lineKeys.has(step.story), step.story).toBe(true);
    for (const c of all) {
      expect(lineKeys.has(c.consigne), c.consigne).toBe(true);
      expect(lineKeys.has(c.bravo), c.bravo).toBe(true);
    }
    for (const card of ALL_BOX_CARDS) expect(lineKeys.has(cardVoiceKey(card)), card).toBe(true);
  });

  it("chaque défi se résout, et l'épreuve surprise demande une boucle", () => {
    for (const c of all) {
      if (c.mode === "predict") {
        const answer = predictAnswer(c);
        expect(c.choices, c.id).toContain(answer);
        expect(new Set(c.choices).size).toBe(3);
        continue;
      }
      const reference = REFERENCE[c.task];
      expect(reference.every((card) => c.cards.includes(card)), c.id).toBe(true);
      expect(reference.length).toBeLessThanOrEqual(c.maxCards);
      expect(checkBoxes(c, reference).ok, c.id).toBe(true);
      // Un client caché a une autre taille que l'exemple.
      expect(c.trials.some((t) => t.length !== c.input.length), c.id).toBe(true);
      expect(c.boxes).toEqual(TASK_BOXES[c.task]);
    }
  });

  it("les classes : CE2 suit, CM1 et CM2 écrivent", () => {
    expect(BOXES_STEPS.map((s) => s.level)).toEqual([4, 5, 5, 6, 6]);
    for (const step of BOXES_STEPS) {
      for (const c of step.challenges) expect(c.mode).toBe(step.level === 4 ? "predict" : "build");
    }
  });

  it("les phrases n'ont pas de mot qui blesse, et « pile » en fin de phrase a sa virgule", () => {
    for (const text of Object.values(BOXES_LINES)) {
      expect(text).not.toMatch(/\b(faux|raté|erreur)\b/i);
      expect(text).not.toMatch(/[^,] pile[.!?]/);
    }
  });
});
