/**
 * « Le tam-tam de Pio » : un séquenceur de rythme, avec boucles et refrains
 * (Osmo Jam, Blockly Music).
 *
 * Une grille de temps : une ligne par instrument (sabar, djembé, tama,
 * battements de mains), une colonne par temps. Une ligne s'écrit comme une
 * chaîne : `x` frappe, `.` se tait (« x.x. »).
 *
 * Quatre façons de jouer :
 * - `echo` (CI-CP) : Pio joue un motif, l'enfant le refait sur la grille ;
 * - `song` (CE1-CE2) : écrire une chanson avec des cartes (une mesure, une
 *   boucle « répète ×n », le refrain), en au plus `maxCards` cartes ;
 * - `duo` (CM) : deux pistes qui démarrent ensemble, chacune son programme ;
 * - `compose` : la grille libre ; pas de bonne réponse, on gagne en écoutant
 *   sa musique (au moins `minNotes` notes).
 */

import type { PioConsigneKey } from "../consignes";
import { seeded } from "../generator";

export type Instrument = "sabar" | "djembe" | "tama" | "clap";
export const INSTRUMENTS: readonly Instrument[] = ["sabar", "djembe", "tama", "clap"];

/** Une grille : une chaîne par instrument, `x` pour une frappe, `.` pour un silence. */
export type Rows = readonly string[];

export type RhythmMode = "echo" | "song" | "duo" | "compose";

/** Une mesure à poser en carte : son nom (« A »), sa piste, ses lignes (une par instrument). */
export interface RhythmBar {
  name: string;
  /** La piste où elle se pose (0 ou 1 ; une seule piste hors `duo`). */
  track: number;
  /** Le refrain : une carte marquée d'une étoile. */
  refrain?: boolean;
  rows: Rows;
}

/** Une carte du programme : une mesure, ou une boucle qui répète 1 à 3 mesures. */
export type RhythmCard = { kind: "bar"; bar: string } | { kind: "repeat"; times: number; body: readonly string[] };

/** Le programme : une liste de cartes par piste. */
export type RhythmProgram = readonly (readonly RhythmCard[])[];

/** Au plus trois mesures dans une boucle. */
export const REPEAT_BODY_MAX = 3;

export interface RhythmChallenge {
  kind: "rhythm";
  id: string;
  consigne: PioConsigneKey;
  mode: RhythmMode;
  /** Les instruments, une ligne chacun (2 à 4). */
  instruments: readonly Instrument[];
  /** Le nombre de temps d'une mesure (4). */
  beats: number;
  /** `echo`, `song`, `duo` : la musique à refaire, toutes mesures à la suite. */
  target?: Rows;
  /** `echo` : combien de fois Pio joue le motif (2). */
  plays?: number;
  /** `song`, `duo` : les mesures en cartes. */
  bars?: readonly RhythmBar[];
  /** `song`, `duo` : les boucles disponibles (×2, ×3, ×4). */
  repeats?: readonly number[];
  /** `song`, `duo` : le plus de cartes permis (le plus court programme). */
  maxCards?: number;
  /** `song`, `duo` : un programme qui gagne (pour l'aide). */
  solution?: RhythmProgram;
  /** `compose` : le nombre de temps de la grille libre (8 ou 16). */
  length?: number;
  /** `compose` : le nombre de notes avant que ▶ gagne. */
  minNotes?: number;
}

// ---------------------------------------------------------------------------
// Les grilles
// ---------------------------------------------------------------------------

export const emptyRows = (instruments: number, beats: number): string[] => Array.from({ length: instruments }, () => ".".repeat(beats));

export const rowsLength = (rows: Rows): number => Math.max(0, ...rows.map((row) => row.length));

export const isOn = (rows: Rows, instrument: number, beat: number): boolean => rows[instrument]?.[beat] === "x";

export function toggle(rows: Rows, instrument: number, beat: number): string[] {
  return rows.map((row, rank) => (rank === instrument ? row.slice(0, beat) + (row[beat] === "x" ? "." : "x") + row.slice(beat + 1) : row));
}

export const noteCount = (rows: Rows): number => rows.reduce((sum, row) => sum + [...row].filter((mark) => mark === "x").length, 0);

/** Les instruments qui frappent à ce temps. */
export const hitsAt = (rows: Rows, beat: number): number[] => rows.flatMap((row, instrument) => (row[beat] === "x" ? [instrument] : []));

/** Le premier temps où deux musiques diffèrent (la plus courte se tait ensuite), ou -1. */
export function firstDifference(a: Rows, b: Rows): number {
  const length = Math.max(rowsLength(a), rowsLength(b));
  const lines = Math.max(a.length, b.length);
  for (let beat = 0; beat < length; beat++) {
    for (let line = 0; line < lines; line++) {
      if ((a[line]?.[beat] === "x") !== (b[line]?.[beat] === "x")) return beat;
    }
  }
  return -1;
}

