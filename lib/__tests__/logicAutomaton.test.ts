import { describe, expect, it } from "vitest";
import {
  accepts,
  checkLock,
  complete,
  containsCode,
  countShortest,
  emptyLock,
  firstDifference,
  generateAutomaton,
  lockMap,
  shortestTicket,
  ticketWins,
  ticketsUpTo,
  travel,
  type Canoe,
  type IslandMap,
} from "@/lib/coding/logic/automaton";
import { AUTOMATON_LINES } from "@/lib/coding/logic/automaton.voix";
import { AUTOMATON_STEPS } from "@/lib/coding/logic/automaton.content";

const lineKeys = new Set(Object.keys(AUTOMATON_LINES));
const t = (text: string) => [...text] as Canoe[];

const triangle: IslandMap = { isles: [{ a: 1, b: 2 }, { a: 2, b: 0 }, { a: 0, b: 1 }], start: 0, treasure: 2 };

describe("les pirogues", () => {
  it("suit un ticket d'île en île", () => {
    expect(travel(triangle, t("aa"))).toEqual([0, 1, 2]);
    expect(travel(triangle, t("bab"))).toEqual([0, 2, 0, 2]);
    expect(accepts(triangle, t("aa"))).toBe(true);
    expect(accepts(triangle, t("aab"))).toBe(false);
    expect(accepts(triangle, [])).toBe(false);
  });

  it("une pirogue non dessinée arrête le voyage", () => {
    const lock = emptyLock(t("ab"));
    expect(travel(lock, t("ab"))).toEqual([0]);
    expect(accepts(lock, t("ab"))).toBe(false);
    expect(complete(lock)).toBe(false);
  });

  it("trouve le plus court ticket", () => {
    expect(shortestTicket(triangle)).toEqual(t("b"));
    expect(shortestTicket({ ...triangle, treasure: 1 })).toEqual(t("a"));
    const island: IslandMap = { isles: [{ a: 0, b: 0 }, { a: 1, b: 1 }], start: 0, treasure: 1 };
    expect(shortestTicket(island)).toBeNull();
    expect(countShortest(island)).toBe(0);
  });

  it("la serrure de référence s'ouvre exactement quand le code a été joué", () => {
    for (const code of ["ab", "bb", "aba", "aab", "abb", "bab", "aaa", "abab"]) {
      const lock = lockMap(t(code));
      expect(complete(lock)).toBe(true);
      expect(lock.isles).toHaveLength(code.length + 1);
      for (const ticket of ticketsUpTo(7)) expect(accepts(lock, ticket), `${code} ${ticket.join("")}`).toBe(containsCode(ticket, t(code)));
    }
  });

  it("compare deux serrures et rend le plus court ticket où elles ne sont pas d'accord", () => {
    const code = t("aba");
    // L'erreur classique : après ◆◆, revenir au départ au lieu de rester « j'ai vu ◆ ».
    const wrong = lockMap(code);
    const drawn: IslandMap = { ...wrong, isles: wrong.isles.map((isle, i) => (i === 1 ? { ...isle, a: 0 } : isle)) };
    const verdict = checkLock(code, drawn);
    expect(verdict.ok).toBe(false);
    expect(verdict.witness).toEqual(t("aaba"));
    expect(verdict.opensWrongly).toBe(false);
    expect(checkLock(code, lockMap(code))).toEqual({ ok: true, witness: null, opensWrongly: false });
    // Une serrure qui s'ouvre trop vite.
    const eager: IslandMap = { ...wrong, isles: wrong.isles.map((isle, i) => (i === 1 ? { ...isle, b: 3 } : isle)) };
    expect(checkLock(code, eager)).toMatchObject({ ok: false, witness: t("ab"), opensWrongly: true });
  });

  it("la comparaison exacte rejoint la comparaison bornée à 5 pirogues pour de petites serrures", () => {
    // Toutes les serrures à 3 îles + coffre (6 flèches, 4 choix chacune) pour le code ◆●◆.
    const code = t("aba");
    let correct = 0;
    const words = ticketsUpTo(5);
    for (let mask = 0; mask < 4 ** 6; mask++) {
      const target = (k: number) => Math.floor(mask / 4 ** k) % 4;
      const drawn: IslandMap = {
        isles: [
          { a: target(0), b: target(1) },
          { a: target(2), b: target(3) },
          { a: target(4), b: target(5) },
          { a: 3, b: 3 },
        ],
        start: 0,
        treasure: 3,
      };
      const exact = firstDifference(lockMap(code), drawn) === null;
      const bounded = words.every((w) => accepts(drawn, w) === containsCode(w, code));
      expect(exact).toBe(bounded);
      if (exact) correct++;
    }
    // Deux bonnes serrures : celle de référence, et la même où les deux îles du milieu échangent leur rôle.
    expect(correct).toBe(2);
  });
});

