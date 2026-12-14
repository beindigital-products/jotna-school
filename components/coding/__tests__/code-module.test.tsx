import { act, cleanup, fireEvent, render, screen } from "@testing-library/react";
import { initialProgress } from "@/lib/coding/progress";
import { MotionGlobalConfig } from "framer-motion";
import { afterEach, beforeEach, describe, expect, it, vi } from "vitest";
import { CinematicPlayer } from "@/components/coding/cinematic";
import { CodeModule, resetCodingProgress } from "@/components/coding/code-module";
import { CINEMATICS } from "@/lib/coding/assets";
import { findLesson } from "@/lib/coding/curriculum";
import { RewardScreen } from "@/components/coding/screens";
import { playUrl } from "@/lib/voice-player";

MotionGlobalConfig.skipAnimations = true;

vi.mock("@/lib/voice-player", () => ({
  playUrl: vi.fn(() => Promise.resolve(true)),
  newVoiceOwner: () => 1,
  onNextGesture: () => () => {},
  stopPlaying: vi.fn(),
}));

vi.mock("canvas-confetti", () => ({ default: vi.fn() }));

// La carte de jeu (`GameMap`) prend aussi `pioWalkFacing` dans ce module :
// seul le dessin de Pio est remplacé.
vi.mock("@/components/student/pio", async (original) => ({
  ...(await original<typeof import("@/components/student/pio")>()),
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

// La carte de jeu interroge l'écran (pointeur, mouvement réduit) : jsdom n'a
// pas `matchMedia`.
window.matchMedia ??= ((query: string) => ({
  matches: false,
  media: query,
  onchange: null,
  addEventListener: () => {},
  removeEventListener: () => {},
  addListener: () => {},
  removeListener: () => {},
  dispatchEvent: () => false,
})) as typeof window.matchMedia;

// … ni `ResizeObserver`, avec lequel la carte mesure son cadre.
globalThis.ResizeObserver ??= class {
  observe() {}
  unobserve() {}
  disconnect() {}
} as unknown as typeof ResizeObserver;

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
    tap(/Le Gardien, .*fermée/);
    expect(said().at(-1)).toBe("chemin.ferme");
  });

  it("lance la leçon quand on touche l'étape qui brille, comme Pio le dit", () => {
    render(<CodeModule />);
    tap("Réparer Bitou");
    tap(/Passer/);
    tap("Aider Bitou");
    tap(/Passer/);
    tap("Continuer");

    tap(/Leçon 1, .*en cours/);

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

  it("dans l'espace élève, passe au magasin les programmes gagnants de chaque défi (la preuve que le serveur rejoue)", async () => {
    const completeLesson = vi.fn(async () => ({ starsGained: 3, cauris: 8, bolt: true, pile: true }));
    const store = {
      progress: { ...initialProgress, seen: { ...initialProgress.seen, discovery: true, firstPile: true } },
      completeLesson,
      markSeen: vi.fn(),
      givePile: vi.fn(),
    };
    const onLeave = vi.fn();
    render(<CodeModule store={store} onLeave={onLeave} />);
    tap("Revenir à l'accueil");
    expect(onLeave).toHaveBeenCalled();

    tap("Réparer Bitou");
    tap("Jouer");
    tap("C'est parti");
    tap("Flèche vers le haut");
    tap(/Continuer/);
    tap("Flèche vers la droite");
    tap("Flèche vers la droite");
    tap(/Continuer/);
    for (const arrow of ["gauche", "gauche"]) tap(`Flèche vers la ${arrow}`);
    tap("Flèche vers le haut");
    tap("Flèche vers le haut");
    tap(/Continuer/);
    await act(async () => {});

    expect(completeLesson).toHaveBeenCalledTimes(1);
    const [lessonId, stars, runs] = completeLesson.mock.calls[0] as unknown as [string, number, { program?: unknown }[]];
    expect(lessonId).toBe("n1-l1");
    expect(stars).toBe(3);
    expect(runs.map((run) => run.program)).toEqual([
      [{ kind: "move", dir: "up" }],
      [{ kind: "move", dir: "right" }, { kind: "move", dir: "right" }],
      [{ kind: "move", dir: "left" }, { kind: "move", dir: "left" }, { kind: "move", dir: "up" }, { kind: "move", dir: "up" }],
    ]);
    expect(said().slice(-2)).toEqual(["recolte.lecon", "bouton.vert"]);
  });

  it("au camp, les objets de Bitou achetés au marché se posent autour de lui, et ceux de Pio non", () => {
    render(<CodeModule ownedItemIds={["caisse-outils", "lanterne-etoile", "djembe"]} />);
    const shown = [...document.querySelectorAll("[data-bitou-item]")].map((node) => node.getAttribute("data-bitou-item"));
    expect(shown).toEqual(["caisse-outils", "lanterne-etoile"]);
  });

  it("dans l'espace élève, le camp montre le solde de la bourse, pas le compteur du module", () => {
    const store = {
      progress: { ...initialProgress, cauris: 8, seen: { ...initialProgress.seen, discovery: true, firstPile: true } },
      completeLesson: vi.fn(),
      markSeen: vi.fn(),
      givePile: vi.fn(),
      walletCauris: 238,
    };
    render(<CodeModule store={store} />);
    expect(screen.getByLabelText("238 cauris")).toBeTruthy();
    expect(screen.queryByLabelText("8 cauris")).toBeNull();
  });

  it("un élève placé à la ville commence par la passerelle, et Pio la présente", () => {
    const store = {
      progress: { ...initialProgress, placed: 5, seen: { ...initialProgress.seen, discovery: true, firstPile: true } },
      completeLesson: vi.fn(),
      markSeen: vi.fn(),
      givePile: vi.fn(),
    };
    render(<CodeModule store={store} />);
    tap("Réparer Bitou");
    expect(document.querySelector("[data-screen=path] h1")!.parentElement!.textContent).toContain("La ville");
    expect(said()).toContain("chemin.passerelle");
    expect(document.querySelector("[data-node=p14-l1]")!.getAttribute("data-node-state")).toBe("current");
    expect(document.querySelector("[data-node=p14-l2]")!.getAttribute("data-node-state")).toBe("locked");
    expect(document.querySelector("[data-node=n5-l1]")!.getAttribute("data-node-state")).toBe("locked");
    expect(screen.getByText("Passerelle · étape 1 sur 6")).toBeTruthy();
    tap("Jouer");
    expect(said().at(-1)).toBe("histoire.p14.l1");
    expect(screen.getByText(/Passerelle 1 · Bitou tourne/)).toBeTruthy();
  });

  it("la passerelle finie, la réparation la suit, puis Bitou entre dans son pays", () => {
    const bridgeDone = Object.fromEntries(["p14-l1", "p14-l2", "p14-l3", "p14-l4", "p14-l5", "p14-l6"].map((id) => [id, { stars: 3 }]));
    const markSeen = vi.fn();
    const store = {
      progress: { ...initialProgress, placed: 5, lessons: bridgeDone, seen: { ...initialProgress.seen, discovery: true, firstPile: true } },
      completeLesson: vi.fn(),
      markSeen,
      givePile: vi.fn(),
    };
    render(<CodeModule store={store} />);
    tap("Réparer Bitou");
    // La cinématique du Gardien d'avant la ville : celle qui amène Bitou à l'état 5.
    expect(video().getAttribute("src")).toBe(CINEMATICS.couleurs.video);
    tap(/Passer/);
    tap(/Aider Bitou|Continuer/);
    expect(markSeen).toHaveBeenCalledWith("bridge5");
    expect(document.querySelector("[data-screen=path]")).toBeTruthy();
  });

  it("la récolte fête la mission avec Bitou et le trophée, après sa phrase, une seule fois", async () => {
    const onMissionCelebrated = vi.fn();
    const onTrophySeen = vi.fn();
    const trophy = { badgeId: "b1", name: "Premier code", description: "Finis ta première leçon avec Bitou", icon: "Bot", rarity: "common" as const };
    const { rerender } = render(
      <RewardScreen
        lesson={findLesson("n1-l1")!}
        stars={3}
        reward={{ starsGained: 3, cauris: 8, bolt: true, pile: true }}
        progress={initialProgress}
        stage={1}
        onContinue={vi.fn()}
        missionDoneAt={Date.now() - 1000}
        trophy={null}
        onMissionCelebrated={onMissionCelebrated}
        onTrophySeen={onTrophySeen}
      />,
    );
    for (let i = 0; i < 6; i++) await act(async () => {});
    // Le trophée arrive après l'écran : le serveur le décerne juste après la leçon.
    rerender(
      <RewardScreen
        lesson={findLesson("n1-l1")!}
        stars={3}
        reward={{ starsGained: 3, cauris: 8, bolt: true, pile: true }}
        progress={initialProgress}
        stage={1}
        onContinue={vi.fn()}
        missionDoneAt={Date.now() - 1000}
        trophy={trophy}
        onMissionCelebrated={onMissionCelebrated}
        onTrophySeen={onTrophySeen}
      />,
    );
    for (let i = 0; i < 6; i++) await act(async () => {});
    expect(said()).toEqual(["recolte.lecon", "bouton.vert", "recolte.mission", "recolte.trophee"]);
    expect(screen.getByTestId("reward-mission")).toBeTruthy();
    expect(screen.getByTestId("reward-trophy").textContent).toContain("Premier code");
    expect(onMissionCelebrated).toHaveBeenCalledTimes(1);
    expect(onTrophySeen).toHaveBeenCalledWith("b1");
    expect(onTrophySeen).toHaveBeenCalledTimes(1);
  });

  it("une mission finie il y a longtemps n'est pas celle de cette leçon : pas de fête", async () => {
    render(
      <RewardScreen
        lesson={findLesson("n1-l1")!}
        stars={3}
        reward={{ starsGained: 3, cauris: 8, bolt: true, pile: true }}
        progress={initialProgress}
        stage={1}
        onContinue={vi.fn()}
        missionDoneAt={Date.now() - 60 * 60_000}
      />,
    );
    for (let i = 0; i < 6; i++) await act(async () => {});
    expect(said()).toEqual(["recolte.lecon", "bouton.vert"]);
    expect(screen.queryByTestId("reward-mission")).toBeNull();
  });

  it("joue une leçon de l'histoire à la récolte, et garde ce qui est gagné", async () => {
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
    // La fin d'une leçon passe par le magasin (le serveur, dans l'espace élève) : elle répond plus tard.
    await act(async () => {});

    // La récolte se dit, puis le bouton à toucher.
    expect(said().slice(-2)).toEqual(["recolte.lecon", "bouton.vert"]);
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

  it("la fiche de Bitou dit où en est sa réparation : les pieds au camp, la suite ensuite, puis Bitou complet", async () => {
    const seen = { ...initialProgress.seen, discovery: true, firstPile: true };
    const open = async (progress: typeof initialProgress) => {
      vi.mocked(playUrl).mockClear();
      const { unmount } = render(<CodeModule store={{ progress, completeLesson: vi.fn(), markSeen: vi.fn(), givePile: vi.fn() }} />);
      tap("Jouer avec Bitou");
      for (let i = 0; i < 4; i++) await act(async () => {});
      const heard = said();
      const line = heard[heard.indexOf("bitou.idle") + 1];
      unmount();
      return line;
    };
    expect(await open({ ...initialProgress, seen })).toBe("bitou.fiche");
    expect(await open({ ...initialProgress, placed: 2, seen })).toBe("fiche.suite");
    const all = Object.fromEntries(
      ["n1-gardien", "n2-gardien", "n3-gardien", "n4-gardien", "n5-gardien", "n6-gardien"].map((id) => [id, { stars: 3 }]),
    );
    const repaired = Object.fromEntries(["guardian1", "guardian2", "guardian3", "guardian4", "guardian5", "guardian6"].map((key) => [key, true]));
    expect(await open({ ...initialProgress, lessons: all, seen: { ...seen, ...repaired } })).toBe("fiche.complet");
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
