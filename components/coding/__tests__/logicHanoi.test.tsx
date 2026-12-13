import { act, cleanup, fireEvent, render, screen } from "@testing-library/react";
import { MotionGlobalConfig } from "framer-motion";
import { afterEach, beforeEach, describe, expect, it, vi } from "vitest";
import { HanoiGame } from "@/components/coding/logic/hanoi-game";
import { HANOI_STEPS } from "@/lib/coding/logic/hanoi.content";
import { playUrl } from "@/lib/voice-player";

MotionGlobalConfig.skipAnimations = true;

vi.mock("@/lib/voice-player", () => ({
  playUrl: vi.fn(() => Promise.resolve(true)),
  newVoiceOwner: () => 1,
  onNextGesture: () => () => {},
  stopPlaying: vi.fn(),
}));
vi.mock("canvas-confetti", () => ({ default: vi.fn() }));
vi.mock("@/components/student/pio", () => ({
  Pio: ({ state }: { state: string }) => <div data-pio={state} />,
}));

const said = () =>
  vi
    .mocked(playUrl)
    .mock.calls.map(([url]) => url.replace("/voix-code/", "").replace(".mp3", ""));
const tap = (name: string | RegExp) => fireEvent.click(screen.getByRole("button", { name }));
const peg = (p: number) => fireEvent.click(document.querySelector(`[data-peg="${p}"]`)!);
const pegStack = (p: number) => document.querySelector(`[data-peg="${p}"]`)!.getAttribute("data-stack");
const flush = () => act(async () => {});
const wait = (ms: number) =>
  act(() => {
    vi.advanceTimersByTime(ms);
  });

const [two, three] = HANOI_STEPS[0].challenges;
const recipe3 = HANOI_STEPS[2].challenges[0];

beforeEach(() => {
  vi.useFakeTimers();
  vi.mocked(playUrl).mockClear();
  vi.stubGlobal(
    "Audio",
    vi.fn(function (this: { volume: number; play: () => Promise<void> }) {
      this.volume = 1;
      this.play = () => Promise.resolve();
    }),
  );
});

afterEach(() => {
  cleanup();
  vi.unstubAllGlobals();
  vi.useRealTimers();
});

const mount = (challenge: typeof two) => {
  const onDone = vi.fn();
  render(<HanoiGame challenge={challenge} stage={4} index={1} total={4} onDone={onDone} onExit={() => {}} />);
  return { onDone };
};

describe("les tours de Mame, à la main", () => {
  it("prend, pose, compte les coups, et gagne au minimum", async () => {
    const { onDone } = mount(two);
    expect(said()[0]).toBe("hanoi.c.droite");
    peg(0);
    expect(said().at(-1)).toBe("hanoi.prise");
    peg(1);
    peg(0);
    peg(2);
    peg(1);
    peg(2);
    await flush();
    expect(pegStack(2)).toBe("2,1");
    expect(document.querySelector("[data-hanoi]")!.getAttribute("data-moves")).toBe("3");
    expect(said()).toContain("hanoi.bravo.2");
    expect(said()).toContain("hanoi.min");
    tap("Continuer");
    expect(onDone).toHaveBeenCalledWith(expect.objectContaining({ attempts: 0, hints: 0, blocks: 3, par: 3 }));
  });

  it("une grande sur une petite : la calebasse revient, Pio explique, un essai compte", async () => {
    const { onDone } = mount(three);
    peg(0);
    peg(2); // la petite à droite
    peg(0);
    peg(2); // la moyenne sur la petite : non
    expect(said().at(-1)).toBe("hanoi.interdit");
    expect(pegStack(0)).toBe("3,2");
    expect(pegStack(2)).toBe("1");
    // Le reste, au plus court depuis là (6 coups de plus).
    for (const [a, b] of [
      [0, 1],
      [2, 1],
      [0, 2],
      [1, 0],
      [1, 2],
      [0, 2],
    ]) {
      peg(a);
      peg(b);
    }
    await flush();
    expect(pegStack(2)).toBe("3,2,1");
    expect(said()).toContain("hanoi.bravo.3");
    expect(said()).toContain("hanoi.min");
    tap("Continuer");
    expect(onDone).toHaveBeenCalledWith(expect.objectContaining({ attempts: 1, hints: 0, blocks: 7, par: 7 }));
  });

  it("plus long que le minimum : Pio le dit, et propose de réessayer", async () => {
    const { onDone } = mount(two);
    for (const [a, b] of [
      [0, 2],
      [2, 1],
      [0, 2],
      [1, 2],
    ]) {
      peg(a);
      peg(b);
    }
    await flush();
    expect(said()).toContain("hanoi.plus.2");
    tap("Réessayer");
    expect(pegStack(0)).toBe("2,1");
    expect(said().at(-1)).toBe("hanoi.recommence");
    for (const [a, b] of [
      [0, 1],
      [0, 2],
      [1, 2],
    ]) {
      peg(a);
      peg(b);
    }
    await flush();
    tap("Continuer");
    expect(onDone).toHaveBeenCalledWith(expect.objectContaining({ attempts: 0, hints: 0, blocks: 3, par: 3 }));
  });

  it("l'aide finit par montrer le prochain coup d'une flèche", () => {
    mount(three);
    tap("Demander de l'aide à Pio");
    tap("Demander de l'aide à Pio");
    expect(document.querySelectorAll("[data-glow]")).toHaveLength(2);
    tap("Demander de l'aide à Pio");
    expect(said().at(-1)).toBe("hanoi.aide3");
    expect(document.querySelector("[data-arrow]")!.getAttribute("data-arrow")).toBe("0-2");
  });
});

describe("la recette de Mame", () => {
  const pick = (card: string, p: number) =>
    fireEvent.click(document.querySelector(`[data-recipe-card="${card}"] [data-pick="${p}"]`)!);

  it("une mauvaise case : Pio explique ; la bonne recette se joue, puis on continue", async () => {
    const { onDone } = mount(recipe3);
    expect(said()[0]).toBe("hanoi.r.c3");
    pick("first", 2);
    pick("last", 2);
    tap("Jouer la recette");
    expect(said().at(-1)).toBe("hanoi.r.cible");

    pick("first", 1);
    // La carte « déplace les petites » s'ouvre sur sa propre recette.
    fireEvent.click(document.querySelector('[data-zoom="first"]')!);
    expect(document.querySelector("[data-recipe-zoom]")!.getAttribute("data-recipe-zoom")).toBe("2");
    expect(said().at(-1)).toBe("hanoi.r.zoom");
    tap("Fermer la recette");

    tap("Jouer la recette");
    expect(said().at(-1)).toBe("hanoi.r.joue");
    wait(900 + 7 * 700 + 400);
    await flush();
    expect(pegStack(2)).toBe("3,2,1");
    expect(said()).toContain("hanoi.bravo.3");
    tap("Continuer");
    expect(onDone).toHaveBeenCalledWith(expect.objectContaining({ attempts: 1, hints: 0 }));
  });

  it("l'aide n° 3 remplit une case", () => {
    mount(recipe3);
    tap("Demander de l'aide à Pio");
    tap("Demander de l'aide à Pio");
    tap("Demander de l'aide à Pio");
    expect(document.querySelector("[data-hanoi]")!.getAttribute("data-choice")).toBe("1-");
  });
});
