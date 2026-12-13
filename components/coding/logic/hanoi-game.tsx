"use client";

/**
 * « LES TOURS DE MAME » : trois piquets, une tour de calebasses à déplacer,
 * une à la fois, jamais une grande sur une petite.
 *
 * - « play » : toucher un piquet prend la calebasse du dessus (elle se
 *   soulève), toucher un autre piquet la pose. Le compteur de coups est
 *   affiché, avec le minimum (2^n − 1) : trois étoiles au minimum.
 * - « recipe » (CM2) : la recette de Mame, en trois cartes. L'enfant choisit
 *   le piquet des deux cases vides ; une carte « déplace les petites »
 *   s'ouvre sur sa propre recette ; puis la recette se déplie et joue.
 *
 * La logique vit dans `lib/coding/logic/hanoi.ts`.
 */

import { ArrowDown, ArrowRight, Footprints, Play, RotateCcw, Search, Star, X } from "lucide-react";
import { useCallback, useEffect, useMemo, useRef, useState } from "react";
import { ActionButton3D } from "@/components/student/game-kit";
import type { PioConsigneKey } from "@/lib/coding/consignes";
import {
  PEGS,
  applyMove,
  checkRecipe,
  isGoal,
  legalMove,
  minMoves,
  nextBestMove,
  recipeAnswer,
  recipeLines,
  startPegs,
  unfoldRecipe,
  type HanoiChallenge,
  type HanoiMove,
  type Peg,
  type Pegs,
  type RecipeChoice,
  type RecipeVerdict,
} from "@/lib/coding/logic/hanoi";
import { buzz, playSfx } from "../audio";
import { ContinueButton, Frame, useLine, type GameProps } from "../mini-games";
import { CodeDock } from "../stage";

// ---------------------------------------------------------------------------
// Les piquets et les calebasses
// ---------------------------------------------------------------------------

const PEG_TONE: Record<Peg, { base: string; dot: string; name: string }> = {
  0: { base: "#f59e0b", dot: "bg-amber-500", name: "gauche" },
  1: { base: "#22a35a", dot: "bg-emerald-500", name: "milieu" },
  2: { base: "#3b82f6", dot: "bg-sky-500", name: "droite" },
};

const PEG_LABEL: Record<Peg, string> = {
  0: "Le piquet de gauche",
  1: "Le piquet du milieu",
  2: "Le piquet de droite",
};

const PEG_VOICE: Record<Peg, PioConsigneKey> = {
  0: "hanoi.r.piquet.gauche",
  1: "hanoi.r.piquet.milieu",
  2: "hanoi.r.piquet.droite",
};

/** Les teintes des calebasses, de la plus petite à la plus grande. */
const GOURD: readonly { body: string; band: string }[] = [
  { body: "#f6c453", band: "#b7791f" },
  { body: "#e9a23b", band: "#8a4b12" },
  { body: "#d9822b", band: "#6b3410" },
  { body: "#c2692a", band: "#f3d9a4" },
  { body: "#a8532a", band: "#f6c453" },
];

const GOURD_H = 22;

/** Une calebasse vue de face : un corps arrondi, une bande peinte, une petite tige. */
function Gourd({ size, n, className = "", lifted = false }: { size: number; n: number; className?: string; lifted?: boolean }) {
  const width = 30 + ((size - 1) * 58) / Math.max(1, n - 1);
  const tone = GOURD[(size - 1) % GOURD.length];
  return (
    <span
      data-gourd={size}
      data-lifted={lifted || undefined}
      className={`relative block ${className}`}
      style={{ width: `${width}%`, maxWidth: 30 + size * 15, minWidth: 26, height: GOURD_H }}
    >
      <svg viewBox="0 0 100 40" preserveAspectRatio="none" className="absolute inset-0 size-full drop-shadow-[0_2px_0_rgba(80,40,0,0.35)]" aria-hidden>
        <ellipse cx="50" cy="22" rx="49" ry="17" fill={tone.body} stroke="#5b2e0a" strokeWidth="2.5" />
        <path d="M6 22 Q50 34 94 22" fill="none" stroke={tone.band} strokeWidth="5" />
        <ellipse cx="34" cy="15" rx="14" ry="4" fill="#fff" opacity="0.35" />
        <rect x="46" y="1" width="8" height="7" rx="2" fill="#6b3410" />
      </svg>
    </span>
  );
}

