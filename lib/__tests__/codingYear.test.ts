import { describe, expect, it } from "vitest";
import { CONSIGNES } from "@/lib/coding/consignes";
import { ALL_LESSONS, LEVELS, boltLessons, type Challenge } from "@/lib/coding/curriculum";
import { drawTurtle } from "@/lib/coding/city";
import { runProgram } from "@/lib/coding/engine";
import { predictRun } from "@/lib/coding/games";
import { YEAR } from "@/lib/coding/levels/strands";
import { applyListOp, linesToBlocks, sameList, shortestDistance, shortestPath, type ListOp } from "@/lib/coding/station";
import { matchTile } from "@/lib/item-pictures";

/** Les étapes de l'année (étape 3 du programme CI–CM2) : `lib/coding/levels/annee/`. */

const steps = Object.values(YEAR).flat();
const challenges: Challenge[] = steps.flatMap((step) => [...step.lesson.challenges]);
const ofKind = <K extends Challenge["kind"]>(kind: K) =>
  challenges.filter((challenge): challenge is Extract<Challenge, { kind: K }> => challenge.kind === kind);
const idOf = (challenge: Challenge) => (challenge.kind === "grid" ? challenge.level.id : challenge.id);

describe("l'année complète", () => {
  it("chaque classe a au moins 24 étapes d'apprentissage : 8 leçons et au moins 16 étapes de fil", () => {
    for (const level of LEVELS) {
      const strands = level.lessons.filter((lesson) => lesson.kind === "strand");
      expect(boltLessons(level)).toHaveLength(8);
      expect(8 + strands.length, `pays ${level.number}`).toBeGreaterThanOrEqual(24);
      // Les quatre fils de l'année, dans chaque classe.
      for (const strand of ["algo", "lecture", "citoyen", "creer"] as const) {
        expect(YEAR[level.number].filter((step) => step.lesson.strand === strand).length).toBeGreaterThanOrEqual(2);
      }
    }
  });

  it("chaque étape est posée après une leçon de son pays, et rien ne porte deux fois le même nom", () => {
    for (const level of LEVELS) {
      const ids = new Set(level.lessons.map((lesson) => lesson.id));
      for (const step of YEAR[level.number]) {
        expect(ids.has(step.after), step.lesson.id).toBe(true);
        expect(step.lesson.id.startsWith(`n${level.number}-`)).toBe(true);
        expect(step.lesson.kind).toBe("strand");
        expect(step.lesson.challenges.length).toBeGreaterThan(0);
      }
    }
    expect(new Set(ALL_LESSONS.map((lesson) => lesson.id)).size).toBe(ALL_LESSONS.length);
    // Les passerelles reprennent des défis des pays : on compte dans les pays seulement.
    const all = LEVELS.flatMap((level) => level.lessons.flatMap((lesson) => lesson.challenges.map(idOf)));
    expect(new Set(all).size).toBe(all.length);
  });

  it("chaque histoire, énoncé, choix et réponse est une phrase du catalogue parlé", () => {
    const keys = new Set(Object.keys(CONSIGNES));
    for (const step of steps) {
      expect(keys.has(step.lesson.story!), step.lesson.id).toBe(true);
      for (const challenge of step.lesson.challenges) {
        expect(keys.has(challenge.consigne), idOf(challenge)).toBe(true);
        if (challenge.kind === "quiz") {
          for (const choice of challenge.choices) expect(keys.has(choice.voice), choice.voice).toBe(true);
          expect(keys.has(challenge.right) && keys.has(challenge.wrong)).toBe(true);
        }
        if (challenge.kind === "order") for (const item of challenge.items) expect(keys.has(item.voice), item.voice).toBe(true);
      }
    }
  });

  it("en CI, chaque chose nommée a son image du catalogue et son nom écrit", () => {
    for (const challenge of YEAR[1].flatMap((step) => step.lesson.challenges)) {
      const things =
        challenge.kind === "order" ? challenge.items : challenge.kind === "quiz" && !challenge.program ? challenge.choices : [];
      for (const thing of things) {
        expect(thing.image, `${idOf(challenge)} sans image`).toBeTruthy();
        expect(thing.label, `${idOf(challenge)} sans nom écrit`).toBeTruthy();
        const id = thing.image!.replace("/objets/", "").replace(".webp", "");
        expect(matchTile(thing.label!)?.image.id, `« ${thing.label} » hors catalogue`).toBe(id);
      }
    }
  });

  it("la bonne réponse d'un quiz ne se trouve pas toujours à la même place", () => {
    const quizzes = ofKind("quiz").filter((quiz) => typeof quiz.answer === "string" && !quiz.program);
    const places = new Set(quizzes.map((quiz) => quiz.choices.findIndex((choice) => choice.id === quiz.answer)));
    expect(places.size).toBeGreaterThan(1);
    for (const quiz of ofKind("quiz")) {
      const answers = typeof quiz.answer === "string" ? [quiz.answer] : quiz.answer;
      for (const answer of answers) expect(quiz.choices.map((choice) => choice.id)).toContain(answer);
    }
  });

  it("un quiz de lecture compte vraiment les pas du programme", () => {
    for (const quiz of ofKind("quiz")) {
      if (quiz.consigne !== "defi.an4.combien" || !quiz.program) continue;
      // Bitou part du milieu d'une grande grille vide : il ne se cogne jamais.
      const rows = Array.from({ length: 17 }, (_, row) => (row === 8 ? "........B........" : "................."));
      const { steps: moves } = predictRun(rows, quiz.program);
      expect(moves.some((move) => move.kind === "bump")).toBe(false);
      expect(String(moves.filter((move) => move.kind === "move").length), quiz.id).toBe(quiz.answer);
    }
  });

  it("une frise a autant de perles à trouver que de trous, et suit son motif", () => {
    for (const pattern of ofKind("pattern")) {
      expect(pattern.answer).toHaveLength(pattern.sequence.filter((bead) => bead === null).length);
      for (const bead of pattern.answer) expect(pattern.options).toContain(bead);
    }
  });

  it("un dessin de tortue ou un polygone se referme", () => {
    for (const turtle of ofKind("turtle")) {
      const segments = drawTurtle(turtle.target);
      const [startX, startY] = segments[0];
      const [, , endX, endY] = segments[segments.length - 1];
      expect(Math.hypot(endX - startX, endY - startY), turtle.id).toBeLessThan(0.001);
      if (!turtle.polygon) {
        for (const body of turtle.target.body) {
          if (body.kind === "forward") expect(turtle.lengths).toContain(body.steps);
          if (body.kind === "turn") expect(turtle.angles).toContain(body.angle);
        }
      }
    }
  });

  it("un réseau a un seul plus court chemin, et la route la plus courte au départ peut piéger", () => {
    for (const network of ofKind("network")) {
      const best = shortestDistance(network.roads, network.from, network.to)!;
      const path = shortestPath(network.roads, network.from, network.to)!;
      // Aucun autre chemin de même longueur : on enlève une route du meilleur, il s'allonge.
      for (let i = 0; i + 1 < path.length; i++) {
        const without = network.roads.filter(
          (road) => !((road.from === path[i] && road.to === path[i + 1]) || (road.to === path[i] && road.from === path[i + 1])),
        );
        const other = shortestDistance(without, network.from, network.to);
        expect(other === null || other > best, network.id).toBe(true);
      }
    }
  });

  it("une liste se remet en ordre en `bestOps` opérations, pas une de moins", () => {
    for (const list of ofKind("list")) {
      const ops: ListOp[] = [{ kind: "removeFirst" }, { kind: "removeLast" }, ...list.items.map((item) => ({ kind: "add", item: item.id }) as const)];
      let frontier: string[][] = [[...list.start]];
      let depth = 0;
      while (!frontier.some((state) => sameList(state, list.target)) && depth < 6) {
        frontier = frontier.flatMap((state) => ops.map((op) => applyListOp(state, op)));
        depth++;
      }
      expect(depth, list.id).toBe(list.bestOps);
    }
  });

  it("chaque programme écrit mène Bitou à la pile ; celui à corriger échoue d'abord", () => {
    for (const code of ofKind("code")) {
      const level = { id: code.id, rows: code.rows, maxBlocks: 99, heading: code.heading };
      expect(runProgram(level, linesToBlocks(code.solution)).outcome, code.id).toBe("success");
      expect(code.solution.length).toBeLessThanOrEqual(code.maxLines);
      if (code.mode === "edit") {
        expect(runProgram(level, linesToBlocks(code.start ?? [])).outcome, code.id).not.toBe("success");
        expect(code.start?.map((line) => line.kind)).toEqual(code.solution.map((line) => line.kind));
      } else {
        for (const line of code.solution) expect(code.palette).toContainEqual(line);
      }
    }
  });

  it("un nombre à écrire en 0 et 1 tient sur les cartes 8, 4, 2, 1, et l'énoncé dit ce nombre", () => {
    for (const binary of ofKind("binary")) {
      expect(binary.target).toBeGreaterThan(0);
      expect(binary.target).toBeLessThanOrEqual(15);
      expect(binary.consigne).toBe(`defi.binaire.${binary.target}`);
    }
    for (const guess of ofKind("guess")) {
      expect(guess.secret).toBeGreaterThanOrEqual(1);
      expect(guess.secret).toBeLessThanOrEqual(guess.max);
    }
  });

  it("chaque projet est une création libre, sans note", () => {
    for (const step of steps.filter((candidate) => candidate.lesson.strand === "creer")) {
      for (const challenge of step.lesson.challenges) {
        const free = (challenge.kind === "grid" && challenge.workshop) || (challenge.kind === "event" && !challenge.goal);
        expect(free, idOf(challenge)).toBe(true);
      }
    }
  });
});
