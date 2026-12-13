"use client";

/**
 * « LE TAM-TAM DE PIO » : un séquenceur de rythme, avec boucles et refrains
 * (Osmo Jam, Blockly Music). LE jeu de création des jeux de logique.
 *
 * Une grille de temps : une ligne par instrument (sabar, djembé, tama,
 * battements de mains), une colonne par temps, en mesures de quatre temps.
 * Les instruments sont dessinés (une couleur et une forme chacun) et n'ont
 * pas de nom écrit : un enfant de CI ne lit pas. Les sons sont fabriqués
 * ici, par la Web Audio API (aucun fichier) ; sans elle, la grille s'allume
 * en silence.
 *
 * - `echo` : l'oreille fait jouer Pio (la grille s'allume), l'enfant refait ;
 * - `song` et `duo` : écrire la chanson avec des cartes (mesure, refrain,
 *   boucle « ×n ») en au plus k cartes, sur une ou deux pistes ;
 * - `compose` : la grille libre, gagnée au premier ▶ avec assez de notes.
 */

import { Check, Ear, Layers, Play, Repeat, Star } from "lucide-react";
import { useEffect, useMemo, useRef, useState } from "react";
import { ActionButton3D } from "@/components/student/game-kit";
import type { PioConsigneKey } from "@/lib/coding/consignes";
import {
  REPEAT_BODY_MAX,
  cardCount,
  emptyRows,
  firstDifference,
  hitsAt,
  judgeSong,
  noteCount,
  rowsLength,
  sameMusic,
  toggle,
  unfoldProgram,
  type Instrument,
  type RhythmBar,
  type RhythmCard,
  type RhythmChallenge,
  type Rows,
} from "@/lib/coding/logic/rhythm";
import { buzz, playSfx } from "../audio";
import { ContinueButton, Frame, useLine, type GameProps } from "../mini-games";
import { CodeDock } from "../stage";

// ---------------------------------------------------------------------------
// Les sons : une membrane (sinus qui descend vite + bruit filtré), un clap
// ---------------------------------------------------------------------------

let sharedContext: AudioContext | null = null;
let sharedNoise: AudioBuffer | null = null;

function audioContext(): AudioContext | null {
  if (typeof window === "undefined") return null;
  const Ctor = window.AudioContext ?? (window as unknown as { webkitAudioContext?: typeof AudioContext }).webkitAudioContext;
  if (!Ctor) return null;
  try {
    sharedContext ??= new Ctor();
    if (sharedContext.state === "suspended") void sharedContext.resume().catch(() => {});
    return sharedContext;
  } catch {
    return null;
  }
}

function noise(context: AudioContext): AudioBuffer {
  if (sharedNoise && sharedNoise.sampleRate === context.sampleRate) return sharedNoise;
  const buffer = context.createBuffer(1, Math.floor(context.sampleRate * 0.4), context.sampleRate);
  const data = buffer.getChannelData(0);
  // Un bruit fixe (pas de hasard) : le même son à chaque frappe.
  let seed = 22222;
  for (let k = 0; k < data.length; k++) {
    seed = (seed * 1103515245 + 12345) & 0x7fffffff;
    data[k] = (seed / 0x7fffffff) * 2 - 1;
  }
  sharedNoise = buffer;
  return buffer;
}

/** Un bruit filtré, court. */
function burst(context: AudioContext, at: number, frequency: number, q: number, gain: number, decay: number) {
  const source = context.createBufferSource();
  source.buffer = noise(context);
  const filter = context.createBiquadFilter();
  filter.type = "bandpass";
  filter.frequency.value = frequency;
  filter.Q.value = q;
  const amp = context.createGain();
  amp.gain.setValueAtTime(gain, at);
  amp.gain.exponentialRampToValueAtTime(0.001, at + decay);
  source.connect(filter).connect(amp).connect(context.destination);
  source.start(at);
  source.stop(at + decay + 0.02);
}

