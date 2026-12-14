import type { MetadataRoute } from "next";

import { PRIVATE_PATHS, SITE_URL } from "@/lib/seo/site";

// Export statique (`next.config.ts`) : le fichier est écrit au build.
export const dynamic = "force-static";

/**
 * LES ROBOTS DES IA SONT LES BIENVENUS SUR LA VITRINE (14 décembre 2026).
 *
 * Être cité par ChatGPT, Perplexity, Claude ou les AI Overviews de Google
 * suppose que leurs robots lisent la page. Ils sont nommés un par un : un
 * robot qui trouve un groupe à son nom n'obéit qu'à ce groupe, et certains
 * hébergeurs ou pare-feu bloquent par défaut les robots qu'aucune ligne
 * n'autorise.
 *
 * Les espaces privés (élève, parent, professeur, école, admin), les pages de
 * connexion et les pages de travail `/dev/` restent fermés à tous : il n'y a
 * rien à indexer derrière une connexion.
 */
const AI_CRAWLERS = [
  // OpenAI : l'index de recherche de ChatGPT, l'entraînement, la navigation
  // déclenchée par un utilisateur.
  "OAI-SearchBot",
  "GPTBot",
  "ChatGPT-User",
  // Anthropic (Claude).
  "ClaudeBot",
  "Claude-SearchBot",
  "Claude-User",
  // Perplexity.
  "PerplexityBot",
  "Perplexity-User",
  // Google (Gemini, AI Overviews) et Apple (Apple Intelligence).
  "Google-Extended",
  "Applebot-Extended",
  // Microsoft Copilot passe par Bingbot ; Meta, Mistral, DuckDuckGo.
  "Bingbot",
  "Meta-ExternalAgent",
  "MistralAI-User",
  "DuckAssistBot",
];

export default function robots(): MetadataRoute.Robots {
  return {
    rules: [
      { userAgent: "*", allow: "/", disallow: PRIVATE_PATHS },
      { userAgent: AI_CRAWLERS, allow: "/", disallow: PRIVATE_PATHS },
    ],
    sitemap: `${SITE_URL}/sitemap.xml`,
    host: SITE_URL,
  };
}
