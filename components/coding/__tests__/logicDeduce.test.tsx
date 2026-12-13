import { act, cleanup, fireEvent, render, screen } from "@testing-library/react";
import { MotionGlobalConfig } from "framer-motion";
import { afterEach, beforeEach, describe, expect, it, vi } from "vitest";
import { playUrl } from "@/lib/voice-player";
import { DeduceGame } from "@/components/coding/logic/deduce-game";
import { cellKey, type DeduceChallenge } from "@/lib/coding/logic/deduce";
import { DEDUCE_STEPS } from "@/lib/coding/logic/deduce.content";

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

const said = () => vi.mocked(playUrl).mock.calls.map(([url]) => url.replace("/voix-code/", "").replace(".mp3", ""));
const tap = (name: string | RegExp) => fireEvent.click(screen.getByRole("button", { name }));
const flush = () => act(async () => {});
const wait = (ms: number) =>
  act(() => {
    vi.advanceTimersByTime(ms);
  });
const el = (selector: string) => document.querySelector(selector)!;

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


const find = (id: string) => DEDUCE_STEPS.flatMap((step) => step.challenges).find((challenge) => challenge.id === id)!;

const mount = (challenge: DeduceChallenge) => {
  const onDone = vi.fn();
  render(<DeduceGame challenge={challenge} stage={2} index={1} total={4} onDone={onDone} onExit={() => {}} />);
  return { onDone };
};

const cell = (key: string) => el(`[data-cell="${key}"]`);
const tapCell = (key: string) => fireEvent.click(cell(key));
/** Coche « oui » chaque bonne case. */
const solve = (challenge: DeduceChallenge) =>
  challenge.solution.forEach((row, a) => row.forEach((value, k) => cell(cellKey(a, k, value)).getAttribute("data-state") !== "yes" && tapCell(cellKey(a, k, value))));

describe("qui est qui ?", () => {
  it("CI : dit la consigne et l'indice, se gagne en cochant puis en vérifiant", async () => {
    const challenge = find("lg-deduce-n1-a-1");
    const { onDone } = mount(challenge);
    expect(said()[0]).toBe("deduce.consigne.ci");
    // Toucher l'indice le redit ; toucher une image dit son nom.
    fireEvent.click(el('[data-clue="0"]'));
    expect(said().at(-1)).toBe("deduce.c.moussa.banane");
    tap("la banane");
    expect(said().at(-1)).toBe("deduce.valeur.banane");

    // Un ✓ éteint d'office les autres cases de sa ligne et de sa colonne.
    tapCell(cellKey(0, 0, "banane"));
    expect(cell(cellKey(0, 0, "banane")).getAttribute("data-state")).toBe("yes");
    expect(cell(cellKey(0, 0, "orange")).getAttribute("data-state")).toBe("auto");
    expect(cell(cellKey(0, 1, "banane")).getAttribute("data-state")).toBe("auto");
    tapCell(cellKey(0, 1, "orange"));
    tap("Vérifier");
    await flush();

    expect(el("[data-won]").getAttribute("data-won")).toBe("yes");
    expect(said()).toContain("deduce.bravo");
    tap("Continuer");
    expect(onDone).toHaveBeenCalledWith({ attempts: 0, hints: 0 });
  });

  it("une case cycle vide, oui, non, vide", () => {
    mount(find("lg-deduce-n1-a-1"));
    const key = cellKey(0, 1, "banane");
    expect(cell(key).getAttribute("data-state")).toBe("empty");
    tapCell(key);
    expect(cell(key).getAttribute("data-state")).toBe("yes");
    tapCell(key);
    expect(cell(key).getAttribute("data-state")).toBe("no");
    tapCell(key);
    expect(cell(key).getAttribute("data-state")).toBe("empty");
  });

  it("une case cochée à tort devient orange, Pio encourage, et l'essai compte", async () => {
    const challenge = find("lg-deduce-n4-a-1");
    const { onDone } = mount(challenge);
    const wrongValue = challenge.attrs[0].values.find((value) => value !== challenge.solution[0][0])!;
    tapCell(cellKey(0, 0, wrongValue));
    tap("Vérifier");
    expect(cell(cellKey(0, 0, wrongValue)).getAttribute("data-wrong")).toBe("yes");
    expect(said().at(-1)).toBe("deduce.presque");
    expect(el("[data-pio]").getAttribute("data-pio")).toBe("encourage");

    // Pas fini : tout est juste, il manque des oui.
    tapCell(cellKey(0, 0, wrongValue));
    tapCell(cellKey(0, 0, wrongValue));
    tap("Vérifier");
    expect(said().at(-1)).toBe("deduce.pas.fini");

    solve(challenge);
    tap("Vérifier");
    await flush();
    tap("Continuer");
    expect(onDone).toHaveBeenCalledWith({ attempts: 2, hints: 0 });
  });

  it("l'aide monte d'un cran : la règle, un indice qui brille, puis une bonne case cochée", async () => {
    const challenge = find("lg-deduce-n6-a-1");
    const { onDone } = mount(challenge);
    tap("Demander de l'aide à Pio");
    expect(said().at(-1)).toBe("deduce.aide.1");
    tap("Demander de l'aide à Pio");
    expect(said()).toContain("deduce.aide.2");
    expect(document.querySelector("[data-glow='yes']")).not.toBeNull();
    tap("Demander de l'aide à Pio");
    expect(said().at(-1)).toBe("deduce.aide.3");
    expect(document.querySelectorAll("[data-state='yes']")).toHaveLength(1);

    solve(challenge);
    tap("Vérifier");
    await flush();
    tap("Continuer");
    expect(onDone).toHaveBeenCalledWith({ attempts: 0, hints: 3 });
  });

  it("CM1 : une sorte de chose à la fois, par onglets", () => {
    const challenge = find("lg-deduce-n5-a-1");
    mount(challenge);
    const body = (attr: string) => el(`tbody[data-attr="${attr}"]`);
    expect(body("fruit").hasAttribute("hidden")).toBe(false);
    expect(body("animal").hasAttribute("hidden")).toBe(true);
    fireEvent.click(el('[data-tab="animal"]'));
    expect(said().at(-1)).toBe("deduce.sorte.animal");
    expect(body("fruit").hasAttribute("hidden")).toBe(true);
    expect(body("animal").hasAttribute("hidden")).toBe(false);
  });

  // Joue tout le contenu figé (ou tout le catalogue) : plus de 5 s sur la CI.
  it("chaque défi figé se gagne par des touchers", async () => {
    for (const challenge of DEDUCE_STEPS.flatMap((step) => step.challenges)) {
      const { onDone } = mount(challenge);
      solve(challenge);
      tap("Vérifier");
      await flush();
      tap("Continuer");
      expect(onDone).toHaveBeenCalledTimes(1);
      cleanup();
    }
    wait(0);
  }, 30_000);
});
