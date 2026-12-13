"use client";

/**
 * « LE TOUR DE MAGIE DE PIO » : la parité pour retrouver une erreur
 * (CS Unplugged, « Error Detection »).
 *
 * Une grille de calebasses, face claire ou face sombre, avec une ligne et une
 * colonne DORÉES qui rendent chaque ligne et chaque colonne paire. Le tour :
 * Pio ferme les yeux, un pagne tombe sur la grille, la chèvre passe et
 * retourne une calebasse, le pagne se relève. L'enfant retrouve la calebasse
 * au croisement de la ligne et de la colonne devenues impaires.
 *
 * Modes (`lib/coding/logic/parity.ts`) :
 * - `find` : la parité est donnée ;
 * - `complete` : l'enfant pose d'abord les cases dorées, puis fait le tour
 *   (le « magicien », quand la consigne le dit) ;
 * - `double` : deux calebasses retournées ; peut-on être sûr ? Non, et Pio
 *   montre pourquoi.
 *
 * Mêmes règles que les autres défis : tout est dit, aucune phrase ne dit
 * « faux », l'aide monte d'un cran (le but, les compteurs, le croisement).
 */

import { Check, Sparkles } from "lucide-react";
import { useCallback, useEffect, useMemo, useRef, useState } from "react";
import { ActionButton3D } from "@/components/student/game-kit";
import type { PioState } from "@/components/student/pio";
import {
  completeGrid,
  counts,
  flipCells,
  oddLines,
  parseGrid,
  suspects,
  withParity,
  type Cell,
  type ParityChallenge,
} from "@/lib/coding/logic/parity";
import { buzz, playSfx } from "../audio";
import { ContinueButton, Frame, useLine, type GameProps } from "../mini-games";
import { CodeDock } from "../stage";

type Phase = "build" | "ready" | "trick" | "find" | "question" | "explain" | "won";

const STYLE = `
@keyframes parity-goat { 0% { transform: translateX(-30%) } 100% { transform: translateX(330%) } }
@keyframes parity-hop { 0%,100% { transform: translateY(0) } 50% { transform: translateY(-10px) } }
@keyframes parity-sparkle { 0% { transform: scale(0) rotate(0); opacity: 0 } 50% { opacity: 1 } 100% { transform: scale(1.6) rotate(90deg); opacity: 0 } }
@keyframes parity-glow { 0%,100% { box-shadow: 0 0 0 3px #fde047 } 50% { box-shadow: 0 0 0 7px #facc15 } }
@keyframes parity-nudge { 0%,100% { transform: translateX(0) } 25% { transform: translateX(-4px) } 75% { transform: translateX(4px) } }
`;

const key = (cell: Cell) => `${cell.row}-${cell.col}`;
const same = (a: Cell, b: Cell) => a.row === b.row && a.col === b.col;

/** Le pagne du tour : des motifs de wax, tissés par le code. */
const WAX =
  "repeating-linear-gradient(45deg, #b4361f 0 10px, #e8a317 10px 20px, #1f6f8b 20px 30px, #e8a317 30px 40px), radial-gradient(circle, #fff 0 3px, transparent 4px)";

/** Une calebasse : deux faces, elle tourne sur elle-même quand on la retourne. */
function Calabash({ dark }: { dark: boolean }) {
  return (
    <span className="relative block size-full [perspective:300px]" aria-hidden>
      <span
        className="absolute inset-0 transition-transform duration-500 [transform-style:preserve-3d]"
        style={{ transform: dark ? "rotateY(180deg)" : "rotateY(0deg)" }}
      >
        <span
          className="absolute inset-[8%] rounded-full border-2 border-[#c9a15a] [backface-visibility:hidden]"
          style={{ background: "radial-gradient(circle at 35% 30%, #fffaf0 0 18%, #f4dca2 45%, #dcb36a 100%)" }}
        >
          <span className="absolute inset-[30%] rounded-full border border-dashed border-[#c9a15a]/70" />
        </span>
        <span
          className="absolute inset-[8%] rounded-full border-2 border-[#3b1f0d] [backface-visibility:hidden]"
          style={{ transform: "rotateY(180deg)", background: "radial-gradient(circle at 35% 30%, #a0612f 0 15%, #6b3a17 50%, #3b1f0d 100%)" }}
        >
          <span className="absolute inset-[22%] rounded-full border-2 border-[#d9a25a]/60" />
          <span className="absolute inset-x-[45%] inset-y-[18%] rounded-full bg-[#d9a25a]/50" />
        </span>
      </span>
    </span>
  );
}

function Counter({ value }: { value: number }) {
  const odd = value % 2 === 1;
  return (
    <span
      data-counter={odd ? "odd" : "even"}
      className={`flex size-7 items-center justify-center rounded-full border-2 border-white font-display text-sm font-black text-white shadow ${
        odd ? "bg-orange-500" : "bg-emerald-500"
      }`}
    >
      {value}
    </span>
  );
}

