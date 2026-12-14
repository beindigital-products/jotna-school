"use client";

import { useCallback } from "react";
import type { Options } from "canvas-confetti";
import { useGameFeel } from "./use-game-feel";

/**
 * DES CONFETTIS DANS LE BUDGET DU JEU — pour les fêtes de fin (leçon,
 * histoire, mission) qui ne passent pas par `<Reward>`.
 *
 * Toutes les matières lancent leurs confettis au même plafond : 50 au niveau
 * riche, 16 au niveau sobre (téléphone modeste), 0 sous
 * `prefers-reduced-motion` (`game-feel.ts`). Avant, l'anglais en lançait 120
 * ou 140 et la robotique 90, sans regarder le niveau. Le module se charge à
 * la demande, comme dans `<Reward>`.
 */
export function useConfetti(): (options?: Options) => void {
  const { budget } = useGameFeel();
  return useCallback(
    (options: Options = {}) => {
      const particleCount = Math.min(options.particleCount ?? budget.particles, budget.particles);
      if (particleCount <= 0) return;
      void import("canvas-confetti")
        .then((mod) => mod.default({ ...options, particleCount, disableForReducedMotion: true }))
        .catch(() => {});
    },
    [budget.particles],
  );
}
