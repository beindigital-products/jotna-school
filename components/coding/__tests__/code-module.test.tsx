import { act, cleanup, fireEvent, render, screen } from "@testing-library/react";
import { MotionGlobalConfig } from "framer-motion";
import { afterEach, beforeEach, describe, expect, it, vi } from "vitest";
import { CinematicPlayer } from "@/components/coding/cinematic";
import { CodeModule, resetCodingProgress } from "@/components/coding/code-module";
import { CINEMATICS } from "@/lib/coding/assets";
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

const tap = (name: string | RegExp) =>
  fireEvent.click(screen.getByRole("button", { name }));

const video = () => document.querySelector("video")!;
const phase = () =>
  document.querySelector("[data-cinematic]")!.getAttribute("data-cinematic-phase");
const stored = () =>
  JSON.parse(window.localStorage.getItem("jotna.code.progress.v1") ?? "{}");

beforeEach(() => {
  window.localStorage.clear();
  resetCodingProgress();
  vi.mocked(playUrl).mockClear();
});

afterEach(() => cleanup());

describe("CinematicPlayer", () => {
  it("lance la vidéo avec le son, et double la voix par des sous-titres", () => {
    render(<CinematicPlayer cinematic={CINEMATICS.decouverte} onDone={() => {}} />);

    expect(video().getAttribute("src")).toBe("/videos/code/decouverte.mp4");
    expect(video().muted).toBe(false);
    expect(screen.getByTestId("cinematic-caption").getAttribute("data-caption")).toBe(
      "cine.decouverte.1",
    );

    Object.defineProperty(video(), "currentTime", { value: 11, configurable: true });
    fireEvent.timeUpdate(video());

    expect(screen.getByTestId("cinematic-caption").getAttribute("data-caption")).toBe(
      "cine.decouverte.3",
    );
  });

  it("coupe et remet le son", () => {
    render(<CinematicPlayer cinematic={CINEMATICS.decouverte} onDone={() => {}} />);

    tap("Couper le son");
    expect(video().muted).toBe(true);
    tap("Remettre le son");
    expect(video().muted).toBe(false);
  });

  it("propose de lancer la vidéo quand le navigateur refuse de la jouer seule", async () => {
    const play = vi
      .spyOn(HTMLMediaElement.prototype, "play")
      .mockRejectedValueOnce(new DOMException("blocked", "NotAllowedError"));

    render(<CinematicPlayer cinematic={CINEMATICS.decouverte} onDone={() => {}} />);
    await act(async () => {});

    expect(phase()).toBe("blocked");
    tap("Lancer la cinématique");
    expect(phase()).toBe("video");
    play.mockRestore();
  });

  it("sans réparation à montrer, finit sur son bouton", () => {
    const onDone = vi.fn();
    render(
      <CinematicPlayer cinematic={CINEMATICS.decouverte} onDone={onDone} endLabel="Aider Bitou" />,
    );

    tap(/Passer/);
    expect(phase()).toBe("end");
    tap("Aider Bitou");

    expect(onDone).toHaveBeenCalledTimes(1);
  });

  it("à la fin, pose la vidéo sur sa dernière image claire, pas sur le noir du fondu", () => {
    render(<CinematicPlayer cinematic={CINEMATICS.debout} onDone={() => {}} />);
    let seeked: number | null = null;
    Object.defineProperty(video(), "duration", { value: 6.5, configurable: true });
    Object.defineProperty(video(), "currentTime", {
      get: () => seeked ?? 6.5,
      set: (value: number) => {
        seeked = value;
      },
      configurable: true,
    });

    fireEvent.ended(video());

    // Le fondu au noir prend la dernière demi-seconde : on se pose une seconde avant la fin.
    expect(seeked).toBe(5.5);
  });

  it("après une réparation, montre Bitou avant et après, et dit le nouveau pouvoir", () => {
    const onDone = vi.fn();
    render(<CinematicPlayer cinematic={CINEMATICS.debout} onDone={onDone} />);

    fireEvent.ended(video());

    expect(phase()).toBe("reveal");
    expect(screen.getByRole("heading").textContent).toBe("Bitou tient debout !");
    expect(
      [...document.querySelectorAll("[data-cinematic] [data-bitou-stage]")].map((img) =>
        img.getAttribute("data-bitou-stage"),
      ),
    ).toEqual(["1", "2"]);
    expect(said()).toEqual(["cine.debout.pouvoir"]);

    tap("Continuer");
    expect(onDone).toHaveBeenCalledTimes(1);
  });
});

