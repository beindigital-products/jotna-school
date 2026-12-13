import type { Metadata } from "next";
import { notFound } from "next/navigation";
import { DEV_PAGES_ENABLED } from "../garde";
import { LevelsDemoClient } from "./client";

/** Le programme des six niveaux de robotique, tel que le parent le voit, sans compte ni serveur. */
export const metadata: Metadata = {
  title: "Robotique : les six niveaux",
  robots: { index: false, follow: false },
};

export default function RobotiqueNiveauxPage() {
  if (!DEV_PAGES_ENABLED) notFound();
  return <LevelsDemoClient />;
}
