import { act, cleanup, fireEvent, render, screen } from "@testing-library/react";
import { MotionGlobalConfig } from "framer-motion";
import { afterEach, beforeEach, describe, expect, it, vi } from "vitest";
import { AutomatonGame } from "@/components/coding/logic/automaton-game";
import type { AutomatonChallenge } from "@/lib/coding/logic/automaton";
import { AUTOMATON_STEPS } from "@/lib/coding/logic/automaton.content";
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

const challenge = (id: string) => AUTOMATON_STEPS.flatMap((s) => s.challenges).find((c) => c.id === id)!;
const said = () => vi.mocked(playUrl).mock.calls.map(([url]) => url.replace("/voix-code/", "").replace(".mp3", ""));
const tap = (name: string | RegExp) => fireEvent.click(screen.getByRole("button", { name }));
const isle = (i: number) => fireEvent.click(document.querySelector(`[data-isle="${i}"]`)!);
const bitou = () => document.querySelector("[data-bitou-at]")!.getAttribute("data-bitou-at");
const run = async (ms: number) => {
  for (let t = 0; t < ms; t += 10) {
    act(() => {
      vi.advanceTimersByTime(10);
    });
    await act(async () => {});
  }
};

const mount = (c: AutomatonChallenge) => {
  const onDone = vi.fn();
  render(<AutomatonGame challenge={c} stage={3} index={1} total={5} onDone={onDone} onExit={() => {}} beatMs={20} />);
  return { onDone };
};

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

describe("l'île aux pirogues : suivre", () => {
  it("une île à côté encourage, les bonnes îles font sauter Bitou jusqu'au bout", () => {
    const { onDone } = mount(challenge("lg-automaton-n3-a-1"));
    expect(said()).toEqual(["automaton.defi.suivre"]);
    isle(2);
    expect(said().at(-1)).toBe("automaton.retour.suivre.non");
    expect(bitou()).toBe("0");
    isle(1);
    expect(bitou()).toBe("1");
    isle(2);
    expect(bitou()).toBe("2");
    expect(said().at(-1)).toBe("automaton.bravo.suivre");
    tap("Continuer");
    expect(onDone).toHaveBeenCalledWith({ attempts: 1, hints: 0 });
  });

  it("l'aide montre la flèche, puis l'île", () => {
    mount(challenge("lg-automaton-n3-a-1"));
    tap("Demander de l'aide à Pio");
    tap("Demander de l'aide à Pio");
    expect(said().at(-1)).toBe("automaton.aide.suivre.2");
    tap("Demander de l'aide à Pio");
    expect(document.querySelector('[data-isle="1"]')!.hasAttribute("data-lit")).toBe(true);
  });
});

describe("l'île aux pirogues : trouver", () => {
  it("Bitou suit le ticket : une autre île, puis le trésor", async () => {
    const { onDone } = mount(challenge("lg-automaton-n4-a-1"));
    tap("La pirogue rouge");
    tap("La pirogue rouge");
    expect(document.querySelector("[data-ticket]")!.getAttribute("data-ticket")).toBe("aa");
    tap("En route");
    await run(200);
    expect(said().at(-1)).toBe("automaton.retour.ailleurs");

    tap("Effacer la dernière case");
    tap("Effacer la dernière case");
    tap("La pirogue bleue");
    tap("La pirogue rouge");
    tap("La pirogue rouge");
    tap("En route");
    await run(200);
    expect(said().at(-1)).toBe("automaton.retour.passe");

    tap("Effacer la dernière case");
    tap("En route");
    await run(200);
    expect(bitou()).toBe("2");
    expect(said()).toContain("automaton.bravo.trouver");
    tap("Continuer");
    expect(onDone).toHaveBeenCalledWith({ attempts: 2, hints: 0 });
  });

  it("la troisième aide pose le début du plus court ticket", () => {
    mount(challenge("lg-automaton-n5-a-1"));
    for (let i = 0; i < 3; i++) tap("Demander de l'aide à Pio");
    expect(document.querySelector("[data-ticket]")!.getAttribute("data-ticket")).toHaveLength(1);
    tap("Demander de l'aide à Pio");
    expect(document.querySelector("[data-ticket]")!.getAttribute("data-ticket")).toHaveLength(2);
  });
});

describe("l'île aux pirogues : la serrure", () => {
  const draw = (from: number, canoe: "rouge" | "bleue", to: number) => {
    isle(from);
    tap(`La pirogue ${canoe}`);
    isle(to);
  };

  it("montre le ticket qui met la serrure en défaut, puis s'ouvre avec la bonne", async () => {
    const { onDone } = mount(challenge("lg-automaton-n6-a-1")); // code ◆●
    tap("Essaie la serrure");
    expect(said().at(-1)).toBe("automaton.retour.manque");

    draw(0, "rouge", 1);
    expect(said().at(-1)).toBe("automaton.retour.fleche");
    draw(0, "bleue", 0);
    draw(1, "rouge", 0); // l'erreur classique : après ◆◆, on est encore sur « j'ai vu ◆ »
    draw(1, "bleue", 2);
    tap("Essaie la serrure");
    await run(200);
    expect(document.querySelector("[data-witness]")!.getAttribute("data-witness")).toBe("aab");
    expect(said().at(-1)).toBe("automaton.retour.ouvrePas");

    draw(1, "rouge", 1);
    tap("Essaie la serrure");
    await run(200);
    expect(bitou()).toBe("2");
    expect(said()).toContain("automaton.bravo.serrure");
    tap("Continuer");
    expect(onDone).toHaveBeenCalledWith({ attempts: 1, hints: 0 });
  });

  it("l'aide finit par dessiner les flèches une à une", async () => {
    const { onDone } = mount(challenge("lg-automaton-n6-a-3")); // ◆●◆ : 6 flèches
    for (let i = 0; i < 2 + 6; i++) tap("Demander de l'aide à Pio");
    tap("Essaie la serrure");
    await run(300);
    tap("Continuer");
    expect(onDone).toHaveBeenCalledWith({ attempts: 0, hints: 8 });
  });
});
