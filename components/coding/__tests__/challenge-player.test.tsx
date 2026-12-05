import { act, cleanup, fireEvent, render, screen } from "@testing-library/react";
import { MotionGlobalConfig } from "framer-motion";
import { afterEach, beforeEach, describe, expect, it, vi } from "vitest";
import { ChallengePlayer } from "@/components/coding/challenge-player";
import { CONSIGNES } from "@/lib/coding/consignes";
import { ALL_LESSONS, LEVEL_1, type GridChallenge } from "@/lib/coding/curriculum";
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

const STEP = 10;
const lesson = (id: string) => LEVEL_1.find((l) => l.id === id)!;
/** Leçon 3, défi b : haut, haut, droite. Une pierre au milieu. */
const arrows = lesson("n1-l3").challenges[1] as GridChallenge;
const direct = lesson("n1-l1").challenges[0] as GridChallenge;
const debug = lesson("n1-l6").challenges[0] as GridChallenge;

/** Les phrases dites, dans l'ordre, par leur clé de catalogue. */
const said = () =>
  vi
    .mocked(playUrl)
    .mock.calls.map(([url]) => url.replace("/voix-code/", "").replace(".mp3", ""));

const tap = (name: string | RegExp) =>
  fireEvent.click(screen.getByRole("button", { name }));

const run = (steps: number) =>
  act(() => {
    vi.advanceTimersByTime(STEP * (steps + 2) + 1000);
  });

function mount(challenge = arrows) {
  const onDone = vi.fn();
  render(
    <ChallengePlayer
      challenge={challenge}
      stage={1}
      index={1}
      total={5}
      onDone={onDone}
      onExit={() => {}}
      stepMs={STEP}
    />,
  );
  return { onDone };
}

/** La phrase que Pio est en train de dire, par sa clé. */
const coachLine = () =>
  document.querySelector("[data-coach-line]")!.getAttribute("data-coach-line");

const bitouCell = () =>
  screen.getByTestId("bitou-cell").parentElement!.getAttribute("data-cell");

/** L'éclat de récompense du kit de jeu (anneau, étoiles, pièces) est-il en train de jaillir ? */
const burst = () => document.querySelector(".gk-reward > div");

beforeEach(() => {
  vi.useFakeTimers();
  vi.mocked(playUrl).mockClear();
});

afterEach(() => {
  cleanup();
  vi.useRealTimers();
});

