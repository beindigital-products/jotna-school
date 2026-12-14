import { act, cleanup, fireEvent, render, screen } from "@testing-library/react";
import { MotionGlobalConfig } from "framer-motion";
import { afterEach, beforeEach, describe, expect, it, vi } from "vitest";
import { TurtleGame } from "@/components/coding/city-games";
import { DiplomaScreen } from "@/components/coding/screens";
import { CodeTextGame, GuessGame, ListGame, NetworkGame, TrainGame } from "@/components/coding/station-games";
import { consigneText } from "@/lib/coding/consignes";
import {
  ALL_LESSONS,
  type CodeTextChallenge,
  type GuessChallenge,
  type ListChallenge,
  type NetworkChallenge,
  type TrainChallenge,
  type TurtleChallenge,
} from "@/lib/coding/curriculum";
import { initialProgress } from "@/lib/coding/progress";
import { playUrl } from "@/lib/voice-player";

/** Les jeux de la station des étoiles (niveau 6) : chacun dit, réagit, et se gagne. */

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
const said = () =>
  vi
    .mocked(playUrl)
    .mock.calls.map(([url]) => url.replace("/voix-code/", "").replace(".mp3", ""));
const tap = (name: string | RegExp) => fireEvent.click(screen.getByRole("button", { name }));
const flush = () => act(async () => {});
const wait = (ms: number) =>
  act(() => {
    vi.advanceTimersByTime(ms);
  });
/** Laisse finir la phrase en cours (la promesse de lecture), puis avance l'horloge. */
const settle = async (ms: number) => {
  await flush();
  wait(ms);
  await flush();
  wait(150);
  await flush();
};
const pio = () => document.querySelector("[data-pio]")!.getAttribute("data-pio");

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

describe("le bloc polygone", () => {
  const hexagon = lesson("n6-l1").challenges[0] as TurtleChallenge;

  it("règle les côtés, montre l'angle calculé, et fête la bonne figure", async () => {
    const onDone = vi.fn();
    render(<TurtleGame challenge={hexagon} stage={6} index={1} total={3} onDone={onDone} onExit={() => {}} stepMs={10} />);
    expect(said()).toEqual(["defi.polygone.6"]);
    expect(screen.getByText("angle : 360 ÷ 3 = 120°")).toBeTruthy();

    tap("Lancer la tortue");
    expect(said().at(-1)).toBe("polygone.trace");
    await settle(100);
    expect(said().at(-1)).toBe("retour.tortue.non");

    for (let n = 0; n < 3; n++) tap("Un côté de plus");
    expect(screen.getByText("angle : 360 ÷ 6 = 60°")).toBeTruthy();
    tap("Lancer la tortue");
    await settle(200);
    expect(said().slice(-2)).toEqual(["retour.bravo.tortue", "bouton.vert"]);
    tap("Continuer");
    expect(onDone).toHaveBeenCalledWith({ attempts: 2, hints: 0 });
  });

  it("ne descend pas sous trois côtés", () => {
    render(<TurtleGame challenge={hexagon} stage={6} index={1} total={3} onDone={() => {}} onExit={() => {}} />);
    expect(screen.getByRole("button", { name: "Un côté de moins" })).toHaveProperty("disabled", true);
  });
});

describe("devine le nombre", () => {
  const guess = lesson("n6-l3").challenges[0] as GuessChallenge;

  it("dit plus grand ou plus petit, ferme les nombres impossibles, et fête le bon", async () => {
    const onDone = vi.fn();
    render(<GuessGame challenge={guess} stage={6} index={1} total={2} onDone={onDone} onExit={() => {}} />);
    expect(said()).toEqual(["defi.devine"]);

    tap("50");
    expect(said().at(-1)).toBe("devine.moins");
    expect(screen.getByRole("button", { name: "60" })).toHaveProperty("disabled", true);
    tap("25");
    expect(said().at(-1)).toBe("devine.plus");
    tap("37");
    await flush();
    expect(said().slice(-2)).toEqual(["retour.bravo.devine", "bouton.vert"]);
    expect(pio()).toBe("cheer");
    tap("Continuer");
    expect(onDone).toHaveBeenCalledWith({ attempts: 1, hints: 0 });
  });

  it("l'aide fait briller le nombre du milieu", () => {
    render(<GuessGame challenge={guess} stage={6} index={1} total={2} onDone={() => {}} onExit={() => {}} />);
    tap("Demander de l'aide à Pio");
    expect(said().at(-1)).toBe("aide.devine");
    expect(document.querySelector('[data-number="50"]')!.className).toContain("animate-");
  });
});

