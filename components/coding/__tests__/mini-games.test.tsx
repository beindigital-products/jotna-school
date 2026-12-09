import { act, cleanup, fireEvent, render, screen } from "@testing-library/react";
import { MotionGlobalConfig } from "framer-motion";
import { afterEach, beforeEach, describe, expect, it, vi } from "vitest";
import { ChallengePlayer } from "@/components/coding/challenge-player";
import { OrderGame, PatternGame, PixelGame, QuizGame } from "@/components/coding/mini-games";
import { CatchGame, DuoGame, EventGame, PredictGame, catchColumn } from "@/components/coding/more-games";
import { BinaryGame, CoordGame, SortGame, TurtleGame } from "@/components/coding/city-games";
import { consigneText } from "@/lib/coding/consignes";
import {
  ALL_LESSONS,
  type GridChallenge,
  type OrderChallenge,
  type BinaryChallenge,
  type CatchChallenge,
  type CoordChallenge,
  type SortChallenge,
  type TurtleChallenge,
  type DuoChallenge,
  type EventChallenge,
  type PatternChallenge,
  type PixelChallenge,
  type PredictChallenge,
  type QuizChallenge,
} from "@/lib/coding/curriculum";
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

const lesson = (id: string) => ALL_LESSONS.find((l) => l.id === id)!;
const order3 = lesson("n1-l4").challenges[0] as OrderChallenge;
const order4 = lesson("n1-l4").challenges[1] as OrderChallenge;
const pattern1 = lesson("n1-l8").challenges[0] as PatternChallenge;
const pattern2holes = lesson("n1-l8").challenges[2] as PatternChallenge;
const quiz = lesson("n1-citoyen").challenges[0] as QuizChallenge;
const atelier = lesson("n1-atelier").challenges[0] as GridChallenge;
const count = lesson("n2-l2").challenges[0] as QuizChallenge;
const pixelSymbols = lesson("n2-l7").challenges[0] as PixelChallenge;
const pixelRows = lesson("n2-l7").challenges[1] as PixelChallenge;

const said = () =>
  vi
    .mocked(playUrl)
    .mock.calls.map(([url]) => url.replace("/voix-code/", "").replace(".mp3", ""));

/** Les sons joués (`new Audio(...)`) : les notes de la frise, les bruits du jeu. */
let sounds: string[] = [];
const notes = () =>
  sounds.filter((src) => src.includes("/note-")).map((src) => src.replace(/.*note-|\.mp3/g, ""));

const tap = (name: string | RegExp) => fireEvent.click(screen.getByRole("button", { name }));
const flush = () => act(async () => {});
const wait = (ms: number) =>
  act(() => {
    vi.advanceTimersByTime(ms);
  });
const coachLine = () => document.querySelector("[data-coach-line]")!.getAttribute("data-coach-line");
const pio = () => document.querySelector("[data-pio]")!.getAttribute("data-pio");
const burst = () => document.querySelector(".gk-reward > div");

