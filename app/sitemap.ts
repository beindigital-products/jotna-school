import type { MetadataRoute } from "next";

import { LEGAL_DOCS } from "@/lib/legal/docs";
import { SITE_URL } from "@/lib/seo/site";

// Export statique (`next.config.ts`) : le fichier est écrit au build.
export const dynamic = "force-static";

/**
 * LES PAGES PUBLIQUES, ET SEULEMENT ELLES : la vitrine et les pages légales.
 * Les espaces derrière une connexion n'y figurent pas (`app/robots.ts`).
 *
 * Les adresses finissent par « / » : `trailingSlash: true` fait de chaque page
 * un dossier, et l'adresse sans barre redirige. Le sitemap donne l'adresse
 * canonique, sans détour.
 *
 * Pas de `lastModified` : la date du build n'est pas une date de mise à jour
 * du contenu, et une date fausse dessert la page auprès des moteurs.
 */
export default function sitemap(): MetadataRoute.Sitemap {
  return [
    { url: `${SITE_URL}/`, changeFrequency: "weekly", priority: 1 },
    ...LEGAL_DOCS.map((doc) => ({
      url: `${SITE_URL}/legal/${doc.slug}/`,
      changeFrequency: "yearly" as const,
      priority: 0.2,
    })),
  ];
}
