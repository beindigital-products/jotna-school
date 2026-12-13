import { act, cleanup, fireEvent, render, screen } from "@testing-library/react";
import { MotionGlobalConfig } from "framer-motion";
import { afterEach, beforeEach, describe, expect, it, vi } from "vitest";
import { CraneGame } from "@/components/coding/logic/crane-game";
import { CRANE_STEPS } from "@/lib/coding/logic/crane.content";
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
const flush = () => act(async () => {});
const wait = (ms: number) =>
  act(() => {
    vi.advanceTimersByTime(ms);
  });
const stacks = () => [...document.querySelectorAll("[data-col]")].map((col) => col.getAttribute("data-stack"));

const first = CRANE_STEPS[0].challenges[0];
const recursive = CRANE_STEPS.find((s) => s.id === "lg-crane-n6-a")!.challenges[0];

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

describe("la grue du port", () => {
  const mount = (challenge = first) => {
    const onDone = vi.fn();
    render(<CraneGame challenge={challenge} stage={3} index={1} total={4} onDone={onDone} onExit={() => {}} />);
    return { onDone };
  };

  it("dit la consigne, puis gagne avec les cartes posées et la grue lancée", async () => {
    const { onDone } = mount();
    expect(said()[0]).toBe(first.consigne);
    expect(stacks()).toEqual(["", "gg", "yy"]);

    tap("Carte descendre");
    tap("Carte à gauche");
    tap("Carte descendre");
    expect(said().at(-1)).toBe("crane.carte.down");
    expect(document.querySelectorAll('[data-line="main"] [data-slot="down"]')).toHaveLength(2);

    tap("Lancer la grue");
    wait(5000);
    await flush();

    expect(stacks()).toEqual(["", "ggy", "y"]);
    expect(said()).toContain("crane.bravo");
    expect(said()).toContain("crane.bravo.court");
    tap("Continuer");
    expect(onDone).toHaveBeenCalledWith(expect.objectContaining({ attempts: 0, hints: 0, blocks: 3, par: 3 }));
  });

  it("une carte posée s'enlève d'un toucher ; un programme qui finit loin du but compte un essai", async () => {
    const { onDone } = mount();
    tap("Carte à gauche");
    tap("Carte à droite");
    fireEvent.click(document.querySelector('[data-line="main"] [data-slot="right"]')!);
    expect(document.querySelectorAll('[data-line="main"] [data-slot="right"]')).toHaveLength(0);

    tap("Lancer la grue");
    wait(2000);
    await flush();
    expect(said().at(-1)).toBe("crane.fin");
    expect(document.querySelector("[data-crane-game]")!.getAttribute("data-outcome")).toBe("miss");

    // Le pas à pas : une carte à la fois.
    fireEvent.click(document.querySelector('[data-line="main"] [data-slot="left"]')!);
    tap("Carte descendre");
    tap("Carte à gauche");
    tap("Carte descendre");
    tap("Pas à pas");
    wait(1000);
    expect(stacks()).toEqual(["", "gg", "y"]);
    tap("Pas à pas");
    wait(600);
    tap("Pas à pas");
    wait(1000);
    await flush();
    expect(stacks()).toEqual(["", "ggy", "y"]);
    tap("Continuer");
    expect(onDone).toHaveBeenCalledWith(expect.objectContaining({ attempts: 1, hints: 0 }));
  });

  it("l'aide monte d'un cran : le but, ce qui brille, puis les cartes de Pio", () => {
    mount();
    tap("Demander de l'aide à Pio");
    expect(said().at(-1)).toBe(first.help);
    tap("Demander de l'aide à Pio");
    expect(said().at(-1)).toBe("crane.aide.regarde");
    expect(document.querySelectorAll("[data-glow]").length).toBeGreaterThan(0);
    tap("Demander de l'aide à Pio");
    expect(said().at(-1)).toBe("crane.aide.carte");
    expect(document.querySelectorAll('[data-line="main"] [data-slot="down"]')).toHaveLength(1);
  });

  it("CM2 : une fonction qui s'appelle elle-même déplace toute la pile", async () => {
    const { onDone } = mount(recursive);
    expect(recursive.slots.main).toBe(1);
    tap("Carte F1");
    tap("Carte F1");
    expect(said().at(-1)).toBe("crane.plein");
    tap("Ligne F1");
    for (const card of recursive.reference.f1!) tap(card.op === "f1" ? "Carte F1" : card.op === "left" ? "Carte à gauche" : card.op === "right" ? "Carte à droite" : "Carte descendre");
    tap("Lancer la grue");
    wait(40000);
    await flush();
    expect(stacks()).toEqual(recursive.goal.map((s) => s.join("")));
    tap("Continuer");
    expect(onDone).toHaveBeenCalledWith(expect.objectContaining({ attempts: 0, blocks: 6, par: 6 }));
  });
});
