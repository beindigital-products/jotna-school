import { existsSync } from "node:fs";
import { join } from "node:path";
import { describe, expect, it } from "vitest";
import { CONSIGNES } from "@/lib/coding/consignes";
import {
  LEVELS,
  boltLessons,
  guardianOf,
  levelByNumber,
  type Challenge,
  type CodeTextChallenge,
  type ListChallenge,
  type NetworkChallenge,
  type TrainChallenge,
  type TurtleChallenge,
} from "@/lib/coding/curriculum";
import { drawTurtle } from "@/lib/coding/city";
import { YEAR } from "@/lib/coding/levels/strands";
import { runProgram } from "@/lib/coding/engine";
import { bitouStage, completeLesson, initialProgress, markSeen, repairPending, guardianSeenKey } from "@/lib/coding/progress";
import { applyListOp, halvingBound, linesToBlocks, nearestLabel, sameList, shortestDistance, type ListOp } from "@/lib/coding/station";

/** Le niveau 6, « La station des étoiles » (CM2) : chaque défi se gagne, et se gagne pour la bonne raison. */

const station = levelByNumber(6)!;
// Les étapes de l'année (`lib/coding/levels/annee/`) ont leurs propres tests : `codingYear.test.ts`.
const yearIds = new Set(YEAR[6].map((step) => step.lesson.id));
const all: Challenge[] = station.lessons.filter((lesson) => !yearIds.has(lesson.id)).flatMap((lesson) => [...lesson.challenges]);
const ofKind = <K extends Challenge["kind"]>(kind: K) => all.filter((challenge): challenge is Extract<Challenge, { kind: K }> => challenge.kind === kind);