function PegIcon({ peg, className = "" }: { peg: Peg; className?: string }) {
  return (
    <span aria-hidden className={`flex items-end justify-center gap-[3px] ${className}`}>
      {PEGS.map((p) => (
        <span
          key={p}
          className={`block w-[5px] rounded-full ${p === peg ? PEG_TONE[p].dot : "bg-stone-300"}`}
          style={{ height: p === peg ? 20 : 12 }}
        />
      ))}
    </span>
  );
}

/** Les trois piquets, touchables (ou non, pendant une animation). */
function Board({
  pegs,
  n,
  lifted,
  target,
  glow,
  arrow,
  landed,
  shake,
  disabled,
  onPeg,
}: {
  pegs: Pegs;
  n: number;
  lifted: Peg | null;
  target: Peg;
  glow: readonly Peg[];
  arrow: HanoiMove | null;
  landed: { peg: Peg; nonce: number } | null;
  shake: { peg: Peg; nonce: number } | null;
  disabled: boolean;
  onPeg?: (peg: Peg) => void;
}) {
  const height = (n + 2) * GOURD_H + 34;
  return (
    <div
      className="relative w-full overflow-hidden rounded-2xl border-[3px] border-white shadow-[0_3px_0_#b8862f]"
      style={{ background: "linear-gradient(180deg,#ffe8b8 0%,#fff6dc 60%,#e9c38a 100%)" }}
    >
      <span aria-hidden className="absolute left-2 top-1 text-2xl">
        👵🏿
      </span>
      <span aria-hidden className="absolute right-2 top-1 text-xl opacity-80">
        🌳
      </span>
      <div className="relative grid grid-cols-3" style={{ height }}>
        {PEGS.map((peg) => {
          const stack = pegs[peg];
          const isLifted = lifted === peg;
          const glowing = glow.includes(peg);
          return (
            <button
              key={peg}
              type="button"
              disabled={disabled}
              onClick={() => onPeg?.(peg)}
              aria-label={`${PEG_LABEL[peg]}${peg === target ? ", l'arrivée" : ""}, ${stack.length} calebasse${stack.length > 1 ? "s" : ""}`}
              data-peg={peg}
              data-stack={stack.join(",")}
              data-glow={glowing || undefined}
              className={`gk-focus relative flex flex-col items-center justify-end rounded-xl pb-3 ${glowing ? "bg-amber-200/60 ring-4 ring-amber-400" : ""}`}
            >
              {/* Le piquet de bois et sa natte colorée */}
              <span aria-hidden className="absolute bottom-3 w-2.5 rounded-t-full bg-gradient-to-b from-amber-700 to-amber-900" style={{ height: (n + 0.6) * GOURD_H }} />
              <span aria-hidden className="absolute bottom-1 h-2.5 w-[86%] rounded-full" style={{ background: PEG_TONE[peg].base }} />
              {peg === target && (
                <Star aria-hidden className="absolute right-1.5 top-1.5 h-5 w-5 fill-amber-300 text-amber-500" strokeWidth={2} />
              )}
              <span
                key={shake?.peg === peg ? `shake-${shake.nonce}` : "still"}
                className={`relative flex w-full flex-col-reverse items-center ${shake?.peg === peg ? "gk-motion animate-[gk-shake-soft_0.45s_ease-in-out]" : ""}`}
              >
                {stack.map((size, i) => {
                  const top = i === stack.length - 1;
                  const up = top && isLifted;
                  const bounce = top && landed?.peg === peg;
                  return (
                    <span
                      key={`${size}-${bounce ? landed?.nonce : 0}`}
                      className={`flex w-full justify-center transition-transform duration-200 ${up ? "-translate-y-8" : ""} ${
                        bounce ? "gk-motion animate-[hanoi-land_0.35s_ease-out]" : ""
                      }`}
                    >
                      <Gourd size={size} n={n} lifted={up} className={up ? "gk-motion animate-[gk-bob_0.9s_ease-in-out_infinite]" : ""} />
                    </span>
                  );
                })}
              </span>
            </button>
          );
        })}
        {arrow && (
          <span
            aria-hidden
            data-arrow={`${arrow.from}-${arrow.to}`}
            className="pointer-events-none absolute top-6 flex items-center justify-center"
            style={{
              left: `${(Math.min(arrow.from, arrow.to) + 0.5) * 33.33}%`,
              width: `${Math.abs(arrow.to - arrow.from) * 33.33}%`,
            }}
          >
            <span className="h-1.5 flex-1 rounded-full bg-rose-500" />
            <ArrowRight className={`-ml-2 h-7 w-7 text-rose-500 ${arrow.to < arrow.from ? "order-first -mr-2 ml-0 rotate-180" : ""}`} strokeWidth={3.5} />
          </span>
        )}
      </div>
      <style>{`@keyframes hanoi-land{0%{transform:translateY(-10px)}60%{transform:translateY(1px) scaleY(0.94)}100%{transform:translateY(0)}}`}</style>
    </div>
  );
}