/** Une peau de tambour : un sinus qui descend vite (ou qui monte, pour le tama), enveloppe courte. */
function membrane(context: AudioContext, at: number, pitch: readonly [number, number, number?], decay: number, gain: number) {
  const osc = context.createOscillator();
  osc.type = "sine";
  osc.frequency.setValueAtTime(pitch[0], at);
  if (pitch[2] !== undefined) {
    osc.frequency.exponentialRampToValueAtTime(pitch[1], at + 0.06);
    osc.frequency.exponentialRampToValueAtTime(pitch[2], at + decay);
  } else {
    osc.frequency.exponentialRampToValueAtTime(pitch[1], at + decay * 0.5);
  }
  const amp = context.createGain();
  amp.gain.setValueAtTime(0.0001, at);
  amp.gain.exponentialRampToValueAtTime(gain, at + 0.005);
  amp.gain.exponentialRampToValueAtTime(0.001, at + decay);
  osc.connect(amp).connect(context.destination);
  osc.start(at);
  osc.stop(at + decay + 0.02);
}

/** Frappe un instrument. Ne casse jamais l'écran (pas d'audio : rien). */
function strike(instrument: Instrument) {
  const context = audioContext();
  if (!context) return;
  try {
    const at = context.currentTime + 0.005;
    if (instrument === "sabar") {
      membrane(context, at, [430, 190], 0.18, 0.7);
      burst(context, at, 3200, 1.2, 0.35, 0.06);
    } else if (instrument === "djembe") {
      membrane(context, at, [170, 70], 0.38, 0.9);
      burst(context, at, 1400, 0.9, 0.12, 0.05);
    } else if (instrument === "tama") {
      membrane(context, at, [240, 380, 200], 0.3, 0.7);
      burst(context, at, 2400, 1.5, 0.1, 0.04);
    } else {
      for (const delay of [0, 0.012, 0.024]) burst(context, at + delay, 1150, 0.8, 0.6, 0.012);
      burst(context, at + 0.03, 1150, 0.8, 0.45, 0.16);
    }
  } catch {
    // Un appareil sans audio : la grille s'allume en silence.
  }
}

// ---------------------------------------------------------------------------
// Les instruments dessinés : une couleur et une forme, pas de nom
// ---------------------------------------------------------------------------

const LOOK: Record<Instrument, { label: string; fill: string; on: string; soft: string }> = {
  sabar: { label: "Le sabar", fill: "#f97316", on: "bg-orange-500 border-orange-700", soft: "bg-orange-100" },
  djembe: { label: "Le djembé", fill: "#0ea5e9", on: "bg-sky-500 border-sky-700", soft: "bg-sky-100" },
  tama: { label: "Le tama", fill: "#22c55e", on: "bg-green-500 border-green-700", soft: "bg-green-100" },
  clap: { label: "Les mains", fill: "#ec4899", on: "bg-pink-500 border-pink-700", soft: "bg-pink-100" },
};

function InstrumentIcon({ instrument, className = "size-8" }: { instrument: Instrument; className?: string }) {
  const fill = LOOK[instrument].fill;
  return (
    <svg viewBox="0 0 40 40" className={className} aria-hidden>
      {instrument === "sabar" && (
        <>
          <ellipse cx="20" cy="7" rx="9" ry="3.5" fill="#fde7c7" stroke="#7c2d12" strokeWidth="1.5" />
          <path d="M11 7 L15 36 H25 L29 7" fill={fill} stroke="#7c2d12" strokeWidth="1.5" />
          <path d="M12.5 15 L27.5 15 M13.6 24 L26.4 24" stroke="#7c2d12" strokeWidth="1.2" />
        </>
      )}
      {instrument === "djembe" && (
        <>
          <ellipse cx="20" cy="7" rx="13" ry="4" fill="#fde7c7" stroke="#0c4a6e" strokeWidth="1.5" />
          <path d="M7 7 Q8 20 17 23 L14 36 H26 L23 23 Q32 20 33 7" fill={fill} stroke="#0c4a6e" strokeWidth="1.5" />
          <path d="M10 10 L20 22 L30 10" fill="none" stroke="#0c4a6e" strokeWidth="1" />
        </>
      )}
      {instrument === "tama" && (
        <>
          <path d="M9 5 H31 L22 20 L31 35 H9 L18 20 Z" fill={fill} stroke="#14532d" strokeWidth="1.5" />
          <path d="M9 5 L31 35 M31 5 L9 35" stroke="#14532d" strokeWidth="0.8" />
          <ellipse cx="20" cy="5" rx="11" ry="2.5" fill="#fde7c7" stroke="#14532d" strokeWidth="1.2" />
        </>
      )}
      {instrument === "clap" && (
        <>
          <rect x="7" y="9" width="12" height="22" rx="6" fill={fill} stroke="#831843" strokeWidth="1.5" transform="rotate(-18 13 20)" />
          <rect x="21" y="9" width="12" height="22" rx="6" fill={fill} stroke="#831843" strokeWidth="1.5" transform="rotate(18 27 20)" />
          <path d="M18 4 L20 1 M22 4 L24 2 M15 5 L13 2" stroke="#831843" strokeWidth="1.5" strokeLinecap="round" />
        </>
      )}
    </svg>
  );
}

