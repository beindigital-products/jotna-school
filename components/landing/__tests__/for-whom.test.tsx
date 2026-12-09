import { describe, expect, it } from "vitest";
import { fireEvent, render, screen, within } from "@testing-library/react";

import { ForWhom } from "../for-whom";

/** L'aperçu de l'espace choisi : la zone étiquetée « Aperçu interactif… ». */
function preview(label: string) {
  return screen.getByRole("region", { name: new RegExp(`Aperçu interactif de l'espace ${label}`) });
}

describe("« Pour les adultes » : un aperçu interactif par espace", () => {
  it("ouvre la progression d'un enfant depuis l'espace parent, puis revient", () => {
    render(<ForWhom />);
    const parent = preview("parent");
    fireEvent.click(within(parent).getAllByRole("button", { name: /Voir la progression/ })[0]);
    expect(within(parent).getByText("Progression par matière")).toBeTruthy();
    fireEvent.click(within(parent).getAllByRole("button", { name: "Tableau de bord" })[0]);
    expect(within(parent).getByText("Bonjour, Fatou")).toBeTruthy();
  });

  it("filtre les élèves du professeur par leur nom", () => {
    render(<ForWhom />);
    fireEvent.click(screen.getByRole("button", { name: "Professeur" }));
    const teacher = preview("professeur");
    fireEvent.click(within(teacher).getAllByRole("button", { name: /Mes élèves|Élèves/ })[0]);
    fireEvent.change(within(teacher).getByRole("searchbox"), { target: { value: "sarr" } });
    expect(within(teacher).getByRole("status").textContent).toBe("1 élève");
  });

  it("fait disparaître « À compléter » quand la classe sans professeur en reçoit un", () => {
    render(<ForWhom />);
    fireEvent.click(screen.getByRole("button", { name: "École" }));
    const school = preview("école");
    expect(within(school).getByText("À compléter :")).toBeTruthy();
    fireEvent.change(within(school).getByLabelText("Professeur de la classe CM2 B"), { target: { value: "t2" } });
    expect(within(school).getByText("Chaque classe a son professeur.")).toBeTruthy();
    fireEvent.click(within(school).getByRole("button", { name: "Nouvelle classe" }));
    expect(within(school).getByLabelText("Professeur de la classe CE1 A")).toBeTruthy();
  });

  it("ouvre les élèves d'une classe de l'école et en ajoute un", () => {
    render(<ForWhom />);
    fireEvent.click(screen.getByRole("button", { name: "École" }));
    const school = preview("école");
    fireEvent.click(within(school).getByRole("button", { name: "Élèves de la classe CE2 A" }));
    expect(within(school).getByText(/31 élèves/)).toBeTruthy();
    fireEvent.click(within(school).getByRole("button", { name: "Ajouter un élève" }));
    expect(within(school).getByText("Nouvel élève 1")).toBeTruthy();
    expect(within(school).getByText(/32 élèves/)).toBeTruthy();
  });

  it("dit que l'écran est un exemple", () => {
    render(<ForWhom />);
    expect(screen.getByText("Exemple d'écran")).toBeTruthy();
  });
});