// ---------------------------------------------------------------------------
// Jouer à la main
// ---------------------------------------------------------------------------

function PlayHanoi({ challenge, stage, index, total, title = "Code avec Pio", label = "Leçon", onDone, onExit }: GameProps<HanoiChallenge>) {
  const { n, from, to } = challenge;
  const min = minMoves(n);
  const { line, say, hush, status, replay } = useLine(challenge.consigne);
  const [pegs, setPegs] = useState<number[][]>(() => startPegs(n, from));
  const [lifted, setLifted] = useState<Peg | null>(null);
  const [moves, setMoves] = useState(0);
  // Les coups joués, que le serveur rejoue (`convex/coding/rules.ts`).
  const played = useRef<HanoiMove[]>([]);
  const [won, setWon] = useState(false);
  const [hints, setHints] = useState(0);
  const [celebration, setCelebration] = useState<number | null>(null);
  const [landed, setLanded] = useState<{ peg: Peg; nonce: number } | null>(null);
  const [shake, setShake] = useState<{ peg: Peg; nonce: number } | null>(null);
  const [missed, setMissed] = useState(false);
  const attempts = useRef(0);
  const firstPick = useRef(true);

  const best = useMemo(() => (hints >= 2 && !won ? nextBestMove(pegs, n, to) : null), [hints, n, pegs, to, won]);

  const touch = (peg: Peg) => {
    if (won) return;
    if (lifted === null) {
      if (pegs[peg].length === 0) {
        buzz(20);
        say("hanoi.vide");
        return;
      }
      playSfx("ramasse");
      buzz(8);
      setLifted(peg);
      setMissed(false);
      if (firstPick.current) {
        firstPick.current = false;
        say("hanoi.prise");
      } else hush();
      return;
    }
    if (lifted === peg) {
      setLifted(null);
      say("hanoi.repose");
      return;
    }
    const move = { from: lifted, to: peg };
    if (!legalMove(pegs, move)) {
      attempts.current++;
      buzz(40);
      setShake((s) => ({ peg, nonce: (s?.nonce ?? 0) + 1 }));
      setLifted(null);
      setMissed(true);
      say("hanoi.interdit");
      return;
    }
    const next = applyMove(pegs, move);
    played.current = [...played.current, move];
    playSfx("carte");
    buzz(10);
    setPegs(next);
    setLifted(null);
    setLanded((l) => ({ peg, nonce: (l?.nonce ?? 0) + 1 }));
    const count = moves + 1;
    setMoves(count);
    if (isGoal(next, n, to)) {
      setWon(true);
      playSfx("reussite");
      setCelebration((c) => (c ?? 0) + 1);
      say(challenge.bravo, { then: count <= min ? ["hanoi.min", "bouton.vert"] : [`hanoi.plus.${n}` as PioConsigneKey, "bouton.vert"] });
    } else hush();
  };

  const restart = () => {
    setPegs(startPegs(n, from));
    played.current = [];
    setLifted(null);
    setMoves(0);
    setWon(false);
    setMissed(false);
    say("hanoi.recommence");
  };

  const hint = () => {
    if (won) return;
    const level = hints + 1;
    setHints(level);
    say(level === 1 ? "hanoi.aide1" : level === 2 ? "hanoi.aide2" : "hanoi.aide3");
  };

  const glow: Peg[] = won ? [] : best ? [best.from, best.to] : hints >= 1 ? [to] : [];

  return (
    <Frame
      id={challenge.id}
      kind="hanoi"
      title={title}
      label={label}
      index={index}
      total={total}
      line={line.shown}
      status={status}
      replay={replay}
      pio={won ? "cheer" : missed ? "encourage" : "ask"}
      stage={stage}
      mood={won ? "joie" : missed ? "curieux" : "idle"}
      won={won}
      celebration={celebration}
      onExit={onExit}
      onHint={hint}
    >
      <div className="flex flex-col gap-2" data-hanoi="play" data-moves={moves}>
        <div className="flex items-center justify-center gap-3 font-display text-lg font-extrabold text-amber-950">
          <span aria-label={`Coups joués : ${moves}`} data-count={moves} className="flex items-center gap-1 rounded-full border-2 border-white bg-white/80 px-3 py-0.5 shadow-[0_2px_0_#b8862f]">
            <Footprints className="h-5 w-5 text-amber-700" strokeWidth={2.5} aria-hidden />
            {moves}
          </span>
          <span aria-label={`Le plus court : ${min} coups`} className="flex items-center gap-1 rounded-full border-2 border-white bg-amber-100 px-3 py-0.5 shadow-[0_2px_0_#b8862f]">
            <Star className="h-5 w-5 fill-amber-300 text-amber-500" strokeWidth={2} aria-hidden />
            {min}
          </span>
          <button
            type="button"
            onClick={restart}
            disabled={won}
            aria-label="Recommencer"
            className="gk-focus flex size-11 items-center justify-center rounded-full border-[3px] border-white bg-gradient-to-b from-orange-300 to-orange-500 text-white shadow-[0_3px_0_#b8862f] disabled:opacity-50"
          >
            <RotateCcw className="h-5 w-5" strokeWidth={3} aria-hidden />
          </button>
        </div>
        <Board
          pegs={pegs}
          n={n}
          lifted={lifted}
          target={to}
          glow={glow}
          arrow={hints >= 3 ? best : null}
          landed={landed}
          shake={shake}
          disabled={won}
          onPeg={touch}
        />
      </div>
      {won && (
        <>
          {moves > min && (
            <CodeDock>
              <ActionButton3D tone="orange" size="md" onClick={restart} icon={<RotateCcw className="h-5 w-5" strokeWidth={3} aria-hidden />}>
                Réessayer
              </ActionButton3D>
            </CodeDock>
          )}
          <ContinueButton onPress={() => onDone({ attempts: attempts.current, hints, blocks: moves, par: min, proof: played.current })} />
        </>
      )}
    </Frame>
  );
}

