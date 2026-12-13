import { act, cleanup, fireEvent, render, screen } from "@testing-library/react";
import { afterEach, beforeEach, describe, expect, it, vi } from "vitest";
import { VoiceAudition } from "@/components/coding/voice-audition";
import { CONSIGNE_KEYS, consigneText } from "@/lib/coding/consignes";
import { playUrl } from "@/lib/voice-player";

vi.mock("@/lib/voice-player", () => ({
  playUrl: vi.fn(() => Promise.resolve(true)),
  newVoiceOwner: () => 1,
  onNextGesture: () => () => {},
  stopPlaying: vi.fn(),
}));

const played = () =>
  vi
    .mocked(playUrl)
    .mock.calls.map(([url]) => url.replace("/voix-code/", "").replace(".mp3", ""));

beforeEach(() => vi.mocked(playUrl).mockClear());
afterEach(() => cleanup());

describe("la page d'écoute des voix", () => {
  it("aligne toutes les phrases du catalogue et les trois cinématiques", () => {
    render(<VoiceAudition />);

    expect(screen.getAllByRole("button", { name: /^Écouter : / })).toHaveLength(
      CONSIGNE_KEYS.length,
    );
    expect(
      [...document.querySelectorAll("video")].map((video) => video.getAttribute("src")),
    ).toEqual([
      "/videos/code/decouverte.mp4",
      "/videos/code/premiere-pile.mp4",
      "/videos/code/debout.mp4",
      "/videos/code/bras.mp4",
      "/videos/code/bosse.mp4",
      "/videos/code/couleurs.mp4",
      "/videos/code/decollage.mp4",
      "/videos/code/coeur.mp4",
    ]);
  });

  // Rend tout le catalogue (plus de 1 300 phrases) : plus de 5 s sur la CI.
  it("joue la phrase que l'on touche", async () => {
    render(<VoiceAudition />);

    await act(async () => {
      fireEvent.click(
        screen.getByRole("button", { name: `Écouter : ${consigneText("bouton.vert")}` }),
      );
    });

    expect(played()).toEqual(["bouton.vert"]);
  }, 30_000);

  // Joue tout le contenu figé (ou tout le catalogue) : plus de 5 s sur la CI.
  it("« Tout écouter » enchaîne les phrases dans l'ordre du catalogue, et « Arrêter » coupe", async () => {
    let finish: (finished: boolean) => void = () => {};
    vi.mocked(playUrl).mockImplementation(
      () => new Promise<boolean>((resolve) => (finish = resolve)),
    );
    render(<VoiceAudition />);

    await act(async () => {
      fireEvent.click(screen.getByRole("button", { name: "Tout écouter" }));
    });
    expect(played()).toEqual([CONSIGNE_KEYS[0]]);

    await act(async () => finish(true));
    expect(played()).toEqual([CONSIGNE_KEYS[0], CONSIGNE_KEYS[1]]);

    await act(async () => {
      fireEvent.click(screen.getByRole("button", { name: "Arrêter" }));
    });
    await act(async () => finish(false));
    expect(played()).toHaveLength(2);

    vi.mocked(playUrl).mockImplementation(() => Promise.resolve(true));
  }, 30_000);
});
