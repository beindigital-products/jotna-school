"use client";

import { useState } from "react";
import Link from "next/link";
import { useQuery } from "convex/react";
import {
  AlertTriangle,
  CheckCircle2,
  Circle,
  CircleDashed,
  HeartHandshake,
  Users,
} from "lucide-react";
import { api } from "@/convex/_generated/api";
import type { Id } from "@/convex/_generated/dataModel";
import {
  STATUS_LABELS,
  helpReasonText,
  helpReasons,
  sortForHelp,
  type CompetenceStatus,
} from "@/convex/notebookRules";
import { Card, SectionTitle } from "./ui";

const STATUS_STYLE: Record<CompetenceStatus, { className: string; icon: typeof Circle }> = {
  acquired: { className: "bg-emerald-50 text-emerald-800 border-emerald-200", icon: CheckCircle2 },
  in_progress: { className: "bg-sky-50 text-sky-800 border-sky-200", icon: Circle },
  struggling: { className: "bg-amber-50 text-amber-900 border-amber-300", icon: AlertTriangle },
  not_started: { className: "bg-white text-stone-500 border-stone-200", icon: CircleDashed },
};

const ORDER: CompetenceStatus[] = ["acquired", "in_progress", "struggling", "not_started"];

export function StatusChip({ status }: { status: CompetenceStatus }) {
  const { className, icon: Icon } = STATUS_STYLE[status];
  return (
    <span
      className={`inline-flex shrink-0 items-center gap-1 rounded-full border px-2 py-0.5 text-xs font-semibold ${className}`}
    >
      <Icon className="h-3.5 w-3.5" aria-hidden />
      {STATUS_LABELS[status]}
    </span>
  );
}

/** Une barre empilée : la part de chaque état. Le texte la double pour l'accessibilité. */
function StackedBar({ counts }: { counts: Record<CompetenceStatus, number> }) {
  const total = ORDER.reduce((s, k) => s + counts[k], 0);
  if (total === 0) return null;
  const colors: Record<CompetenceStatus, string> = {
    acquired: "bg-emerald-500",
    in_progress: "bg-sky-400",
    struggling: "bg-amber-400",
    not_started: "bg-stone-200",
  };
  return (
    <div className="flex h-2.5 w-full overflow-hidden rounded-full bg-stone-100" aria-hidden>
      {ORDER.map((k) =>
        counts[k] > 0 ? (
          <div key={k} className={colors[k]} style={{ width: `${(counts[k] / total) * 100}%` }} />
        ) : null,
      )}
    </div>
  );
}

function countsText(counts: Record<CompetenceStatus, number>): string {
  return ORDER.filter((k) => counts[k] > 0)
    .map((k) => `${counts[k]} ${STATUS_LABELS[k].toLowerCase()}`)
    .join(", ");
}

/**
 * LE CARNET DE COMPÉTENCES d'un enfant : chaque matière de son niveau, ses
 * thématiques et leur état. Une matière se déplie ; celles où l'enfant bute
 * s'ouvrent d'elles-mêmes.
 */