// ---------------------------------------------------------------------------
// La recette (CM2)
// ---------------------------------------------------------------------------

const VERDICT_LINE: Record<Exclude<RecipeVerdict, "ok">, PioConsigneKey> = {
  missing: "hanoi.r.manque",
  firstStays: "hanoi.r.reste",
  firstOnTarget: "hanoi.r.cible",
  lastWrong: "hanoi.r.fin",
};

/** Une petite pile de calebasses (l'image d'une carte de recette). */
function MiniTower({ count, big }: { count: number; big: boolean }) {
  const shown = Math.min(count, 4);
  return (
    <span aria-hidden className="flex w-12 shrink-0 flex-col-reverse items-center">
      {big ? (
        <span className="block h-3.5 w-11 rounded-full border-2 border-[#5b2e0a] bg-[#a8532a]" />
      ) : (
        Array.from({ length: shown }, (_, i) => (
          <span key={i} className="block h-2.5 rounded-full border border-[#5b2e0a] bg-[#e9a23b]" style={{ width: 34 - i * 6 }} />
        ))
      )}
      <span className="mt-0.5 font-display text-xs font-extrabold text-amber-950">{big ? "1" : count}</span>
    </span>
  );
}

/** Une ligne de la recette : quoi, d'où, vers où (fixé, ou une case à choisir). */
function RecipeCard({
  count,
  big,
  from,
  to,
  slot,
  glow,
  wrong,
  running,
  onSay,
  onPick,
  onZoom,
  disabled,
  name,
}: {
  count: number;
  big: boolean;
  from: Peg | null;
  to: Peg | null;
  /** Une case à choisir : les trois piquets sont proposés. */
  slot: boolean;
  glow: boolean;
  wrong: boolean;
  running: boolean;
  onSay: () => void;
  onPick?: (peg: Peg) => void;
  onZoom?: () => void;
  disabled: boolean;
  name: string;
}) {
  return (
    <div
      data-recipe-card={name}
      data-running={running || undefined}
      className={`flex items-center gap-1.5 rounded-2xl border-[3px] bg-gradient-to-b from-white to-[#fff1cc] p-1.5 shadow-[0_3px_0_#b8862f] transition-transform ${
        running ? "scale-[1.03] border-emerald-400 ring-4 ring-emerald-300" : wrong ? "border-orange-400" : glow ? "border-amber-400 ring-4 ring-amber-300" : "border-white"
      }`}
    >
      <button type="button" onClick={onSay} aria-label={big ? "La grande calebasse" : `Les ${count} petites calebasses`} className="gk-focus flex min-h-11 items-center rounded-xl">
        <MiniTower count={count} big={big} />
      </button>
      <span className="flex size-11 shrink-0 items-center justify-center rounded-xl bg-white/80" aria-label={from === null ? "Départ pas encore choisi" : `Depuis ${PEG_LABEL[from].toLowerCase()}`}>
        {from === null ? <span className="font-display text-xl font-extrabold text-stone-400">?</span> : <PegIcon peg={from} />}
      </span>
      <ArrowRight className="h-5 w-5 shrink-0 text-amber-800" strokeWidth={3} aria-hidden />
      {slot ? (
        <span role="group" aria-label="Choisis le piquet d'arrivée de cette carte" className="flex gap-1">
          {PEGS.map((peg) => (
            <button
              key={peg}
              type="button"
              disabled={disabled}
              onClick={() => onPick?.(peg)}
              aria-label={PEG_LABEL[peg]}
              aria-pressed={to === peg}
              data-pick={peg}
              className={`gk-focus flex size-11 items-center justify-center rounded-xl border-2 transition-transform ${
                to === peg ? "-translate-y-0.5 border-amber-500 bg-amber-100 ring-2 ring-amber-400" : "border-dashed border-amber-700/40 bg-white/70"
              }`}
            >
              <PegIcon peg={peg} />
            </button>
          ))}
        </span>
      ) : (
        <span className="flex size-11 shrink-0 items-center justify-center rounded-xl bg-white/80" aria-label={to === null ? "" : `Vers ${PEG_LABEL[to].toLowerCase()}`}>
          {to !== null && <PegIcon peg={to} />}
        </span>
      )}
      {onZoom && (
        <button
          type="button"
          onClick={onZoom}
          disabled={disabled}
          aria-label="Ouvrir la recette de cette carte"
          data-zoom={name}
          className="gk-focus ml-auto flex size-11 shrink-0 items-center justify-center rounded-full border-2 border-white bg-gradient-to-b from-violet-400 to-violet-600 text-white shadow-[0_2px_0_#5b21b6] disabled:opacity-40"
        >
          <Search className="h-5 w-5" strokeWidth={3} aria-hidden />
        </button>
      )}
    </div>
  );
}

