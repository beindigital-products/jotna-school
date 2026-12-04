/**
 * LES DESSINS SECRETS (niveau 2, leçon 7) : colorier une grille d'après un
 * code. Fonctions pures : l'écran et les tests s'en servent.
 */

/** Une case, `ligne,colonne`. */
export const pixelKey = (row: number, col: number) => `${row},${col}`;

/** Les cases à colorier d'un dessin écrit en `#` et `.`. */
export function pixelTarget(rows: readonly string[]): Set<string> {
  const cells = new Set<string>();
  rows.forEach((line, row) => {
    [...line].forEach((mark, col) => {
      if (mark === "#") cells.add(pixelKey(row, col));
    });
  });
  return cells;
}

/**
 * Le code d'une ligne, en suites : `..##.` donne `[{ on: false, count: 2 },
 * { on: true, count: 2 }, { on: false, count: 1 }]`. C'est ce que l'enfant lit.
 */
export function runsOf(line: string): { on: boolean; count: number }[] {
  const runs: { on: boolean; count: number }[] = [];
  for (const mark of line) {
    const on = mark === "#";
    const last = runs[runs.length - 1];
    if (last && last.on === on) last.count++;
    else runs.push({ on, count: 1 });
  }
  return runs;
}

/** Vrai quand les cases coloriées sont exactement celles du dessin. */
export function pixelDone(painted: ReadonlySet<string>, target: ReadonlySet<string>): boolean {
  if (painted.size !== target.size) return false;
  for (const cell of painted) if (!target.has(cell)) return false;
  return true;
}
