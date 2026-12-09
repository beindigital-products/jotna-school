import type { Metadata } from "next";
import { notFound } from "next/navigation";
import { DEV_PAGES_ENABLED } from "../garde";
import { CodeDemoClient } from "./client";

/**
 * « CODE AVEC PIO », JOUABLE SANS COMPTE NI SERVEUR.
 *
 * Le module entier (camp, cinématiques, chemin, leçons du niveau 1, fiche de
 * Bitou) sur une page de démonstration, comme `/dev/jeu` pour l'économie. La
 * progression se garde sur l'appareil. Le module n'est PAS encore dans
 * l'espace élève : il lui manque l'allumage par école et la progression au
 * serveur (`docs/module-code.md`, §8).
 */
export const metadata: Metadata = {
  title: "Code avec Pio",
  robots: { index: false, follow: false },
};

export default function CodePage() {
  if (!DEV_PAGES_ENABLED) notFound();
  return <CodeDemoClient />;
}
