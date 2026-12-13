"use client";

/**
 * LE PROGRAMME DE ROBOTIQUE, NIVEAU PAR NIVEAU, POUR LES ADULTES.
 *
 * Le parent, le professeur ou l'école lisent ici ce que chaque niveau apprend,
 * pour choisir le bon (`lib/robotics/levels.ts`). Le niveau ne dépend pas de la
 * classe : un enfant de CM2 qui découvre la robotique commence au niveau 1.
 *
 * `onChoose` absent : la page ne fait que montrer le programme. Le serveur
 * vérifie qui choisit (`convex/robotics/placement.ts`).
 */

import { Check, Clock } from "lucide-react";
import { Button } from "@/components/dashboard/ui";
import { LEVELS, type RoboticsLevel } from "@/lib/robotics/levels";

export function LevelProgramme({
  current,
  advised,
  onChoose,
  busy = false,
}: {
  current?: number;
  /** Le niveau que la classe conseille, pour un enfant qui a déjà fait les précédents. */
  advised?: number;
  onChoose?: (level: number) => void;
  busy?: boolean;
}) {
  return (
    <ol className="space-y-3" aria-label="Les six niveaux de robotique">
      {LEVELS.map((level) => (
        <LevelCard
          key={level.number}
          level={level}
          isCurrent={current === level.number}
          isAdvised={advised === level.number && current !== level.number}
          onChoose={onChoose}
          busy={busy}
        />
      ))}
    </ol>
  );
}

function LevelCard({
  level,
  isCurrent,
  isAdvised,
  onChoose,
  busy,
}: {
  level: RoboticsLevel;
  isCurrent: boolean;
  isAdvised: boolean;
  onChoose?: (level: number) => void;
  busy: boolean;
}) {
  return (
    <li
      className={`rounded-2xl border bg-white p-4 shadow-sm ${isCurrent ? "border-(--dash-strong) ring-2 ring-(--dash-strong)/25" : "border-stone-200"}`}
    >
      <div className="flex flex-wrap items-start gap-2">
        <div className="min-w-0 flex-1">
          <p className="text-xs font-semibold uppercase tracking-wide text-stone-500">Niveau {level.number}</p>
          <h3 className="text-base font-semibold text-stone-900">{level.title}</h3>
        </div>
        {isCurrent && (
          <span className="inline-flex items-center gap-1 rounded-full bg-emerald-100 px-2.5 py-1 text-xs font-semibold text-emerald-800">
            <Check className="h-3.5 w-3.5" aria-hidden /> Niveau actuel
          </span>
        )}
        {isAdvised && (
          <span className="rounded-full bg-sky-100 px-2.5 py-1 text-xs font-semibold text-sky-800">Conseillé pour sa classe</span>
        )}
        {!level.available && (
          <span className="inline-flex items-center gap-1 rounded-full bg-amber-100 px-2.5 py-1 text-xs font-semibold text-amber-800">
            <Clock className="h-3.5 w-3.5" aria-hidden /> En préparation
          </span>
        )}
      </div>

      <p className="mt-2 text-sm text-stone-700">{level.story}</p>
      <p className="mt-1 text-sm text-stone-600">{level.advisedFrom}</p>

      <details className="group mt-3" open={isCurrent}>
        <summary className="cursor-pointer text-sm font-semibold text-(--dash-strong) hover:underline">
          Le programme de ce niveau
        </summary>
        <div className="mt-3 space-y-3 text-sm text-stone-700">
          <div>
            <p className="font-semibold text-stone-900">Ce que l&apos;enfant apprend</p>
            <ul className="mt-1 list-disc space-y-0.5 pl-5">
              {level.learns.map((line) => (
                <li key={line}>{line}</li>
              ))}
            </ul>
          </div>
          <div>
            <p className="font-semibold text-stone-900">Trois étapes, sept missions chacune</p>
            <ol className="mt-1 space-y-1">
              {level.etapes.map((etape, i) => (
                <li key={etape.title}>
                  <span className="font-medium text-stone-900">
                    {i + 1}. {etape.title} :
                  </span>{" "}
                  {etape.summary}
                </li>
              ))}
            </ol>
          </div>
          <p>
            <span className="font-semibold text-stone-900">Le robot : </span>
            {level.robot}
          </p>
          <p>
            <span className="font-semibold text-stone-900">Avant ce niveau : </span>
            {level.prerequisite}
          </p>
          <p>
            <span className="font-semibold text-stone-900">À refaire en vrai avec : </span>
            {level.realRobots}
          </p>
        </div>
      </details>

      {onChoose && !isCurrent && (
        <Button
          variant={level.available ? "primary" : "secondary"}
          busy={busy}
          disabled={!level.available}
          onClick={() => onChoose(level.number)}
          className="mt-3 w-full sm:w-auto"
        >
          {level.available ? `Choisir le niveau ${level.number}` : "Bientôt disponible"}
        </Button>
      )}
    </li>
  );
}

/** La phrase qui dit, partout pareil, comment le niveau se choisit. */
export const ROBOTICS_LEVEL_NOTICE =
  "La robotique a six niveaux qui ne dépendent pas de la classe : sans choix, chaque enfant commence au niveau 1, même en CM2. Choisir un niveau ouvre ses missions sans en valider aucune.";
