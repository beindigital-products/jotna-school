"use client";

import { reopenConsentChoice } from "@/lib/analytics/consent";
import { analyticsConfigured } from "@/lib/analytics/posthog";

/** « Gérer les cookies » : rouvre le choix sur la mesure d'audience. */
export function ConsentSettingsButton({ className = "" }: { className?: string }) {
  if (!analyticsConfigured) return null;
  return (
    <button type="button" onClick={reopenConsentChoice} className={`cursor-pointer ${className}`}>
      Gérer les cookies
    </button>
  );
}
