"use client";

import { useEffect, useState, useSyncExternalStore } from "react";
import Link from "next/link";

import { useIsNativeApp } from "@/hooks/use-native-app";
import {
  CONSENT_REOPEN_EVENT,
  readConsent,
  writeConsent,
  type AnalyticsConsent,
} from "@/lib/analytics/consent";
import {
  analyticsConfigured,
  pauseRecording,
  startAnalytics,
  stopAnalytics,
  track,
} from "@/lib/analytics/posthog";

/**
 * LA MESURE D'AUDIENCE DE LA VITRINE : la bannière de choix, puis les
 * événements qui racontent la visite.
 *
 * Posé sur la page d'accueil et les pages légales, jamais ailleurs
 * (`lib/analytics/posthog.ts` dit pourquoi). Sans clé PostHog au build, il ne
 * rend rien.
 *
 * LES ÉVÉNEMENTS NOMMÉS, en plus des pages vues et des clics que PostHog
 * capte seul :
 * - `section_viewed` : une section de la page est vue (`section`, `order`).
 *   C'est la base de l'entonnoir « jusqu'où descend le visiteur ».
 * - `signup_cta_clicked` : un bouton d'inscription (`SignupLink`), avec la
 *   section où il se trouve et le type de compte (`signup_role`).
 * - `login_clicked`, `nav_clicked` (`target`) : les liens du menu.
 * - tout élément portant `data-track="nom"` : l'événement `nom`, avec ses
 *   attributs `data-track-*` en propriétés (`data-track-module="code"` donne
 *   `module: "code"`).
 * - le reste est envoyé par les composants eux-mêmes (`track()`), par exemple
 *   `launch_popup_opened` ou `quote_request_sent`.
 */
export function SiteAnalytics() {
  const isNative = useIsNativeApp();
  if (!analyticsConfigured || isNative) return null;
  return <Analytics />;
}

const noSubscribe = () => () => {};

function Analytics() {
  // Le choix n'est lisible qu'au client : l'instantané serveur dit « déjà
  // choisi », pour que le HTML pré-rendu ne contienne pas la bannière.
  const stored = useSyncExternalStore<AnalyticsConsent | null | "server">(
    noSubscribe,
    () => readConsent(),
    () => "server",
  );
  const [choice, setChoice] = useState<AnalyticsConsent | null | "server">(null);
  const [reopened, setReopened] = useState(false);
  const consent = choice ?? stored;

  useEffect(() => {
    if (consent === "granted") void startAnalytics();
  }, [consent]);

  // En quittant la vitrine (navigation interne vers /login), l'enregistrement
  // de la session s'arrête ; `before_send` jette déjà les événements.
  useEffect(() => () => pauseRecording(), []);

  useEffect(() => {
    const reopen = () => setReopened(true);
    window.addEventListener(CONSENT_REOPEN_EVENT, reopen);
    return () => window.removeEventListener(CONSENT_REOPEN_EVENT, reopen);
  }, []);

  useEffect(() => {
    if (consent !== "granted") return;
    document.addEventListener("click", onClick, { capture: true });
    const stopSections = watchSections();
    return () => {
      document.removeEventListener("click", onClick, { capture: true });
      stopSections();
    };
  }, [consent]);

  function decide(next: AnalyticsConsent) {
    writeConsent(next);
    setChoice(next);
    setReopened(false);
    if (next === "denied") stopAnalytics();
  }

  if (consent !== null && !reopened) return null;
  return <ConsentBanner onDecide={decide} />;
}

