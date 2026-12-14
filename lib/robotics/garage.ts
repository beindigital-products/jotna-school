/**
 * LE GARAGE ET LA PANNE DU JOUR (`docs/module-robotique.md`, §5).
 *
 * LE GARAGE. Chaque robot dont l'enfant a réussi le premier défi y reste. Il
 * le peint et lui colle des autocollants gagnés en jouant (jamais achetés) :
 * un par défi réussi, et quelques-uns pour les pannes réparées. Tout se déduit
 * des étoiles, sauf les goûts de l'enfant (couleur, autocollants posés) et le
 * nombre de pannes réparées, gardés sur l'appareil.
 *
 * LA PANNE DU JOUR. Chaque jour, un robot du garage tombe en panne : une carte
 * d'un programme qu'il connaît est changée, et l'enfant la répare (une mission
 * « réparer » de deux minutes). Le choix est fixé par la date : le même jour, la
 * même panne, sur tous les appareils. Pas de série à perdre : on compte les
 * pannes réparées, jamais les jours manqués.
 *
 * Ce fichier est pur, sauf le stockage sur l'appareil en bas.
 */

import { CARDS, flatten, parse, type CardId } from "./cards";
import { isRules, run } from "./engine";
import { COMMON_LINES } from "./voice";
import { CHANTIERS, pathOfChantier, roundsOf, type ChantierId, type Mission, type RobotModel } from "./missions";

export interface GarageRobot {
  chantier: ChantierId;
  model: RobotModel;
  name: string;
}

/** Les six robots, dans l'ordre des niveaux. */
export const GARAGE_ROBOTS: readonly GarageRobot[] = [
  { chantier: "ci", model: "rover", name: "Le rover du jardin" },
  { chantier: "cp", model: "chariot", name: "Le chariot du marché" },
  { chantier: "ce1", model: "pirogue", name: "La pirogue de Joal" },
  { chantier: "ce2", model: "arroseur", name: "L'arroseur des Niayes" },
  { chantier: "cm1", model: "pompier", name: "Le robot pompier" },
  { chantier: "cm2", model: "trieur", name: "Le trieur" },
];

/** Le premier défi d'un chantier fait entrer son robot au garage. */
export function garageRobots(stars: Readonly<Record<string, number>>): GarageRobot[] {
  return GARAGE_ROBOTS.filter((robot) => (stars[`${robot.chantier}-1-7`] ?? 0) > 0);
}

/** Les peintures du garage : les couleurs de l'appli. */
export const PAINTS = ["#f59e0b", "#e53935", "#2e9b5f", "#1e88e5", "#8e24aa", "#f06292", "#6d4c41", "#455a64"] as const;

export interface Sticker {
  id: string;
  emoji: string;
  label: string;
}

const DEFI_EMOJI: Record<ChantierId, readonly [string, string, string]> = {
  ci: ["🥭", "🧺", "🌱"],
  cp: ["🛒", "🛑", "🔦"],
  ce1: ["🛶", "🔔", "💡"],
  ce2: ["🌿", "☀️", "🏆"],
  cm1: ["🚒", "⚙️", "🧯"],
  cm2: ["〰️", "🔧", "♻️"],
};

/** Les pannes réparées qui donnent un autocollant. */
const REPAIR_STICKERS: readonly { count: number; sticker: Sticker }[] = [
  { count: 1, sticker: { id: "panne-1", emoji: "🔩", label: "Première réparation" } },
  { count: 5, sticker: { id: "panne-5", emoji: "🛠️", label: "Cinq pannes réparées" } },
  { count: 15, sticker: { id: "panne-15", emoji: "🏅", label: "Mécanicien de Bitou" } },
];

/** Tous les autocollants qu'on peut gagner : un par défi, puis ceux des pannes. */
export function allStickers(): Sticker[] {
  const defis: Sticker[] = [];
  for (const robot of GARAGE_ROBOTS) {
    for (const etape of [1, 2, 3] as const) {
      const mission = pathOfChantier(robot.chantier).find((m) => m.etape === etape && m.defi);
      if (mission) defis.push({ id: mission.id, emoji: DEFI_EMOJI[robot.chantier][etape - 1], label: mission.title });
    }
  }
  return [...defis, ...REPAIR_STICKERS.map((r) => r.sticker)];
}

