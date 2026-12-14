"use client";

/**
 * LE NIVEAU DE ROBOTIQUE DE CHAQUE ÉLÈVE, POUR LE PROFESSEUR ET L'ÉCOLE.
 *
 * Une ligne par élève et une liste des six niveaux ; sous la liste, le
 * programme complet de chaque niveau pour bien choisir. Le serveur vérifie qui
 * choisit (`convex/robotics/placement.ts`).
 */

import { useState } from "react";
import { useMutation } from "convex/react";
import { api } from "@/convex/_generated/api";
import type { Id } from "@/convex/_generated/dataModel";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { LEVELS } from "@/lib/robotics/levels";
import { refusalMessage } from "@/lib/refusalMessage";
import { LevelProgramme, ROBOTICS_LEVEL_NOTICE } from "./level-programme";

export interface RoboticsRosterStudent {
  studentId: Id<"profiles">;
  name: string;
  class: string | null;
  level: number;
  chosen: boolean;
}

const DEFAULT_VALUE = "default";

export function RoboticsLevelRoster({
  students,
  truncated = false,
}: {
  students: readonly RoboticsRosterStudent[];
  truncated?: boolean;
}) {
  return (
    <div className="space-y-4">
      <p className="text-sm text-stone-600">{ROBOTICS_LEVEL_NOTICE}</p>
      {truncated && (
        <p className="rounded-lg border border-amber-200 bg-amber-50 p-2 text-sm text-amber-800">
          La liste est partielle : seuls les premiers élèves sont affichés.
        </p>
      )}
      {students.length === 0 ? (
        <p className="text-sm text-stone-500">Aucun élève pour le moment.</p>
      ) : (
        <ul className="divide-y divide-stone-100" aria-label="Élèves et niveau de robotique">
          {students.map((student) => (
            <RosterRow key={student.studentId} student={student} />
          ))}
        </ul>
      )}
      <details className="rounded-xl border border-stone-200 bg-stone-50 p-3">
        <summary className="cursor-pointer text-sm font-semibold text-stone-900">
          Le programme des six niveaux : ce que chacun apprend
        </summary>
        <div className="mt-3">
          <LevelProgramme />
        </div>
      </details>
    </div>
  );
}

function RosterRow({ student }: { student: RoboticsRosterStudent }) {
  const setLevel = useMutation(api.robotics.placement.setLevel);
  const [pending, setPending] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const items = [
    { value: DEFAULT_VALUE, label: "Niveau 1 par défaut", disabled: false },
    ...LEVELS.map((level) => ({
      value: String(level.number),
      label: `Niveau ${level.number} · ${level.title}${level.available ? "" : " (bientôt)"}`,
      disabled: !level.available,
    })),
  ];

  const change = async (value: string | null) => {
    if (value === null) return;
    setPending(true);
    setError(null);
    try {
      await setLevel({ studentId: student.studentId, level: value === DEFAULT_VALUE ? null : Number(value) });
    } catch (err) {
      setError(refusalMessage(err, "Le niveau n'a pas pu être enregistré."));
    } finally {
      setPending(false);
    }
  };

  return (
    <li className="flex flex-col gap-2 py-3 sm:flex-row sm:items-center sm:gap-3" data-robotics-student={student.studentId}>
      <div className="min-w-0 flex-1">
        <p className="truncate font-medium text-stone-900">
          {student.name}
          {student.class && <span className="ml-2 text-sm font-normal text-stone-500">{student.class}</span>}
        </p>
        {error && <p className="mt-1 text-sm text-red-700">{error}</p>}
      </div>
      <Select
        items={items}
        value={student.chosen ? String(student.level) : DEFAULT_VALUE}
        onValueChange={(value) => void change(value as string | null)}
        disabled={pending}
      >
        <SelectTrigger className="w-full sm:w-72" aria-label={`Niveau de robotique de ${student.name}`}>
          <SelectValue />
        </SelectTrigger>
        <SelectContent>
          {items.map((item) => (
            <SelectItem key={item.value} value={item.value} disabled={item.disabled}>
              {item.label}
            </SelectItem>
          ))}
        </SelectContent>
      </Select>
    </li>
  );
}
