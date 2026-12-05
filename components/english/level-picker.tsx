"use client";

/**
 * LE NIVEAU D'ANGLAIS D'UN ENFANT, CHOISI PAR UN ADULTE (parent, maître).
 *
 * « En plus des classes, choisir par niveau » (demande du 4 décembre 2026) :
 * un parent qui prend l'abonnement pour un enfant qui parle déjà un peu
 * anglais le place plus haut que sa classe ; un grand qui découvre l'anglais
 * commence au début. Le niveau ouvre le voyage de Pio à son étape, sans rien
 * valider : l'enfant peut toujours redescendre.
 *
 * Ne s'affiche que si le serveur dit que cet adulte peut choisir (`level.ts`).
 */

import { useMutation, useQuery } from "convex/react";
import { Languages } from "lucide-react";
import { api } from "@/convex/_generated/api";
import type { Id } from "@/convex/_generated/dataModel";
import { LEVEL_INFO, type EnglishLevel } from "@/convex/english/levels";
import { Notice, SelectField, useAsyncAction } from "@/components/dashboard/ui";

type Choice = EnglishLevel | "classe";

export function EnglishLevelPicker({
  studentId,
  explainDenied = false,
}: {
  studentId: Id<"profiles">;
  /** Dans une fenêtre ouverte exprès, dire pourquoi rien ne s'affiche. */
  explainDenied?: boolean;
}) {
  const state = useQuery(api.english.level.forStudent, { studentId });
  const setLevel = useMutation(api.english.level.setLevel);
  const action = useAsyncAction("Le niveau d'anglais n'a pas pu être changé.");
  if (state === undefined) return explainDenied ? <p className="text-sm text-stone-600">Chargement…</p> : null;
  if (state === null) {
    return explainDenied ? (
      <p className="text-sm text-stone-600">Le niveau de cet élève est choisi par ses parents ou son maître.</p>
    ) : null;
  }

  const fromClass = LEVEL_INFO[state.fromClass];
  const options: { value: Choice; label: string }[] = [
    { value: "classe", label: `Selon la classe${state.klass ? ` (${state.klass})` : ""} : ${fromClass.title}` },
    ...state.levels.map((info) => ({ value: info.level as Choice, label: `${info.title} (${info.classes})` })),
  ];
  const id = `english-level-${studentId}`;
  const current = LEVEL_INFO[state.effective];

  return (
    <div className="rounded-xl bg-sky-50 p-3">
      <label htmlFor={id} className="flex items-center gap-1.5 text-sm font-semibold text-stone-900">
        <Languages className="h-4 w-4 text-sky-700" aria-hidden />
        Niveau d&apos;anglais (voyage de Pio)
      </label>
      <SelectField<Choice>
        id={id}
        value={state.chosen ?? "classe"}
        disabled={action.busy}
        onValueChange={(next) =>
          void action.run(() => setLevel({ studentId, level: next === "classe" ? null : next }))
        }
        options={options}
        className="mt-2"
      />
      <p className="mt-1.5 text-xs text-stone-600">
        {current.hint} L&apos;enfant commence en {current.country === "The Gambia" ? "Gambie" : current.country === "Ghana" ? "au Ghana" : "au Nigeria"} et peut toujours revenir aux étapes d&apos;avant.
      </p>
      {action.error && (
        <Notice tone="error" className="mt-2">
          {action.error}
        </Notice>
      )}
    </div>
  );
}
