import { afterEach, beforeEach, describe, expect, it, vi } from "vitest";
import { act, cleanup, fireEvent, render, screen } from "@testing-library/react";
import { MotionGlobalConfig } from "framer-motion";
import { BalloonPick } from "../balloon-pick";

MotionGlobalConfig.skipAnimations = true;
vi.mock("@/lib/sounds", () => ({ getSoundEnabledLocal: () => false, playCorrect: vi.fn(), preloadAll: vi.fn() }));

function setup() {
  const props = {
    options: ["cat", "dog", "fish"],
    target: "dog",
    renderLabel: (key: string) => <span>{key}</span>,
    ariaLabel: (key: string) => `Le mot ${key}`,
    onFirstAnswer: vi.fn(),
    onSolved: vi.fn(),
    onCheer: vi.fn(),
    onMiss: vi.fn(),
    round: 2,
  };
  render(<BalloonPick {...props} />);
  return props;
}

describe("BalloonPick (le jeu des ballons commun à l'arabe et à l'anglais)", () => {
  beforeEach(() => vi.useFakeTimers());
  afterEach(() => {
    vi.useRealTimers();
    cleanup();
  });

  it("un ballon faux appelle la voix du module et se met hors jeu ; la note est celle du premier geste", () => {
    const props = setup();
    fireEvent.click(screen.getByLabelText("Le mot cat"));
    expect(props.onMiss).toHaveBeenCalledWith("cat");
    expect(props.onFirstAnswer).toHaveBeenCalledTimes(1);
    expect(props.onFirstAnswer).toHaveBeenCalledWith(false);
    expect((screen.getByLabelText("Le mot cat") as HTMLButtonElement).disabled).toBe(true);

    fireEvent.click(screen.getByLabelText("Le mot dog"));
    expect(props.onFirstAnswer).toHaveBeenCalledTimes(1);
  });

  it("le bon ballon éclate : la fête du module, puis l'étape suivante", () => {
    const props = setup();
    fireEvent.click(screen.getByLabelText("Le mot dog"));
    expect(props.onFirstAnswer).toHaveBeenCalledWith(true);
    expect(props.onCheer).not.toHaveBeenCalled();
    act(() => vi.advanceTimersByTime(600));
    expect(props.onCheer).toHaveBeenCalledWith(2);
    expect(props.onSolved).not.toHaveBeenCalled();
    act(() => vi.advanceTimersByTime(1400));
    expect(props.onSolved).toHaveBeenCalledTimes(1);
    // Plus rien ne se touche une fois le bon ballon éclaté.
    expect((screen.getByLabelText("Le mot fish") as HTMLButtonElement).disabled).toBe(true);
  });
});
