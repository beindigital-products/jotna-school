"use client";

import { useMutation, useQuery } from "convex/react";
import { CheckCircle2, Clock, Home } from "lucide-react";
import { api } from "@/convex/_generated/api";
import type { Id } from "@/convex/_generated/dataModel";
import { Button, useAsyncAction } from "./ui";

/**
 * LE DÉFI FAMILLE côté parent (`lib/family-challenges.ts`) : quoi faire, combien
 * de temps, puis « Fait ensemble », qui verse les cauris à l'enfant.
 */
export function FamilyChallengeCard({
  studentId,
  childName,
}: {
  studentId: Id<"profiles">;
  childName: string;
}) {
  const challenge = useQuery(api.familyChallenge.forChild, { studentId });
  const markDone = useMutation(api.familyChallenge.markDone);
  const { busy, error, run } = useAsyncAction("Le défi n'a pas pu être coché.");
  if (!challenge) return null;
  const first = childName.trim().split(/\s+/)[0] || "votre enfant";
  const done = challenge.doneAt !== null;

  return (
    <section
      aria-label={`Défi famille de ${first}`}
      className="rounded-xl border border-sky-200 bg-sky-50 p-3"
    >
      <h4 className="flex items-center gap-1.5 text-xs font-semibold uppercase tracking-wide text-sky-800">
        <Home className="h-3.5 w-3.5" aria-hidden />
        Défi famille de la semaine · {challenge.theme}
      </h4>
      <p className="mt-1 font-semibold text-stone-900">{challenge.title}</p>
      <p className="mt-1 text-sm text-stone-700">{challenge.howTo}</p>
      <p className="mt-1 flex items-center gap-1 text-xs text-stone-600">
        <Clock className="h-3.5 w-3.5" aria-hidden />
        {challenge.minutes} minutes environ
      </p>
      {done ? (
        <p className="mt-2 flex items-center gap-1.5 text-sm font-semibold text-emerald-700">
          <CheckCircle2 className="h-4 w-4" aria-hidden />
          Fait ensemble : {first} a gagné {challenge.reward} cauris.
        </p>
      ) : (
        <Button
          className="mt-2"
          disabled={busy}
          onClick={() => run(() => markDone({ studentId }))}
        >
          <CheckCircle2 className="h-4 w-4" aria-hidden />
          Fait ensemble (+{challenge.reward} cauris)
        </Button>
      )}
      {error && (
        <p role="alert" className="mt-1 text-sm text-red-700">
          {error}
        </p>
      )}
    </section>
  );
}
