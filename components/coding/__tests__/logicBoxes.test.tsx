import { act, cleanup, fireEvent, render, screen } from "@testing-library/react";
import { MotionGlobalConfig } from "framer-motion";
import { afterEach, beforeEach, describe, expect, it, vi } from "vitest";
import { BoxesGame } from "@/components/coding/logic/boxes-game";
import { consigneText } from "@/lib/coding/consignes";
import { cardVoiceKey, REFERENCE, type BoxCardCode, type BoxesBuild, type BoxesPredict } from "@/lib/coding/logic/boxes";
import { BOXES_STEPS } from "@/lib/coding/logic/boxes.content";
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

const step = (id: string) => BOXES_STEPS.flatMap((s) => s.challenges).find((c) => c.id === id)!;
const said = () => vi.mocked(playUrl).mock.calls.map(([url]) => url.replace("/voix-code/", "").replace(".mp3", ""));
const tap = (name: string | RegExp) => fireEvent.click(screen.getByRole("button", { name }));
const wait = (ms: number) =>
  act(() => {
    vi.advanceTimersByTime(ms);
  });
const flush = () => act(async () => {});
/** Avance le temps par petits pas : chaque phrase de Pio a le temps d'être dite. */
const run = async (ms: number) => {
  for (let t = 0; t < ms; t += 10) {
    wait(10);
    await flush();
  }
};
const addCard = (code: BoxCardCode) => tap(`Ajouter : ${consigneText(cardVoiceKey(code))}`);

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

describe("les boîtes de Pio : suivre", () => {
  const challenge = step("lg-boxes-n4-a-2") as BoxesPredict; // 4, doublé : 8

  it("un choix à côté encourage, le bon fait la fête, Bitou rejoue, puis continue", async () => {
    const onDone = vi.fn();
    render(<BoxesGame challenge={challenge} stage={3} index={1} total={5} onDone={onDone} onExit={() => {}} beatMs={5} />);
    expect(said()).toEqual(["boxes.defi.suivre"]);

    tap("A vaut 4");
    expect(said().at(-1)).toBe("boxes.retour.predictNon");
    expect(screen.getByRole("button", { name: "A vaut 4" })).toHaveProperty("disabled", true);

    tap("A vaut 8");
    wait(200);
    await flush();
    expect(said()).toContain("boxes.bravo.suivre");
    expect(document.querySelector('[data-box="A"]')!.getAttribute("data-value")).toBe("8");
    expect(document.querySelector("[data-memory]")!.getAttribute("data-memory")).toBe("4");
    tap("Continuer");
    expect(onDone).toHaveBeenCalledWith({ attempts: 1, hints: 0 });
  });

  it("l'aide monte : la boîte A s'allume, puis le pas à pas s'ouvre", () => {
    render(<BoxesGame challenge={challenge} stage={3} index={1} total={5} onDone={() => {}} onExit={() => {}} beatMs={5} />);
    tap("Demander de l'aide à Pio");
    expect(said().at(-1)).toBe("boxes.aide.suivre.1");
    tap("Demander de l'aide à Pio");
    expect(document.querySelectorAll("[data-lit]").length).toBeGreaterThan(0);
    expect(screen.queryByRole("button", { name: "Pas à pas" })).toBeNull();
    tap("Demander de l'aide à Pio");
    tap("Pas à pas");
    expect(document.querySelector("[data-hand]")!.getAttribute("data-hand")).toBe("4");
  });
});

describe("les boîtes de Pio : écrire", () => {
  const copy = step("lg-boxes-n5-a-1") as BoxesBuild;
  const mount = (challenge: BoxesBuild = copy) => {
    const onDone = vi.fn();
    render(<BoxesGame challenge={challenge} stage={3} index={1} total={4} onDone={onDone} onExit={() => {}} beatMs={5} />);
    return { onDone };
  };

  it("dit chaque carte touchée, et la retire quand on la retouche", () => {
    mount();
    addCard("in");
    expect(said().at(-1)).toBe("boxes.carte.in");
    expect(document.querySelector("[data-program]")!.getAttribute("data-program")).toBe("in");
    tap(/^Retirer la carte 1/);
    expect(document.querySelector("[data-program]")!.getAttribute("data-program")).toBe("");
  });

  it("un programme sans boucle passe l'exemple mais pas l'épreuve surprise", async () => {
    mount();
    for (let i = 0; i < 3; i++) {
      addCard("in");
      addCard("out");
    }
    tap("Lance Bitou");
    await run(400);
    expect(said()).toContain("boxes.retour.exempleOk");
    expect(said().at(-1)).toBe("boxes.retour.surprise");
    expect(document.querySelector('[data-client="0"]')!.getAttribute("data-state")).toBe("ko");
  });

  it("Bitou bloque les mains vides, puis la boucle sert tous les clients", async () => {
    const { onDone } = mount();
    addCard("out");
    tap("Lance Bitou");
    wait(500);
    await flush();
    expect(said().at(-1)).toBe("boxes.retour.mainVide");
    expect(document.querySelector("[data-stuck]")).not.toBeNull();

    tap("Tout effacer");
    for (const card of REFERENCE.copy) addCard(card);
    tap("Lance Bitou");
    wait(3000);
    await flush();
    expect(document.querySelector('[data-belt="out"]')!.getAttribute("data-values")).toBe("3,7,2");
    expect([...document.querySelectorAll("[data-client]")].map((el) => el.getAttribute("data-state"))).toEqual(["ok", "ok", "ok"]);
    tap("Continuer");
    expect(onDone).toHaveBeenCalledWith({ attempts: 1, hints: 0 });
  });

  it("la troisième aide pose les cartes de la solution, une à la fois", async () => {
    const { onDone } = mount(step("lg-boxes-n6-a-3") as BoxesBuild);
    const help = () => tap("Demander de l'aide à Pio");
    help();
    help();
    expect(said().at(-1)).toBe("boxes.aide.build.2");
    for (let i = 0; i < REFERENCE.countdown.length; i++) help();
    expect(document.querySelector("[data-program]")!.getAttribute("data-program")).toBe(REFERENCE.countdown.join(" "));
    tap("Lance Bitou");
    wait(5000);
    await flush();
    tap("Continuer");
    expect(onDone).toHaveBeenCalledWith({ attempts: 0, hints: 2 + REFERENCE.countdown.length });
  });
});