function ConsentBanner({ onDecide }: { onDecide: (choice: AnalyticsConsent) => void }) {
  return (
    <div
      role="region"
      aria-label="Mesure d'audience"
      className="fixed inset-x-3 bottom-3 z-50 mx-auto max-w-xl rounded-2xl border border-amber-100 bg-white p-4 text-[#2b1d0e] shadow-[0_12px_40px_rgba(60,30,0,0.18)] sm:bottom-5 sm:p-5"
    >
      <p className="text-sm leading-6">
        Nous aimerions mesurer comment cette page est visitée, pour l&apos;améliorer. Aucune
        publicité, aucune revente, rien dans l&apos;espace des enfants.{" "}
        <Link href="/legal/cookies" className="font-semibold text-amber-700 underline">
          En savoir plus
        </Link>
      </p>
      {/* Les deux boutons ont le même poids : refuser doit être aussi simple
          qu'accepter (CNIL). */}
      <div className="mt-3 grid grid-cols-2 gap-2">
        <button
          type="button"
          onClick={() => onDecide("denied")}
          className="h-11 cursor-pointer rounded-full border-2 border-[#2b1d0e] px-4 text-sm font-bold"
        >
          Refuser
        </button>
        <button
          type="button"
          onClick={() => onDecide("granted")}
          className="h-11 cursor-pointer rounded-full border-2 border-[#2b1d0e] px-4 text-sm font-bold"
        >
          Accepter
        </button>
      </div>
    </div>
  );
}

/** Où se trouve l'élément cliqué : l'id de sa section, ou la barre, ou le pied. */
function placeOf(element: Element): string {
  const section = element.closest("section[id]");
  if (section) return section.id;
  if (element.closest("header, nav")) return "navbar";
  if (element.closest("footer")) return "footer";
  if (element.closest("[role='dialog']")) return "dialog";
  return "page";
}

function labelOf(element: Element): string {
  return (element.textContent ?? "").replace(/\s+/g, " ").trim().slice(0, 80);
}

function onClick(event: MouseEvent) {
  const target = event.target instanceof Element ? event.target : null;
  if (!target) return;

  const tagged = target.closest<HTMLElement>("[data-track]");
  if (tagged?.dataset.track) {
    const props: Record<string, string> = { section: placeOf(tagged) };
    for (const [key, value] of Object.entries(tagged.dataset)) {
      if (key.startsWith("track") && key !== "track" && value !== undefined) {
        const name = key.slice(5);
        props[name.charAt(0).toLowerCase() + name.slice(1)] = value;
      }
    }
    track(tagged.dataset.track, props);
    return;
  }

  const link = target.closest<HTMLAnchorElement>("a[href]");
  if (!link) return;
  const href = link.getAttribute("href") ?? "";
  if (href.startsWith("/register")) {
    const role = new URL(href, window.location.origin).searchParams.get("role");
    track("signup_cta_clicked", {
      section: placeOf(link),
      label: labelOf(link),
      signup_role: role ?? "aucun",
    });
  } else if (href.startsWith("/login")) {
    track("login_clicked", { section: placeOf(link) });
  } else if (href.startsWith("#") || href.startsWith("/#")) {
    track("nav_clicked", { section: placeOf(link), target: href.replace(/^\/?#/, "") });
  }
}

/**
 * Une fois par section et par visite, quand elle passe au milieu de l'écran.
 * Une bande centrale plutôt qu'un seuil en pourcentage : une section plus
 * haute que l'écran d'un téléphone n'atteindrait jamais « 30 % visible ».
 */
function watchSections(): () => void {
  const sections = Array.from(document.querySelectorAll<HTMLElement>("main section[id]"));
  if (sections.length === 0 || typeof IntersectionObserver === "undefined") return () => {};
  const seen = new Set<string>();
  const observer = new IntersectionObserver(
    (entries) => {
      for (const entry of entries) {
        const id = (entry.target as HTMLElement).id;
        if (!entry.isIntersecting || seen.has(id)) continue;
        seen.add(id);
        track("section_viewed", { section: id, order: sections.indexOf(entry.target as HTMLElement) + 1 });
      }
    },
    { rootMargin: "-45% 0px -45% 0px", threshold: 0 },
  );
  for (const section of sections) observer.observe(section);
  return () => observer.disconnect();
}