export function ChildNotebook({ studentId }: { studentId: Id<"profiles"> }) {
  const notebook = useQuery(api.notebook.childNotebook, { studentId });
  if (!notebook || notebook.subjects.length === 0) return null;

  return (
    <section className="space-y-3" aria-labelledby="carnet-title">
      <SectionTitle id="carnet-title">Carnet de compétences</SectionTitle>
      <p className="text-sm text-stone-600">
        Ce que l&apos;enfant sait faire, thématique par thématique, au programme
        {notebook.class ? ` du ${notebook.class}` : ""}.
        {notebook.englishLessonsDone + notebook.arabicLessonsDone > 0 &&
          ` En plus : ${[
            notebook.englishLessonsDone > 0 && `${notebook.englishLessonsDone} leçons d'anglais`,
            notebook.arabicLessonsDone > 0 && `${notebook.arabicLessonsDone} leçons d'arabe`,
          ]
            .filter(Boolean)
            .join(" et ")} terminées.`}
      </p>
      <div className="space-y-2">
        {notebook.subjects.map((subject) => (
          <details
            key={subject.subjectId}
            open={subject.counts.struggling > 0}
            className="group rounded-2xl border border-stone-200 bg-white"
          >
            <summary className="flex min-h-11 cursor-pointer list-none items-center gap-3 rounded-2xl px-4 py-3 outline-none focus-visible:ring-2 focus-visible:ring-(--dash-strong)">
              <span
                className="h-3 w-3 shrink-0 rounded-full"
                style={{ backgroundColor: subject.color }}
                aria-hidden
              />
              <span className="min-w-0 flex-1">
                <span className="block font-medium text-stone-900">{subject.name}</span>
                <span className="block text-xs text-stone-600">
                  {subject.counts.acquired} sur {subject.topics.length} acquises
                  {subject.counts.struggling > 0 && ` · ${subject.counts.struggling} à revoir`}
                </span>
              </span>
              <span className="hidden w-32 sm:block">
                <StackedBar counts={subject.counts} />
              </span>
            </summary>
            <ul className="divide-y divide-stone-100 border-t border-stone-100">
              {subject.topics.map((topic) => (
                <li key={topic.topicId} className="flex items-center gap-3 px-4 py-2.5 text-sm">
                  <span className="min-w-0 flex-1 text-stone-800">{topic.name}</span>
                  {topic.stars > 0 && (
                    <span className="shrink-0 text-xs tabular-nums text-amber-700">
                      {topic.stars} ★<span className="sr-only"> étoiles</span>
                    </span>
                  )}
                  <StatusChip status={topic.status} />
                </li>
              ))}
            </ul>
          </details>
        ))}
      </div>
    </section>
  );
}

/**
 * LE TABLEAU DE LA CLASSE pour le professeur : qui aider cette semaine, qui a
 * joué, et où en est le groupe sur chaque thématique du niveau.
 */
export function ClassBoard({
  schoolClassId,
  studentHref,
}: {
  schoolClassId: Id<"schoolClasses">;
  studentHref?: (studentId: string) => string;
}) {
  const board = useQuery(api.notebook.classBoard, { schoolClassId });
  const [subjectId, setSubjectId] = useState<string | null>(null);
  if (!board || board.students.length === 0) return null;

  const toHelp = sortForHelp(board.students);
  const activeCount = board.students.filter((s) => s.activeDays > 0).length;
  const subject =
    board.subjects.find((s) => s.subjectId === subjectId) ?? board.subjects[0] ?? null;

  return (
    <section className="space-y-4 print:hidden" aria-labelledby="board-title">
      <SectionTitle id="board-title">Suivi de la classe</SectionTitle>

      <div className="grid gap-4 lg:grid-cols-2">
        <Card className="p-4">
          <h3 className="flex items-center gap-2 font-semibold text-stone-900">
            <HeartHandshake className="h-4 w-4 text-(--dash-strong)" aria-hidden />
            À aider cette semaine
          </h3>
          {toHelp.length === 0 ? (
            <p className="mt-2 text-sm text-stone-600">
              Personne ne décroche : tous les élèves ont joué et avancent.
            </p>
          ) : (
            <ul className="mt-2 divide-y divide-stone-100">
              {toHelp.slice(0, 8).map((s) => {
                const href = studentHref?.(s.studentId);
                return (
                  <li key={s.studentId} className="py-2 text-sm">
                    {href ? (
                      <Link href={href} className="font-medium text-stone-900 underline-offset-2 hover:underline">
                        {s.name}
                      </Link>
                    ) : (
                      <span className="font-medium text-stone-900">{s.name}</span>
                    )}
                    <ul className="mt-0.5 text-stone-600">
                      {helpReasons(s).map((r) => (
                        <li key={r}>{helpReasonText(r, s)}</li>
                      ))}
                    </ul>
                  </li>
                );
              })}
            </ul>
          )}
        </Card>

        <Card className="p-4">
          <h3 className="flex items-center gap-2 font-semibold text-stone-900">
            <Users className="h-4 w-4 text-(--dash-strong)" aria-hidden />
            Cette semaine
          </h3>
          <p className="mt-1 text-sm text-stone-600">
            {activeCount} élève{activeCount > 1 ? "s" : ""} sur {board.students.length} ont joué.
          </p>
          <ul className="mt-2 grid grid-cols-1 gap-1 sm:grid-cols-2">
            {board.students.map((s) => (
              <li key={s.studentId} className="flex items-center justify-between gap-2 text-sm">
                <span className="min-w-0 truncate text-stone-800">{s.name}</span>
                <span className="shrink-0 tabular-nums text-stone-600">
                  {s.activeDays} j
                  <span className="sr-only"> joués sur 7</span>
                  {s.correctRate !== null && ` · ${Math.round(s.correctRate * 100)} %`}
                </span>
              </li>
            ))}
          </ul>
        </Card>
      </div>

      {subject && (
        <Card className="p-4">
          <div className="flex flex-wrap items-center justify-between gap-2">
            <h3 className="font-semibold text-stone-900">Où en est le groupe</h3>
            {board.subjects.length > 1 && (
              <label className="flex items-center gap-2 text-sm text-stone-700">
                Matière
                <select
                  className="min-h-11 rounded-lg border border-stone-300 bg-white px-2 text-sm"
                  value={subject.subjectId}
                  onChange={(e) => setSubjectId(e.target.value)}
                >
                  {board.subjects.map((s) => (
                    <option key={s.subjectId} value={s.subjectId}>
                      {s.name}
                    </option>
                  ))}
                </select>
              </label>
            )}
          </div>
          <ul className="mt-3 space-y-3">
            {subject.coverage.map((topic) => (
              <li key={topic.topicId}>
                <div className="flex items-baseline justify-between gap-2 text-sm">
                  <span className="min-w-0 text-stone-800">{topic.name}</span>
                  <span className="shrink-0 text-xs text-stone-600">{countsText(topic.counts)}</span>
                </div>
                <div className="mt-1">
                  <StackedBar counts={topic.counts} />
                </div>
              </li>
            ))}
          </ul>
        </Card>
      )}
    </section>
  );
}