describe("le plus court chemin", () => {
  const trap = lesson("n6-l4").challenges[1] as NetworkChallenge;
  const village = (name: string) => fireEvent.click(document.querySelector(`[data-village="${name}"]`)!);
  const length = () => document.querySelector("[data-length]")!.getAttribute("data-length");

  it("refuse un village sans route, dit qu'un trajet est trop long, puis repart de A", async () => {
    const onDone = vi.fn();
    render(<NetworkGame challenge={trap} stage={6} index={2} total={2} onDone={onDone} onExit={() => {}} />);
    expect(said()).toEqual(["defi.reseau"]);

    village("E");
    expect(said().at(-1)).toBe("reseau.pasroute");
    village("C");
    expect(said().at(-1)).toBe("reseau.c");
    village("D");
    village("E");
    expect(length()).toBe("7");
    expect(said().at(-1)).toBe("retour.reseau.long");
    expect(pio()).toBe("encourage");

    // Le toucher suivant repart du départ : A, B, D, E fait 6.
    village("B");
    expect(length()).toBe("2");
    village("D");
    village("E");
    await flush();
    expect(said().slice(-2)).toEqual(["retour.bravo.reseau", "bouton.vert"]);
    tap("Continuer");
    expect(onDone).toHaveBeenCalledWith({ attempts: 2, hints: 0 });
  });
});

describe("les listes", () => {
  const fix = lesson("n6-l2").challenges[1] as ListChallenge;
  const list = () => document.querySelector("[data-list]")!.getAttribute("data-list");

  it("parcourir une liste fausse le dit sans gronder ; l'aide montre la touche suivante", async () => {
    render(<ListGame challenge={fix} stage={6} index={2} total={2} onDone={() => {}} onExit={() => {}} />);
    tap("Parcourir la liste");
    await settle(2100);
    expect(said().at(-1)).toBe("liste.pasjuste");
    expect(document.querySelector("[data-phase]")!.getAttribute("data-phase")).toBe("play");

    tap("Demander de l'aide à Pio");
    expect(said().at(-1)).toBe("aide.liste");
    tap("Demander de l'aide à Pio");
    expect(said().at(-1)).toBe("aide.3");
    // pomme, eau, lampe → eau, lampe, étoile : d'abord retirer le premier.
    expect(screen.getByRole("button", { name: "Retirer le premier" }).className).toContain("animate-");
  });

  it("retire, ajoute en disant l'objet, puis l'enfant fait parcourir la liste juste", async () => {
    const onDone = vi.fn();
    render(<ListGame challenge={fix} stage={6} index={2} total={2} onDone={onDone} onExit={() => {}} />);
    expect(said()).toEqual(["defi.liste.2"]);
    expect(list()).toBe("pomme,eau,lampe");

    tap("Retirer le premier");
    expect(list()).toBe("eau,lampe");
    expect(said().at(-1)).toBe("liste.premier");
    tap("Ajouter l'étoile");
    await settle(0);
    expect(said().at(-1)).toBe("liste.etoile");
    expect(list()).toBe("eau,lampe,etoile");
    tap("Parcourir la liste");
    await settle(0);
    expect(said().at(-1)).toBe("liste.parcours");
    await settle(2100);
    expect(said().slice(-2)).toEqual(["retour.bravo.liste", "bouton.vert"]);
    tap("Continuer");
    expect(onDone).toHaveBeenCalledWith({ attempts: 1, hints: 0 });
  });
});