/** Le zoom : la recette d'une carte, déjà remplie, qui peut s'ouvrir à son tour. */
function RecipeZoom({
  levels,
  onOpen,
  onClose,
  onSay,
}: {
  levels: { n: number; from: Peg; to: Peg }[];
  onOpen: (n: number, from: Peg, to: Peg) => void;
  onClose: () => void;
  onSay: (big: boolean) => void;
}) {
  const top = levels[levels.length - 1];
  const cards = top.n === 1 ? [{ count: 1, from: top.from, to: top.to, big: true }] : recipeLines(top.n, top.from, top.to);
  return (
    <div data-recipe-zoom={top.n} className="gk-motion relative animate-[gk-pop_0.3s_ease-out] rounded-3xl border-[3px] border-violet-300 bg-violet-50/95 p-2 shadow-[0_4px_0_#7c3aed55]">
      <div className="mb-1.5 flex items-center gap-1.5">
        {levels.map((level, i) => (
          <span key={i} className="flex items-center gap-1 font-display text-sm font-extrabold text-violet-800">
            {i > 0 && <ArrowDown className="h-3.5 w-3.5 -rotate-90" strokeWidth={3} aria-hidden />}
            <span className="rounded-full bg-violet-200 px-2 py-0.5">{level.n}</span>
          </span>
        ))}
        <button
          type="button"
          onClick={onClose}
          aria-label="Fermer la recette"
          className="gk-focus ml-auto flex size-11 items-center justify-center rounded-full border-2 border-white bg-violet-500 text-white shadow-[0_2px_0_#5b21b6]"
        >
          <X className="h-5 w-5" strokeWidth={3} aria-hidden />
        </button>
      </div>
      <div className="flex flex-col gap-1.5">
        {cards.map((card, i) => (
          <RecipeCard
            key={`${top.n}-${i}`}
            name={`zoom-${i}`}
            count={card.count}
            big={card.big}
            from={card.from}
            to={card.to}
            slot={false}
            glow={false}
            wrong={false}
            running={false}
            disabled={false}
            onSay={() => onSay(card.big)}
            onZoom={!card.big && card.count >= 1 ? () => onOpen(card.count, card.from, card.to) : undefined}
          />
        ))}
      </div>
    </div>
  );
}

