"use client";

/**
 * LE FEU DE CAMP — les jours joués en anglais cette semaine.
 *
 * Une pastille dans l'en-tête du camp : un feu qui grandit avec les jours
 * joués (`fireSize`), sept bûches (une par jour, la dernière est aujourd'hui)
 * et la série de l'espace élève quand un parent ne l'a pas coupée. Rien ne se
 * perd ici : un jour manqué laisse une bûche éteinte, sans reproche
 * (`convex/english/dailyRules.ts`).
 */

import { motion } from "framer-motion";
import { Flame } from "lucide-react";

const FIRE_PX = [18, 22, 26, 30] as const;

export function Campfire({
  week,
  fire,
  streak,
  onTap,
}: {
  week: readonly { day: string; played: boolean }[];
  fire: 0 | 1 | 2 | 3;
  streak: { enabled: boolean; current: number };
  onTap: () => void;
}) {
  const playedDays = week.filter((d) => d.played).length;
  const label =
    `Feu de camp : ${playedDays} jour${playedDays > 1 ? "s" : ""} joué${playedDays > 1 ? "s" : ""} sur 7 cette semaine` +
    (streak.enabled && streak.current > 1 ? `, série de ${streak.current} jours` : "");
  return (
    <button
      type="button"
      onClick={onTap}
      aria-label={label}
      className="btn-chunky flex shrink-0 items-center gap-2 rounded-full border-[3px] border-white bg-gradient-to-b from-amber-100 to-orange-200 py-1 pl-2 pr-3 text-orange-900 shadow-lg"
      style={{ "--btn-depth": "#c2703a" } as React.CSSProperties}
    >
      <motion.span
        aria-hidden
        animate={fire > 0 ? { scale: [1, 1.12, 1], rotate: [0, -4, 4, 0] } : { scale: 1 }}
        transition={{ duration: 1.6, repeat: fire > 0 ? Infinity : 0 }}
        className="flex items-center justify-center"
      >
        <Flame
          style={{ width: FIRE_PX[fire], height: FIRE_PX[fire] }}
          className={fire > 0 ? "fill-orange-400 text-orange-600" : "text-amber-400"}
          strokeWidth={2.5}
        />
      </motion.span>
      <span className="flex flex-col items-start leading-none">
        <span aria-hidden className="flex gap-0.5">
          {week.map((d, i) => (
            <span
              key={d.day}
              className={`h-2 w-2 rounded-full ${d.played ? "bg-orange-500" : "bg-amber-900/20"} ${i === week.length - 1 ? "ring-2 ring-white" : ""}`}
            />
          ))}
        </span>
        {streak.enabled && streak.current > 1 && (
          <span aria-hidden className="mt-1 font-display text-[11px] font-extrabold">
            {streak.current} jours
          </span>
        )}
      </span>
    </button>
  );
}
