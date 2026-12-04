import type { Metadata } from "next";
import { notFound } from "next/navigation";
import { DEV_PAGES_ENABLED } from "../garde";
import { FilmsDemo } from "./films-demo";

/**
 * LES CINÉMATIQUES DU MODULE D'ANGLAIS SANS SERVEUR — `/dev/anglais`.
 *
 * Chaque film du voyage (`components/english/cinematics.tsx`) se rejoue d'un
 * bouton : les vols entre pays, le générique d'une leçon, le tampon d'un pays
 * fini, la finale à Londres. Sans compte : la voix passe par la synthèse du
 * navigateur. Même garde que les autres pages de développement (`../garde.ts`).
 */
export const metadata: Metadata = {
  title: "Les films du voyage en anglais",
  robots: { index: false, follow: false },
};

export default function FilmsPage() {
  if (!DEV_PAGES_ENABLED) notFound();
  return <FilmsDemo />;
}
