import { act, cleanup, fireEvent, render, screen } from "@testing-library/react";
import { MotionGlobalConfig } from "framer-motion";
import { afterEach, beforeEach, describe, expect, it, vi } from "vitest";
import { ParityGame } from "@/components/coding/logic/parity-game";
import { PARITY_STEPS } from "@/lib/coding/logic/parity.content";
import type { ParityChallenge } from "@/lib/coding/logic/parity";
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

const challenge = (id: string) => PARITY_STEPS.flatMap((step) => step.challenges).find((c) => c.id === id)!;

const said = () => vi.mocked(playUrl).mock.calls.map(([url]) => url.replace("/voix-code/", "").replace(".mp3", ""));
const tap = (name: string | RegExp) => fireEvent.click(screen.getByRole("button", { name }));
const cell = (row: number, col: number) => document.querySelector(`[data-cell="${row}-${col}"]`)!;
const wait = (ms: number) =>
  act(() => {
    vi.advanceTimersByTime(ms);
  });
const flush = () => act(async () => {});
const pio = () => document.querySelector("[data-pio]")!.getAttribute("data-pio");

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

const mount = (c: ParityChallenge) => {
  const onDone = vi.fn();
  render(<ParityGame challenge={c} stage={2} index={1} total={5} onDone={onDone} onExit={() => {}} />);
  return { onDone };
};

describe("le tour de magie de Pio", () => {
  it("Pio ferme les yeux, la chèvre retourne une calebasse, l'enfant la retrouve", async () => {
    const { onDone } = mount(challenge("lg-parity-n4-a-2"));
    expect(said()).toEqual(["parity.consigne.trouve"]);
    // La grille complète : #..#  .#.#  ##..  et la ligne dorée.
    expect(cell(0, 2).getAttribute("data-dark")).toBe("false");

    tap("Fais le tour");
    expect(said().at(-1)).toBe("parity.cache");
    wait(400);
    expect(pio()).toBe("sleep");
    expect(document.querySelector("[data-curtain]")!.getAttribute("data-curtain")).toBe("down");
    wait(3000);
    await flush();
    expect(said().at(-1)).toBe("parity.cherche");
    expect(cell(0, 2).getAttribute("data-dark")).toBe("true");

    // Une ligne restée paire : Pio dit de chercher ailleurs.
    fireEvent.click(cell(1, 1));
    expect(said().at(-1)).toBe("parity.pasla.ligne");
    // La bonne ligne, mais la mauvaise colonne.
    fireEvent.click(cell(0, 0));
    expect(said().at(-1)).toBe("parity.pasla.colonne");

    fireEvent.click(cell(0, 2));
    expect(said().at(-1)).toBe("parity.trouve");
    expect(pio()).toBe("cheer");
    tap("Continuer");
    expect(onDone).toHaveBeenCalledWith({ attempts: 2, hints: 0 });
  });

  it("l'aide montre les compteurs, puis le croisement", async () => {
    mount(challenge("lg-parity-n4-a-1"));
    tap("Fais le tour");
    wait(3500);
    await flush();
    tap("Demander de l'aide à Pio");
    expect(said().at(-1)).toBe("parity.aide.but");
    tap("Demander de l'aide à Pio");
    expect(said().at(-1)).toBe("parity.aide.compte");
    expect(document.querySelectorAll('[data-counter="odd"]')).toHaveLength(2);
    tap("Demander de l'aide à Pio");
    expect(said().at(-1)).toBe("parity.aide.coup");
  });

  it("l'enfant pose les cases dorées, puis fait le tour", async () => {
    const { onDone } = mount(challenge("lg-parity-n5-a-1"));
    // ##. / #.. / .#. : lignes 2, 1, 1 ; colonnes 2, 2, 0.
    tap("C'est prêt");
    expect(said().at(-1)).toBe("parity.verifie.non");
    expect(document.querySelectorAll('[data-counter="odd"]').length).toBeGreaterThan(0);
    fireEvent.click(cell(1, 3));
    fireEvent.click(cell(2, 3));
    expect(cell(1, 3).getAttribute("data-dark")).toBe("true");
    // Une calebasse du dessin ne se touche pas.
    fireEvent.click(cell(0, 2));
    expect(cell(0, 2).getAttribute("data-dark")).toBe("false");
    tap("C'est prêt");
    expect(said().at(-1)).toBe("parity.verifie.oui");

    tap("Fais le tour");
    wait(3500);
    await flush();
    fireEvent.click(cell(1, 1));
    expect(said().at(-1)).toBe("parity.trouve");
    tap("Continuer");
    expect(onDone).toHaveBeenCalledWith({ attempts: 1, hints: 0 });
  });

  it("deux calebasses : on ne peut pas être sûr, et Pio montre pourquoi", async () => {
    const { onDone } = mount(challenge("lg-parity-n6-a-1"));
    tap("Fais le tour");
    wait(4000);
    await flush();
    expect(said().at(-1)).toBe("parity.question");

    tap("Oui, je peux");
    expect(said().at(-1)).toBe("parity.reponse.oui");
    expect(document.querySelectorAll('[data-glow="true"]')).toHaveLength(4);

    tap("Non, pas sûr");
    expect(said().at(-1)).toBe("parity.reponse.non");
    wait(3000);
    await flush();
    expect(document.querySelectorAll('[data-real="true"]')).toHaveLength(2);
    tap("Continuer");
    expect(onDone).toHaveBeenCalledWith({ attempts: 1, hints: 0 });
  });
});