export const sameMusic = (a: Rows, b: Rows): boolean => rowsLength(a) === rowsLength(b) && firstDifference(a, b) < 0;

/** Superpose deux musiques (deux pistes qui démarrent ensemble). */
export function mergeRows(a: Rows, b: Rows): string[] {
  const length = Math.max(rowsLength(a), rowsLength(b));
  const lines = Math.max(a.length, b.length);
  return Array.from({ length: lines }, (_, line) =>
    Array.from({ length }, (_, beat) => (a[line]?.[beat] === "x" || b[line]?.[beat] === "x" ? "x" : ".")).join(""),
  );
}

// ---------------------------------------------------------------------------
// Les programmes : déplier, compter, vérifier
// ---------------------------------------------------------------------------

/** La suite des mesures jouées par une piste (« A A B A A B »). */
export function barSequence(cards: readonly RhythmCard[]): string[] {
  return cards.flatMap((card) => (card.kind === "bar" ? [card.bar] : Array.from({ length: card.times }, () => card.body).flat()));
}

/** Déplie une piste en grille de temps. */
export function unfoldTrack(cards: readonly RhythmCard[], bars: readonly RhythmBar[], instruments: number): string[] {
  const byName = new Map(bars.map((bar) => [bar.name, bar]));
  const rows = emptyRows(instruments, 0);
  for (const name of barSequence(cards)) {
    const bar = byName.get(name);
    if (!bar) continue;
    for (let line = 0; line < instruments; line++) rows[line] += bar.rows[line] ?? ".".repeat(rowsLength(bar.rows));
  }
  return rows;
}

/** Déplie tout le programme : les pistes jouent ensemble. */
export function unfoldProgram(program: RhythmProgram, bars: readonly RhythmBar[], instruments: number): string[] {
  return program.reduce<string[]>((music, track) => mergeRows(music, unfoldTrack(track, bars, instruments)), emptyRows(instruments, 0));
}

/** Le nombre de cartes : une par mesure, une par boucle, plus les mesures dans la boucle. */
export const cardCount = (program: RhythmProgram): number =>
  program.reduce((sum, track) => sum + track.reduce((count, card) => count + (card.kind === "bar" ? 1 : 1 + card.body.length), 0), 0);

export type SongVerdict = "won" | "music" | "long";

/**
 * `won` : la bonne musique en au plus `maxCards` cartes ; `long` : la bonne
 * musique, mais trop de cartes ; `music` : la musique ne colle pas encore.
 */
export function judgeSong(challenge: RhythmChallenge, program: RhythmProgram): { verdict: SongVerdict; at: number } {
  const music = unfoldProgram(program, challenge.bars ?? [], challenge.instruments.length);
  const target = challenge.target ?? [];
  if (!sameMusic(music, target)) {
    const at = firstDifference(music, target);
    return { verdict: "music", at: at < 0 ? Math.min(rowsLength(music), rowsLength(target)) : at };
  }
  return { verdict: cardCount(program) <= (challenge.maxCards ?? Infinity) ? "won" : "long", at: -1 };
}

/**
 * Le plus court programme d'une piste pour une suite de mesures, avec les
 * boucles permises (programmation dynamique sur la position).
 */
export function shortestTrack(sequence: readonly string[], repeats: readonly number[]): RhythmCard[] {
  const best: (RhythmCard[] | null)[] = new Array(sequence.length + 1).fill(null);
  best[sequence.length] = [];
  for (let at = sequence.length - 1; at >= 0; at--) {
    let choice: RhythmCard[] = [{ kind: "bar", bar: sequence[at] }, ...best[at + 1]!];
    const size = (cards: readonly RhythmCard[]) => cardCount([cards]);
    for (let body = 1; body <= REPEAT_BODY_MAX; body++) {
      for (const times of repeats) {
        const end = at + body * times;
        if (end > sequence.length) continue;
        const unit = sequence.slice(at, at + body);
        let fits = true;
        for (let k = at; k < end && fits; k++) fits = sequence[k] === unit[(k - at) % body];
        if (!fits) continue;
        const option: RhythmCard[] = [{ kind: "repeat", times, body: unit }, ...best[end]!];
        if (size(option) < size(choice)) choice = option;
      }
    }
    best[at] = choice;
  }
  return best[0]!;
}

// ---------------------------------------------------------------------------
// Le générateur
// ---------------------------------------------------------------------------

type Rng = ReturnType<typeof seeded>;

/** Une mesure de `beats` temps : au moins deux frappes, chaque ligne de `lines` frappe, une frappe au plus par temps. */
function randomBar(rng: Rng, instruments: number, lines: readonly number[], beats: number): string[] {
  for (;;) {
    const rows = emptyRows(instruments, beats);
    for (let beat = 0; beat < beats; beat++) {
      if (beat === 0 || rng.next() < 0.7) {
        const line = rng.pick(lines);
        rows[line] = rows[line].slice(0, beat) + "x" + rows[line].slice(beat + 1);
      }
    }
    const used = lines.filter((line) => rows[line].includes("x"));
    if (noteCount(rows) >= 2 && used.length === lines.length) return rows;
  }
}