describe("Pio n'est pas coupé", () => {
  const fix = lesson("n6-l2").challenges[1] as ListChallenge;

  it("le bravo de la liste attend la fin de « la liste est juste », même si le parcours finit avant", async () => {
    let finish: (value: boolean) => void = () => {};
    vi.mocked(playUrl).mockImplementation((url: string) =>
      url.includes("liste.parcours") ? new Promise<boolean>((resolve) => (finish = resolve)) : Promise.resolve(true),
    );
    render(<ListGame challenge={fix} stage={6} index={2} total={2} onDone={() => {}} onExit={() => {}} />);
    tap("Retirer le premier");
    tap("Ajouter l'étoile");
    await settle(0);
    tap("Parcourir la liste");
    await settle(0);
    await settle(2100);
    // Le parcours est fini, mais Pio parle encore : pas de bravo par-dessus.
    expect(document.querySelector("[data-phase]")!.getAttribute("data-phase")).toBe("won");
    expect(said()).not.toContain("retour.bravo.liste");
    await act(async () => finish(true));
    wait(200);
    await flush();
    expect(said().slice(-2)).toEqual(["retour.bravo.liste", "bouton.vert"]);
    vi.mocked(playUrl).mockImplementation(() => Promise.resolve(true));
  });
});

describe("Pio finit sa phrase, sauf si l'enfant agit", () => {
  const fix = lesson("n6-l2").challenges[1] as ListChallenge;
  const train = lesson("n6-l7").challenges[0] as TrainChallenge;

  it("le nom du dernier objet ajouté va au bout avant « la liste est juste »", async () => {
    let finish: (value: boolean) => void = () => {};
    vi.mocked(playUrl).mockImplementation((url: string) =>
      url.includes("liste.etoile") ? new Promise<boolean>((resolve) => (finish = resolve)) : Promise.resolve(true),
    );
    render(<ListGame challenge={fix} stage={6} index={2} total={2} onDone={() => {}} onExit={() => {}} />);
    tap("Retirer le premier");
    tap("Ajouter l'étoile");
    tap("Parcourir la liste");
    await settle(300);
    expect(said().at(-1)).toBe("liste.etoile");
    await act(async () => finish(true));
    await settle(200);
    expect(said().at(-1)).toBe("liste.parcours");
    vi.mocked(playUrl).mockImplementation(() => Promise.resolve(true));
  });

  it("une étiquette touchée annule le « la machine s'est trompée » qui attendait", async () => {
    let finish: (value: boolean) => void = () => {};
    vi.mocked(playUrl).mockImplementation((url: string) =>
      url.includes("train.essai") ? new Promise<boolean>((resolve) => (finish = resolve)) : Promise.resolve(true),
    );
    render(<TrainGame challenge={train} stage={6} index={1} total={1} onDone={() => {}} onExit={() => {}} />);
    for (let n = 0; n < 4; n++) tap(consigneText("label.paschat"));
    tap("Entraîner la machine");
    await settle(4600);
    // « La machine regarde… » parle encore : le retour attend.
    expect(said()).not.toContain("retour.train.non");
    await settle(1700);
    tap(consigneText("label.chat"));
    await act(async () => finish(true));
    await settle(500);
    expect(said().at(-1)).toBe("label.chat");
    expect(said()).not.toContain("retour.train.non");
    vi.mocked(playUrl).mockImplementation(() => Promise.resolve(true));
  });
});

describe("apprendre à une machine", () => {
  const train = lesson("n6-l7").challenges[0] as TrainChallenge;
  const example = (id: string) => fireEvent.click(document.querySelector(`[data-example="${id}"]`)!);

  it("demande toutes les étiquettes, se trompe avec un chat mal étiqueté, puis apprend", async () => {
    const onDone = vi.fn();
    render(<TrainGame challenge={train} stage={6} index={1} total={1} onDone={onDone} onExit={() => {}} />);
    expect(said()).toEqual(["defi.train"]);

    tap("Entraîner la machine");
    expect(said().at(-1)).toBe("train.tout");

    // Le chat reçoit « pas chat » : la machine apprendra mal.
    tap(consigneText("label.paschat"));
    for (let n = 0; n < 3; n++) tap(consigneText("label.paschat"));
    tap("Entraîner la machine");
    expect(said().at(-1)).toBe("train.essai");
    await settle(4600);
    expect(said().at(-1)).toBe("retour.train.non");
    expect(document.querySelector('[data-test="chaton"]')!.getAttribute("data-guess")).toBe("paschat");
    wait(1700);
    expect(document.querySelector('[data-example="chat"]')!.className).toContain("border-orange-400");

    example("chat");
    tap(consigneText("label.chat"));
    tap("Entraîner la machine");
    await settle(4600);
    expect(said().slice(-2)).toEqual(["retour.bravo.train", "bouton.vert"]);
    tap("Continuer");
    expect(onDone).toHaveBeenCalledWith({ attempts: 2, hints: 0 });
  });
});

