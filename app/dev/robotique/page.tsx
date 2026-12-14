import type { Metadata } from "next";
import { notFound } from "next/navigation";
import { DEV_PAGES_ENABLED } from "../garde";
import { RoboticsDemoClient } from "./client";

/**
 * « LES ROBOTS DE BITOU », JOUABLE SANS COMPTE NI SERVEUR, TOUTES LES MISSIONS
 * OUVERTES (`docs/module-robotique.md`).
 */
export const metadata: Metadata = {
  title: "Les robots de Bitou",
  robots: { index: false, follow: false },
};

export default function RobotiquePage() {
  if (!DEV_PAGES_ENABLED) notFound();
  return <RoboticsDemoClient />;
}