beforeEach(() => {
  vi.useFakeTimers();
  vi.mocked(playUrl).mockClear();
  sounds = [];
  vi.stubGlobal(
    "Audio",
    vi.fn(function (this: { volume: number; play: () => Promise<void> }, src: string) {
      sounds.push(src);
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

describe("ranger le matin de Bitou", () => {
  const mount = () => {
    const onDone = vi.fn();
    render(<OrderGame challenge={order3} stage={2} index={1} total={3} onDone={onDone} onExit={() => {}} />);
    return { onDone };
  };
  const slot = (rank: number) =>
    document.querySelector(`[data-slot="${rank}"]`)!.getAttribute("data-item");

  it("dit l'énoncé à l'arrivée, puis chaque image touchée, et la pose dans la case suivante", () => {
    mount();
    expect(said()).toEqual(["defi.ordre"]);

    tap(consigneText("routine.2"));

    expect(said().at(-1)).toBe("routine.2");
    expect(slot(0)).toBe("pile");
    expect(screen.getByRole("button", { name: consigneText("routine.2") })).toHaveProperty("disabled", true);
  });

  it("fait la fête quand le matin est dans l'ordre, dit quel bouton toucher, puis continue", async () => {
    const { onDone } = mount();
    tap(consigneText("routine.1"));
    tap(consigneText("routine.2"));
    tap(consigneText("routine.3"));
    wait(900);
    await flush();

    expect(said().slice(-2)).toEqual(["retour.bravo.ordre", "bouton.vert"]);
    expect(burst()).not.toBeNull();
    expect(pio()).toBe("cheer");
    tap("Continuer");
    expect(onDone).toHaveBeenCalledWith(expect.objectContaining({ attempts: 1, hints: 0 }));
  });

  it("accepte aussi de se laver avant de recharger sa pile : rien n'impose l'un avant l'autre", async () => {
    mount();
    tap(consigneText("routine.1"));
    tap(consigneText("routine.3"));
    tap(consigneText("routine.2"));
    wait(900);
    await flush();

    expect(said().slice(-2)).toEqual(["retour.bravo.ordre", "bouton.vert"]);
  });

  it("rend les images mal rangées après un essai faux", () => {
    mount();
    tap(consigneText("routine.3"));
    tap(consigneText("routine.1"));
    tap(consigneText("routine.2"));
    wait(900);

    expect(said().at(-1)).toBe("retour.ordre");
    expect(document.querySelectorAll("[data-wrong]")).toHaveLength(2);
    expect(pio()).toBe("encourage");
    wait(1400);
    expect(slot(0)).toBeNull();
    expect(screen.getByRole("button", { name: consigneText("routine.3") })).toHaveProperty("disabled", false);
  });

  it("garde le début bien rangé après un essai faux", () => {
    const onDone = vi.fn();
    render(<OrderGame challenge={order4} stage={2} index={2} total={3} onDone={onDone} onExit={() => {}} />);
    tap(consigneText("routine.1"));
    tap(consigneText("routine.4"));
    tap(consigneText("routine.2"));
    tap(consigneText("routine.3"));
    wait(900);

    expect(said().at(-1)).toBe("retour.ordre");
    wait(1400);
    expect(slot(0)).toBe("reveil");
    expect(slot(1)).toBeNull();
  });

  it("rend une image posée quand on la touche dans sa case", () => {
    mount();
    tap(consigneText("routine.3"));
    tap(/^1 : /);
    expect(slot(0)).toBeNull();
  });

  it("l'aide fait bouger l'image qui vient maintenant", () => {
    mount();
    tap(consigneText("routine.1"));
    tap("Demander de l'aide à Pio");

    expect(said().at(-1)).toBe("aide.ordre");
    expect(screen.getByRole("button", { name: consigneText("routine.2") }).className).toContain("gk-pop");
  });
});

describe("continuer la musique de Bitou", () => {
  const BEAT = 10;
  const mount = (challenge = pattern1) => {
    const onDone = vi.fn();
    render(
      <PatternGame
        challenge={challenge}
        stage={2}
        index={1}
        total={4}
        onDone={onDone}
        onExit={() => {}}
        beatMs={BEAT}
      />,
    );
    return { onDone };
  };
  /** L'énoncé dit, la frise jouée : l'enfant peut toucher. */
  const ready = async (beads: number) => {
    await flush();
    wait(BEAT * (beads + 1));
    sounds = [];
  };

  it("dit l'énoncé, puis joue la frise une fois la phrase finie", async () => {
    mount();
    expect(said()).toEqual(["defi.motif"]);
    await flush();
    wait(BEAT * 7);
    expect(notes()).toEqual(["r", "b", "r", "b", "r"]);
  });

  it("joue la note d'une perle touchée, puis toute la frise, puis fait la fête", async () => {
    const { onDone } = mount();
    await ready(6);

    tap("Perle bleue");
    wait(350 + BEAT * 7);
    await flush();

    expect(notes()).toEqual(["b", "r", "b", "r", "b", "r", "b"]);
    expect(said().slice(-2)).toEqual(["retour.bravo.motif", "bouton.vert"]);
    tap("Continuer");
    expect(onDone).toHaveBeenCalledWith(expect.objectContaining({ attempts: 1, hints: 0 }));
  });

  it("encourage et vide les trous quand la couleur ne va pas", async () => {
    mount();
    await ready(6);

    tap("Perle jaune");
    wait(350 + BEAT * 7);
    expect(said().at(-1)).toBe("retour.motif");
    expect(pio()).toBe("encourage");
    wait(1400);
    expect(screen.getByLabelText("Une perle à trouver")).toBeTruthy();
  });

  it("une frise à deux trous attend ses deux perles, dans l'ordre", async () => {
    mount(pattern2holes);
    await ready(9);
    tap("Perle bleue");
    expect(coachLine()).toBe("defi.motif");
    tap("Perle jaune");
    wait(350 + BEAT * 10);
    await flush();
    expect(said().slice(-2)).toEqual(["retour.bravo.motif", "bouton.vert"]);
  });

  it("rejoue la musique quand on touche le bouton de la musique", async () => {
    mount();
    await ready(6);
    tap("Écouter la musique de Bitou");
    wait(BEAT * 7);
    expect(notes()).toEqual(["r", "b", "r", "b", "r"]);
  });

  it("l'aide vide les trous et fait bouger la bonne perle", async () => {
    mount();
    await ready(6);
    tap("Demander de l'aide à Pio");
    expect(said().at(-1)).toBe("aide.motif");
    expect(screen.getByRole("button", { name: "Perle bleue" }).className).toContain("gk-pop");
  });
});

describe("la capsule « Citoyen du numérique »", () => {
  const mount = () => {
    const onDone = vi.fn();
    render(<QuizGame challenge={quiz} stage={2} index={1} total={2} onDone={onDone} onExit={() => {}} />);
    return { onDone };
  };
  const flushAll = async () => {
    for (let n = 0; n < 4; n++) await flush();
  };

  it("dit ce que montre l'image touchée, puis pourquoi ce n'est pas la bonne", async () => {
    mount();
    tap(consigneText("citoyen1.b"));
    await flushAll();

    expect(said()).toEqual(["defi.citoyen1", "citoyen1.b", "retour.citoyen1.non"]);
    expect(screen.queryByRole("button", { name: "Continuer" })).toBeNull();
    expect(pio()).toBe("encourage");
  });

  it("fait la fête sur la bonne image, dit pourquoi, puis quel bouton toucher", async () => {
    const { onDone } = mount();
    tap(consigneText("citoyen1.b"));
    tap(consigneText("citoyen1.a"));
    await flushAll();

    expect(said().slice(-3)).toEqual(["citoyen1.a", "retour.citoyen1.bon", "bouton.vert"]);
    expect(burst()).not.toBeNull();
    tap("Continuer");
    expect(onDone).toHaveBeenCalledWith(expect.objectContaining({ attempts: 2, hints: 0 }));
  });

  it("l'aide redit les deux images", async () => {
    mount();
    tap("Demander de l'aide à Pio");
    await flushAll();
    expect(said().slice(-3)).toEqual(["aide.choix", "citoyen1.a", "citoyen1.b"]);
  });
});

describe("l'atelier de Bitou", () => {
  const STEP = 10;
  const mount = () => {
    const onDone = vi.fn();
    render(
      <ChallengePlayer
        challenge={atelier}
        stage={2}
        index={1}
        total={2}
        label="L'atelier"
        onDone={onDone}
        onExit={() => {}}
        stepMs={STEP}
      />,
    );
    return { onDone };
  };

  it("dit comment jouer, sans bouton de fin avant la première danse", () => {
    mount();
    expect(said()).toEqual(["atelier.boutons"]);
    expect(screen.queryByRole("button", { name: /J'ai fini/ })).toBeNull();
    // La case de Bitou ne se touche pas.
    expect(document.querySelector('[data-cell="4,0"]')!.getAttribute("role")).toBeNull();
  });

  it("fait tourner l'objet d'une case touchée : boulon, pierre, pile, vide", () => {
    mount();
    tap("Case 5, 3 : vide. Toucher pour changer");
    expect(screen.getByAltText("Un boulon")).toBeTruthy();
    tap("Case 5, 3 : un boulon. Toucher pour changer");
    expect(screen.getByAltText("La pierre")).toBeTruthy();
    tap("Case 5, 3 : une pierre. Toucher pour changer");
    expect(screen.getByAltText("La pile")).toBeTruthy();
    tap("Case 5, 3 : la pile. Toucher pour changer");
    expect(screen.queryByAltText("La pile")).toBeNull();
  });

  it("fait danser Bitou, fête les boulons ramassés, puis montre le bouton bleu", () => {
    const { onDone } = mount();
    tap("Case 5, 3 : vide. Toucher pour changer");
    tap("Flèche vers la droite");
    tap("Flèche vers la droite");
    tap("Carte ramasse");
    tap("Lancer le programme");
    wait(STEP * 5);

    expect(document.querySelector("[data-dancing]")).not.toBeNull();
    expect(burst()).not.toBeNull();
    expect(pio()).toBe("cheer");
    expect(said().at(-1)).toBe("atelier.fini");
    wait(1800);
    tap(/J'ai fini/);
    expect(onDone).toHaveBeenCalledWith(expect.objectContaining({ attempts: 1, hints: 0 }));
  });

  it("une grille vide se danse aussi jusqu'au bout", () => {
    mount();
    tap("Flèche vers le haut");
    tap("Flèche vers le haut");
    tap("Lancer le programme");
    wait(STEP * 4);
    expect(document.querySelector('[data-cell="2,0"] [data-testid="bitou-cell"]')).not.toBeNull();
    expect(said().at(-1)).toBe("atelier.fini");
  });

  it("l'aide redit comment jouer", () => {
    mount();
    tap("Demander de l'aide à Pio");
    expect(said().at(-1)).toBe("atelier.boutons");
  });
});

describe("compter les flèches d'un programme (niveau 2)", () => {
  it("montre le programme, dit chaque nombre touché, et fête le bon", async () => {
    const onDone = vi.fn();
    render(<QuizGame challenge={count} stage={3} index={1} total={4} onDone={onDone} onExit={() => {}} />);
    expect(screen.getAllByRole("listitem").map((item) => item.getAttribute("aria-label"))).toEqual([
      "Flèche vers la droite",
      "Flèche vers la droite",
      "Flèche vers la droite",
      "Flèche vers le haut",
    ]);
    tap("Deux.");
    for (let n = 0; n < 4; n++) await flush();
    expect(said().slice(-2)).toEqual(["nombre.2", "retour.compte.non"]);
    tap("Trois.");
    for (let n = 0; n < 4; n++) await flush();
    expect(said().slice(-3)).toEqual(["nombre.3", "retour.compte.bon", "bouton.vert"]);
    tap("Continuer");
    expect(onDone).toHaveBeenCalledWith(expect.objectContaining({ attempts: 2, hints: 0 }));
  });
});

describe("les dessins secrets (niveau 2)", () => {
  const mount = (challenge: PixelChallenge) => {
    const onDone = vi.fn();
    render(<PixelGame challenge={challenge} stage={3} index={1} total={4} onDone={onDone} onExit={() => {}} />);
    return { onDone };
  };
  const paint = (challenge: PixelChallenge) => {
    challenge.target.forEach((line, row) =>
      [...line].forEach((mark, col) => {
        if (mark === "#") fireEvent.click(document.querySelector(`[data-pixel="${row},${col}"]`)!);
      }),
    );
  };

  it("montre un point sur chaque case à colorier, et fête le dessin fini", async () => {
    const { onDone } = mount(pixelSymbols);
    expect(screen.getAllByRole("button", { name: /avec un point/ })).toHaveLength(16);
    paint(pixelSymbols);
    await flush();
    expect(said().slice(-2)).toEqual(["retour.bravo.pixel", "bouton.vert"]);
    expect(burst()).not.toBeNull();
    tap("Continuer");
    expect(onDone).toHaveBeenCalledWith(expect.objectContaining({ attempts: 1, hints: 0 }));
  });

  it("dit, sans gronder, qu'une case de trop reste vide, et l'efface au toucher", () => {
    mount(pixelSymbols);
    const extra = document.querySelector('[data-pixel="0,0"]')!;
    fireEvent.click(extra);
    expect(said().at(-1)).toBe("retour.pixel.trop");
    expect(pio()).toBe("encourage");
    fireEvent.click(extra);
    expect(extra.getAttribute("data-on")).toBeNull();
  });

  it("donne le code de chaque ligne à lire", () => {
    mount(pixelRows);
    expect(screen.getByLabelText("Code : 2 à laisser, 1 à colorier, 2 à laisser")).toBeTruthy();
    expect(screen.getByLabelText("Code : 5 à colorier")).toBeTruthy();
  });
});

describe("le fleuve (niveau 3)", () => {
  const STEP = 10;

  it("« Où va-t-il arriver ? » : la bonne case se fête après que Bitou a joué le programme", async () => {
    const challenge = lesson("n3-l2").challenges[0] as PredictChallenge;
    const onDone = vi.fn();
    render(<PredictGame challenge={challenge} stage={4} index={1} total={4} onDone={onDone} onExit={() => {}} stepMs={STEP} />);
    expect(said()).toEqual(["defi.predict"]);
    tap("Case 4, 4");
    wait(STEP * 6);
    expect(said().at(-1)).toBe("retour.predict.non");
    wait(1600);
    tap("Case 3, 3");
    wait(STEP * 6);
    await flush();
    expect(said().slice(-2)).toEqual(["retour.bravo.predict", "bouton.vert"]);
    tap("Continuer");
    expect(onDone).toHaveBeenCalledWith({ attempts: 2, hints: 0 });
  });

  it("« Quand je touche… » : la bonne carte à chacun, puis toucher les fait réagir", async () => {
    const challenge = lesson("n3-l5").challenges[0] as EventChallenge;
    const onDone = vi.fn();
    render(<EventGame challenge={challenge} stage={4} index={1} total={3} onDone={onDone} onExit={() => {}} />);
    tap("Il plonge.");
    tap("Il plonge.");
    expect(said().at(-1)).toBe("retour.event.non");
    expect(pio()).toBe("encourage");
    tap(/Quand je touche Bitou/);
    tap("Il saute.");
    await flush();
    expect(said().slice(-2)).toEqual(["retour.bravo.event", "bouton.vert"]);
    tap("Toucher Bitou");
    expect(document.querySelector('[data-actor="bitou"] [data-moving]')!.getAttribute("data-moving")).toBe("jump");
    tap("Continuer");
    expect(onDone).toHaveBeenCalledWith({ attempts: 2, hints: 0 });
  });

  it("« Chacun son programme » : les deux arrivent, chacun avec son programme", async () => {
    const challenge = lesson("n3-l6").challenges[0] as DuoChallenge;
    const onDone = vi.fn();
    render(<DuoGame challenge={challenge} stage={4} index={1} total={3} onDone={onDone} onExit={() => {}} stepMs={STEP} />);
    for (let n = 0; n < 3; n++) tap("Carte avance");
    tap("Lancer les deux programmes");
    expect(said().at(-1)).toBe("duo.vide");
    fireEvent.click(screen.getByRole("tab", { name: /Le poisson/ }));
    for (let n = 0; n < 3; n++) tap("Carte avance");
    tap("Lancer les deux programmes");
    wait(STEP * 5);
    await flush();
    expect(said().slice(-2)).toEqual(["retour.bravo.duo", "bouton.vert"]);
    tap("Continuer");
    expect(onDone).toHaveBeenCalledWith({ attempts: 1, hints: 0 });
  });
});

describe("la forêt (niveau 4)", () => {
  it("un programme doit réussir dans chaque forêt : la deuxième se joue après la première", async () => {
    const challenge = lesson("n4-l2").challenges[0] as GridChallenge;
    const onDone = vi.fn();
    render(
      <ChallengePlayer challenge={challenge} stage={5} index={1} total={3} country={4} onDone={onDone} onExit={() => {}} stepMs={10} />,
    );
    expect(document.querySelector("[data-forest]")!.getAttribute("data-forest")).toBe("1");
    tap("Carte répète jusqu'à la pile");
    tap("Carte avance");
    tap("Lancer le programme");
    wait(10 * 6);
    expect(said()).toContain("retour.variante.suivante");
    wait(1000);
    expect(document.querySelector("[data-forest]")!.getAttribute("data-forest")).toBe("2");
    wait(3000);
    await flush();
    expect(document.querySelector("[data-phase]")!.getAttribute("data-phase")).toBe("won");
    expect(said().slice(-2)).toEqual(["retour.bravo.2", "bouton.vert"]);
  });

  it("un programme qui réussit dans une forêt mais pas dans l'autre est refusé, sans gronder", () => {
    const challenge = lesson("n4-l1").challenges[0] as GridChallenge;
    render(<ChallengePlayer challenge={challenge} stage={5} index={1} total={2} country={4} onDone={() => {}} onExit={() => {}} stepMs={10} />);
    // Avance, saute, avance : juste dans la première forêt (B.S.P), pas dans la deuxième (BS.SP).
    tap("Carte avance");
    tap("Carte saute");
    tap("Carte avance");
    tap("Lancer le programme");
    wait(5000);
    expect(said()).toContain("retour.variante");
    expect(document.querySelector("[data-phase]")!.getAttribute("data-phase")).toBe("edit");
    expect(document.querySelector("[data-forest]")!.getAttribute("data-forest")).toBe("1");
  });

  it("les tapis de couleur se voient sur la grille", () => {
    const challenge = lesson("n4-l3").challenges[0] as GridChallenge;
    render(<ChallengePlayer challenge={challenge} stage={5} index={1} total={2} country={4} onDone={() => {}} onExit={() => {}} />);
    expect(document.querySelector('[data-cell="4,3"]')!.getAttribute("data-mat")).toBe("r");
    expect(document.querySelector('[data-cell="1,3"]')!.getAttribute("data-mat")).toBe("g");
  });

  it("une question avec OU accepte chacune des bonnes réponses", async () => {
    const challenge = lesson("n4-l7").challenges[1] as QuizChallenge;
    render(<QuizGame challenge={challenge} stage={5} index={2} total={3} onDone={() => {}} onExit={() => {}} />);
    tap(consigneText("chevre.blanche.grande"));
    for (let n = 0; n < 4; n++) await flush();
    expect(said()).toContain("retour.ou.bon");
  });

  it("mon premier jeu : la bonne règle, puis attraper cinq boulons", async () => {
    const challenge = lesson("n4-l8").challenges[0] as CatchChallenge;
    const onDone = vi.fn();
    render(<CatchGame challenge={challenge} stage={5} index={1} total={2} onDone={onDone} onExit={() => {}} tickMs={10} />);
    tap("Il fait un rebond.");
    tap("On entend un son.");
    expect(said().at(-1)).toBe("retour.catch.non");
    tap("Il disparaît.");
    expect(document.querySelector('[data-catch="play"]')).not.toBeNull();
    // Bitou se place sous chaque boulon (la suite des colonnes est connue).
    let at = 2;
    for (let rank = 0; rank < 5; rank++) {
      const col = catchColumn(rank);
      while (at < col) {
        tap("Bitou va à droite");
        at++;
      }
      while (at > col) {
        tap("Bitou va à gauche");
        at--;
      }
      wait(10 * 6);
    }
    await flush();
    expect(said().slice(-2)).toEqual(["retour.bravo.catch", "bouton.vert"]);
    tap("Continuer");
    expect(onDone).toHaveBeenCalledWith({ attempts: 2, hints: 0 });
  });
});

describe("la ville (niveau 5)", () => {
  it("la tortue : un carré refait avec la carte répète se fête", async () => {
    const challenge = lesson("n5-l5").challenges[0] as TurtleChallenge;
    const onDone = vi.fn();
    render(<TurtleGame challenge={challenge} stage={6} index={1} total={4} onDone={onDone} onExit={() => {}} stepMs={10} />);
    tap("Carte avance 100");
    tap("Carte tourne 90°");
    tap("Lancer la tortue");
    wait(100);
    expect(said().at(-1)).toBe("retour.tortue.non");
    tap(/avance 100, carte 1/);
    tap(/tourne 90°, carte 1/);
    tap("Carte avance 50");
    tap("Carte tourne 90°");
    for (let n = 0; n < 3; n++) tap("Un tour de plus");
    tap("Lancer la tortue");
    wait(200);
    await flush();
    expect(said().slice(-2)).toEqual(["retour.bravo.tortue", "bouton.vert"]);
    tap("Continuer");
    expect(onDone).toHaveBeenCalledWith({ attempts: 2, hints: 0 });
  });

  it("le plan : chaque bonne adresse fait avancer, une mauvaise est expliquée", async () => {
    const challenge = lesson("n5-l4").challenges[0] as CoordChallenge;
    render(<CoordGame challenge={challenge} stage={6} index={1} total={3} onDone={() => {}} onExit={() => {}} />);
    await flush();
    expect(said().slice(0, 2)).toEqual(["defi.coord", "coord.3.2"]);
    tap("Adresse 2, 3");
    expect(said()).toContain("retour.coord.non");
    tap("Adresse 3, 2");
    expect(said().at(-1)).toBe("coord.1.4");
    tap("Adresse 1, 4");
    tap("Adresse 4, 0");
    await flush();
    expect(said().slice(-2)).toEqual(["retour.bravo.coord", "bouton.vert"]);
  });

  it("le binaire : retourner 4 et 1 montre cinq", async () => {
    const challenge = lesson("n5-l6").challenges[0] as BinaryChallenge;
    render(<BinaryGame challenge={challenge} stage={6} index={1} total={4} onDone={() => {}} onExit={() => {}} />);
    tap("Carte 4 : retournée");
    expect(document.querySelector("[data-value]")!.getAttribute("data-value")).toBe("4");
    tap("Carte 1 : retournée");
    await flush();
    expect(said().slice(-2)).toEqual(["retour.bravo.binaire", "bouton.vert"]);
  });

  it("la balance : peser penche du côté lourd, échanger range les sacs", async () => {
    const challenge = { kind: "sort", id: "t", consigne: "defi.tri", weights: [2, 1] } as SortChallenge;
    render(<SortGame challenge={challenge} stage={6} index={1} total={3} onDone={() => {}} onExit={() => {}} />);
    tap("Sac A, place 1");
    tap("Sac B, place 2");
    expect(document.querySelector("[data-tilt]")!.getAttribute("data-tilt")).toBe("left");
    tap("Échanger");
    await flush();
    expect(said().slice(-2)).toEqual(["retour.bravo.tri", "bouton.vert"]);
  });

  it("le jeu à score : la règle « + 1 » et « 5 » lance la partie", () => {
    const challenge = lesson("n5-l8").challenges[0] as CatchChallenge;
    render(<CatchGame challenge={challenge} stage={6} index={1} total={2} onDone={() => {}} onExit={() => {}} tickMs={10} />);
    tap("Le score baisse de un.");
    tap("Si le score vaut cinq.");
    expect(said().at(-1)).toBe("retour.score.non");
    tap("Le score monte de un.");
    expect(document.querySelector('[data-catch="play"]')).not.toBeNull();
    expect(document.querySelector("[data-caught]")!.textContent).toContain("Score : 0 / 5");
  });
});
