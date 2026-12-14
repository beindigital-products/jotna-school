import type { PostHog } from "posthog-js";

/**
 * LA MESURE D'AUDIENCE DE LA VITRINE, AVEC POSTHOG.
 *
 * But : voir comment les parents et les écoles parcourent la page d'accueil,
 * où ils décrochent, ce qu'ils cliquent, pour l'améliorer.
 *
 * TROIS GARDE-FOUS, À NE PAS AFFAIBLIR :
 *
 * 1. LA VITRINE SEULEMENT. Les enfants utilisent l'application ; rien ne doit
 *    mesurer leur espace, ni celui des adultes connectés. PostHog n'est
 *    démarré que par `SiteAnalytics`, posé sur `/` et `/legal/*`, et
 *    `before_send` jette tout événement né ailleurs (une navigation interne
 *    vers `/login` ne quitte pas la page, PostHog resterait chargé). Jamais
 *    dans l'application iOS/Android.
 * 2. RIEN AVANT L'ACCORD. Le paquet n'est téléchargé qu'après « Accepter »
 *    (`lib/analytics/consent.ts`). Un refus ne charge rien du tout.
 * 3. LES CHAMPS SONT MASQUÉS dans les replays de session : tout `<input>`, et
 *    tout élément marqué `data-ph-mask` (formulaire de devis, code
 *    d'invitation).
 *
 * La clé du projet PostHog est publique par nature (elle part dans le
 * navigateur) : `NEXT_PUBLIC_POSTHOG_KEY`, lue AU BUILD par l'export statique.
 * Sans elle, tout ce module ne fait rien, ni bannière ni événement.
 */

const KEY = process.env.NEXT_PUBLIC_POSTHOG_KEY ?? "";
// Région UE : les données restent en Europe (RGPD), c'est aussi la région la
// plus proche de Dakar.
const HOST = process.env.NEXT_PUBLIC_POSTHOG_HOST || "https://eu.i.posthog.com";

export const analyticsConfigured = KEY !== "";

/** Les pages où la mesure a le droit de tourner. */
export function isPublicPath(pathname: string): boolean {
  const path = pathname.replace(/\/+$/, "") || "/";
  return path === "/" || path === "/legal" || path.startsWith("/legal/");
}

type Props = Record<string, string | number | boolean | null | undefined>;

let client: PostHog | null = null;
let loading: Promise<PostHog | null> | null = null;
const pending: Array<[string, Props | undefined]> = [];

/** Démarre PostHog. Appeler seulement après un « Accepter ». */
export function startAnalytics(): Promise<PostHog | null> {
  if (!analyticsConfigured || typeof window === "undefined") return Promise.resolve(null);
  if (client) {
    client.opt_in_capturing();
    if (isPublicPath(window.location.pathname)) client.startSessionRecording();
    return Promise.resolve(client);
  }
  if (loading) return loading;

  loading = import("posthog-js")
    .then(({ default: posthog }) => {
      posthog.init(KEY, {
        api_host: HOST,
        ui_host: "https://eu.posthog.com",
        defaults: "2026-08-30",
        // Pas de fiche personne : un visiteur de la vitrine reste anonyme.
        person_profiles: "never",
        capture_pageview: "history_change",
        capture_pageleave: true,
        autocapture: true,
        capture_dead_clicks: true,
        enable_heatmaps: true,
        disable_surveys: true,
        session_recording: {
          maskAllInputs: true,
          maskTextSelector: "[data-ph-mask]",
        },
        before_send: (event) => {
          if (!event) return null;
          return isPublicPath(window.location.pathname) ? event : null;
        },
      });
      client = posthog;
      for (const [name, props] of pending.splice(0)) posthog.capture(name, props);
      return posthog;
    })
    .catch(() => {
      // Bloqueur de publicité, réseau coupé : la page marche sans mesure.
      loading = null;
      return null;
    });
  return loading;
}

/** Après un « Refuser » donné une fois PostHog lancé (choix rouvert). */
export function stopAnalytics(): void {
  pending.length = 0;
  if (!client) return;
  client.stopSessionRecording();
  client.opt_out_capturing();
  client.reset();
}

/** En quittant la vitrine : coupe l'enregistrement de la session. */
export function pauseRecording(): void {
  client?.stopSessionRecording();
}

/**
 * Un événement nommé (clic sur une inscription, onglet de module…). Sans
 * accord, il est perdu : c'est voulu.
 */
export function track(name: string, props?: Props): void {
  if (client) {
    client.capture(name, props);
  } else if (loading) {
    pending.push([name, props]);
  }
}
