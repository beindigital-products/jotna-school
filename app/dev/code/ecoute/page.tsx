import type { Metadata } from "next";
import { notFound } from "next/navigation";
import { VoiceAudition } from "@/components/coding/voice-audition";
import { DEV_PAGES_ENABLED } from "../../garde";

/**
 * L'ÉCOUTE DES VOIX DE « CODE AVEC PIO » : les trois cinématiques et chaque
 * phrase du module, sur une page. Pour juger les voix à l'oreille, ce qu'aucun
 * test ne fait (`docs/module-code.md`, §12).
 */
export const metadata: Metadata = {
  title: "Code avec Pio : écoute des voix",
  robots: { index: false, follow: false },
};

export default function CodeVoicesPage() {
  if (!DEV_PAGES_ENABLED) notFound();
  return <VoiceAudition />;
}