describe("ChallengePlayer", () => {
  it("dit l'énoncé à voix haute dès l'arrivée, et l'affiche mot pour mot", () => {
    mount();

    expect(said()).toEqual(["defi.programme"]);
    expect(screen.getByTestId("coach-line").textContent).toBe(
      CONSIGNES["defi.programme"],
    );
  });

  it("redit l'énoncé quand on touche le haut-parleur", () => {
    mount();

    tap("Réécouter la consigne");

    expect(said()).toEqual(["defi.programme", "defi.programme"]);
  });

  it("fait réussir un enfant qui pose les bonnes flèches puis lance", () => {
    const { onDone } = mount();

    tap("Flèche vers le haut");
    tap("Flèche vers le haut");
    tap("Flèche vers la droite");
    expect(bitouCell()).toBe("2,0");
    tap("Lancer le programme");
    run(3);

    expect(bitouCell()).toBe("0,1");
    expect(said().at(-1)).toBe("retour.bravo.2");
    tap(/Continuer/);
    expect(onDone).toHaveBeenCalledWith(expect.objectContaining({ attempts: 1, hints: 0 }));
  });

  it("ne bouge pas Bitou tant que le programme n'est pas lancé", () => {
    mount();

    tap("Flèche vers le haut");
    tap("Flèche vers le haut");

    expect(bitouCell()).toBe("2,0");
  });

  it("dit que Bitou s'est cogné, sans gronder, et rend la main", () => {
    const { onDone } = mount();

    tap("Flèche vers la droite");
    tap("Flèche vers le haut");
    tap("Lancer le programme");
    run(2);

    expect(said()).toContain("retour.choc");
    expect(coachLine()).toBe("retour.choc");
    expect(bitouCell()).toBe("2,0");
    expect(
      screen
        .getByRole("button", { name: "Lancer le programme" })
        .hasAttribute("disabled"),
    ).toBe(false);
    expect(onDone).not.toHaveBeenCalled();
  });

  it("dit qu'il manque une flèche quand le programme est trop court", () => {
    mount();

    tap("Flèche vers le haut");
    tap("Lancer le programme");
    run(1);

    expect(said().at(-1)).toBe("retour.court");
  });

  it("enlève une carte quand on la touche", () => {
    mount();

    tap("Flèche vers le haut");
    tap("Flèche vers la droite");
    tap(/Flèche vers le haut, carte 1/);

    expect(screen.queryByRole("button", { name: /carte 2/ })).toBeNull();
    expect(
      screen.getByRole("button", { name: /Flèche vers la droite, carte 1/ }),
    ).toBeTruthy();
  });

  it("dit qu'il n'y a plus de place quand toutes les cases sont prises", () => {
    mount();

    for (let i = 0; i < 7; i++) tap("Flèche vers le haut");

    expect(said().at(-1)).toBe("retour.plein");
    expect(screen.getAllByRole("button", { name: /, carte \d/ })).toHaveLength(6);
  });

  it("en contrôle direct, chaque flèche fait avancer Bitou tout de suite", () => {
    const { onDone } = mount(direct);

    expect(said()).toEqual(["defi.monte"]);
    tap("Flèche vers le haut");

    expect(bitouCell()).toBe("1,1");
    tap(/Continuer/);
    expect(onDone).toHaveBeenCalledWith(expect.objectContaining({ attempts: 1, hints: 0 }));
  });

  it("en contrôle direct, un choc ne déplace pas Bitou et compte un essai", () => {
    const { onDone } = mount(direct);

    tap("Flèche vers le bas");
    expect(bitouCell()).toBe("2,1");
    expect(said().at(-1)).toBe("retour.choc");

    tap("Flèche vers le haut");
    tap(/Continuer/);
    expect(onDone).toHaveBeenCalledWith(expect.objectContaining({ attempts: 2, hints: 0 }));
  });

  it("l'aide monte d'un cran : Pio montre, pose la première carte, puis joue la solution", () => {
    const { onDone } = mount();

    tap("Demander de l'aide à Pio");
    expect(said().at(-1)).toBe("aide.1");

    tap("Demander de l'aide à Pio");
    expect(said().at(-1)).toBe("aide.2");
    expect(
      screen.getByRole("button", { name: /Flèche vers le haut, carte 1/ }),
    ).toBeTruthy();

    tap("Demander de l'aide à Pio");
    expect(said().at(-1)).toBe("aide.3");
    run(3);

    // La démonstration ne valide rien : l'enfant doit refaire le chemin.
    expect(onDone).not.toHaveBeenCalled();
    expect(bitouCell()).toBe("2,0");
    expect(screen.queryByRole("button", { name: /, carte \d/ })).toBeNull();
  });

  it("un programme à corriger arrive déjà posé, et se joue pas à pas", () => {
    mount(debug);

    expect(said()).toEqual(["defi.bug"]);
    expect(screen.getAllByRole("button", { name: /, carte \d/ })).toHaveLength(4);

    tap(/Pas à pas/);
    expect(bitouCell()).toBe("0,0");
    expect(
      screen
        .getByRole("button", { name: /carte 1/ })
        .getAttribute("data-active"),
    ).toBe("true");

    tap(/Pas à pas/);
    tap(/Pas à pas/);
    // Un appui de trop ne double pas le verdict.
    tap(/Pas à pas/);
    run(0);
    expect(said().filter((key) => key === "retour.choc")).toHaveLength(1);
    expect(said().at(-1)).toBe("retour.choc");
  });

  it("change la carte fausse sur place : l'enlever laisse un trou que la suivante comble", () => {
    const { onDone } = mount(debug);

    // Bitou se cogne à la carte 3 : c'est elle qui est fausse.
    tap(/Flèche vers le haut, carte 3/);
    expect(document.querySelector("[data-hole=true]")).toBeTruthy();
    expect(screen.getAllByRole("button", { name: /, carte \d/ })).toHaveLength(3);

    tap("Flèche vers la droite");
    expect(document.querySelector("[data-hole=true]")).toBeNull();
    expect(
      screen.getByRole("button", { name: /Flèche vers la droite, carte 3/ }),
    ).toBeTruthy();

    tap("Lancer le programme");
    run(4);
    tap(/Continuer/);
    expect(onDone).toHaveBeenCalledWith(expect.objectContaining({ attempts: 1, hints: 0 }));
  });

  it("en contrôle direct, un enfant qui se promène longtemps repart du départ au lieu de se bloquer", () => {
    mount(direct);

    // Gauche puis droite, trente fois : soixante pas sans jamais atteindre la pile.
    for (let i = 0; i < 30; i++) {
      tap("Flèche vers la gauche");
      tap("Flèche vers la droite");
    }
    expect(bitouCell()).toBe("2,1");
    tap("Flèche vers la gauche");

    expect(bitouCell()).toBe("2,1");
    expect(said().at(-1)).toBe("defi.monte");
    tap("Flèche vers le haut");
    expect(bitouCell()).toBe("1,1");
  });
});

describe("la fête d'un défi réussi", () => {
  it("fait jaillir l'éclat du jeu sur la grille, une seule fois, à la réussite", () => {
    mount(direct);
    expect(burst()).toBeNull();

    tap("Flèche vers le haut");
    act(() => {
      vi.advanceTimersByTime(50);
    });

    expect(document.querySelector("[data-phase]")!.getAttribute("data-phase")).toBe("won");
    expect(burst()).toBeTruthy();

    // L'éclat se range tout seul : il ne reste pas peint sur la grille.
    act(() => {
      vi.advanceTimersByTime(2000);
    });
    expect(burst()).toBeNull();
  });

  it("ne fête pas un choc", () => {
    mount(debug);
    tap("Lancer le programme");
    run(4);

    expect(coachLine()).toBe("retour.choc");
    expect(burst()).toBeNull();
  });

  // Vu sur iPhone : la grille rétrécit quand le programme s'allonge, et une
  // pastille de 24 px fixes couvrait toute la case, Bitou n'était plus visible.
  it("garde la pastille de direction plus petite que la case, pour que Bitou reste visible", () => {
    const repeat = ALL_LESSONS.find((l) => l.id === "n4-l2")!.challenges[0] as GridChallenge;
    mount(repeat);

    const badge = screen.getByRole("img", { name: /Bitou regarde/ });
    const classes = badge.className.split(/\s+/);
    expect(classes).not.toContain("size-6");
    expect(classes).toContain("w-[40%]");
    expect(classes).toContain("max-w-6");
    expect(badge.querySelector("svg")?.getAttribute("class")).toContain("size-[70%]");
  });
});