describe("le générateur", () => {
  it("est déterministe", () => {
    for (const tier of [0, 1, 2, 3]) expect(generateAutomaton("graine", tier)).toEqual(generateAutomaton("graine", tier));
  });

  for (const tier of [0, 1, 2, 3]) {
    it(`palier ${tier} : 60 cartes, toutes jouables`, () => {
      for (let i = 0; i < 60; i++) {
        const c = generateAutomaton(`g${i}`, tier);
        expect(lineKeys.has(c.consigne)).toBe(true);
        expect(lineKeys.has(c.bravo)).toBe(true);
        if (c.mode === "build") {
          expect(tier).toBe(3);
          expect(c.code).toHaveLength(3);
          expect(checkLock(c.code, lockMap(c.code)).ok).toBe(true);
          continue;
        }
        const n = c.map.isles.length;
        expect(n).toBeGreaterThanOrEqual(3);
        expect(n).toBeLessThanOrEqual(6);
        expect(c.map.treasure).not.toBe(c.map.start);
        const best = shortestTicket(c.map);
        expect(best).not.toBeNull();
        if (c.mode === "follow") {
          expect(tier).toBe(0);
          const path = travel(c.map, c.ticket);
          expect(path).toHaveLength(c.ticket.length + 1);
          expect(new Set(path.slice(1)).size).toBeGreaterThanOrEqual(2);
        } else {
          expect(ticketWins(c, best!)).toBe(true);
          expect(c.maxLength).toBe(tier === 1 ? best!.length + 1 : best!.length);
          expect(best!.length).toBeGreaterThanOrEqual(tier === 2 ? 3 : 2);
        }
      }
    });
  }
});

describe("le contenu figé", () => {
  const all = AUTOMATON_STEPS.flatMap((step) => step.challenges);

  it("des ids uniques, de la bonne forme, et des clés de voix présentes", () => {
    const ids = [...AUTOMATON_STEPS.map((s) => s.id), ...all.map((c) => c.id)];
    expect(new Set(ids).size).toBe(ids.length);
    for (const step of AUTOMATON_STEPS) {
      expect(step.id).toMatch(new RegExp(`^lg-automaton-n${step.level}-[a-z]$`));
      expect(lineKeys.has(step.story)).toBe(true);
      expect(step.challenges.length).toBeGreaterThanOrEqual(3);
      expect(step.challenges.length).toBeLessThanOrEqual(4);
      step.challenges.forEach((c, i) => {
        expect(c.id).toBe(`${step.id}-${i + 1}`);
        expect(lineKeys.has(c.consigne)).toBe(true);
        expect(lineKeys.has(c.bravo)).toBe(true);
      });
    }
    expect(AUTOMATON_STEPS.map((s) => s.level)).toEqual([3, 4, 5, 6]);
  });

  it("chaque défi se résout", () => {
    for (const c of all) {
      if (c.mode === "build") {
        expect(c.code.length).toBeGreaterThanOrEqual(2);
        expect(c.code.length).toBeLessThanOrEqual(3);
        expect(checkLock(c.code, emptyLock(c.code)).ok).toBe(false);
        continue;
      }
      for (const isle of c.map.isles) {
        expect(isle.a).not.toBeNull();
        expect(isle.b).not.toBeNull();
      }
      const best = shortestTicket(c.map);
      expect(best, c.id).not.toBeNull();
      if (c.mode === "follow") {
        expect(travel(c.map, c.ticket)).toHaveLength(c.ticket.length + 1);
      } else {
        expect(ticketWins(c, best!), c.id).toBe(true);
        if (c.consigne === "automaton.defi.court") expect(c.maxLength).toBe(best!.length);
        else expect(c.maxLength).toBeGreaterThan(best!.length);
        expect(best!.length).toBeGreaterThanOrEqual(2);
      }
    }
  });

  it("les phrases n'ont pas de mot qui blesse", () => {
    for (const text of Object.values(AUTOMATON_LINES)) {
      expect(text).not.toMatch(/\b(faux|raté|erreur)\b/i);
      expect(text).not.toMatch(/[^,] pile[.!?]/);
    }
  });
});
