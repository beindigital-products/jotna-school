import { act, cleanup, fireEvent, render, screen } from "@testing-library/react";
import { MotionGlobalConfig } from "framer-motion";
import { afterEach, beforeEach, describe, expect, it, vi } from "vitest";
import { RhythmGame } from "@/components/coding/logic/rhythm-game";
import { RHYTHM_STEPS } from "@/lib/coding/logic/rhythm.content";
import type { RhythmChallenge } from "@/lib/coding/logic/rhythm";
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
const cell = (line: number, beat: number) => fireEvent.click(document.querySelector(`[data-cell="${line}:${beat}"]`)!);
const wait = (ms: number) =>
  act(() => {
    vi.advanceTimersByTime(ms);
  });
const flush = () => act(async () => {});
const find = (id: string) => RHYTHM_STEPS.flatMap((step) => step.challenges).find((challenge) => challenge.id === id)!;

const mount = (challenge: RhythmChallenge) => {
  const onDone = vi.fn();
  render(<RhythmGame challenge={challenge} stage={2} index={1} total={5} onDone={onDone} onExit={() => {}} beatMs={BEAT} />);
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

describe("le tam-tam de Pio", () => {
  it("écho : Pio joue (la grille s'allume), l'enfant refait, vérifie et gagne — sans AudioContext", async () => {
    const { onDone } = mount(find("lg-rhythm-n1-a-1"));
    expect(said()).toEqual(["rhythm.echo"]);
    // Pas de nom écrit sur les instruments.
    expect(screen.queryByText(/sabar|djemb|mains/i)).toBeNull();

    tap("Écouter Pio");
    expect(said().at(-1)).toBe("rhythm.listen");
    wait(BEAT);
    // Pendant que Pio joue, la grille montre son rythme.
    expect(document.querySelector('[data-cell="0:0"]')!.getAttribute("data-on")).toBe("1");
    wait(BEAT * 8);
    expect(said().at(-1)).toBe("rhythm.yourturn");
    expect(document.querySelector('[data-cell="0:0"]')!.getAttribute("data-on")).toBe("0");

    tap("Vérifier");
    expect(said().at(-1)).toBe("rhythm.echo.miss");

    cell(0, 0);
    cell(0, 2);
    cell(1, 1);
    cell(1, 3);
    tap("Écouter ma musique");
    wait(BEAT * 5);
    tap("Vérifier");
    await flush();
    expect(said().slice(-2)).toEqual(["rhythm.echo.right", "bouton.vert"]);
    tap("Continuer");
    expect(onDone).toHaveBeenCalledWith({ attempts: 1, hints: 0 });
  });

  it("écho : l'aide redit, montre la colonne, puis pose une note", () => {
    mount(find("lg-rhythm-n1-a-1"));
    tap("Demander de l'aide à Pio");
    expect(said().at(-1)).toBe("rhythm.help.echo");
    tap("Demander de l'aide à Pio");
    expect(said().at(-1)).toBe("rhythm.help.echo.look");
    tap("Demander de l'aide à Pio");
    expect(said().at(-1)).toBe("rhythm.help.echo.first");
    expect(document.querySelector('[data-cell="0:0"]')!.getAttribute("data-on")).toBe("1");
  });

  it("chanson : trop de cartes ne suffit pas, la boucle gagne", async () => {
    const { onDone } = mount(find("lg-rhythm-n3-a-2"));
    // A A A B, sans boucle : quatre cartes pour trois permises.
    tap("Carte mesure A");
    tap("Carte mesure A");
    tap("Carte mesure A");
    tap("Carte mesure B");
    tap("Vérifier");
    expect(said().at(-1)).toBe("rhythm.song.long");
    // On retire les trois A, et on écrit ×3 { A }, puis B.
    for (let k = 0; k < 3; k++) fireEvent.click(screen.getAllByRole("button", { name: "Retirer la mesure A" })[0]);
    tap("Retirer la mesure B");
    tap("Boucle répète 3 fois");
    expect(said().at(-1)).toBe("rhythm.loop.open");
    tap("Carte mesure A");
    tap("Fermer la boucle");
    tap("Carte mesure B");
    expect(document.querySelector("[data-cards]")!.getAttribute("data-cards")).toBe("3");
    tap("Vérifier");
    await flush();
    expect(said().slice(-2)).toEqual(["rhythm.song.right", "bouton.vert"]);
    tap("Continuer");
    expect(onDone).toHaveBeenCalledWith({ attempts: 1, hints: 0 });
  });

  it("chanson : une mesure qui ne colle pas devient orange", () => {
    mount(find("lg-rhythm-n3-a-2"));
    tap("Boucle répète 4 fois");
    tap("Carte mesure A");
    tap("Vérifier");
    expect(said().at(-1)).toBe("rhythm.song.music");
    expect(document.querySelector('[data-strip="target"] [data-bar-index="3"]')!.getAttribute("data-state")).toBe("wrong");
  });

  it("duo : chaque mesure va sur sa piste, les boucles sur la piste choisie", async () => {
    const { onDone } = mount(find("lg-rhythm-n5-a-1"));
    tap("Boucle répète 4 fois");
    tap("Carte mesure A");
    tap("Fermer la boucle");
    tap("Choisir la piste 2");
    expect(said().at(-1)).toBe("rhythm.track");
    tap("Boucle répète 4 fois");
    tap("Carte mesure C");
    expect(document.querySelectorAll('[data-track="1"] [data-program]')).toHaveLength(1);
    tap("Vérifier");
    await flush();
    expect(said().slice(-2)).toEqual(["rhythm.duo.right", "bouton.vert"]);
    tap("Continuer");
    expect(onDone).toHaveBeenCalledWith({ attempts: 0, hints: 0 });
  });

  it("composer : il faut quatre notes, puis le premier ▶ gagne", async () => {
    const { onDone } = mount(find("lg-rhythm-n1-a-4"));
    cell(0, 0);
    tap("Écouter");
    expect(said().at(-1)).toBe("rhythm.compose.more");
    cell(1, 2);
    cell(2, 4);
    cell(0, 6);
    tap("Écouter");
    wait(BEAT * 17);
    await flush();
    expect(said().slice(-2)).toEqual(["rhythm.compose.right", "bouton.vert"]);
    tap("Continuer");
    expect(onDone).toHaveBeenCalledWith({ attempts: 0, hints: 0 });
  });
});