/** Les autocollants gagnés : les défis réussis et les pannes réparées. */
export function earnedStickers(stars: Readonly<Record<string, number>>, repaired: number): Sticker[] {
  const repairIds = new Set(REPAIR_STICKERS.filter((r) => repaired >= r.count).map((r) => r.sticker.id));
  return allStickers().filter((s) => (stars[s.id] ?? 0) > 0 || repairIds.has(s.id));
}

/** Un robot porte au plus trois autocollants. */
export const MAX_STICKERS = 3;

// ── La panne du jour ────────────────────────────────────────────────────────

/** La date du jour de l'appareil, « 2026-12-14 ». */
export function dayKey(date: Date): string {
  const pad = (n: number) => String(n).padStart(2, "0");
  return `${date.getFullYear()}-${pad(date.getMonth() + 1)}-${pad(date.getDate())}`;
}

/** Un nombre fixe tiré d'un texte (FNV-1a) : le même jour donne la même panne. */
function hash(text: string): number {
  let h = 0x811c9dc5;
  for (let i = 0; i < text.length; i++) {
    h ^= text.charCodeAt(i);
    h = Math.imul(h, 0x01000193);
  }
  return h >>> 0;
}

export const PANNE_ID = "panne";

// Les mots de Pio pour la panne : des phrases communes, enregistrées une fois (`voice.ts`).
const PANNE_CONSIGNE = COMMON_LINES["panne.consigne"];
const PANNE_BRAVO = COMMON_LINES["panne.bravo"];

/** Deux cartes de même forme : un geste contre un geste, une boucle contre une boucle. */
function sameShape(a: CardId, b: CardId): boolean {
  const x = CARDS[a].action;
  const y = CARDS[b].action;
  if ("block" in x && "block" in y) return true;
  if ("open" in x && "open" in y) {
    // Ni « mon bloc » ni « quand » : ils changent la forme du programme entier.
    const plain = (kind: string) => kind !== "define" && kind !== "when";
    return x.open.kind === y.open.kind || (plain(x.open.kind) && plain(y.open.kind));
  }
  return false;
}

export interface Panne {
  robot: GarageRobot;
  /** La mission d'où vient le programme cassé. */
  source: Mission;
  /** La mission « réparer » à jouer. */
  mission: Mission;
}

/**
 * La panne du jour : un robot du garage, un programme qu'il connaît (une
 * mission de programme réussie, sinon la première), une carte changée qui le
 * fait échouer. `null` quand le garage est vide.
 */
export function panneDuJour(stars: Readonly<Record<string, number>>, day: string): Panne | null {
  const robots = garageRobots(stars);
  if (robots.length === 0) return null;
  const seed = hash(day);
  for (let r = 0; r < robots.length; r++) {
    const robot = robots[(seed + r) % robots.length];
    const programs = pathOfChantier(robot.chantier).filter(
      (m) => (m.kind === "program" || m.kind === "debug") && m.palette.length > 1 && !isRules(m.solution),
    );
    const known = programs.filter((m) => (stars[m.id] ?? 0) > 0);
    const pool = known.length > 0 ? known : programs.slice(0, 1);
    for (let s = 0; s < pool.length; s++) {
      const source = pool[(hash(`${day}:${robot.chantier}`) + s) % pool.length];
      const panne = breakMission(source, robot, hash(`${day}:${source.id}`));
      if (panne) return panne;
    }
  }
  return null;
}

