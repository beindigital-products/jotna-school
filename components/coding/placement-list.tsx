"use client";

/**
 * « CODE AVEC PIO » VU PAR L'ÉCOLE ET LE PROFESSEUR : où en est chaque élève, et
 * dans quel pays le placer.
 *
 * Sans placement, le pays de la CLASSE de l'élève s'ouvre seul (CE2 : la
 * forêt). Placer ouvre un autre pays sans rien valider : l'élève garde ses
 * leçons et ses étoiles à gagner. Le serveur vérifie qui place
 * (`convex/coding/progress.ts`, `setPlacement`) ; cet écran ne fait que l'exposer.
 */

import { useState } from "react";
import { useMutation } from "convex/react";
import { api } from "@/convex/_generated/api";
import type { Id } from "@/convex/_generated/dataModel";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { COUNTRIES } from "@/lib/coding/curriculum";
import { refusalMessage } from "@/lib/refusalMessage";

export interface CodingPlacementStudent {
  studentId: Id<"profiles">;
  schoolId: Id<"schools">;
  name: string;
  class: string | null;
  level: number | null;
  effective: number;
  summary: {
    level: number;
    place: string;
    bolts: number;
    boltsTotal: number;
    lessonsDone: number;
    stars: number;
    finished: boolean;
  } | null;
}

/** La phrase qui dit, partout pareil, ce que placer fait et ne fait pas. */
export const CODING_PLACEMENT_NOTICE =
  "Sans réglage, chaque élève commence au pays de sa classe (le CP au marché, le CE2 à la forêt…). Placer un élève ouvre un pays sans valider de leçon : il garde ses étoiles à gagner.";

const CLASS_DEFAULT = "class";

export function CodingPlacementList({
  students,
  truncated = false,
}: {
  students: readonly CodingPlacementStudent[];
  truncated?: boolean;
}) {
  if (students.length === 0) return <p className="text-sm text-gray-500">Aucun élève pour le moment.</p>;
  return (
    <>
      {truncated && (
        <p className="mb-3 rounded-lg border border-amber-200 bg-amber-50 p-2 text-sm text-amber-800">
          La liste est partielle : seuls les premiers élèves sont affichés.
        </p>
      )}
      <ul className="divide-y divide-gray-100" aria-label="Élèves et pays de Code avec Pio">
        {students.map((student) => (
          <CodingPlacementRow key={student.studentId} student={student} />
        ))}
      </ul>
    </>
  );
}

function CodingPlacementRow({ student }: { student: CodingPlacementStudent }) {
  const setPlacement = useMutation(api.coding.progress.setPlacement);
  const [pending, setPending] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const effective = COUNTRIES.find((entry) => entry.number === student.effective);
  const items = [
    { value: CLASS_DEFAULT, label: `Pays de sa classe${student.class ? ` (${student.class})` : ""}` },
    ...COUNTRIES.map((entry) => ({ value: String(entry.number), label: `${entry.number}. ${entry.place} · ${entry.grade}` })),
  ];

  const change = async (value: string | null) => {
    if (value === null) return;
    setPending(true);
    setError(null);
    try {
      await setPlacement({
        schoolId: student.schoolId,
        studentId: student.studentId,
        level: value === CLASS_DEFAULT ? null : Number(value),
      });
    } catch (err) {
      setError(refusalMessage(err, "Le placement n'a pas pu être enregistré."));
    } finally {
      setPending(false);
    }
  };

  return (
    <li className="flex flex-col gap-2 py-3 sm:flex-row sm:items-center sm:gap-3" data-coding-student={student.studentId}>
      <div className="min-w-0 flex-1">
        <p className="truncate font-medium text-gray-900">
          {student.name}
          {student.class && <span className="ml-2 text-sm font-normal text-gray-500">{student.class}</span>}
        </p>
        <p className="text-sm text-gray-500">
          {student.summary
            ? student.summary.finished
              ? `Voyage fini : diplôme de Codeur de Pio · ${student.summary.stars} étoiles`
              : `${student.summary.place} · ${student.summary.bolts} boulons sur ${student.summary.boltsTotal} · ${student.summary.stars} étoiles`
            : `Pas encore commencé · ouvre ${effective?.place ?? "le camp"}`}
        </p>
        {error && <p className="mt-1 text-sm text-red-700">{error}</p>}
      </div>
      <Select
        items={items}
        value={student.level === null ? CLASS_DEFAULT : String(student.level)}
        onValueChange={(value) => void change(value as string | null)}
        disabled={pending}
      >
        <SelectTrigger className="w-full sm:w-60" aria-label={`Pays de ${student.name}`}>
          <SelectValue />
        </SelectTrigger>
        <SelectContent>
          {items.map((item) => (
            <SelectItem key={item.value} value={item.value}>
              {item.label}
            </SelectItem>
          ))}
        </SelectContent>
      </Select>
    </li>
  );
}