export function ParityGame({
  challenge,
  stage,
  index,
  total,
  title = "Code avec Pio",
  label = "Leçon",
  onDone,
  onExit,
}: GameProps<ParityChallenge>) {
  const data = useMemo(() => parseGrid(challenge.data), [challenge]);
  const n = data.length;
  const size = n + 1;
  const { mode } = challenge;
  const magician = challenge.consigne === "parity.consigne.magicien";

  const { line, say, sayAfter, status, replay } = useLine(challenge.consigne);
  const [phase, setPhase] = useState<Phase>(mode === "complete" ? "build" : "ready");
  const [grid, setGrid] = useState<boolean[][]>(() =>
    mode === "complete" ? completeGrid(data, Array<boolean>(size).fill(false), Array<boolean>(n).fill(false)) : withParity(data),
  );
  const [hints, setHints] = useState(0);
  const [showCounts, setShowCounts] = useState(false);
  const [curtain, setCurtain] = useState(false);
  const [goat, setGoat] = useState(false);
  const [nudge, setNudge] = useState<string | null>(null);
  const [found, setFound] = useState<Cell | null>(null);
  const [glow, setGlow] = useState<readonly Cell[]>([]);
  const [cross, setCross] = useState<{ row: number; col: number } | null>(null);
  const [revealed, setRevealed] = useState(false);
  const [sorry, setSorry] = useState(false);
  const [celebration, setCelebration] = useState<number | null>(null);
  const attempts = useRef(0);
  const timers = useRef<ReturnType<typeof setTimeout>[]>([]);
  const later = useCallback((ms: number, run: () => void) => {
    timers.current.push(setTimeout(run, ms));
  }, []);
  useEffect(() => () => timers.current.forEach(clearTimeout), []);

  const won = phase === "won";
  const tally = counts(grid);
  const odd = oddLines(grid);

  const celebrate = () => {
    playSfx("reussite");
    buzz([10, 40, 10]);
    setSorry(false);
    setCelebration((count) => (count ?? 0) + 1);
    setPhase("won");
  };

  // --- Poser la ligne et la colonne dorées ------------------------------------

  const golden = (cell: Cell) => cell.row === n || cell.col === n;

  const flipGolden = (cell: Cell) => {
    playSfx("carte");
    buzz(8);
    setSorry(false);
    setGlow([]);
    setGrid((current) => flipCells(current, [cell]));
  };

  const checkParity = () => {
    if (phase !== "build") return;
    if (oddLines(grid).rows.length === 0 && oddLines(grid).cols.length === 0) {
      playSfx("bip");
      setShowCounts(false);
      setPhase("ready");
      say("parity.verifie.oui");
      return;
    }
    attempts.current++;
    buzz(40);
    setSorry(true);
    setShowCounts(true);
    say("parity.verifie.non");
  };

  // --- Le tour ----------------------------------------------------------------

  const startTrick = () => {
    if (phase !== "ready") return;
    setPhase("trick");
    setShowCounts(false);
    setGlow([]);
    setCross(null);
    const two = challenge.flips.length > 1;
    say(two ? "parity.cache.deux" : "parity.cache");
    playSfx("lancer");
    later(250, () => setCurtain(true));
    later(900, () => setGoat(true));
    challenge.flips.forEach((cell, rank) =>
      later(1500 + rank * 500, () => {
        playSfx("carte");
        setGrid((current) => flipCells(current, [cell]));
      }),
    );
    const lift = 2300 + (challenge.flips.length - 1) * 500;
    later(lift, () => {
      setGoat(false);
      setCurtain(false);
    });
    later(lift + 700, () => {
      if (two) {
        setPhase("question");
        setShowCounts(true);
        say("parity.question");
      } else {
        setPhase("find");
        say("parity.cherche");
      }
    });
  };

  const tapCell = (cell: Cell) => {
    if (phase === "build") {
      if (golden(cell)) flipGolden(cell);
      return;
    }
    if (phase !== "find") return;
    buzz(8);
    if (same(cell, challenge.flips[0])) {
      setFound(cell);
      setGlow([]);
      setCross(null);
      say(magician ? "parity.trouve.magicien" : "parity.trouve");
      sayAfter("bouton.vert");
      // La magie répare : la calebasse se retourne à sa place.
      later(700, () => {
        playSfx("carte");
        setGrid((current) => flipCells(current, [cell]));
      });
      celebrate();
      return;
    }
    attempts.current++;
    buzz(40);
    setSorry(true);
    setNudge(key(cell));
    later(450, () => setNudge(null));
    const rowOdd = odd.rows.includes(cell.row);
    say(rowOdd ? "parity.pasla.colonne" : "parity.pasla.ligne");
  };

  // --- Deux calebasses ----------------------------------------------------------

  const answer = (sure: boolean) => {
    if (phase !== "question") return;
    buzz(8);
    if (sure) {
      attempts.current++;
      setSorry(true);
      setGlow(suspects(grid));
      say("parity.deux.essaie", { first: "parity.reponse.oui", then: ["parity.deux.essaie"] });
      return;
    }
    setPhase("explain");
    setSorry(false);
    setGlow(suspects(grid));
    say("parity.deux.bien", { first: "parity.reponse.non", then: ["parity.deux.bien"] });
    later(2600, () => {
      setGlow([]);
      setRevealed(true);
      playSfx("bip");
      sayAfter("parity.deux.voila");
      sayAfter("bouton.vert");
      celebrate();
    });
  };

  // --- L'aide -------------------------------------------------------------------

  const hint = () => {
    if (won || phase === "trick" || phase === "explain") return;
    const level = hints + 1;
    setHints(level);
    if (phase === "build") {
      if (level === 1) {
        say("parity.aide.but.ajoute");
        return;
      }
      if (level === 2) {
        setShowCounts(true);
        say("parity.aide.compte");
        return;
      }
      // Le premier geste : la case dorée d'une ligne (ou colonne) impaire.
      const target: Cell | null =
        odd.rows.find((row) => row < n) !== undefined
          ? { row: odd.rows.find((row) => row < n)!, col: n }
          : odd.cols.find((col) => col < n) !== undefined
            ? { row: n, col: odd.cols.find((col) => col < n)! }
            : odd.rows.length > 0
              ? { row: n, col: n }
              : null;
      setShowCounts(true);
      if (target) flipGolden(target);
      say("parity.aide.coup.ajoute");
      return;
    }
    if (phase === "ready") {
      say(challenge.consigne);
      return;
    }
    if (phase === "question") {
      if (level === 1) say("parity.aide.but.deux");
      else {
        setGlow(suspects(grid));
        say("parity.deux.essaie");
      }
      return;
    }
    // Retrouver la calebasse.
    if (level === 1) {
      say("parity.aide.but");
      return;
    }
    if (level === 2) {
      setShowCounts(true);
      say("parity.aide.compte");
      return;
    }
    setShowCounts(true);
    setCross({ row: challenge.flips[0].row, col: challenge.flips[0].col });
    say("parity.aide.coup");
  };

  // --- L'écran --------------------------------------------------------------------

  const pio: PioState = won ? "cheer" : phase === "trick" ? "sleep" : phase === "explain" ? "think" : sorry ? "encourage" : phase === "find" ? "think" : "ask";
  const cellSize = size >= 6 ? "min(42px,11vw)" : size === 5 ? "min(46px,13vw)" : "min(52px,15vw)";
  const glowKeys = new Set(glow.map(key));
  const realKeys = new Set(revealed ? challenge.flips.map(key) : []);

  return (
    <Frame
      id={challenge.id}
      kind="parity"
      title={title}
      label={label}
      index={index}
      total={total}
      line={line.shown}
      status={status}
      replay={replay}
      pio={pio}
      stage={stage}
      mood={won ? "joie" : sorry ? "curieux" : "idle"}
      won={won}
      celebration={celebration}
      onExit={onExit}
      onHint={hint}
    >
      <style>{STYLE}</style>
      <div className="flex flex-col items-center gap-3" data-phase-parity={phase}>
        <div className="relative rounded-3xl border-[3px] border-white bg-gradient-to-b from-[#fff8e6] to-[#f3dfb0] p-2 shadow-[0_3px_0_#b8862f]">
          <div
            role="grid"
            aria-label="Les calebasses"
            className="grid gap-1"
            style={{ gridTemplateColumns: `repeat(${size}, ${cellSize}) ${showCounts ? "32px" : ""}` }}
          >
            {grid.map((line, row) => (
              <div key={row} role="row" className="contents">
                {line.map((dark, col) => {
                  const cell = { row, col };
                  const gold = golden(cell);
                  const id = key(cell);
                  const inCross = cross !== null && (cross.row === row || cross.col === col);
                  const isFound = found !== null && same(found, cell);
                  const tappable = (phase === "build" && gold) || phase === "find";
                  return (
                    <button
                      key={col}
                      type="button"
                      role="gridcell"
                      data-cell={id}
                      data-dark={dark ? "true" : "false"}
                      data-golden={gold ? "true" : "false"}
                      data-glow={glowKeys.has(id) ? "true" : "false"}
                      data-real={realKeys.has(id) ? "true" : "false"}
                      disabled={!tappable}
                      onClick={() => tapCell(cell)}
                      aria-label={`Calebasse ligne ${row + 1}, colonne ${col + 1}, ${dark ? "sombre" : "claire"}${gold ? ", dorée" : ""}`}
                      className={`gk-focus relative aspect-square rounded-xl transition-colors ${
                        gold ? "bg-amber-300/70 ring-2 ring-inset ring-amber-500" : "bg-[#f6e7c4]"
                      } ${inCross ? "!bg-orange-300" : ""} ${tappable ? "cursor-pointer" : "cursor-default"}`}
                      style={{
                        width: cellSize,
                        animation:
                          nudge === id
                            ? "parity-nudge 0.4s ease-in-out"
                            : glowKeys.has(id) || realKeys.has(id) || isFound
                              ? "parity-glow 0.9s ease-in-out infinite"
                              : undefined,
                        // La colonne et la ligne dorées sont un peu écartées.
                        marginLeft: col === n ? 4 : undefined,
                        marginTop: row === n ? 4 : undefined,
                      }}
                    >
                      <Calabash dark={dark} />
                      {isFound && (
                        <span aria-hidden className="pointer-events-none absolute inset-0 flex items-center justify-center text-2xl" style={{ animation: "parity-sparkle 0.9s ease-out 2" }}>
                          ✨
                        </span>
                      )}
                    </button>
                  );
                })}
                {showCounts && (
                  <span role="gridcell" className="flex items-center justify-center" aria-label={`Ligne ${row + 1} : ${tally.rows[row]} sombres`} style={{ marginTop: row === n ? 4 : undefined }}>
                    <Counter value={tally.rows[row]} />
                  </span>
                )}
              </div>
            ))}
            {showCounts && (
              <div role="row" className="contents">
                {tally.cols.map((value, col) => (
                  <span key={col} role="gridcell" className="flex items-center justify-center" aria-label={`Colonne ${col + 1} : ${value} sombres`} style={{ marginLeft: col === n ? 4 : undefined }}>
                    <Counter value={value} />
                  </span>
                ))}
              </div>
            )}
          </div>

          {/* Le pagne du tour, et la chèvre qui passe dessous */}
          <div
            aria-hidden
            data-curtain={curtain ? "down" : "up"}
            className="pointer-events-none absolute inset-0 overflow-hidden rounded-3xl"
          >
            <div
              className="absolute inset-0 rounded-3xl border-4 border-[#7a2d14]"
              style={{
                background: WAX,
                transform: curtain ? "translateY(0)" : "translateY(-110%)",
                transition: "transform 600ms cubic-bezier(.5,1.4,.6,1)",
              }}
            />
            {goat && (
              <div className="absolute inset-x-0 bottom-2 flex" style={{ animation: "parity-goat 1.6s ease-in-out both" }}>
                <span className="text-5xl" style={{ animation: "parity-hop 0.4s ease-in-out infinite", display: "inline-block", transform: "scaleX(-1)" }}>
                  🐐
                </span>
              </div>
            )}
          </div>
        </div>

        {(phase === "question" || phase === "explain") && (
          <div role="group" aria-label="Ta réponse" className="flex w-full max-w-[360px] gap-2.5">
            <button
              type="button"
              data-answer="oui"
              disabled={phase !== "question"}
              onClick={() => answer(true)}
              aria-label="Oui, je peux"
              className="gk-focus min-h-[56px] flex-1 rounded-2xl border-[3px] border-white bg-gradient-to-b from-white to-[#fff1cc] font-display text-lg font-black text-amber-950 shadow-[0_3px_0_#b8862f]"
            >
              👍 Oui
            </button>
            <button
              type="button"
              data-answer="non"
              disabled={phase !== "question"}
              onClick={() => answer(false)}
              aria-label="Non, pas sûr"
              className="gk-focus min-h-[56px] flex-1 rounded-2xl border-[3px] border-white bg-gradient-to-b from-white to-[#fff1cc] font-display text-lg font-black text-amber-950 shadow-[0_3px_0_#b8862f]"
            >
              🤔 Non
            </button>
          </div>
        )}
      </div>

      {won ? (
        <ContinueButton onPress={() => onDone({ attempts: attempts.current, hints })} />
      ) : phase === "build" ? (
        <CodeDock>
          <ActionButton3D tone="sky" shine onClick={checkParity} icon={<Check className="h-6 w-6" strokeWidth={3} aria-hidden />}>
            C&apos;est prêt
          </ActionButton3D>
        </CodeDock>
      ) : phase === "ready" ? (
        <CodeDock>
          <ActionButton3D tone="orange" shine onClick={startTrick} icon={<Sparkles className="h-6 w-6" strokeWidth={3} aria-hidden />}>
            Fais le tour
          </ActionButton3D>
        </CodeDock>
      ) : null}
    </Frame>
  );
}
