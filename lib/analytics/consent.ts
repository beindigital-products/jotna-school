/**
 * LE CHOIX DU VISITEUR SUR LA MESURE D'AUDIENCE.
 *
 * Rien ne mesure la visite avant un « Accepter » explicite : PostHog n'est
 * même pas téléchargé (`lib/analytics/posthog.ts`). C'est la règle de la CNIL
 * pour la France, et la loi sénégalaise de 2008 demande la même information
 * préalable.
 *
 * Le choix vit dans le navigateur, pas sur un serveur : il n'y a pas de compte
 * sur la vitrine. Il expire au bout de six mois, durée que la CNIL recommande
 * avant de redemander, que le visiteur ait accepté ou refusé.
 */

export type AnalyticsConsent = "granted" | "denied";

const STORAGE_KEY = "jotna-mesure-audience";
const MAX_AGE_MS = 1000 * 60 * 60 * 24 * 182; // six mois

/** L'événement qui rouvre le choix (lien « Gérer les cookies »). */
export const CONSENT_REOPEN_EVENT = "jotna:consentement-audience";

type Stored = { choice: AnalyticsConsent; at: number };

export function readConsent(now = Date.now()): AnalyticsConsent | null {
  if (typeof window === "undefined") return null;
  try {
    const raw = window.localStorage.getItem(STORAGE_KEY);
    if (!raw) return null;
    const stored = JSON.parse(raw) as Partial<Stored>;
    if (stored.choice !== "granted" && stored.choice !== "denied") return null;
    if (typeof stored.at !== "number" || now - stored.at > MAX_AGE_MS) return null;
    return stored.choice;
  } catch {
    // Navigation privée stricte, stockage plein ou valeur abîmée : on
    // redemande, sans jamais supposer un accord.
    return null;
  }
}

export function writeConsent(choice: AnalyticsConsent, now = Date.now()): void {
  try {
    window.localStorage.setItem(STORAGE_KEY, JSON.stringify({ choice, at: now } satisfies Stored));
  } catch {
    // Sans stockage, le choix vaut pour cette page seulement.
  }
}

/** Rouvre la bannière, depuis le pied de page ou la page Cookies. */
export function reopenConsentChoice(): void {
  window.dispatchEvent(new Event(CONSENT_REOPEN_EVENT));
}
