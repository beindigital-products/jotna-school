/**
 * LE SOLVEUR : ESSAIE TOUS LES PROGRAMMES D'UNE BOÎTE DE CARTES DANS LE VRAI
 * MOTEUR, POUR DIRE LE PLUS COURT, COMBIEN IL EN EXISTE, ET SI UNE CARTE EST
 * VRAIMENT NÉCESSAIRE.
 *
 * Il sert aux tests, pas à l'écran (revue du 13 décembre 2026, P0-2) : une
 * mission dont le « par » n'est pas le minimum, ou qui se réussit sans la
 * notion qu'elle enseigne, ne passe plus.
 *
 * Deux méthodes :
 * - SANS carte qui ouvre un bloc : un parcours en largeur sur les états du
 *   robot (où il est, ce qu'il porte, ce qui a été pris, posé, arrosé). Deux
 *   programmes qui mènent au même état comptent ensemble.
 * - AVEC des boucles ou des conditions : on énumère les suites de cartes, la
 *   carte « fin » seulement quand un bloc est ouvert.
 */

import { isOpener, parse, type CardId } from "./cards";
import { run, startOf, type Cell, type Part, type RunResult, type World } from "./engine";

export interface Solution {
  /** Le nombre de cartes du plus court programme qui réussit, ou `null`. */
  optimum: number | null;
  /** Un plus court programme. */
  example: CardId[] | null;
  /** Combien de programmes de cette longueur réussissent (au moins). */
  count: number;
  /** Le plus court programme qui réussit ET touche l'étoile dorée, s'il existe. */
  withGold: number | null;
}

const cellKey = (cell: Cell) => `${cell.row},${cell.col}`;

/** L'état du robot à la fin d'un programme, pour ne pas explorer deux fois le même. */
function stateKey(world: World, result: RunResult): string {
  const last = result.steps.at(-1);
  const at = last?.at ?? startOf(world);
  const heading = last?.heading ?? world.heading ?? "right";
  const taken: string[] = [];
  let starred = false;
  for (const step of result.steps) {
    if (step.kind === "pick" || step.kind === "drop" || step.kind === "water") taken.push(`${step.kind}${cellKey(step.target!)}`);
  }
  if (result.gotStar) starred = true;
  return [cellKey(at), heading, last?.carrying ?? "-", last?.lightOn ? "L" : "-", taken.join("|"), starred ? "*" : "-", last?.energy ?? world.energy ?? "-"].join(";");
}

const DEAD = new Set(["bump", "no-part", "sleep", "too-long", "miss"]);
/** Ce qu'aucune carte ajoutée ensuite ne peut défaire. */
const DEAD_FOR_GOOD = new Set(["bump", "no-part", "sleep", "miss"]);

function solveFlat(world: World, parts: readonly Part[], palette: readonly CardId[], maxBlocks: number): Solution {
  let frontier = new Map<string, { cards: CardId[]; ways: number }>();
  frontier.set(stateKey(world, run(world, parts, [])), { cards: [], ways: 1 });
  const seen = new Set<string>(frontier.keys());
  let optimum: number | null = null;
  let example: CardId[] | null = null;
  let count = 0;
  let withGold: number | null = null;

  for (let depth = 1; depth <= maxBlocks; depth++) {
    const next = new Map<string, { cards: CardId[]; ways: number }>();
    for (const { cards, ways } of frontier.values()) {
      for (const id of palette) {
        const program = [...cards, id];
        const result = run(world, parts, parse(program));
        if (result.outcome === "success") {
          if (optimum === null) {
            optimum = depth;
            example = program;
          }
          if (optimum === depth) count += ways;
          if (result.gotStar && withGold === null) withGold = depth;
        }
        if (DEAD.has(result.outcome)) continue;
        const key = stateKey(world, result);
        const known = next.get(key);
        if (known) known.ways += ways;
        else if (!seen.has(key)) next.set(key, { cards: program, ways });
      }
    }
    for (const key of next.keys()) seen.add(key);
    frontier = next;
    if (optimum !== null && withGold !== null) break;
    if (frontier.size === 0) break;
  }
  return { optimum, example, count, withGold };
}

function solveTree(world: World, parts: readonly Part[], palette: readonly CardId[], maxBlocks: number, first = false): Solution {
  let optimum: number | null = null;
  let example: CardId[] | null = null;
  let count = 0;
  let withGold: number | null = null;
  const cards = palette.filter((id) => id !== "end");
  const hasEnd = palette.includes("end");

  for (let size = 1; size <= maxBlocks; size++) {
    const program: CardId[] = [];
    const walk = (placed: number, open: number) => {
      if (first && optimum !== null) return;
      if (placed === size && open >= 0) {
        // Les blocs encore ouverts se ferment tout seuls à la fin.
        const result = run(world, parts, parse(program));
        if (result.outcome === "success") {
          if (optimum === null) {
            optimum = size;
            example = [...program];
          }
          if (optimum === size) count += 1;
          if (result.gotStar && withGold === null) withGold = size;
        }
      }
      if (placed < size) {
        for (const id of cards) {
          program.push(id);
          // Un choc, une pièce qui manque ou un robot endormi dans le début du programme
          // reste vrai quoi qu'on ajoute après, tant qu'aucun bloc n'est ouvert (une carte ajoutée
          // dans une boucle change ses tours suivants) : on n'explore pas plus loin.
          const nowOpen = open + (isOpener(id) ? 1 : 0);
          const dead = nowOpen === 0 && DEAD_FOR_GOOD.has(run(world, parts, parse(program)).outcome);
          if (!dead) walk(placed + 1, nowOpen);
          program.pop();
        }
      }
      // Une carte « fin » ne vient jamais seule ni deux fois de suite.
      if (hasEnd && open > 0 && program.at(-1) !== "end" && placed > 0) {
        program.push("end");
        walk(placed, open - 1);
        program.pop();
      }
    };
    walk(0, 0);
    if (first && optimum !== null) break;
    if (optimum !== null && withGold !== null) break;
    if (optimum !== null && size >= optimum + 3) break;
  }
  return { optimum, example, count, withGold };
}

/**
 * `first` : s'arrêter au premier programme le plus court (les tests n'ont besoin que de sa
 * longueur ; `count` et `withGold` sont alors incomplets).
 */
export function solve(world: World, parts: readonly Part[], palette: readonly CardId[], maxBlocks: number, first = false): Solution {
  return palette.some(isOpener) ? solveTree(world, parts, palette, maxBlocks, first) : solveFlat(world, parts, palette.filter((id) => id !== "end"), maxBlocks);
}
