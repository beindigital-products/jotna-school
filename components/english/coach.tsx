"use client";

/**
 * PIO PARLE : son portrait de voyageur (la tenue suit le thème du module),
 * sa bulle (celle de `student/game/speech-bubble.tsx`), et le bouton qui la redit.
 *
 * L'IMMERSION (section 6 du programme) : en CI-CP la bulle est en français ;
 * à partir du CE, elle est en anglais, et « En français ? » la traduit (et la
 * dit) pour l'enfant qui en a besoin.
 */

import { useState } from "react";
import { motion } from "framer-motion";
import { Languages, Volume2 } from "lucide-react";
import { COACH, type CoachKey } from "@/convex/english/coach";
import { PIO_CHEER, PIO_HELLO } from "@/lib/english/world";
import type { Utterance } from "./use-english-voice";

export function coachUtterance(key: CoachKey, lang: "fr" | "en"): Utterance {
  const line: { fr: string; en?: string } = COACH[key];
  const useEn = lang === "en" && Boolean(line.en);
  return {
    ref: { kind: "coach", key, lang: useEn ? "en" : "fr" },
    text: useEn ? (line.en as string) : line.fr,
    lang: useEn ? "en" : "fr",
  };
}

export function CoachBubble({
  coachKey,
  lang,
  cheer = false,
  extra,
  onSay,
}: {
  coachKey: CoachKey;
  lang: "fr" | "en";
  cheer?: boolean;
  /** Une ligne en plus sous la consigne (le mot à dire, la question de l'ami). */
  extra?: React.ReactNode;
  onSay: (utterances: Utterance[]) => void;
}) {
  const [french, setFrench] = useState(false);
  const line: { fr: string; en?: string } = COACH[coachKey];
  const showEn = lang === "en" && Boolean(line.en) && !french;
  const text = showEn ? (line.en as string) : line.fr;
  return (
    <div className="flex items-start gap-2">
      {/* Pio en tenue de voyageur : la tenue suit le thème du module. */}
      <motion.img
        key={cheer ? "cheer" : "hello"}
        src={cheer ? PIO_CHEER : PIO_HELLO}
        alt="Pio"
        draggable={false}
        initial={{ scale: 0.85, opacity: 0 }}
        animate={{ scale: 1, opacity: 1 }}
        className="h-24 w-[72px] shrink-0 object-contain drop-shadow-lg"
      />
      {/* La bulle de Pio de toute l'appli (`student/game/speech-bubble.tsx`) :
          blanche, bord ambre, flanc crème de 3 px. */}
      <div className="relative flex-1 rounded-3xl border-2 border-amber-200 bg-white px-4 py-3 shadow-[0_3px_0_#d6c39a,0_8px_24px_-10px_rgba(0,0,0,0.35)]">
        <span aria-hidden className="absolute -left-2 top-8 h-4 w-4 rotate-45 border-b-2 border-l-2 border-amber-200 bg-white" />
        <div className="flex items-start gap-2">
          <p className="flex-1 font-display text-lg font-bold leading-snug text-amber-950" lang={showEn ? "en" : "fr"}>
            {text}
          </p>
          <button
            type="button"
            aria-label="Réécouter Pio"
            onClick={() => onSay([coachUtterance(coachKey, showEn ? "en" : "fr")])}
            className="flex h-10 w-10 shrink-0 items-center justify-center rounded-full bg-gradient-to-b from-sky-400 to-sky-600 text-white shadow"
          >
            <Volume2 className="h-5 w-5" />
          </button>
        </div>
        {extra}
        {lang === "en" && line.en && (
          <button
            type="button"
            onClick={() => {
              const next = !french;
              setFrench(next);
              onSay([coachUtterance(coachKey, next ? "fr" : "en")]);
            }}
            className="mt-2 inline-flex items-center gap-1 rounded-full bg-white px-3 py-1 text-xs font-bold text-sky-800 ring-2 ring-sky-200"
          >
            <Languages className="h-3.5 w-3.5" /> {french ? "In English" : "En français ?"}
          </button>
        )}
      </div>
    </div>
  );
}