const concatRows = (parts: readonly Rows[]): string[] =>
  parts.reduce<string[]>((all, part) => all.map((row, line) => row + part[line]), emptyRows(parts[0]?.length ?? 0, 0));

/** Les chansons où la boucle paie : au moins une carte de moins que sans boucle. */
const SONG_SHAPES: readonly (readonly string[])[] = [
  ["A", "A", "A", "A"],
  ["A", "B", "A", "B"],
  ["A", "A", "A", "B"],
  ["A", "A", "B", "A", "A", "B"],
  ["A", "B", "A", "B", "A", "B"],
  ["A", "B", "B", "A", "B", "B"],
];

const DUO_SHAPES: readonly (readonly (readonly string[])[])[] = [
  [
    ["A", "A", "A", "A"],
    ["C", "D", "C", "D"],
  ],
  [
    ["A", "B", "A", "B"],
    ["C", "C", "C", "C"],
  ],
  [
    ["A", "A", "B", "B"],
    ["C", "D", "C", "D"],
  ],
];

/**
 * Un défi déterministe.
 * - palier 0 : écho, 2 instruments, 4 temps, un motif en « ab ab » ;
 * - palier 1 : écho, 3 instruments, 8 temps : une mesure jouée deux fois ;
 * - palier 2 : chanson avec boucles et refrain, en au plus k cartes ;
 * - palier 3 : duo, deux pistes qui démarrent ensemble.
 */
export function generateRhythm(seed: string, tier: number): RhythmChallenge {
  const rng = seeded(`rhythm:${seed}:${tier}`);
  const base = { kind: "rhythm" as const, id: `rhythm-${seed}-${tier}`, beats: 4 };
  if (tier <= 0) {
    const instruments = rng.pick<Instrument[]>([
      ["sabar", "clap"],
      ["djembe", "clap"],
      ["sabar", "djembe"],
    ]);
    // Deux temps qui se répètent : « a b a b ».
    for (;;) {
      const cell = randomBar(rng, 2, [0, 1], 2);
      if (noteCount(cell) < 2) continue;
      const target = cell.map((row) => row + row);
      return { ...base, consigne: "rhythm.echo", mode: "echo", instruments, target, plays: 2 };
    }
  }
  if (tier === 1) {
    const instruments: Instrument[] = ["sabar", "djembe", "clap"];
    const bar = randomBar(rng, 3, [0, 1, 2], 4);
    return { ...base, consigne: "rhythm.echo.long", mode: "echo", instruments, target: bar.map((row) => row + row), plays: 2 };
  }
  if (tier === 2) {
    const instruments: Instrument[] = ["sabar", "djembe", "clap"];
    const shape = rng.pick(SONG_SHAPES);
    const a = randomBar(rng, 3, [0, 1, 2], 4);
    let b = randomBar(rng, 3, [0, 1, 2], 4);
    while (sameMusic(a, b)) b = randomBar(rng, 3, [0, 1, 2], 4);
    const bars: RhythmBar[] = [
      { name: "A", track: 0, rows: a },
      { name: "B", track: 0, refrain: true, rows: b },
    ].filter((bar) => shape.includes(bar.name));
    const repeats = [2, 3, 4];
    const solution = [shortestTrack(shape, repeats)];
    const target = concatRows(shape.map((name) => bars.find((bar) => bar.name === name)!.rows));
    return { ...base, consigne: "rhythm.song", mode: "song", instruments, target, bars, repeats, maxCards: cardCount(solution), solution };
  }
  const instruments: Instrument[] = ["sabar", "djembe", "clap"];
  const shape = rng.pick(DUO_SHAPES);
  const names = [...new Set(shape.flat())];
  const bars: RhythmBar[] = [];
  for (const name of names) {
    const track = shape[0].includes(name) ? 0 : 1;
    const lines = track === 0 ? [0, 1] : [2];
    let rows = randomBar(rng, 3, lines, 4);
    while (bars.some((bar) => sameMusic(bar.rows, rows))) rows = randomBar(rng, 3, lines, 4);
    bars.push({ name, track, rows, refrain: name === "B" || name === "D" });
  }
  const repeats = [2, 3, 4];
  const solution = shape.map((sequence) => shortestTrack(sequence, repeats));
  const tracks = shape.map((sequence) => concatRows(sequence.map((name) => bars.find((bar) => bar.name === name)!.rows)));
  const target = mergeRows(tracks[0], tracks[1]);
  return { ...base, consigne: "rhythm.duo", mode: "duo", instruments, target, bars, repeats, maxCards: cardCount(solution), solution };
}
