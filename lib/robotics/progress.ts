/**
 * LA PROGRESSION DU MODULE ROBOTIQUE, GARDÉE SUR L'APPAREIL.
 *
 * Premier chantier : les étoiles vivent dans le stockage local de l'appareil.
 * Les brancher sur Convex et le moteur hors ligne, comme « Code avec Pio »
 * (`hooks/use-student-data.ts`), est l'étape suivante
 * (`docs/module-robotique.md`, §8).
 */

export interface RoboticsProgress {
  stars: Record<string, number>;
}

const KEY = "jotna.robotique.v1";

export function loadProgress(): RoboticsProgress {
  if (typeof window === "undefined") return { stars: {} };
  try {
    const raw = window.localStorage.getItem(KEY);
    if (!raw) return { stars: {} };
    const parsed = JSON.parse(raw) as Partial<RoboticsProgress>;
    const stars: Record<string, number> = {};
    for (const [id, value] of Object.entries(parsed.stars ?? {})) {
      if (typeof value === "number" && value >= 0 && value <= 3) stars[id] = value;
    }
    return { stars };
  } catch {
    return { stars: {} };
  }
}

export function saveProgress(progress: RoboticsProgress): void {
  if (typeof window === "undefined") return;
  try {
    window.localStorage.setItem(KEY, JSON.stringify(progress));
  } catch {
    // Stockage plein ou refusé : la partie continue, sans mémoire.
  }
}

/** Garde le meilleur nombre d'étoiles. */
export function withStars(progress: RoboticsProgress, id: string, stars: number): RoboticsProgress {
  const best = Math.max(progress.stars[id] ?? 0, stars);
  return { stars: { ...progress.stars, [id]: best } };
}
