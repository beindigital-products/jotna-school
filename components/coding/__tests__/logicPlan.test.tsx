import { act, cleanup, fireEvent, render, screen } from "@testing-library/react";
import { MotionGlobalConfig } from "framer-motion";
import { afterEach, beforeEach, describe, expect, it, vi } from "vitest";
import { PlanGame } from "@/components/coding/logic/plan-game";
import { PLAN_STEPS } from "@/lib/coding/logic/plan.content";
import { bestSchedule, type PlanChallenge } from "@/lib/coding/logic/plan";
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

const said = () => vi.mocked(playUrl).mock.calls.map(([url]) => url.replace("/voix-code/", "").replace(".mp3", ""));
const tap = (name: string | RegExp) => fireEvent.click(screen.getByRole("button", { name }));
const flush = () => act(async () => {});
const find = (id: string) => PLAN_STEPS.flatMap((step) => step.challenges).find((challenge) => challenge.id === id)!;

const mount = (challenge: PlanChallenge) => {
  const onDone = vi.fn();
  render(<PlanGame challenge={challenge} stage={1} index={1} total={5} onDone={onDone} onExit={() => {}} />);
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

describe("prépare l'attaya", () => {
  it("CI : chaque tâche montre son image et son nom ; toucher une tâche puis une case, et gagner", async () => {
    const { onDone } = mount(find("lg-plan-n1-a-1"));
    expect(said()).toEqual(["plan.order.ci"]);
    for (const name of ["la graine", "l'arrosoir", "la plante"]) {
      const button = screen.getByRole("button", { name });
      expect(button.querySelector("img")?.getAttribute("src")).toMatch(/^\/objets\/.+\.webp$/);
      expect(button.textContent).toContain(name);
    }
    tap("la graine");
    expect(said().at(-1)).toBe("plan.jardin.graine");
    tap("Case 1");
    tap("l'arrosoir");
    tap("Case 2");
    tap("la plante");
    tap("Case 3");
    expect(said().at(-1)).toBe("plan.ready");
    tap("Vérifier");
    await flush();
    expect(said().slice(-2)).toEqual(["plan.right", "bouton.vert"]);
    tap("Continuer");
    expect(onDone).toHaveBeenCalledWith({ attempts: 0, hints: 0 });
  });

  it("une flèche cassée devient orange ; une tâche posée se reprend", async () => {
    const { onDone } = mount(find("lg-plan-n1-a-1"));
    tap("la plante");
    tap("Case 1");
    tap("la graine");
    tap("Case 2");
    tap("l'arrosoir");
    tap("Case 3");
    tap("Vérifier");
    expect(said().at(-1)).toBe("plan.miss");
    expect(document.querySelectorAll('[data-edge][data-state="broken"]').length).toBeGreaterThan(0);
    // On reprend tout, et on repose dans l'ordre.
    tap("Case 1");
    tap("Case 2");
    tap("Case 3");
    tap("la graine");
    tap("Case 1");
    tap("l'arrosoir");
    tap("Case 2");
    tap("la plante");
    tap("Case 3");
    tap("Vérifier");
    await flush();
    tap("Continuer");
    expect(onDone).toHaveBeenCalledWith({ attempts: 1, hints: 0 });
  });

  it("l'aide redit, fait briller une flèche, puis pose la première tâche", () => {
    mount(find("lg-plan-n1-a-1"));
    tap("Demander de l'aide à Pio");
    expect(said().at(-1)).toBe("plan.help");
    tap("Demander de l'aide à Pio");
    expect(document.querySelector('[data-edge][data-state="glow"]')).not.toBeNull();
    tap("Demander de l'aide à Pio");
    expect(said().at(-1)).toBe("plan.help.first");
    expect(document.querySelector('[data-slot="0"]')!.getAttribute("data-item")).toBe("graine");
  });

  it("CE2 : un autre ordre juste gagne aussi", async () => {
    const challenge = find("lg-plan-n4-a-1");
    mount(challenge);
    // eau et feu peuvent s'échanger : on pose le feu d'abord.
    const order = ["feu", "eau", "the", "menthe", "mousse", "verres"];
    order.forEach((id, slot) => {
      tap(challenge.tasks.find((task) => task.id === id)!.name);
      tap(`Case ${slot + 1}`);
    });
    tap("Vérifier");
    await flush();
    expect(said().slice(-2)).toEqual(["plan.right.many", "bouton.vert"]);
  });

  it("CM : deux aides ; trop lent ne suffit pas, le plan au drapeau gagne", async () => {
    const challenge = find("lg-plan-n5-a-1");
    const { onDone } = mount(challenge);
    const name = (id: string) => challenge.tasks.find((task) => task.id === id)!.name;
    // Le plan le plus court, posé case par case.
    const { placement } = bestSchedule(challenge.tasks, challenge.edges);
    const entries = Object.entries(placement);
    // D'abord un plan trop lent : la dernière tâche un tour trop tard.
    const last = entries.reduce((a, b) => (b[1].start > a[1].start ? b : a));
    for (const [id, at] of entries) {
      tap(name(id));
      tap(`Aide ${at.lane + 1}, tour ${(id === last[0] ? at.start + 1 : at.start) + 1}`);
    }
    tap("Vérifier");
    expect(said().at(-1)).toBe("plan.duo.slow");
    // On reprend la dernière, et on la pose au drapeau.
    tap(`Aide ${last[1].lane + 1}, tour ${last[1].start + 2}`);
    tap(name(last[0]));
    tap(`Aide ${last[1].lane + 1}, tour ${last[1].start + 1}`);
    tap("Vérifier");
    await flush();
    expect(said().slice(-2)).toEqual(["plan.duo.right", "bouton.vert"]);
    tap("Continuer");
    expect(onDone).toHaveBeenCalledWith({ attempts: 1, hints: 0 });
  });
});
