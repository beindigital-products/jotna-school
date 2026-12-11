/**
 * LES MINI-JEUX SANS GRILLE : ranger des images dans l'ordre (la routine du
 * matin), continuer une frise de couleurs et de sons (les motifs). Fonctions
 * pures : l'écran les appelle, les tests aussi.
 */

import { runProgram, startOf, type Block, type Cell, type Dir, type Step } from "./engine";

/** Vrai quand chaque élément posé est à sa place. */
export function isOrdered(placed: readonly string[], correct: readonly string[]): boolean {
  return placed.length === correct.length && placed.every((id, i) => id === correct[i]);
}

/**
 * Le bon ordre qui ressemble le plus à ce que l'enfant a posé. Dans un groupe
 * libre (`swappable`), une image posée sur une case du groupe y reste ; les
 * autres images du groupe remplissent les cases restantes dans l'ordre écrit.
 * Hors des groupes, c'est l'ordre écrit. L'écran compare à ce résultat, pour
 * juger, garder le début juste et montrer l'image qui vient.
 */
export function orderTarget(
  placed: readonly string[],
  correct: readonly string[],
  swappable: readonly (readonly string[])[] = [],
): string[] {
  const target = [...correct];
  for (const group of swappable) {
    const slots = correct.flatMap((id, rank) => (group.includes(id) ? [rank] : []));
    const kept = new Map<number, string>();
    for (const slot of slots) {
      const id = placed[slot];
      if (id !== undefined && group.includes(id) && ![...kept.values()].includes(id)) kept.set(slot, id);
    }
    const rest = correct.filter((id) => group.includes(id) && ![...kept.values()].includes(id));
    for (const slot of slots) target[slot] = kept.get(slot) ?? rest.shift() ?? correct[slot];
  }
  return target;
}

/**
 * Un mélange qui dépend d'une graine (le même à chaque partie, pour qu'un
 * test et l'écran voient la même chose), et qui n'est JAMAIS déjà rangé :
 * l'enfant a toujours quelque chose à faire.
 */
export function shuffled<T>(items: readonly T[], seed: number): T[] {
  const out = [...items];
  let state = (seed * 2654435761 + 1) >>> 0;
  const next = () => {
    state = (state * 1664525 + 1013904223) >>> 0;
    return state / 2 ** 32;
  };
  for (let i = out.length - 1; i > 0; i--) {
    const j = Math.floor(next() * (i + 1));
    [out[i], out[j]] = [out[j], out[i]];
  }
  if (out.length > 1 && out.every((item, i) => item === items[i])) {
    // Déjà rangé : on fait tourner d'un cran.
    out.push(out.shift() as T);
  }
  return out;
}

/** Les perles d'une frise : une couleur, une note. */
export type Bead = "r" | "b" | "y" | "g";

export const BEAD_COLORS: Record<Bead, { name: string; face: string; flank: string }> = {
  r: { name: "rouge", face: "#ef4444", flank: "#991b1b" },
  b: { name: "bleue", face: "#3b82f6", flank: "#1e3a8a" },
  y: { name: "jaune", face: "#facc15", flank: "#a16207" },
  g: { name: "verte", face: "#22c55e", flank: "#166534" },
};

/** Vrai quand les perles posées sont celles qui manquaient, dans l'ordre. */
export function patternAnswerOk(placed: readonly Bead[], answer: readonly Bead[]): boolean {
  return placed.length === answer.length && placed.every((bead, i) => bead === answer[i]);
}

/**
 * OÙ VA-T-IL ARRIVER ? Les pas que Bitou fait en jouant ce programme sur
 * cette grille, et la case où il s'arrête (un choc l'arrête sur place). La
 * grille n'a pas de pile : le moteur joue le programme jusqu'au bout.
 */
export function predictRun(
  rows: readonly string[],
  program: readonly Block[],
  heading?: Dir,
): { steps: readonly Step[]; arrival: Cell } {
  const level = { id: "prediction", rows, maxBlocks: 99, heading, goalCount: -1 };
  const { steps } = runProgram(level, program);
  const last = steps[steps.length - 1];
  return { steps, arrival: last ? last.pos : startOf(level) };
}

/** La grille d'un personnage du duo : les cases fermées, son départ, son but. */
export function duoLevel(
  rows: readonly string[],
  actor: { id: string; start: Cell; goal: Cell; heading: Dir },
  maxBlocks = 99,
) {
  const placed = rows.map((line, row) =>
    [...line]
      .map((mark, col) =>
        row === actor.start.row && col === actor.start.col
          ? "B"
          : row === actor.goal.row && col === actor.goal.col
            ? "P"
            : mark === "S"
              ? "S"
              : ".",
      )
      .join(""),
  );
  return { id: actor.id, rows: placed, maxBlocks, heading: actor.heading };
}

// ---------------------------------------------------------------------------
// Les nouveaux fils : ranger dans des paniers, compter et faire un graphique
// ---------------------------------------------------------------------------

/** Les choses que l'enfant range lui-même : toutes, sauf les exemples déjà posés par la machine. */
export function classifyQueue<T extends { id: string }>(items: readonly T[], examples: readonly string[] = []): T[] {
  return items.filter((item) => !examples.includes(item.id));
}

/** Combien de choses de chaque colonne dans la scène. */
export function tallyCounts(categories: readonly { id: string }[], items: readonly string[]): Record<string, number> {
  const counts: Record<string, number> = {};
  for (const category of categories) counts[category.id] = 0;
  for (const item of items) if (item in counts) counts[item]++;
  return counts;
}

/** Les colonnes dont la hauteur n'est pas encore juste (vide : le graphique est juste). */
export function wrongBars(heights: Readonly<Record<string, number>>, counts: Readonly<Record<string, number>>): string[] {
  return Object.keys(counts).filter((id) => (heights[id] ?? 0) !== counts[id]);
}

/** La colonne la plus haute ou la plus basse, ou `null` quand deux se tiennent (la question n'aurait pas une seule réponse). */
export function extremeColumn(counts: Readonly<Record<string, number>>, which: "most" | "least"): string | null {
  const entries = Object.entries(counts);
  const best = which === "most" ? Math.max(...entries.map(([, n]) => n)) : Math.min(...entries.map(([, n]) => n));
  const at = entries.filter(([, n]) => n === best);
  return at.length === 1 ? at[0][0] : null;
}

/** Le code de César : chaque lettre avance de `shift` dans l'alphabet (Z repart à A). */
export function caesar(text: string, shift: number): string {
  const a = "A".charCodeAt(0);
  return [...text]
    .map((char) => (/[A-Z]/.test(char) ? String.fromCharCode(a + ((((char.charCodeAt(0) - a + shift) % 26) + 26) % 26)) : char))
    .join("");
}