describe("la station des étoiles", () => {
  it("est le sixième pays, en CM2, réparé par « le cœur d'étoile »", () => {
    expect(station.place).toBe("La station");
    expect(station.grade).toBe("CM2");
    expect(station.repair).toBe("coeur");
    expect(boltLessons(station)).toHaveLength(8);
    expect(guardianOf(station).id).toBe("n6-gardien");
  });

  it("le bloc polygone dessine un polygone régulier fermé, de 5, 6 et 8 côtés", () => {
    const turtles = ofKind("turtle") as TurtleChallenge[];
    expect(turtles.map((turtle) => turtle.target.times)).toEqual([6, 5, 8]);
    for (const turtle of turtles) {
      expect(turtle.polygon).toBe(true);
      const segments = drawTurtle(turtle.target);
      expect(segments).toHaveLength(turtle.target.times);
      // Le dernier trait revient au point de départ : la figure est fermée.
      const [startX, startY] = segments[0];
      const [, , endX, endY] = segments[segments.length - 1];
      expect(Math.hypot(endX - startX, endY - startY)).toBeLessThan(0.001);
    }
  });

  it("un réseau a un plus court chemin, et la route la plus courte au départ y piège une fois", () => {
    const networks = ofKind("network") as NetworkChallenge[];
    expect(networks.map((network) => shortestDistance(network.roads, network.from, network.to))).toEqual([7, 6]);
    const trap = networks[1];
    // Partir par la route la plus courte (A–C, 1) ne mène pas au plus court trajet.
    const fromC = shortestDistance(trap.roads, "C", trap.to)!;
    expect(1 + fromC).toBeGreaterThan(shortestDistance(trap.roads, trap.from, trap.to)!);
    for (const network of networks) {
      const ids = new Set(network.nodes.map((node) => node.id));
      for (const road of network.roads) expect(ids.has(road.from) && ids.has(road.to)).toBe(true);
    }
  });

  it("une liste se remet en ordre en `bestOps` opérations, pas une de moins", () => {
    const fewest = (list: ListChallenge) => {
      const ops: ListOp[] = [{ kind: "removeFirst" }, { kind: "removeLast" }, ...list.items.map((item) => ({ kind: "add", item: item.id }) as const)];
      let frontier: string[][] = [[...list.start]];
      for (let depth = 0; depth <= 6; depth++) {
        if (frontier.some((state) => sameList(state, list.target))) return depth;
        frontier = frontier.flatMap((state) => ops.map((op) => applyListOp(state, op)));
      }
      return Infinity;
    };
    for (const list of ofKind("list") as ListChallenge[]) expect(fewest(list)).toBe(list.bestOps);
  });

  it("le nombre secret est entre 1 et 100, et sept essais suffisent toujours", () => {
    for (const guess of ofKind("guess")) {
      expect(guess.secret).toBeGreaterThanOrEqual(1);
      expect(guess.secret).toBeLessThanOrEqual(guess.max);
      expect(halvingBound(guess.max)).toBe(7);
    }
  });

  it("de bons exemples apprennent à la machine ; un chat mal étiqueté la trompe", () => {
    const [train] = ofKind("train") as TrainChallenge[];
    const good = train.training.map((example) => ({ ...example }));
    for (const test of train.tests) expect(nearestLabel(good, test.features)).toBe(test.label);
    const bad = good.map((example) => (example.id === "chat" ? { ...example, label: "paschat" } : example));
    const kitten = train.tests.find((test) => test.id === "chaton")!;
    expect(nearestLabel(bad, kitten.features)).toBe("paschat");
  });

  it("une seule étiquette fausse, quelle qu'elle soit, fait tromper la machine sur une photo nouvelle", () => {
    const [train] = ofKind("train") as TrainChallenge[];
    for (const wrong of train.training) {
      const taught = train.training.map((example) =>
        example.id === wrong.id ? { ...example, label: example.label === "chat" ? "paschat" : "chat" } : example,
      );
      const fooled = train.tests.some((test) => nearestLabel(taught, test.features) !== test.label);
      expect(fooled, `étiquette fausse sur ${wrong.id}`).toBe(true);
    }
  });

  it("chaque programme écrit mène Bitou à la pile ; celui à corriger échoue d'abord", () => {
    for (const code of ofKind("code") as CodeTextChallenge[]) {
      const level = { id: code.id, rows: code.rows, maxBlocks: 99, heading: code.heading };
      expect(runProgram(level, linesToBlocks(code.solution)).outcome).toBe("success");
      expect(code.solution.length).toBeLessThanOrEqual(code.maxLines);
      if (code.mode === "edit") {
        expect(runProgram(level, linesToBlocks(code.start ?? [])).outcome).not.toBe("success");
        // On ne change que les nombres et les mots : les lignes restent les mêmes.
        expect(code.start?.map((line) => line.kind)).toEqual(code.solution.map((line) => line.kind));
      } else {
        for (const line of code.solution) expect(code.palette).toContainEqual(line);
      }
    }
  });

  it("chaque image du niveau existe, et chaque étiquette, photo ou objet est dite", () => {
    const images: string[] = [];
    const voices: string[] = [];
    for (const list of ofKind("list") as ListChallenge[]) {
      for (const item of list.items) {
        images.push(item.image);
        voices.push(item.voice);
      }
    }
    for (const train of ofKind("train") as TrainChallenge[]) {
      for (const photo of [...train.training, ...train.tests]) {
        images.push(photo.image);
        voices.push(photo.voice);
      }
      for (const label of train.labels) voices.push(label.voice);
    }
    for (const image of images) expect(existsSync(join(process.cwd(), "public", image))).toBe(true);
    for (const voice of voices) expect(CONSIGNES[voice as keyof typeof CONSIGNES]).toBeTruthy();
  });

  it("toutes les phrases du module, de tous les pays, ont leur fichier de voix", () => {
    const missing = Object.keys(CONSIGNES).filter((key) => !existsSync(join(process.cwd(), "public/voix-code", `${key}.mp3`)));
    expect(missing).toEqual([]);
  });
});

describe("le voyage entier", () => {
  it("six Gardiens battus et six réparations : Bitou est complet (état 7)", () => {
    let progress = markSeen(markSeen(initialProgress, "discovery"), "firstPile");
    for (const level of LEVELS) {
      for (const lesson of boltLessons(level)) progress = completeLesson(progress, lesson.id, 3).progress;
      progress = completeLesson(progress, guardianOf(level).id, 3).progress;
      expect(repairPending(progress)?.number).toBe(level.number);
      progress = markSeen(progress, guardianSeenKey(level.number));
    }
    expect(repairPending(progress)).toBeNull();
    expect(bitouStage(progress)).toBe(7);
  });
});
