"use client";

/**
 * LA PAGE D'ÉCOUTE : TOUTES LES VOIX DE « CODE AVEC PIO » SUR UN SEUL ÉCRAN.
 *
 * Une transcription dit que les mots sont compris, un modèle note le jeu de la
 * voix ; ni l'un ni l'autre ne dit si la voix PLAÎT. Cette page sert à
 * l'écoute par une personne : les trois cinématiques, puis chaque phrase du
 * catalogue (`lib/coding/consignes.ts`) avec son bouton, et un « Tout
 * écouter » qui les enchaîne dans l'ordre. Elle ne garde rien et ne note
 * rien : on écoute, et on dit quelles phrases refaire.
 */

import { useCallback, useEffect, useRef, useState } from "react";
import { Button } from "@/components/ui/button";
import { CINEMATICS } from "@/lib/coding/assets";
import {
  CONSIGNE_KEYS,
  consigneAudioSrc,
  consigneText,
  isBitouLine,
  type ConsigneKey,
} from "@/lib/coding/consignes";
import { newVoiceOwner, playUrl, stopPlaying } from "@/lib/voice-player";

/** Les familles de phrases, par le début de leur clé, dans l'ordre du parcours. */
const GROUPS: readonly { title: string; prefixes: readonly string[] }[] = [
  { title: "Le camp, le chemin et les pays", prefixes: ["camp.", "chemin.", "monde."] },
  { title: "Les phrases des cinématiques", prefixes: ["cine."] },
  { title: "L'histoire de chaque leçon", prefixes: ["histoire."] },
  { title: "L'énoncé des défis", prefixes: ["defi."] },
  {
    title: "Les mini-jeux : la routine, l'atelier, la capsule « Citoyen »",
    prefixes: ["routine.", "atelier.", "citoyen", "nombre.", "graine.", "reaction.", "acteur.", "flou.", "event.", "duo.", "chevre.", "catch.", "coord.", "tri.", "score.", "mdp.", "polygone.", "liste.", "devine.", "reseau.", "label.", "train.", "infox.", "texte."],
  },
  {
    title: "Les données, les machines et l'IA",
    prefixes: ["objet.", "choix.", "paquet.", "panier.", "partie.", "geste.", "capteur.", "jour.", "moment.", "question."],
  },
  {
    title: "Les jeux de logique",
    prefixes: ["deduce.", "boxes.", "colors.", "plan.", "crane.", "valves.", "hanoi.", "sortnet.", "automaton.", "rhythm.", "parity."],
  },
  { title: "Les retours de Pio", prefixes: ["retour."] },
  { title: "L'aide", prefixes: ["aide."] },
  { title: "La récolte et le diplôme", prefixes: ["recolte.", "diplome"] },
  { title: "Les boutons", prefixes: ["bouton.", "fiche."] },
  { title: "Bitou", prefixes: ["bitou."] },
];

const groupOf = (key: string) =>
  GROUPS.findIndex((group) => group.prefixes.some((prefix) => key.startsWith(prefix)));

export function VoiceAudition() {
  const [owner] = useState(() => newVoiceOwner());
  const [current, setCurrent] = useState<ConsigneKey | null>(null);
  const [chaining, setChaining] = useState(false);
  // Chaque écoute porte un numéro : « Arrêter » ou une autre phrase le change,
  // et la chaîne en cours s'arrête d'elle-même au retour de sa phrase.
  const run = useRef(0);

  const stop = useCallback(() => {
    run.current++;
    stopPlaying(owner);
    setCurrent(null);
    setChaining(false);
  }, [owner]);

  const playFrom = useCallback(
    async (start: number, chain: boolean) => {
      const mine = ++run.current;
      setChaining(chain);
      for (let rank = start; rank < CONSIGNE_KEYS.length; rank++) {
        const key = CONSIGNE_KEYS[rank];
        setCurrent(key);
        await playUrl(consigneAudioSrc(key), owner, 1);
        if (run.current !== mine) return;
        if (!chain) break;
      }
      setCurrent(null);
      setChaining(false);
    },
    [owner],
  );

  useEffect(() => () => stopPlaying(owner), [owner]);

  return (
    <main className="mx-auto flex min-h-dvh max-w-2xl flex-col gap-6 bg-[#fff8e6] p-4 pb-16 text-amber-950">
      <header className="flex flex-col gap-2">
        <h1 className="font-display text-2xl font-bold">Écoute des voix de « Code avec Pio »</h1>
        <p className="text-sm leading-snug">
          Les trois cinématiques, puis les {CONSIGNE_KEYS.length} phrases du module. Touche une
          phrase pour l&apos;entendre, ou lance « Tout écouter ».
        </p>
        <div className="flex gap-2">
          <Button onClick={() => void playFrom(0, true)} disabled={chaining}>
            Tout écouter
          </Button>
          <Button variant="outline" onClick={stop} disabled={current === null}>
            Arrêter
          </Button>
        </div>
      </header>

      <section className="flex flex-col gap-3" aria-label="Les cinématiques">
        <h2 className="font-display text-lg font-bold">Les cinématiques</h2>
        <div className="grid grid-cols-3 gap-2">
          {Object.values(CINEMATICS).map((cinematic) => (
            <figure key={cinematic.id} className="flex flex-col gap-1">
              <video
                src={cinematic.video}
                poster={cinematic.poster}
                controls
                playsInline
                preload="metadata"
                onPlay={stop}
                aria-label={`Cinématique : ${cinematic.title}`}
                className="aspect-[9/16] w-full rounded-xl bg-black object-cover"
              />
              <figcaption className="text-center text-xs font-semibold">{cinematic.title}</figcaption>
            </figure>
          ))}
        </div>
      </section>

      {GROUPS.map((group, rank) => {
        const keys = CONSIGNE_KEYS.filter((key) => groupOf(key) === rank);
        if (keys.length === 0) return null;
        return (
          <section key={group.title} className="flex flex-col gap-2" aria-label={group.title}>
            <h2 className="font-display text-lg font-bold">{group.title}</h2>
            <ul className="flex flex-col gap-1.5">
              {keys.map((key) => (
                <li key={key}>
                  <Button
                    variant={current === key ? "default" : "outline"}
                    onClick={() => void playFrom(CONSIGNE_KEYS.indexOf(key), false)}
                    aria-label={`Écouter : ${consigneText(key)}`}
                    aria-pressed={current === key}
                    data-voice-key={key}
                    className="h-auto w-full justify-start gap-3 whitespace-normal px-3 py-2 text-left"
                  >
                    <span className="shrink-0 rounded-full bg-amber-100 px-2 py-0.5 text-[11px] font-semibold text-amber-900">
                      {isBitouLine(key) ? "Bitou" : "Pio"}
                    </span>
                    <span className="flex-1 text-sm leading-snug">{consigneText(key)}</span>
                    <span className="shrink-0 font-mono text-[11px] opacity-60">{key}</span>
                  </Button>
                </li>
              ))}
            </ul>
          </section>
        );
      })}
    </main>
  );
}
