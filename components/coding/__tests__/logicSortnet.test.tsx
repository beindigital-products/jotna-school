import { act, cleanup, fireEvent, render, screen } from "@testing-library/react";
import { MotionGlobalConfig } from "framer-motion";
import { afterEach, beforeEach, describe, expect, it, vi } from "vitest";
import { SortnetGame } from "@/components/coding/logic/sortnet-game";
import { SORTNET_STEPS } from "@/lib/coding/logic/sortnet.content";
import type { SortnetChallenge } from "@/lib/coding/logic/sortnet";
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

const BEAT = 10;
const said = () => vi.mocked(playUrl).mock.calls.map(([url]) => url.replace("/voix-code/", "").replace(".mp3", ""));
const tap = (name: string | RegExp) => fireEvent.click(screen.getByRole("button", { name }));
const wait = (ms: number) =>
  act(() => {
    vi.advanceTimersByTime(ms);
  });
const flush = () => act(async () => {});
const find = (id: string) => SORTNET_STEPS.flatMap((step) => step.challenges).find((challenge) => challenge.id === id)!;

const mount = (challenge: SortnetChallenge) => {
  const onDone = vi.fn();
  render(<SortnetGame challenge={challenge} stage={3} index={1} total={5} onDone={onDone} onExit={() => {}} beatMs={BEAT} />);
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

describe("le réseau de tri", () => {
  it("prédire : touche les mangues dans l'ordre d'arrivée, lance, et gagne", async () => {
    const { onDone } = mount(find("lg-sortnet-n3-a-4"));
    expect(said()).toEqual(["sortnet.predict"]);
    tap("Mangue 2");
    tap("Mangue 5");
    tap("Mangue 7");
    expect(said().at(-1)).toBe("sortnet.ready");
    tap("Lancer");
    wait(BEAT * 5);
    await flush();
    expect(said().slice(-2)).toEqual(["sortnet.predict.right", "bouton.vert"]);
    tap("Continuer");
    expect(onDone).toHaveBeenCalledWith({ attempts: 0, hints: 0 });
  });

  it("prédire : une case qui ne colle pas devient orange, puis se vide ; le deuxième essai compte", async () => {
    const { onDone } = mount(find("lg-sortnet-n3-a-4"));
    tap("Mangue 7");
    tap("Mangue 5");
    tap("Mangue 2");
    tap("Lancer");
    wait(BEAT * 5);
    expect(said().at(-1)).toBe("sortnet.predict.miss");
    expect(document.querySelectorAll('[data-slot][data-state="wrong"]')).toHaveLength(2);
    wait(2300);
    expect(document.querySelector('[data-slot="1"]')!.getAttribute("data-state")).toBe("full");
    tap("Mangue 2");
    tap("Mangue 7");
    tap("Lancer");
    wait(BEAT * 5);
    await flush();
    tap("Continuer");
    expect(onDone).toHaveBeenCalledWith({ attempts: 1, hints: 0 });
  });

  it("l'aide monte d'un cran : redire, montrer, puis poser la première mangue", () => {
    mount(find("lg-sortnet-n3-a-1"));
    tap("Demander de l'aide à Pio");
    expect(said().at(-1)).toBe("sortnet.help.predict");
    tap("Demander de l'aide à Pio");
    expect(said().at(-1)).toBe("sortnet.help.predict.look");
    tap("Demander de l'aide à Pio");
    expect(said().at(-1)).toBe("sortnet.help.predict.first");
    // Valeurs [3, 1, 2] : la mangue 1 (couloir 1) arrive tout à gauche.
    expect(document.querySelector('[data-slot="0"]')!.getAttribute("data-item")).toBe("1");
  });

  it("lancer sans échange : poser les mangues dans l'ordre, et aucune barre ne bouge", async () => {
    const { onDone } = mount(find("lg-sortnet-n4-a-3"));
    for (const value of [1, 2, 3, 5, 7, 8]) tap(`Mangue ${value} du panier`);
    tap("Lancer");
    wait(BEAT * 8);
    await flush();
    expect(said().slice(-2)).toEqual(["sortnet.run.calm.won", "bouton.vert"]);
    tap("Continuer");
    expect(onDone).toHaveBeenCalledWith({ attempts: 0, hints: 0 });
  });

  it("lancer deux fois : le même ordre ne compte pas deux fois", async () => {
    const { onDone } = mount(find("lg-sortnet-n4-a-1"));
    const basket = [4, 8, 1, 6, 3, 9];
    for (const value of basket) tap(`Mangue ${value} du panier`);
    tap("Lancer");
    wait(BEAT * 8);
    expect(said().at(-1)).toBe("sortnet.run.again");
    wait(1900);
    tap("Lancer");
    wait(BEAT * 8);
    expect(said().at(-1)).toBe("sortnet.run.seen");
    wait(1900);
    // On échange deux mangues : la 4 retourne au panier, puis la 8.
    tap("Mangue 4");
    tap("Mangue 8");
    tap("Mangue 8 du panier");
    tap("Mangue 4 du panier");
    tap("Lancer");
    wait(BEAT * 8);
    await flush();
    expect(said().slice(-2)).toEqual(["sortnet.run.runs.won", "bouton.vert"]);
    tap("Continuer");
    expect(onDone).toHaveBeenCalledWith({ attempts: 0, hints: 0 });
  });

  it("réparer : une barre mal placée montre l'entrée de 0 et de 1 qui coince, la bonne barre gagne", async () => {
    const { onDone } = mount(find("lg-sortnet-n5-a-3"));
    tap("Ligne 3, couloir 2");
    expect(said().at(-1)).toBe("sortnet.fix.pick");
    tap("Ligne 3, couloir 3");
    expect(said().at(-1)).toBe("sortnet.fix.ready");
    tap("Vérifier");
    wait(2000);
    expect(said().at(-1)).toBe("sortnet.fix.miss");
    expect(document.querySelector('[data-test][data-state="fail"]')).not.toBeNull();
    // Toucher un bout de sa barre l'enlève.
    tap("Ligne 3, couloir 2");
    tap("Ligne 3, couloir 1");
    tap("Ligne 3, couloir 2");
    tap("Vérifier");
    wait(2000);
    await flush();
    expect(said().slice(-2)).toEqual(["sortnet.fix.won", "bouton.vert"]);
    tap("Continuer");
    expect(onDone).toHaveBeenCalledWith({ attempts: 1, hints: 0 });
  });
});