describe("CodeModule", () => {
  it("mène un nouvel enfant du camp au chemin, par les deux cinématiques, en parlant à chaque écran", () => {
    render(<CodeModule />);

    expect(said()).toEqual(["camp.decouverte"]);
    expect(document.querySelector("[data-bitou-stage]")!.getAttribute("data-bitou-stage")).toBe("0");

    tap("Réparer Bitou");
    expect(document.querySelector("[data-cinematic]")!.getAttribute("data-cinematic")).toBe(
      "decouverte",
    );
    fireEvent.ended(video());
    tap("Aider Bitou");

    expect(document.querySelector("[data-cinematic]")!.getAttribute("data-cinematic")).toBe(
      "premiere-pile",
    );
    expect(stored().seen.discovery).toBe(true);
    fireEvent.ended(video());
    expect(said().at(-1)).toBe("cine.pile.pouvoir");
    tap("Continuer");

    expect(stored().seen.firstPile).toBe(true);
    expect(said().at(-1)).toBe("chemin.accueil");
    expect(
      document.querySelector("[data-node=n1-l1]")!.getAttribute("data-node-state"),
    ).toBe("current");
    expect(
      document.querySelector("[data-node=n1-l2]")!.getAttribute("data-node-state"),
    ).toBe("locked");
  });

  it("après la phrase de l'écran, dit quel bouton toucher", async () => {
    render(<CodeModule />);
    await act(async () => {});

    expect(said()).toEqual(["camp.decouverte", "bouton.orange"]);

    tap("Réparer Bitou");
    tap(/Passer/);
    await act(async () => {});
    expect(said().at(-1)).toBe("bouton.orange");
    tap("Aider Bitou");
    fireEvent.ended(video());
    await act(async () => {});
    expect(said().slice(-2)).toEqual(["cine.pile.pouvoir", "bouton.vert"]);
    tap("Continuer");
    await act(async () => {});
    expect(said().slice(-2)).toEqual(["chemin.accueil", "chemin.bitou"]);
  });

  it("dit pourquoi une étape ne s'ouvre pas", () => {
    render(<CodeModule />);
    tap("Réparer Bitou");
    tap(/Passer/);
    tap("Aider Bitou");
    tap(/Passer/);
    tap("Continuer");

    tap(/Leçon 2, .*fermée/);
    expect(said().at(-1)).toBe("chemin.ferme");
    tap(/Leçon 4, .*bientôt/);
    expect(said().at(-1)).toBe("chemin.bientot");
  });

  it("lance la leçon quand on touche l'étape qui brille, comme Pio le dit", () => {
    render(<CodeModule />);
    tap("Réparer Bitou");
    tap(/Passer/);
    tap("Aider Bitou");
    tap(/Passer/);
    tap("Continuer");

    tap(/Leçon 1, .*à jouer/);

    expect(said().at(-1)).toBe("histoire.l1");
  });

  it("ne raconte pas deux fois la découverte à un enfant qui revient au camp", () => {
    render(<CodeModule />);
    tap("Réparer Bitou");
    tap(/Passer/);
    tap("Aider Bitou");
    tap(/Passer/);
    tap("Continuer");

    tap("Retour au camp");

    expect(said().at(-1)).toBe("camp.retour");
  });

  it("passer une cinématique avant qu'elle démarre ne la bloque pas", async () => {
    const play = vi
      .spyOn(HTMLMediaElement.prototype, "play")
      .mockRejectedValueOnce(new DOMException("interrupted", "AbortError"));
    render(<CinematicPlayer cinematic={CINEMATICS.debout} onDone={() => {}} />);

    tap(/Passer/);
    await act(async () => {});

    expect(phase()).toBe("reveal");
    play.mockRestore();
  });

  it("joue une leçon de l'histoire à la récolte, et garde ce qui est gagné", () => {
    render(<CodeModule />);
    tap("Réparer Bitou");
    tap(/Passer/);
    tap("Aider Bitou");
    tap(/Passer/);
    tap("Continuer");

    tap("Jouer");
    expect(said().at(-1)).toBe("histoire.l1");
    tap("C'est parti");
    expect(said().at(-1)).toBe("defi.monte");

    // Les trois défis de la leçon 1, en contrôle direct.
    tap("Flèche vers le haut");
    tap(/Continuer/);
    tap("Flèche vers la droite");
    tap("Flèche vers la droite");
    tap(/Continuer/);
    for (const arrow of ["gauche", "gauche"]) tap(`Flèche vers la ${arrow}`);
    tap("Flèche vers le haut");
    tap("Flèche vers le haut");
    tap(/Continuer/);

    expect(said().at(-1)).toBe("recolte.lecon");
    expect(screen.getByTestId("reward-cauris").textContent).toContain("+8");
    // La récolte est une fête : les étoiles se posent une à une.
    const delays = [...document.querySelectorAll("[data-screen=reward] [data-star-earned]")].map(
      (star) => (star as HTMLElement).style.animationDelay,
    );
    expect(delays).toHaveLength(3);
    expect(new Set(delays).size).toBe(3);
    expect(document.querySelector("[data-screen=reward] .gk-reward")).toBeTruthy();
    expect(stored().lessons["n1-l1"]).toEqual({ stars: 3 });
    expect(stored().cauris).toBe(8);

    tap("Continuer");
    expect(
      document.querySelector("[data-node=n1-l2]")!.getAttribute("data-node-state"),
    ).toBe("current");
  });

  it("laisse jouer avec Bitou : il réagit, et une pile lui rend de l'énergie", () => {
    render(<CodeModule />);
    tap("Réparer Bitou");
    tap(/Passer/);
    tap("Aider Bitou");
    tap(/Passer/);
    tap("Continuer");
    tap("Voir Bitou");

    expect(said().at(-1)).toBe("bitou.idle");
    tap("Toucher Bitou");
    expect(said().at(-1)).toBe("bitou.joie");

    expect(screen.getByTestId("energy").textContent).toBe("1 sur 5");
    tap("Donner une pile à Bitou");
    expect(said().at(-1)).toBe("bitou.pile");
    expect(screen.getByTestId("energy").textContent).toBe("2 sur 5");
    expect(screen.getByTestId("piles").textContent).toBe("0");

    tap("Donner une pile à Bitou");
    expect(said().at(-1)).toBe("bitou.vide");
    expect(screen.getByTestId("energy").textContent).toBe("2 sur 5");
  });
});
