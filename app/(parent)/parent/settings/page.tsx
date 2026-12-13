"use client";

import { useState } from "react";
import { useQuery } from "convex/react";
import { api } from "@/convex/_generated/api";
import { AccountSettings } from "@/components/dashboard/account-settings";
import { SwitchRow } from "@/components/dashboard/ui";
import { useServerFormSync } from "@/hooks/use-server-form-sync";

type EmailPrefs = { receiveReports?: boolean; receiveWeeklySummary?: boolean };

/** Les deux préférences d'envoi, vraies tant que le parent ne les a pas coupées. */
function emailPrefsOf(profile: { preferences?: unknown }) {
  const prefs = profile.preferences as EmailPrefs | undefined;
  return {
    receiveReports: prefs?.receiveReports ?? true,
    receiveWeeklySummary: prefs?.receiveWeeklySummary ?? true,
  };
}

export default function ParentSettingsPage() {
  const profile = useQuery(api.profiles.getCurrentProfile);
  const [receiveReports, setReceiveReports] = useState(true);
  const [receiveWeeklySummary, setReceiveWeeklySummary] = useState(true);

  // Les cases reprennent les préférences du serveur quand elles changent.
  useServerFormSync(
    profile,
    (p) => JSON.stringify(emailPrefsOf(p)),
    (p) => {
      const prefs = emailPrefsOf(p);
      setReceiveReports(prefs.receiveReports);
      setReceiveWeeklySummary(prefs.receiveWeeklySummary);
    },
  );

  return (
    <AccountSettings
      description="Votre nom et les e-mails que vous recevez."
      extraPatch={{ receiveReports, receiveWeeklySummary }}
    >
      <div className="border-t border-stone-100 pt-5">
        <h2 className="font-semibold text-stone-900">E-mails</h2>
        <div className="mt-3 space-y-3">
          <SwitchRow
            id="receive-weekly-summary"
            checked={receiveWeeklySummary}
            onCheckedChange={setReceiveWeeklySummary}
            label="Recevoir le résumé de la semaine"
            description="Chaque dimanche soir : les jours joués, ce qui a été appris et une idée pour la semaine."
          />
          <SwitchRow
            id="receive-reports"
            checked={receiveReports}
            onCheckedChange={setReceiveReports}
            label="Recevoir les rapports par e-mail"
            description="Un e-mail chaque fois qu'un de vos enfants termine une thématique."
          />
        </div>
      </div>
    </AccountSettings>
  );
}