const SPEED: Record<number, number> = { 3: 700, 4: 430, 5: 260 };

function RecipeHanoi({ challenge, stage, index, total, title = "Code avec Pio", label = "Leçon", onDone, onExit }: GameProps<HanoiChallenge>) {
  const { n, from, to } = challenge;
  const answer = useMemo(() => recipeAnswer(from, to), [from, to]);
  const { line, say, hush, status, replay } = useLine(challenge.consigne);
  const [choice, setChoice] = useState<RecipeChoice>({ first: null, last: null });
  const [wrong, setWrong] = useState<"first" | "last" | null>(null);
  const [zoom, setZoom] = useState<{ n: number; from: Peg; to: Peg }[]>([]);
  const [pegs, setPegs] = useState<number[][]>(() => startPegs(n, from));
  const [lifted, setLifted] = useState<Peg | null>(null);
  const [landed, setLanded] = useState<{ peg: Peg; nonce: number } | null>(null);
  const [card, setCard] = useState<0 | 1 | 2 | null>(null);
  const [playing, setPlaying] = useState(false);
  const [won, setWon] = useState(false);
  const [hints, setHints] = useState(0);
  const [celebration, setCelebration] = useState<number | null>(null);
  const attempts = useRef(0);
  const timers = useRef<ReturnType<typeof setTimeout>[]>([]);
  const clearTimers = useCallback(() => {
    timers.current.forEach(clearTimeout);
    timers.current = [];
  }, []);
  useEffect(() => clearTimers, [clearTimers]);

  const pick = (slot: "first" | "last", peg: Peg) => {
    if (playing || won) return;
    setChoice((c) => ({ ...c, [slot]: peg }));
    setWrong(null);
    setZoom([]);
    playSfx("carte");
    buzz(8);
    say(PEG_VOICE[peg]);
  };

  const openZoom = (count: number, a: Peg, b: Peg) => {
    playSfx("bip");
    setZoom((levels) => [...levels, { n: count, from: a, to: b }]);
    say(count === 1 ? "hanoi.r.zoom.un" : "hanoi.r.zoom");
  };

  const closeZoom = () => {
    setZoom((levels) => levels.slice(0, -1));
    say("hanoi.r.ferme");
  };

  const play = () => {
    if (playing || won) return;
    const verdict = checkRecipe(from, to, choice);
    if (verdict !== "ok") {
      if (verdict !== "missing") attempts.current++;
      buzz(40);
      setWrong(verdict === "lastWrong" ? "last" : verdict === "missing" ? (choice.first === null ? "first" : "last") : "first");
      say(VERDICT_LINE[verdict]);
      return;
    }
    setZoom([]);
    setWrong(null);
    setPlaying(true);
    playSfx("lancer");
    say("hanoi.r.joue");
    const steps = unfoldRecipe(n, from, to);
    const ms = SPEED[n] ?? 400;
    let state = startPegs(n, from);
    setPegs(state);
    steps.forEach((stepMove, i) => {
      const at = 900 + i * ms;
      timers.current.push(
        setTimeout(() => {
          setCard(stepMove.card);
          setLifted(stepMove.move.from);
        }, at),
      );
      timers.current.push(
        setTimeout(() => {
          state = applyMove(state, stepMove.move);
          setPegs(state);
          setLifted(null);
          setLanded({ peg: stepMove.move.to, nonce: i + 1 });
          if (n <= 4) playSfx("carte");
        }, at + ms * 0.55),
      );
    });
    timers.current.push(
      setTimeout(() => {
        setPlaying(false);
        setCard(null);
        setWon(true);
        playSfx("reussite");
        setCelebration((c) => (c ?? 0) + 1);
        say(challenge.bravo, { then: ["bouton.vert"] });
      }, 900 + steps.length * ms + 300),
    );
  };

  const hint = () => {
    if (won || playing) return;
    const level = hints + 1;
    setHints(level);
    if (level === 1) {
      say("hanoi.r.aide1");
      return;
    }
    if (level === 2) {
      say("hanoi.r.aide2");
      return;
    }
    // L'aide n° 3 remplit une case : d'abord la première qui cloche, puis l'autre.
    setChoice((c) => (c.first !== answer.first ? { ...c, first: answer.first } : { ...c, last: answer.last }));
    setWrong(null);
    say("hanoi.r.aide3");
  };

  const lines = recipeLines(n, from, to);

  return (
    <Frame
      id={challenge.id}
      kind="hanoi"
      title={title}
      label={label}
      index={index}
      total={total}
      line={line.shown}
      status={status}
      replay={replay}
      pio={won ? "cheer" : wrong ? "encourage" : playing ? "amazed" : "ask"}
      stage={stage}
      mood={won ? "joie" : wrong ? "curieux" : playing ? "danse" : "idle"}
      won={won}
      celebration={celebration}
      onExit={onExit}
      onHint={hint}
    >
      <div className="flex flex-col gap-2" data-hanoi="recipe" data-choice={`${choice.first ?? "-"}${choice.last ?? "-"}`}>
        <Board pegs={pegs} n={n} lifted={lifted} target={to} glow={[]} arrow={null} landed={landed} shake={null} disabled />
        {zoom.length > 0 ? (
          <RecipeZoom
            levels={zoom}
            onOpen={openZoom}
            onClose={closeZoom}
            onSay={(big) => say(big ? "hanoi.r.carte.grande" : "hanoi.r.carte.petites")}
          />
        ) : (
          <div role="group" aria-label="La recette de Mame" className="flex flex-col gap-1.5">
            <RecipeCard
              name="first"
              count={n - 1}
              big={false}
              from={from}
              to={choice.first}
              slot
              glow={hints === 2 && !won}
              wrong={wrong === "first"}
              running={card === 0}
              disabled={playing || won}
              onSay={() => say("hanoi.r.carte.petites")}
              onPick={(peg) => pick("first", peg)}
              onZoom={choice.first !== null && choice.first !== from ? () => openZoom(n - 1, from, choice.first!) : undefined}
            />
            <RecipeCard
              name="big"
              count={1}
              big
              from={lines[1].from}
              to={lines[1].to}
              slot={false}
              glow={false}
              wrong={false}
              running={card === 1}
              disabled={playing || won}
              onSay={() => say("hanoi.r.carte.grande")}
            />
            <RecipeCard
              name="last"
              count={n - 1}
              big={false}
              from={choice.first}
              to={choice.last}
              slot
              glow={false}
              wrong={wrong === "last"}
              running={card === 2}
              disabled={playing || won}
              onSay={() => say("hanoi.r.carte.petites")}
              onPick={(peg) => pick("last", peg)}
              onZoom={
                choice.first !== null && choice.last !== null && choice.first !== choice.last
                  ? () => openZoom(n - 1, choice.first!, choice.last!)
                  : undefined
              }
            />
          </div>
        )}
      </div>
      {won ? (
        <ContinueButton onPress={() => onDone({ attempts: attempts.current, hints })} />
      ) : (
        <CodeDock>
          <div className="flex justify-center">
            <button
              type="button"
              onClick={() => {
                hush();
                play();
              }}
              disabled={playing}
              aria-label="Jouer la recette"
              data-control="play"
              className="gk-focus flex h-14 w-24 items-center justify-center rounded-full border-[3px] border-white bg-gradient-to-b from-emerald-400 to-emerald-600 text-white shadow-[0_4px_0_#1d7a42] disabled:opacity-60"
            >
              <Play className="h-8 w-8 fill-white" strokeWidth={2.5} aria-hidden />
            </button>
          </div>
        </CodeDock>
      )}
    </Frame>
  );
}

export function HanoiGame(props: GameProps<HanoiChallenge>) {
  return props.challenge.mode === "recipe" ? <RecipeHanoi {...props} /> : <PlayHanoi {...props} />;
}
