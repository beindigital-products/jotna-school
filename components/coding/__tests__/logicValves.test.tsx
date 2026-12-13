import { act, cleanup, fireEvent, render, screen } from "@testing-library/react";
import { MotionGlobalConfig } from "framer-motion";
import { afterEach, beforeEach, describe, expect, it, vi } from "vitest";
import { ValvesGame } from "@/components/coding/logic/valves-game";
import { VALVES_STEPS } from "@/lib/coding/logic/valves.content";
import type { ValvesChallenge } from "@/lib/coding/logic/valves";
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

const challenge = (id: string) => VALVES_STEPS.flatMap((step) => step.challenges).find((c) => c.id === id)!;

const said = () => vi.mocked(playUrl).mock.calls.map(([url]) => url.replace("/voix-code/", "").replace(".mp3", ""));
const tap = (name: string | RegExp) => fireEvent.click(screen.getByRole("button", { name }));
const wait = (ms: number) =>
  act(() => {
    vi.advanceTimersByTime(ms);
  });
const flush = () => act(async () => {});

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

const mount = (c: ValvesChallenge) => {
  const onDone = vi.fn();
  render(<ValvesGame challenge={c} stage={2} index={1} total={5} onDone={onDone} onExit={() => {}} />);
  return { onDone };
};

describe("les vannes du jardin", () => {
  it("arrose le champ : un essai sec, puis le bon levier, et l'eau arrive", async () => {
    const { onDone } = mount(challenge("lg-valves-n4-a-1"));
    expect(said()).toEqual(["valves.consigne.arrose"]);

    tap("Ouvrir le puits");
    wait(3000);
    await flush();
    expect(said().at(-1)).toBe("valves.non.champ");
    expect(document.querySelector('[data-target="field"]')!.getAttribute("data-wet")).toBe("false");

    tap("Levier jaune, baissé");
    expect(said().at(-1)).toBe("valves.levier.1.haut");
    expect(document.querySelector('[data-lever="1"]')!.getAttribute("data-state")).toBe("up");

    tap("Ouvrir le puits");
    wait(3000);
    await flush();
    expect(said()).toContain("valves.oui.champ");
    expect(document.querySelector('[data-target="field"]')!.getAttribute("data-wet")).toBe("true");
    tap("Continuer");
    expect(onDone).toHaveBeenCalledWith({ attempts: 1, hints: 0 });
  });

  it("garde la chèvre au sec : la chèvre mouillée, puis le bon chemin", async () => {
    const { onDone } = mount(challenge("lg-valves-n4-b-1"));
    tap("Ouvrir le puits");
    wait(3000);
    await flush();
    expect(said().at(-1)).toBe("valves.non.chevre");
    expect(document.querySelector('[data-target="goat"]')!.getAttribute("data-wet")).toBe("true");

    tap("Levier bleu, levé");
    tap("Levier jaune, baissé");
    tap("Ouvrir le puits");
    wait(3000);
    await flush();
    expect(said()).toContain("valves.oui.deux");
    tap("Continuer");
    expect(onDone).toHaveBeenCalledWith({ attempts: 1, hints: 0 });
  });

  it("l'aide monte d'un cran : le but, ce qui brille, le premier geste", async () => {
    mount(challenge("lg-valves-n3-a-2"));
    tap("Demander de l'aide à Pio");
    expect(said().at(-1)).toBe("valves.aide.but");
    tap("Demander de l'aide à Pio");
    expect(said().at(-1)).toBe("valves.aide.regarde");
    expect(document.querySelector('[data-lever="0"]')!.className).toContain("ring-yellow-300");
    tap("Demander de l'aide à Pio");
    expect(said().at(-1)).toBe("valves.aide.coup");
    expect(document.querySelector('[data-lever="0"]')!.getAttribute("data-state")).toBe("up");
  });

  it("remplit la table de vérité d'un ET", async () => {
    const { onDone } = mount(challenge("lg-valves-n5-b-1"));
    // Lignes : (bas, bas) (bas, haut) (haut, bas) (haut, haut) ; un premier tap met une goutte.
    for (let row = 0; row < 4; row++) fireEvent.click(document.querySelector(`[data-answer="${row}"]`)!);
    expect(said().at(-1)).toBe("valves.table.goutte");
    tap("Vérifier");
    expect(said().at(-1)).toBe("valves.table.non");
    expect(document.querySelector('[data-row="0"]')!.getAttribute("data-state")).toBe("pas-encore");
    for (let row = 0; row < 3; row++) fireEvent.click(document.querySelector(`[data-answer="${row}"]`)!);
    tap("Vérifier");
    expect(said().at(-1)).toBe("valves.table.oui");
    tap("Continuer");
    expect(onDone).toHaveBeenCalledWith({ attempts: 1, hints: 0 });
  });

  it("construit le circuit avec des tuiles, puis le banc d'essai passe chaque ligne", async () => {
    const { onDone } = mount(challenge("lg-valves-n6-a-2"));
    // A ET NON B.
    tap("Tuile ET");
    expect(said().at(-1)).toBe("valves.tuile.et");
    tap("Rond vide");
    expect(document.querySelector('[data-slot="g1"]')!.getAttribute("data-fill")).toBe("and");
    tap("Tuile NON");
    tap("Vanne jaune");
    expect(document.querySelector('[data-slot="f2"]')!.getAttribute("data-fill")).toBe("not");
    tap("Ouvrir le puits");
    wait(8000);
    await flush();
    expect(said()).toContain("valves.construis.oui");
    expect(document.querySelectorAll("[data-result]")).toHaveLength(4);
    tap("Continuer");
    expect(onDone).toHaveBeenCalledWith({ attempts: 0, hints: 0 });
  });

  it("dit où poser une tuile qui ne va pas là", () => {
    mount(challenge("lg-valves-n6-a-1"));
    tap("Rond vide");
    expect(said().at(-1)).toBe("valves.place.choisis");
    tap("Tuile NON");
    tap("Rond vide");
    expect(said().at(-1)).toBe("valves.place.rond");
    tap("Tuile OU");
    tap("Vanne bleu");
    expect(said().at(-1)).toBe("valves.place.vanne");
  });
});
