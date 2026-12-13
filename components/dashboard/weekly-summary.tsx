"use client";

import { useQuery } from "convex/react";
import { CalendarDays, Lightbulb, Star } from "lucide-react";
import { api } from "@/convex/_generated/api";
import type { Id } from "@/convex/_generated/dataModel";
import type { WeeklySummary } from "@/convex/weeklyRules";

const FULL_DAY: Record<string, string> = {
  lun: "lundi",
  mar: "mardi",
  mer: "mercredi",
  jeu: "jeudi",
  ven: "vendredi",
  sam: "samedi",
  dim: "dimanche",
};

/** Un mot plutôt qu'un pourcentage : le parent lit une phrase. */
export function rateWord(rate: number | null): string | null {
  if (rate === null) return null;
  if (rate >= 0.85) return "très sûr";
  if (rate >= 0.6) return "en progrès";
  return "à consolider";
}

/** La frise des sept jours, lisible au lecteur d'écran. */
export function WeekStrip({ week }: { week: WeeklySummary }) {
  return (
    <ol className="flex gap-1.5" aria-label="Les sept derniers jours">
      {week.days.map((day) => (
        <li
          key={day.dayKey}
          className={
            "flex h-9 w-9 items-center justify-center rounded-full text-xs font-bold " +
            (day.active
              ? "bg-(--dash-strong) text-white"
              : "bg-stone-100 text-stone-500")
          }
        >
          <span aria-hidden>{day.weekday}</span>
          <span className="sr-only">
            {FULL_DAY[day.weekday] ?? day.weekday} : {day.active ? "a joué" : "n'a pas joué"}
          </span>
        </li>
      ))}
    </ol>
  );
}

export function WeeklySummaryView({ week }: { week: WeeklySummary }) {
  const wins = [
    ...week.topicsCompleted.map((t) => `Thématique terminée : ${t}`),
    ...week.badges.map((b) => `Badge : ${b}`),
  ].slice(0, 4);

  return (
    <div className="space-y-3">
      <p className="text-sm font-medium text-stone-800">{week.headline}</p>
      <WeekStrip week={week} />
      {week.modules.length > 0 && (
        <ul className="flex flex-wrap gap-1.5">
          {week.modules.map((m) => {
            const word = rateWord(m.correctRate);
            return (
              <li
                key={m.key}
                className="rounded-full bg-stone-100 px-2.5 py-1 text-xs text-stone-700"
              >
                {m.label}
                {m.answers > 0 ? ` · ${m.answers}` : ""}
                {word ? ` · ${word}` : ""}
              </li>
            );
          })}
        </ul>
      )}
      {wins.length > 0 && (
        <ul className="space-y-1">
          {wins.map((w) => (
            <li key={w} className="flex items-start gap-1.5 text-sm text-emerald-800">
              <Star className="mt-0.5 h-3.5 w-3.5 shrink-0" aria-hidden />
              {w}
            </li>
          ))}
        </ul>
      )}
      <p className="flex items-start gap-2 rounded-xl bg-amber-50 px-3 py-2 text-sm text-amber-900">
        <Lightbulb className="mt-0.5 h-4 w-4 shrink-0" aria-hidden />
        <span>
          <span className="font-semibold">Ce soir : </span>
          {week.tip}
        </span>
      </p>
    </div>
  );
}

/** La semaine d'un enfant, chargée à la demande. */
export function ChildWeek({ studentId }: { studentId: Id<"profiles"> }) {
  const week = useQuery(api.weekly.childWeek, { studentId });
  if (week === undefined) {
    return <div className="h-24 animate-pulse rounded-xl bg-stone-100" aria-hidden />;
  }
  if (week === null) return null;
  return (
    <section aria-label="Cette semaine" className="rounded-xl border border-stone-100 p-3">
      <h4 className="mb-2 flex items-center gap-1.5 text-xs font-semibold uppercase tracking-wide text-stone-500">
        <CalendarDays className="h-3.5 w-3.5" aria-hidden />
        Cette semaine
      </h4>
      <WeeklySummaryView week={week} />
    </section>
  );
}
