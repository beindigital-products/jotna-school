import { act, cleanup, renderHook } from "@testing-library/react";
import { afterEach, beforeEach, describe, expect, it, vi } from "vitest";
import { useSpoken } from "@/components/coding/audio";
import { onNextGesture, playUrl } from "@/lib/voice-player";

vi.mock("@/lib/voice-player", () => ({
  playUrl: vi.fn(() => Promise.resolve(true)),
  newVoiceOwner: () => 1,
  onNextGesture: vi.fn(() => () => {}),
  stopPlaying: vi.fn(),
}));

const said = () =>
  vi
    .mocked(playUrl)
    .mock.calls.map(([url]) => url.replace("/voix-code/", "").replace(".mp3", ""));

/** Le navigateur refuse la lecture automatique : `playUrl` prévient et rend faux. */
const blockOnce = () =>
  vi.mocked(playUrl).mockImplementationOnce((_url, _owner, _rate, _onFail, onBlocked) => {
    onBlocked?.();
    return Promise.resolve(false);
  });

/** Le premier toucher de l'enfant sur la page. */
const firstGesture = () => {
  const [callback] = vi.mocked(onNextGesture).mock.calls.at(-1)!;
  callback();
};

beforeEach(() => {
  vi.mocked(playUrl).mockClear();
  vi.mocked(onNextGesture).mockClear();
});

afterEach(() => cleanup());

describe("useSpoken", () => {
  it("dit la phrase de l'écran, puis quel bouton toucher", async () => {
    renderHook(() => useSpoken("camp.decouverte", 0, "bouton.orange"));
    await act(async () => {});

    expect(said()).toEqual(["camp.decouverte", "bouton.orange"]);
  });

  it("phrase bloquée par le navigateur : au premier toucher, elle se redit ET le bouton suit", async () => {
    blockOnce();
    renderHook(() => useSpoken("camp.decouverte", 0, "bouton.orange"));
    await act(async () => {});
    expect(said()).toEqual(["camp.decouverte"]);

    await act(async () => firstGesture());

    expect(said()).toEqual(["camp.decouverte", "camp.decouverte", "bouton.orange"]);
  });

  it("une phrase coupée par la suivante n'annonce pas l'ancien bouton", async () => {
    let finishFirst: (finished: boolean) => void = () => {};
    vi.mocked(playUrl).mockImplementationOnce(
      () => new Promise<boolean>((resolve) => (finishFirst = resolve)),
    );
    const { rerender } = renderHook(
      ({ line }: { line: "camp.decouverte" | "chemin.accueil" }) =>
        useSpoken(line, 0, line === "camp.decouverte" ? "bouton.orange" : "chemin.bitou"),
      { initialProps: { line: "camp.decouverte" } },
    );
    rerender({ line: "chemin.accueil" });
    await act(async () => finishFirst(true));

    expect(said()).toEqual(["camp.decouverte", "chemin.accueil", "chemin.bitou"]);
  });
});
