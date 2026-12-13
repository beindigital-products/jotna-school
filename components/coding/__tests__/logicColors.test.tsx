import { act, cleanup, fireEvent, render, screen } from "@testing-library/react";
import { MotionGlobalConfig } from "framer-motion";
import { afterEach, beforeEach, describe, expect, it, vi } from "vitest";
import { playUrl } from "@/lib/voice-player";
import { ColorsGame } from "@/components/coding/logic/colors-game";
import { POTS, colorGraph, type ColorsChallenge } from "@/lib/coding/logic/colors";
import { COLORS_STEPS } from "@/lib/coding/logic/colors.content";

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

const find = (id: string) => COLORS_STEPS.flatMap((step) => step.challenges).find((challenge) => challenge.id === id)!;

const mount = (challenge: ColorsChallenge) => {
  const onDone = vi.fn();
  render(<ColorsGame challenge={challenge} stage={2} index={1} total={4} onDone={onDone} onExit={() => {}} />);
  return { onDone };
};

const region = (challenge: ColorsChallenge, i: number) => el(`[data-region="${challenge.regions[i].id}"]`);
const paintWith = (challenge: ColorsChallenge, i: number, color: number) => {
  tap(`Pot ${POTS[color].id}`);
  fireEvent.click(region(challenge, i));
};
/** Peint toute la carte d'une coloration juste, en gardant ce qui est déjà peint. */
const solve = (challenge: ColorsChallenge) => {
  const limit = challenge.target ?? challenge.pots;
  const colors = colorGraph(challenge.regions.length, challenge.edges, limit, challenge.fixed ?? [])!;
  colors.forEach((color, i) => {
    if (challenge.fixed?.[i] == null && region(challenge, i).getAttribute("data-color") !== POTS[color].id) paintWith(challenge, i, color);
  });
};

describe("les couleurs des régions", () => {
  it("CI : un pot, puis un champ ; la carte finie fait la fête", async () => {
    const challenge = find("lg-colors-n1-a-1");
    const { onDone } = mount(challenge);
    expect(said()[0]).toBe("colors.consigne.ci");
    // Sans pot, Pio demande d'en prendre un.
    fireEvent.click(region(challenge, 1));
    expect(said().at(-1)).toBe("colors.choisis.pot");
    // La zone déjà peinte ne change pas.
    tap("Pot bleu");
    expect(said().at(-1)).toBe("colors.pot.bleu");
    fireEvent.click(region(challenge, 0));
    expect(said().at(-1)).toBe("colors.fixe");
    expect(region(challenge, 0).getAttribute("data-color")).toBe("rouge");

    solve(challenge);
    await flush();
    expect(el("[data-won]").getAttribute("data-won")).toBe("yes");
    expect(said()).toContain(challenge.bravo);
    tap("Continuer");
    expect(onDone).toHaveBeenCalledWith({ attempts: 0, hints: 0 });
  });

  it("deux voisins de la même couleur : la frontière clignote, Pio le dit, l'essai compte", async () => {
    const challenge = find("lg-colors-n2-a-1");
    const { onDone } = mount(challenge);
    const [a, b] = challenge.edges[0];
    paintWith(challenge, a, 2);
    paintWith(challenge, b, 2);
    expect(region(challenge, a).getAttribute("data-conflict")).toBe("yes");
    expect(document.querySelector(`[data-border="${a}-${b}"][data-conflict="yes"]`)).not.toBeNull();
    expect(said().at(-1)).toBe("colors.voisins");
    expect(el("[data-pio]").getAttribute("data-pio")).toBe("encourage");
    // Le même pot sur la même zone l'efface.
    fireEvent.click(region(challenge, b));
    expect(region(challenge, b).getAttribute("data-color")).toBe("none");
    expect(document.querySelector('[data-conflict="yes"]')).toBeNull();

    solve(challenge);
    await flush();
    tap("Continuer");
    expect(onDone).toHaveBeenCalledWith({ attempts: 1, hints: 0 });
  });

  it("le moins de couleurs : trop de couleurs, Pio dit qu'on peut faire avec moins", async () => {
    const challenge = find("lg-colors-n6-a-1");
    const { onDone } = mount(challenge);
    expect(challenge.target).toBe(2);
    // Le cercle de six classes en trois couleurs : juste, mais pas le moins.
    [0, 1, 2, 0, 1, 2].forEach((color, i) => paintWith(challenge, i, color));
    expect(said().at(-1)).toBe("colors.moins.2");
    expect(el("[data-won]").getAttribute("data-won")).toBe("no");
    // On efface (même pot, même classe), puis on repeint en deux couleurs.
    [2, 0, 1, 2].forEach((color, at) => paintWith(challenge, at + 2, color));
    [0, 1, 0, 1].forEach((color, at) => paintWith(challenge, at + 2, color));
    await flush();
    expect(el("[data-won]").getAttribute("data-won")).toBe("yes");
    tap("Continuer");
    expect(onDone).toHaveBeenCalledWith({ attempts: 1, hints: 0 });
  });

  it("l'aide monte d'un cran : la règle, une zone qui brille, puis Pio peint", async () => {
    const challenge = find("lg-colors-n5-a-3");
    const { onDone } = mount(challenge);
    tap("Demander de l'aide à Pio");
    expect(said().at(-1)).toBe("colors.aide.1");
    tap("Demander de l'aide à Pio");
    expect(said().at(-1)).toBe("colors.aide.2");
    tap("Demander de l'aide à Pio");
    expect(said().at(-1)).toBe("colors.aide.3");
    expect(document.querySelectorAll('[data-region]:not([data-color="none"])')).toHaveLength(1);

    solve(challenge);
    await flush();
    tap("Continuer");
    expect(onDone).toHaveBeenCalledWith({ attempts: 0, hints: 3 });
  });

  it("toucher une région du Sénégal sans pot dit son nom ; la Gambie se dit aussi", () => {
    const challenge = find("lg-colors-n5-a-1");
    mount(challenge);
    fireEvent.click(el('[data-region="thies"]'));
    expect(said().at(-1)).toBe("colors.region.thies");
    fireEvent.click(el('[data-decor="Gambie"]'));
    expect(said().at(-1)).toBe("colors.gambie");
  });

  // Joue tout le contenu figé (ou tout le catalogue) : plus de 5 s sur la CI.
  it("chaque carte figée se gagne par des touchers", async () => {
    for (const challenge of COLORS_STEPS.flatMap((step) => step.challenges)) {
      const { onDone } = mount(challenge);
      solve(challenge);
      await flush();
      tap("Continuer");
      expect(onDone).toHaveBeenCalledTimes(1);
      cleanup();
    }
  }, 30_000);
});
