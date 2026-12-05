"use client";

import { useState } from "react";
import { ENGLISH_CURRICULUM } from "@/convex/english/curriculum";
import { LessonIntro, LondonFinale, StampCinematic, TravelCinematic } from "@/components/english/cinematics";
import type { Place } from "@/lib/english/cinema";
import type { Utterance } from "@/components/english/use-english-voice";

type Film =
  | { kind: "travel"; from: Place; to: Place }
  | { kind: "intro"; index: number }
  | { kind: "stamp"; stage: 1 | 2 | 3 }
  | { kind: "finale" };

const FILMS: { label: string; film: Film }[] = [
  { label: "Vol : Sénégal → Gambie", film: { kind: "travel", from: "home", to: 1 } },
  { label: "Vol : Gambie → Ghana", film: { kind: "travel", from: 1, to: 2 } },
  { label: "Vol : Ghana → Nigeria", film: { kind: "travel", from: 2, to: 3 } },
  { label: "Vol : Nigeria → Londres", film: { kind: "travel", from: 3, to: "london" } },
  { label: "Générique : étape 1", film: { kind: "intro", index: 0 } },
  { label: "Générique : Ghana", film: { kind: "intro", index: 60 } },
  { label: "Tampon : fin de la Gambie", film: { kind: "stamp", stage: 1 } },
  { label: "Tampon : fin du Nigeria", film: { kind: "stamp", stage: 3 } },
  { label: "Finale à Londres", film: { kind: "finale" } },
];

/** Sans serveur, la voix du navigateur. */
async function say(utterances: Utterance[]): Promise<boolean> {
  if (typeof window === "undefined" || !("speechSynthesis" in window)) return false;
  for (const u of utterances) {
    const line = new SpeechSynthesisUtterance(u.text);
    line.lang = u.lang === "en" ? "en-GB" : "fr-FR";
    window.speechSynthesis.speak(line);
  }
  return true;
}

export function FilmsDemo() {
  const [film, setFilm] = useState<Film | null>(null);
  const close = () => setFilm(null);
  const lastOfStage = (stage: 1 | 2 | 3) => ENGLISH_CURRICULUM.filter((l) => l.stage === stage).at(-1)!;
  return (
    <main className="mx-auto max-w-md space-y-3 p-6">
      <h1 className="font-display text-2xl font-black">Les films du voyage en anglais</h1>
      {FILMS.map(({ label, film: f }) => (
        <button key={label} type="button" onClick={() => setFilm(f)} className="block w-full rounded-2xl border-2 border-amber-300 bg-white px-4 py-3 text-left font-display font-bold">
          {label}
        </button>
      ))}
      {film?.kind === "travel" && <TravelCinematic key={`${film.from}-${film.to}`} from={film.from} to={film.to} say={say} onDone={close} />}
      {film?.kind === "intro" && <LessonIntro lesson={ENGLISH_CURRICULUM[film.index]} onDone={close} />}
      {film?.kind === "stamp" && <StampCinematic lesson={lastOfStage(film.stage)} say={say} onDone={close} />}
      {film?.kind === "finale" && <LondonFinale say={say} onDone={close} />}
    </main>
  );
}