/** Casse le programme d'une mission en changeant une carte ; `null` si aucun changement ne le fait échouer. */
export function breakMission(source: Mission, robot: GarageRobot, seed: number): Panne | null {
  const rounds = roundsOf(source);
  const round = rounds[seed % rounds.length];
  const cards = flatten(round.solution);
  const candidates: CardId[][] = [];
  cards.forEach((card, i) => {
    for (const other of source.palette) {
      if (other === card || !sameShape(card, other)) continue;
      const broken = [...cards];
      broken[i] = other;
      try {
        const program = parse(broken);
        if (run(round.world, source.solutionParts, program).outcome !== "success") candidates.push(broken);
      } catch {
        // Une carte qui ne s'assemble pas : on ne la propose pas.
      }
    }
  });
  if (candidates.length === 0) return null;
  const broken = candidates[seed % candidates.length];
  const mission: Mission = {
    ...source,
    id: PANNE_ID,
    kind: "debug",
    title: `Panne du jour : ${robot.name}`,
    consigne: PANNE_CONSIGNE,
    bravo: PANNE_BRAVO,
    world: round.world,
    more: undefined,
    start: parse(broken),
    solution: round.solution,
    par: round.par,
    maxBlocks: round.maxBlocks ?? source.maxBlocks,
    // Le robot sort du garage tout monté : pas d'établi.
    robot: { model: robot.model, fixed: source.solutionParts },
    defi: false,
    optional: false,
    needs: undefined,
    activity: undefined,
    keepProgram: undefined,
  };
  return { robot, source, mission };
}

/** Le titre court d'un chantier, pour dire d'où vient la panne. */
export function panneOrigin(panne: Panne): string {
  return `${CHANTIERS[panne.robot.chantier].title} · ${panne.source.title}`;
}

// ── Sur l'appareil ──────────────────────────────────────────────────────────

export interface GarageState {
  /** La couleur de chaque robot. */
  paint: Partial<Record<ChantierId, string>>;
  /** Les autocollants posés sur chaque robot (au plus trois). */
  stickers: Partial<Record<ChantierId, string[]>>;
  /** Le nombre de pannes réparées, et le dernier jour réparé. */
  repaired: number;
  lastRepair: string | null;
}

const EMPTY: GarageState = { paint: {}, stickers: {}, repaired: 0, lastRepair: null };
const PREFIX = "jotna.robotique.garage.v1.";
const CHANTIER_IDS = new Set<string>(GARAGE_ROBOTS.map((r) => r.chantier));

/** Garde seulement ce qui a la bonne forme (le stockage peut avoir été modifié). */
export function cleanGarage(raw: unknown): GarageState {
  const source = (raw ?? {}) as Partial<GarageState>;
  const paint: GarageState["paint"] = {};
  for (const [chantier, color] of Object.entries(source.paint ?? {})) {
    if (CHANTIER_IDS.has(chantier) && (PAINTS as readonly string[]).includes(color as string)) paint[chantier as ChantierId] = color as string;
  }
  const stickers: GarageState["stickers"] = {};
  for (const [chantier, ids] of Object.entries(source.stickers ?? {})) {
    if (CHANTIER_IDS.has(chantier) && Array.isArray(ids)) {
      stickers[chantier as ChantierId] = ids.filter((id): id is string => typeof id === "string").slice(0, MAX_STICKERS);
    }
  }
  const repaired = typeof source.repaired === "number" && Number.isInteger(source.repaired) && source.repaired >= 0 ? source.repaired : 0;
  const lastRepair = typeof source.lastRepair === "string" ? source.lastRepair : null;
  return { paint, stickers, repaired, lastRepair };
}

/** Une panne réparée compte une fois par jour. */
export function withRepair(state: GarageState, day: string): GarageState {
  if (state.lastRepair === day) return state;
  return { ...state, repaired: state.repaired + 1, lastRepair: day };
}

/** Pose ou retire un autocollant ; au-delà de trois, le plus ancien s'en va. */
export function toggleSticker(state: GarageState, chantier: ChantierId, id: string): GarageState {
  const current = state.stickers[chantier] ?? [];
  const next = current.includes(id) ? current.filter((s) => s !== id) : [...current, id].slice(-MAX_STICKERS);
  return { ...state, stickers: { ...state.stickers, [chantier]: next } };
}

export function loadGarage(owner = "invite"): GarageState {
  if (typeof window === "undefined") return EMPTY;
  try {
    const raw = window.localStorage.getItem(`${PREFIX}${owner}`);
    return raw ? cleanGarage(JSON.parse(raw)) : EMPTY;
  } catch {
    return EMPTY;
  }
}

export function saveGarage(state: GarageState, owner = "invite"): void {
  if (typeof window === "undefined") return;
  try {
    window.localStorage.setItem(`${PREFIX}${owner}`, JSON.stringify(state));
  } catch {
    // Stockage plein ou refusé : le garage reste tel quel pour cette fois.
  }
}
