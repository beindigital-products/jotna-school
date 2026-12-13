"use client";

import { useQuery } from "convex/react";
import { Check, Home } from "lucide-react";
import { api } from "@/convex/_generated/api";
import { CauriIcon } from "./cauri";

/**
 * LE DÉFI FAMILLE au camp (`lib/family-challenges.ts`) : une phrase courte
 * pour l'enfant. C'est le parent qui le lit en entier et le coche, sur son
 * tableau de bord. Rien sans réseau ni sans famille liée : la carte
 * n'apparaît simplement pas.
 */
export function FamilyChallengeCard() {
  const challenge = useQuery(api.familyChallenge.mine);
  if (!challenge) return null;
  const done = challenge.doneAt !== null;

  return (
    <section
      aria-label="Défi famille de la semaine"
      className={`flex items-center gap-3 rounded-[1.5rem] border-4 p-4 shadow-lg ${
        done ? "border-emerald-600/60 bg-emerald-50" : "border-sky-600/50 bg-sky-50"
      }`}
    >
      <span
        aria-hidden
        className={`flex h-14 w-14 shrink-0 items-center justify-center rounded-full text-white ${
          done ? "bg-emerald-500" : "bg-sky-500"
        }`}
      >
        {done ? <Check className="h-8 w-8" /> : <Home className="h-8 w-8" />}
      </span>
      <div className="min-w-0 flex-1">
        <p className="font-display text-sm font-bold uppercase tracking-wide text-sky-900">
          Défi famille
        </p>
        <p className="font-display text-lg font-bold text-amber-950">{challenge.kidLine}</p>
        <p className="text-sm text-amber-900">
          {done
            ? "Bravo, défi réussi avec ta famille !"
            : "Fais-le avec un grand. Il le coche sur son téléphone."}
        </p>
      </div>
      <span className="flex shrink-0 items-center gap-1 font-display font-bold text-amber-900">
        {done ? "" : "+"}
        {challenge.reward}
        <CauriIcon className="h-5 w-5" />
        <span className="sr-only">cauris</span>
      </span>
    </section>
  );
}
