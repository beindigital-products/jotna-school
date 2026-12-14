import { existsSync } from "node:fs";
import { join } from "node:path";
import { describe, expect, it } from "vitest";
import { fireEvent, render, screen } from "@testing-library/react";

import { Modules } from "../modules";

/**
 * La section « En plus des matières » ne promet que ce que l'application fait :
 * la robotique, construite mais pas encore ouverte aux élèves, reste « Bientôt ».
 */
describe("La section des modules de la vitrine", () => {
  it("ouvre sur l'anglais à l'oral, inclus dans la matière", () => {
    render(<Modules />);
    expect(screen.getByRole("button", { name: "Anglais à l'oral" }).getAttribute("aria-pressed")).toBe("true");
    expect(screen.getByText("Inclus dans l'anglais")).toBeTruthy();
  });

  it("dit que le code et l'arabe s'activent par l'école, et que la robotique arrive", () => {
    render(<Modules />);
    fireEvent.click(screen.getByRole("button", { name: "Code avec Pio" }));
    expect(screen.getByText("Module à activer par l'école")).toBeTruthy();
    fireEvent.click(screen.getByRole("button", { name: "Arabe & Coran" }));
    expect(screen.getByText("Module à activer par l'école")).toBeTruthy();
    fireEvent.click(screen.getByRole("button", { name: "Les robots de Bitou" }));
    expect(screen.getByText("Bientôt")).toBeTruthy();
  });

  it("montre des images qui existent", () => {
    const { container } = render(<Modules />);
    for (const name of ["Anglais à l'oral", "Code avec Pio", "Les robots de Bitou", "Arabe & Coran"]) {
      fireEvent.click(screen.getByRole("button", { name }));
      const src = container.querySelector("figure img")?.getAttribute("src") ?? "";
      expect(existsSync(join(process.cwd(), "public", src))).toBe(true);
    }
  });
});
