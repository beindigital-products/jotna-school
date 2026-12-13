/**
 * LA PROGRESSION DU MODULE ROBOTIQUE : SUR L'APPAREIL, PAR ÉLÈVE, ET SUR LE
 * SERVEUR.
 *
 * Revue du 13 décembre 2026 (P1-9) : la clé unique `jotna.robotique.v1`
 * mélangeait les enfants d'une même tablette. La clé porte maintenant
 * l'identifiant de l'élève ; sans identifiant (la page de démonstration), une
 * clé « invité ». Le serveur (`convex/robotics/progress.ts`) garde la même chose :
 * l'écran fusionne les deux en gardant le meilleur de chacun.
 */

export interface RoboticsProgress {
  stars: Record<string, number>;
}

const PREFIX = "jotna.robotique.v2.";

function keyFor(owner: string): string {
  return `${PREFIX}${owner}`;
}

function clean(raw: unknown): Record<string, number> {
  const stars: Record<string, number> = {};
  const source = (raw as Partial<RoboticsProgress> | null)?.stars ?? {};
  for (const [id, value] of Object.entries(source)) {
    if (typeof value === "number" && value >= 0 && value <= 3) stars[id] = value;
  }
  return stars;
}

export function loadProgress(owner = "invite"): RoboticsProgress {
  if (typeof window === "undefined") return { stars: {} };
  try {
    const raw = window.localStorage.getItem(keyFor(owner));
    return { stars: raw ? clean(JSON.parse(raw)) : {} };
  } catch {
    return { stars: {} };
  }
}

export function saveProgress(progress: RoboticsProgress, owner = "invite"): void {
  if (typeof window === "undefined") return;
  try {
    window.localStorage.setItem(keyFor(owner), JSON.stringify(progress));
  } catch {
    // Stockage plein ou refusé : la partie continue, sans mémoire.
  }
}

/** Garde le meilleur nombre d'étoiles. */
export function withStars(progress: RoboticsProgress, id: string, stars: number): RoboticsProgress {
  const best = Math.max(progress.stars[id] ?? 0, stars);
  return { stars: { ...progress.stars, [id]: best } };
}

/** Fusionne l'appareil et le serveur : le meilleur résultat de chaque mission. */
export function mergeProgress(a: RoboticsProgress, b: Readonly<Record<string, number>> | null | undefined): RoboticsProgress {
  const stars = { ...a.stars };
  for (const [id, value] of Object.entries(b ?? {})) stars[id] = Math.max(stars[id] ?? 0, value);
  return { stars };
}