/** Le cadre d'une carte de mesure : une couleur par mesure, l'étoile pour le refrain. */
const BAR_FRAME = ["border-amber-400 bg-amber-50", "border-sky-400 bg-sky-50", "border-green-500 bg-green-50", "border-fuchsia-400 bg-fuchsia-50"];
const barFrame = (bars: readonly RhythmBar[], name: string) => BAR_FRAME[Math.max(0, bars.findIndex((bar) => bar.name === name)) % BAR_FRAME.length];

/** Une mesure en petit : des pastilles, une ligne par instrument. */
function MiniBar({
  rows,
  instruments,
  from = 0,
  beats = 4,
  cursor = null,
}: {
  rows: Rows;
  instruments: readonly Instrument[];
  from?: number;
  beats?: number;
  cursor?: number | null;
}) {
  return (
    <span className="grid gap-[2px]" style={{ gridTemplateColumns: `repeat(${beats}, 7px)` }} aria-hidden>
      {instruments.map((instrument, line) =>
        Array.from({ length: beats }, (_, k) => {
          const on = rows[line]?.[from + k] === "x";
          return (
            <span
              key={`${line}-${k}`}
              className={`size-[7px] rounded-full ${on ? "" : cursor === k ? "bg-amber-300" : "bg-amber-900/15"}`}
              style={on ? { backgroundColor: LOOK[instrument].fill } : undefined}
            />
          );
        }),
      )}
    </span>
  );
}

/** Une chanson en petit : ses mesures à la suite. */
function Strip({
  rows,
  instruments,
  beats,
  cursor,
  glow = [],
  wrong = null,
  label,
  data,
}: {
  rows: Rows;
  instruments: readonly Instrument[];
  beats: number;
  cursor: number | null;
  glow?: readonly number[];
  wrong?: number | null;
  label: string;
  data: string;
}) {
  const count = Math.ceil(rowsLength(rows) / beats);
  return (
    <div role="group" aria-label={label} data-strip={data} data-length={rowsLength(rows)} className="flex min-h-[40px] flex-1 flex-wrap items-center gap-1">
      {Array.from({ length: count }, (_, bar) => {
        const here = cursor !== null && Math.floor(cursor / beats) === bar;
        return (
          <span
            key={bar}
            data-bar-index={bar}
            data-state={wrong === bar ? "wrong" : glow.includes(bar) ? "glow" : undefined}
            className={`rounded-lg border-2 p-1 ${
              wrong === bar
                ? "border-orange-400 bg-orange-50"
                : glow.includes(bar)
                  ? "border-amber-400 bg-amber-100 shadow-[0_0_0_3px_rgba(251,191,36,0.4)]"
                  : here
                    ? "border-amber-500 bg-white"
                    : "border-white/80 bg-white/80"
            }`}
          >
            <MiniBar rows={rows} instruments={instruments} from={bar * beats} beats={beats} cursor={here ? (cursor ?? 0) % beats : null} />
          </span>
        );
      })}
    </div>
  );
}

/** Le bouton rond d'écoute (Pio, ou sa propre musique). */
function ListenButton({ onPress, label, kind, active }: { onPress: () => void; label: string; kind: "ear" | "play"; active: boolean }) {
  return (
    <button
      type="button"
      onClick={onPress}
      aria-label={label}
      data-listen={kind}
      className={`gk-focus flex size-12 shrink-0 items-center justify-center rounded-full border-[3px] border-white shadow-[0_3px_0_#b8862f] ${
        active ? "bg-amber-300" : kind === "ear" ? "bg-gradient-to-b from-violet-400 to-violet-600 text-white" : "bg-gradient-to-b from-sky-400 to-sky-600 text-white"
      }`}
    >
      {kind === "ear" ? <Ear className="size-6" strokeWidth={2.5} aria-hidden /> : <Play className="size-6" strokeWidth={3} aria-hidden />}
    </button>
  );
}

