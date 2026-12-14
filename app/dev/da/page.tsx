import type { Metadata } from "next";
import { notFound } from "next/navigation";
import { Suspense } from "react";
import { DEV_PAGES_ENABLED } from "../garde";
import { DaDemo } from "./da-demo";

/**
 * UNE SEULE DA, VUE D'UN COUP D'ŒIL — `/dev/da?jeu=…`.
 *
 * Les jeux qui existent dans plusieurs matières, joués avec les vrais écrans
 * et sans serveur : les ballons de l'arabe et ceux de l'anglais (un seul
 * composant, `game-kit/balloon-pick.tsx`), et les étapes d'anglais remises
 * sur le kit commun (tuiles, bouton d'action, Pio animé). De quoi comparer
 * et prendre les captures. Même garde que les autres pages de développement.
 */
export const metadata: Metadata = {
  title: "Une seule DA : les jeux partagés",
  robots: { index: false, follow: false },
};

export default function DaPage() {
  if (!DEV_PAGES_ENABLED) notFound();
  return (
    <Suspense>
      <DaDemo />
    </Suspense>
  );
}