describe("des blocs au texte", () => {
  const edit = lesson("n6-l5").challenges[0] as CodeTextChallenge;
  const compose = lesson("n6-l6").challenges[1] as CodeTextChallenge;
  const code = () => document.querySelector("[data-code]")!.getAttribute("data-code");

  it("change un nombre ou un sens en touchant le texte, et le programme marche", async () => {
    const onDone = vi.fn();
    render(<CodeTextGame challenge={edit} stage={6} index={1} total={2} onDone={onDone} onExit={() => {}} stepMs={10} />);
    expect(said()).toEqual(["defi.texte.change"]);
    expect(code()).toBe("avance(1);tourne(droite);avance(1)");

    // avance(1), tourne(droite) : Bitou se cogne au bord, Pio le dit sans gronder.
    tap("Lancer le programme");
    wait(200);
    expect(said().at(-1)).toBe("retour.choc");
    wait(1000);

    tap(/Ligne 1 : avance\(1\)/);
    expect(said().at(-1)).toBe("texte.avance.2");
    tap(/Ligne 1 : avance\(2\)/);
    tap(/Ligne 2 : tourne\(droite\)/);
    tap(/Ligne 3 : avance\(1\)/);
    tap(/Ligne 3 : avance\(2\)/);
    expect(code()).toBe("avance(3);tourne(gauche);avance(3)");
    tap("Lancer le programme");
    wait(300);
    await flush();
    expect(said().slice(-2)).toEqual(["retour.bravo.texte", "bouton.vert"]);
    tap("Continuer");
    // Le nombre de lignes compte pour la troisième étoile (CP à CM2).
    expect(onDone).toHaveBeenCalledWith({
      attempts: 2,
      hints: 0,
      blocks: 3,
      par: 3,
      lines: [{ kind: "avance", n: 3 }, { kind: "tourne", side: "gauche" }, { kind: "avance", n: 3 }],
    });
  });

  it("écrit avec le clavier de mots, saute l'obstacle, et efface une ligne", async () => {
    render(<CodeTextGame challenge={compose} stage={6} index={2} total={2} onDone={() => {}} onExit={() => {}} stepMs={10} />);
    tap("Écrire avance(2)");
    expect(said().at(-1)).toBe("texte.avance.2");
    tap("Effacer la dernière ligne");
    expect(code()).toBe("");
    tap("Écrire avance(1)");
    tap("Écrire saute()");
    tap("Écrire avance(1)");
    expect(code()).toBe("avance(1);saute();avance(1)");
    tap("Lancer le programme");
    wait(300);
    await flush();
    expect(said().slice(-2)).toEqual(["retour.bravo.texte", "bouton.vert"]);
  });
});

describe("le diplôme", () => {
  it("dit le diplôme puis le bouton vert, compte les étoiles, et montre les six pays", async () => {
    const onContinue = vi.fn();
    const progress = { ...initialProgress, lessons: { "n6-l1": { stars: 3 }, "n6-l2": { stars: 2 } } };
    render(<DiplomaScreen progress={progress} stage={7} onContinue={onContinue} />);
    await flush();
    // Sur le web, Pio nomme aussi le bouton bleu « Imprimer ».
    expect(said().slice(0, 3)).toEqual(["diplome", "diplome.imprimer", "bouton.vert"]);
    expect(screen.getByTestId("diploma-stars").textContent).toContain("5 étoiles");
    expect(screen.getByRole("list", { name: "Les six pays du voyage" }).children).toHaveLength(6);
    tap("Continuer");
    expect(onContinue).toHaveBeenCalled();
  });

  it("porte le nom de l'enfant quand on le connaît, et reste juste sans lui", async () => {
    const { unmount } = render(<DiplomaScreen progress={initialProgress} stage={7} name="Awa Diop" onContinue={vi.fn()} />);
    await flush();
    expect(screen.getByTestId("diploma-name").textContent).toBe("Awa Diop");
    unmount();
    render(<DiplomaScreen progress={initialProgress} stage={7} onContinue={vi.fn()} />);
    await flush();
    expect(screen.queryByTestId("diploma-name")).toBeNull();
  });
});
