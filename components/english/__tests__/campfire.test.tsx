import { afterEach, describe, expect, it, vi } from "vitest";
import { cleanup, fireEvent, render, screen } from "@testing-library/react";
import { Campfire } from "../campfire";
import { fireSize, weekOf } from "@/convex/english/dailyRules";

afterEach(cleanup);

describe("le feu de camp du camp d'anglais", () => {
  it("dit les jours joués de la semaine et la série, et parle quand on le touche", () => {
    const week = weekOf(["2026-12-08", "2026-12-09", "2026-12-10"], "2026-12-10");
    const onTap = vi.fn();
    render(<Campfire week={week} fire={fireSize(week)} streak={{ enabled: true, current: 3 }} onTap={onTap} />);
    const button = screen.getByRole("button", { name: /3 jours joués sur 7 cette semaine, série de 3 jours/ });
    expect(screen.getByText("3 jours")).toBeTruthy();
    fireEvent.click(button);
    expect(onTap).toHaveBeenCalledOnce();
  });

  it("ne montre pas la série quand un parent l'a coupée, et ne reproche rien un jour sans jeu", () => {
    const week = weekOf([], "2026-12-10");
    render(<Campfire week={week} fire={fireSize(week)} streak={{ enabled: false, current: 0 }} onTap={() => {}} />);
    expect(screen.getByRole("button", { name: "Feu de camp : 0 jour joué sur 7 cette semaine" })).toBeTruthy();
    expect(screen.queryByText(/jours$/)).toBeNull();
  });
});