// ---------------------------------------------------------------------------
// Le jeu
// ---------------------------------------------------------------------------

type Playing = "pio" | "mine" | null;

export function RhythmGame({
  challenge,
  stage,
  index,
  total,
  title = "Code avec Pio",
  label = "Leçon",
  onDone,
  onExit,
  beatMs,
}: GameProps<RhythmChallenge>) {
  const beat = beatMs ?? 380;
  const { instruments, beats, mode } = challenge;
  const target = useMemo(() => challenge.target ?? [], [challenge.target]);
  const bars = useMemo(() => challenge.bars ?? [], [challenge.bars]);
  const tracks = mode === "duo" ? 2 : 1;
  const length = mode === "compose" ? (challenge.length ?? 8) : rowsLength(target);

  const { line, say, status, replay } = useLine(challenge.consigne);
  const [won, setWon] = useState(false);
  const [missed, setMissed] = useState(false);
  const [hints, setHints] = useState(0);
  const [celebration, setCelebration] = useState<number | null>(null);
  const attempts = useRef(0);

  const [grid, setGrid] = useState<string[]>(() => emptyRows(instruments.length, length));
  const [program, setProgram] = useState<RhythmCard[][]>(() => Array.from({ length: tracks }, () => []));
  const [open, setOpen] = useState<{ track: number; index: number } | null>(null);
  const [activeTrack, setActiveTrack] = useState(0);
  const [wrongBeat, setWrongBeat] = useState<number | null>(null);
  const [glowBeat, setGlowBeat] = useState<number | null>(null);
  const [glowBars, setGlowBars] = useState<readonly number[]>([]);

  // La lecture : qui joue, et quel temps.
  const [playing, setPlaying] = useState<Playing>(null);
  const [cursor, setCursor] = useState<number | null>(null);
  const playTimers = useRef<ReturnType<typeof setTimeout>[]>([]);
  const stopPlay = () => {
    playTimers.current.forEach(clearTimeout);
    playTimers.current = [];
    setPlaying(null);
    setCursor(null);
  };
  useEffect(() => () => playTimers.current.forEach(clearTimeout), []);

  /** Joue `rows` `times` fois ; la grille suit le temps. */
  const play = (rows: Rows, who: Playing, times: number, end?: () => void) => {
    stopPlay();
    const size = rowsLength(rows);
    if (size === 0) {
      end?.();
      return;
    }
    setPlaying(who);
    for (let k = 0; k < size * times; k++) {
      playTimers.current.push(
        setTimeout(() => {
          const at = k % size;
          setCursor(at);
          for (const line of hitsAt(rows, at)) strike(instruments[line]);
        }, k * beat),
      );
    }
    playTimers.current.push(
      setTimeout(() => {
        setPlaying(null);
        setCursor(null);
        end?.();
      }, size * times * beat),
    );
  };

  const music = useMemo(() => unfoldProgram(program, bars, instruments.length), [program, bars, instruments.length]);
  const cards = cardCount(program);

  const win = (key: PioConsigneKey) => {
    setWon(true);
    setMissed(false);
    setWrongBeat(null);
    setGlowBars([]);
    setGlowBeat(null);
    playSfx("reussite");
    buzz([12, 40, 12]);
    setCelebration((count) => (count ?? 0) + 1);
    say(key, { then: ["bouton.vert"] });
  };

  const miss = (key: PioConsigneKey) => {
    attempts.current++;
    setMissed(true);
    buzz(40);
    say(key);
  };

  // ---- la grille (écho, composition) -------------------------------------------

  const tapCell = (line: number, at: number) => {
    if (won || playing === "pio") return;
    buzz(6);
    if (grid[line][at] !== "x") strike(instruments[line]);
    setGrid(toggle(grid, line, at));
    setWrongBeat(null);
    setMissed(false);
  };

  const listenPio = () => {
    if (won) return;
    say("rhythm.listen");
    play(target, "pio", challenge.plays ?? 2, () => say("rhythm.yourturn"));
  };

  const listenMine = () => {
    if (won) return;
    if (mode === "compose") {
      if (noteCount(grid) < (challenge.minNotes ?? 4)) {
        say("rhythm.compose.more");
        play(grid, "mine", 1);
        return;
      }
      play(grid, "mine", 2, () => win("rhythm.compose.right"));
      return;
    }
    play(mode === "echo" ? grid : music, "mine", 1);
  };

  const checkEcho = () => {
    stopPlay();
    if (sameMusic(grid, target)) {
      win("rhythm.echo.right");
      return;
    }
    setWrongBeat(firstDifference(grid, target));
    miss("rhythm.echo.miss");
  };

  // ---- les cartes (chanson, duo) -----------------------------------------------

  const addBar = (bar: RhythmBar) => {
    if (won) return;
    buzz(8);
    playSfx("carte");
    setWrongBeat(null);
    setMissed(false);
    for (const line of hitsAt(bar.rows, 0)) strike(instruments[line]);
    const next = program.map((track) => [...track]);
    if (open && open.track === bar.track) {
      const card = next[open.track][open.index];
      if (card?.kind === "repeat") {
        const body = [...card.body, bar.name];
        next[open.track][open.index] = { ...card, body };
        setProgram(next);
        if (body.length >= REPEAT_BODY_MAX) setOpen(null);
        return;
      }
    }
    next[bar.track].push({ kind: "bar", bar: bar.name });
    setProgram(next);
    setOpen(null);
  };

  const addRepeat = (times: number) => {
    if (won) return;
    buzz(8);
    playSfx("carte");
    setWrongBeat(null);
    setMissed(false);
    const next = program.map((track) => [...track]);
    next[activeTrack].push({ kind: "repeat", times, body: [] });
    setProgram(next);
    setOpen({ track: activeTrack, index: next[activeTrack].length - 1 });
    say("rhythm.loop.open");
  };

  const removeCard = (track: number, rank: number) => {
    if (won) return;
    buzz(8);
    setWrongBeat(null);
    setProgram(program.map((cardsOf, t) => (t === track ? cardsOf.filter((_, k) => k !== rank) : cardsOf)));
    if (open && open.track === track) {
      if (open.index === rank) setOpen(null);
      else if (open.index > rank) setOpen({ track, index: open.index - 1 });
    }
  };

  const removeInner = (track: number, rank: number, inner: number) => {
    if (won) return;
    buzz(8);
    setWrongBeat(null);
    setProgram(
      program.map((cardsOf, t) =>
        t === track
          ? cardsOf.map((card, k) => (k === rank && card.kind === "repeat" ? { ...card, body: card.body.filter((_, b) => b !== inner) } : card))
          : cardsOf,
      ),
    );
  };

  const toggleOpen = (track: number, rank: number) => {
    if (won) return;
    buzz(6);
    if (open && open.track === track && open.index === rank) setOpen(null);
    else {
      setOpen({ track, index: rank });
      setActiveTrack(track);
    }
  };

  const pickTrack = (track: number) => {
    if (won || tracks < 2 || track === activeTrack) return;
    buzz(6);
    setActiveTrack(track);
    setOpen(null);
    say("rhythm.track");
  };

  const checkSong = () => {
    stopPlay();
    if (cards === 0) {
      say("rhythm.song.empty");
      return;
    }
    const { verdict, at } = judgeSong(challenge, program);
    if (verdict === "won") {
      win(mode === "duo" ? "rhythm.duo.right" : "rhythm.song.right");
      return;
    }
    if (verdict === "long") {
      miss("rhythm.song.long");
      return;
    }
    setWrongBeat(at);
    miss("rhythm.song.music");
  };

  // ---- l'aide ---------------------------------------------------------------

  const hint = () => {
    if (won) return;
    const level = Math.min(hints + 1, 3);
    setHints((count) => count + 1);
    if (mode === "compose") {
      say("rhythm.help.compose");
      return;
    }
    if (mode === "echo") {
      const at = Math.max(0, firstDifference(grid, target));
      if (level === 1) say("rhythm.help.echo");
      else if (level === 2) {
        setGlowBeat(at);
        say("rhythm.help.echo.look");
      } else {
        setGlowBeat(at);
        setGrid(grid.map((row, line) => row.slice(0, at) + (target[line]?.[at] ?? ".") + row.slice(at + 1)));
        say("rhythm.help.echo.first");
      }
      return;
    }
    if (level === 1) {
      say(mode === "duo" ? "rhythm.help.duo" : "rhythm.help.song");
      return;
    }
    if (level === 2) {
      // Les mesures de la chanson pareilles à la première brillent ensemble.
      const count = Math.ceil(length / beats);
      const slice = (bar: number) => target.map((row) => row.slice(bar * beats, (bar + 1) * beats));
      setGlowBars(Array.from({ length: count }, (_, bar) => bar).filter((bar) => sameMusic(slice(bar), slice(0))));
      say("rhythm.help.song.look");
      return;
    }
    const solution = challenge.solution;
    if (!solution) return;
    const track = Math.max(
      0,
      solution.findIndex((cardsOf, t) => cardsOf.length > 0 && JSON.stringify(program[t]?.[0]) !== JSON.stringify(cardsOf[0])),
    );
    const first = solution[track]?.[0];
    if (first) {
      setProgram(program.map((cardsOf, t) => (t === track ? [first] : cardsOf)));
      setOpen(null);
    }
    say("rhythm.help.song.first");
  };

  // ---- le dessin ------------------------------------------------------------

  const shownGrid = playing === "pio" ? target : grid;
  const barsInGrid = Math.ceil(length / beats);

  const gridBoard = (
    <div role="group" aria-label="La grille du rythme" className="flex flex-col gap-2" data-playing={playing ?? undefined}>
      {Array.from({ length: barsInGrid }, (_, bar) => (
        <div
          key={bar}
          className="flex flex-col gap-1 rounded-2xl border-[3px] border-white bg-gradient-to-b from-[#fff8e6] to-[#ffeabf] p-1.5 shadow-[0_3px_0_#b8862f]"
        >
          {instruments.map((instrument, line) => (
            <div key={instrument} className="flex items-center gap-1">
              <button
                type="button"
                onClick={() => strike(instrument)}
                aria-label={LOOK[instrument].label}
                data-instrument={instrument}
                className={`gk-focus flex size-11 shrink-0 items-center justify-center rounded-xl ${LOOK[instrument].soft}`}
              >
                <InstrumentIcon instrument={instrument} />
              </button>
              {Array.from({ length: beats }, (_, k) => {
                const at = bar * beats + k;
                const on = shownGrid[line]?.[at] === "x";
                const here = cursor === at;
                const wrong = wrongBeat === at;
                const lit = glowBeat === at;
                return (
                  <button
                    key={k}
                    type="button"
                    disabled={won || playing === "pio"}
                    onClick={() => tapCell(line, at)}
                    aria-label={`${LOOK[instrument].label}, temps ${at + 1}`}
                    aria-pressed={on}
                    data-cell={`${line}:${at}`}
                    data-on={on ? "1" : "0"}
                    className={`gk-focus flex h-11 min-w-0 flex-1 items-center justify-center rounded-xl border-2 transition ${
                      on ? `${LOOK[instrument].on} shadow-[0_3px_0_rgba(0,0,0,0.25)]` : "border-amber-900/15 bg-white/80"
                    } ${here ? "scale-105 ring-4 ring-amber-300" : ""} ${wrong ? "ring-4 ring-orange-400" : ""} ${lit ? "ring-4 ring-sky-400" : ""} disabled:cursor-default`}
                  >
                    {on && <span className="size-3 rounded-full bg-white/80" />}
                  </button>
                );
              })}
            </div>
          ))}
        </div>
      ))}
    </div>
  );

  const palette = (
    <div role="group" aria-label="Les cartes" className="flex flex-wrap justify-center gap-1.5">
      {bars.map((bar) => (
        <button
          key={bar.name}
          type="button"
          disabled={won}
          onClick={() => addBar(bar)}
          aria-label={bar.refrain ? `Carte refrain ${bar.name}` : `Carte mesure ${bar.name}`}
          data-card={bar.name}
          className={`gk-focus relative flex min-h-[52px] min-w-[56px] items-center justify-center rounded-xl border-[3px] p-1.5 shadow-[0_3px_0_#b8862f] ${barFrame(bars, bar.name)}`}
        >
          <MiniBar rows={bar.rows} instruments={instruments} beats={beats} />
          {bar.refrain && <Star className="absolute -right-1.5 -top-1.5 size-5 fill-amber-400 text-amber-600" aria-hidden />}
        </button>
      ))}
      {(challenge.repeats ?? []).map((times) => (
        <button
          key={times}
          type="button"
          disabled={won}
          onClick={() => addRepeat(times)}
          aria-label={`Boucle répète ${times} fois`}
          data-repeat={times}
          className="gk-focus flex min-h-[52px] min-w-[56px] items-center justify-center gap-0.5 rounded-xl border-[3px] border-white bg-gradient-to-b from-violet-400 to-violet-600 px-2 font-display text-lg font-extrabold text-white shadow-[0_3px_0_#5b21b6]"
        >
          <Repeat className="size-4" strokeWidth={3} aria-hidden />×{times}
        </button>
      ))}
    </div>
  );

  const programBoard = (
    <div className="flex flex-col gap-1.5">
      {program.map((cardsOf, track) => (
        <div
          key={track}
          role="group"
          aria-label={tracks > 1 ? `Le programme de la piste ${track + 1}` : "Ton programme"}
          data-track={track}
          data-active={activeTrack === track ? "1" : "0"}
          className={`flex min-h-[64px] flex-wrap items-center gap-1 rounded-2xl border-[3px] p-1.5 ${
            tracks > 1 && activeTrack === track ? "border-violet-400 bg-violet-50/90" : "border-white bg-white/70"
          }`}
        >
          {tracks > 1 && (
            <button
              type="button"
              onClick={() => pickTrack(track)}
              aria-label={`Choisir la piste ${track + 1}`}
              className="gk-focus flex min-h-11 w-9 shrink-0 flex-col items-center justify-center rounded-lg bg-white/80"
            >
              {instruments
                .filter((_, line) => bars.some((bar) => bar.track === track && bar.rows[line]?.includes("x")))
                .map((instrument) => (
                  <InstrumentIcon key={instrument} instrument={instrument} className="size-5" />
                ))}
            </button>
          )}
          {cardsOf.length === 0 && <span className="h-11 w-14 rounded-xl border-2 border-dashed border-amber-400/70" aria-hidden />}
          {cardsOf.map((card, rank) =>
            card.kind === "bar" ? (
              <button
                key={rank}
                type="button"
                onClick={() => removeCard(track, rank)}
                aria-label={`Retirer la mesure ${card.bar}`}
                data-program={`${track}:${rank}`}
                className={`gk-focus relative flex min-h-[44px] items-center rounded-xl border-[3px] p-1 ${barFrame(bars, card.bar)}`}
              >
                <MiniBar rows={bars.find((bar) => bar.name === card.bar)?.rows ?? []} instruments={instruments} beats={beats} />
                {bars.find((bar) => bar.name === card.bar)?.refrain && (
                  <Star className="absolute -right-1.5 -top-1.5 size-4 fill-amber-400 text-amber-600" aria-hidden />
                )}
              </button>
            ) : (
              <span
                key={rank}
                data-program={`${track}:${rank}`}
                data-open={open?.track === track && open.index === rank ? "1" : "0"}
                className={`flex items-center gap-1 rounded-xl border-[3px] p-1 ${
                  open?.track === track && open.index === rank ? "border-dashed border-violet-500 bg-violet-100" : "border-violet-400 bg-violet-50"
                }`}
              >
                <button
                  type="button"
                  onClick={() => removeCard(track, rank)}
                  aria-label={`Retirer la boucle ${card.times} fois`}
                  className="gk-focus flex min-h-[44px] items-center gap-0.5 rounded-lg bg-violet-500 px-1.5 font-display font-extrabold text-white"
                >
                  <Repeat className="size-3.5" strokeWidth={3} aria-hidden />×{card.times}
                </button>
                {card.body.map((name, inner) => (
                  <button
                    key={inner}
                    type="button"
                    onClick={() => removeInner(track, rank, inner)}
                    aria-label={`Retirer la mesure ${name} de la boucle`}
                    className={`gk-focus flex min-h-[44px] items-center rounded-lg border-2 p-1 ${barFrame(bars, name)}`}
                  >
                    <MiniBar rows={bars.find((bar) => bar.name === name)?.rows ?? []} instruments={instruments} beats={beats} />
                  </button>
                ))}
                {open?.track === track && open.index === rank ? (
                  <button
                    type="button"
                    onClick={() => toggleOpen(track, rank)}
                    aria-label="Fermer la boucle"
                    className="gk-focus flex size-11 items-center justify-center rounded-full border-[3px] border-white bg-green-500 text-white shadow-[0_2px_0_#15803d]"
                  >
                    <Check className="size-5" strokeWidth={3} aria-hidden />
                  </button>
                ) : (
                  card.body.length < REPEAT_BODY_MAX && (
                    <button
                      type="button"
                      onClick={() => toggleOpen(track, rank)}
                      aria-label="Ouvrir la boucle"
                      className="gk-focus flex size-11 items-center justify-center rounded-full border-2 border-dashed border-violet-400 font-display text-xl font-extrabold text-violet-600"
                    >
                      +
                    </button>
                  )
                )}
              </span>
            ),
          )}
        </div>
      ))}
    </div>
  );

  const songWrongBar = wrongBeat !== null ? Math.floor(wrongBeat / beats) : null;

  return (
    <Frame
      id={challenge.id}
      kind="rhythm"
      title={title}
      label={label}
      index={index}
      total={total}
      line={line.shown}
      status={status}
      replay={replay}
      pio={won ? "cheer" : missed ? "encourage" : "ask"}
      stage={stage}
      mood={won ? "joie" : playing ? "danse" : missed ? "curieux" : "idle"}
      won={won}
      celebration={celebration}
      onExit={onExit}
      onHint={hint}
    >
      <div className="flex flex-col gap-2.5" data-mode={mode}>
        {(mode === "echo" || mode === "compose") && (
          <>
            <div className="flex items-center justify-center gap-3">
              {mode === "echo" && <ListenButton kind="ear" label="Écouter Pio" onPress={listenPio} active={playing === "pio"} />}
              {mode === "echo" && <ListenButton kind="play" label="Écouter ma musique" onPress={listenMine} active={playing === "mine"} />}
            </div>
            {gridBoard}
          </>
        )}

        {(mode === "song" || mode === "duo") && (
          <>
            <div className="flex items-center gap-2 rounded-2xl bg-[#5b3516]/30 p-1.5">
              <ListenButton kind="ear" label="Écouter la chanson" onPress={() => play(target, "pio", 1)} active={playing === "pio"} />
              <Strip
                rows={target}
                instruments={instruments}
                beats={beats}
                cursor={playing === "pio" ? cursor : null}
                glow={glowBars}
                wrong={songWrongBar}
                label="La chanson à écrire"
                data="target"
              />
            </div>
            {programBoard}
            <div className="flex items-center gap-2 rounded-2xl bg-white/50 p-1.5">
              <ListenButton kind="play" label="Écouter mon programme" onPress={listenMine} active={playing === "mine"} />
              <Strip
                rows={music}
                instruments={instruments}
                beats={beats}
                cursor={playing === "mine" ? cursor : null}
                wrong={songWrongBar}
                label="Ce que joue ton programme"
                data="mine"
              />
              <span
                className={`shrink-0 font-display text-lg font-extrabold ${cards > (challenge.maxCards ?? Infinity) ? "text-orange-600" : "text-amber-950"}`}
                data-cards={cards}
              >
                <Layers className="mr-0.5 inline size-4" strokeWidth={3} aria-hidden />
                {cards}/{challenge.maxCards}
              </span>
            </div>
            {palette}
          </>
        )}
      </div>

      {!won && mode === "echo" && (
        <CodeDock>
          <ActionButton3D tone="green" shine={noteCount(grid) > 0} onClick={checkEcho} icon={<Check className="h-6 w-6" strokeWidth={3} aria-hidden />}>
            Vérifier
          </ActionButton3D>
        </CodeDock>
      )}
      {!won && (mode === "song" || mode === "duo") && (
        <CodeDock>
          <ActionButton3D tone="green" shine={cards > 0} onClick={checkSong} icon={<Check className="h-6 w-6" strokeWidth={3} aria-hidden />}>
            Vérifier
          </ActionButton3D>
        </CodeDock>
      )}
      {!won && mode === "compose" && (
        <CodeDock>
          <ActionButton3D tone="green" shine={noteCount(grid) >= (challenge.minNotes ?? 4)} onClick={listenMine} icon={<Play className="h-6 w-6" strokeWidth={3} aria-hidden />}>
            Écouter
          </ActionButton3D>
        </CodeDock>
      )}
      {won && <ContinueButton onPress={() => onDone({ attempts: attempts.current, hints })} />}
    </Frame>
  );
}
