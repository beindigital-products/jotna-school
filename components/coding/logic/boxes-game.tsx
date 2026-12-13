"use client";

/**
 * « LES BOÎTES DE PIO » : l'étal des mangues de Bitou.
 *
 * Des paniers de mangues (un nombre sur chacun) glissent sur le tapis ENTRÉE ;
 * Bitou les prend, les range dans les boîtes A, B, C, calcule, et les pose sur
 * le tapis SORTIE. La mémoire de Bitou (un tableau) montre la main et chaque
 * boîte après chaque carte jouée.
 *
 * - `predict` (CE2) : le programme est donné, on prédit ce que contient A ;
 *   l'aide finit par ouvrir le bouton « pas à pas » ;
 * - `build` (CM1, CM2) : on compose le programme en touchant les cartes. Bitou
 *   le joue sur l'exemple, puis l'épreuve surprise : trois clients cachés.
 *
 * Tout est dit (chaque carte touchée, chaque retour), rien ne presse : les
 * minuteries ne servent qu'à animer.
 */

import { AnimatePresence, motion } from "framer-motion";
import { Play, RotateCcw, StepForward } from "lucide-react";
import { useEffect, useMemo, useRef, useState } from "react";
import { ActionButton3D } from "@/components/student/game-kit";
import { consigneText, type PioConsigneKey } from "@/lib/coding/consignes";
import {
  REFERENCE,
  cardVoiceKey,
  checkBoxes,
  parseCard,
  predictAnswer,
  runBoxes,
  taskOutput,
  type BoxCardCode,
  type BoxName,
  type BoxRun,
  type BoxStop,
  type BoxTraceRow,
  type BoxValues,
  type BoxesBuild,
  type BoxesChallenge,
  type BoxesPredict,
} from "@/lib/coding/logic/boxes";
import { buzz, playSfx } from "../audio";
import { ContinueButton, Frame, useLine, type GameProps } from "../mini-games";
import { Bitou } from "../parts";
import { CodeDock } from "../stage";

// ---------------------------------------------------------------------------
// Les petites pièces
// ---------------------------------------------------------------------------

/** Les minuteries d'animation, toutes oubliées quand l'écran part. */
function useTimers() {
  const timers = useRef<ReturnType<typeof setTimeout>[]>([]);
  useEffect(() => {
    const list = timers.current;
    return () => list.forEach(clearTimeout);
  }, []);
  return {
    later(fn: () => void, ms: number) {
      timers.current.push(setTimeout(fn, ms));
    },
    clear() {
      timers.current.forEach(clearTimeout);
      timers.current = [];
    },
  };
}

/** Un panier de mangues, son nombre en gros. */
function Basket({ value, ghost = false, tone = "amber", size = "md" }: { value: number; ghost?: boolean; tone?: "amber" | "green" | "orange"; size?: "md" | "lg" }) {
  const big = size === "lg";
  const ring = tone === "green" ? "border-green-500" : tone === "orange" ? "border-orange-400" : "border-white";
  return (
    <span
      data-basket={value}
      className={`relative flex shrink-0 flex-col items-center justify-end rounded-xl border-2 ${ring} ${
        ghost ? "border-dashed bg-white/40 opacity-60" : "bg-gradient-to-b from-[#f7d48a] to-[#c98a3a] shadow-[0_3px_0_#8a5a1f]"
      } ${big ? "h-14 w-14" : "h-11 w-10"}`}
    >
      {!ghost && (
        // eslint-disable-next-line @next/next/no-img-element
        <img src="/objets/mangue.webp" alt="" draggable={false} className={`absolute -top-2 left-1/2 -translate-x-1/2 ${big ? "h-7" : "h-5"} drop-shadow`} />
      )}
      <span className={`relative mb-0.5 font-display font-extrabold leading-none text-amber-950 ${big ? "text-2xl" : "text-lg"}`}>{value}</span>
    </span>
  );
}

/** Un tapis roulant : ses paniers glissent. */
function Belt({
  label,
  values,
  want,
  testid,
  lit = false,
}: {
  label: string;
  values: readonly number[];
  /** Ce que le client attend (en pointillés, sous le vrai). */
  want?: readonly number[];
  testid: string;
  lit?: boolean;
}) {
  const slots = Math.max(values.length, want?.length ?? 0);
  return (
    <div className={`rounded-2xl p-1.5 ${lit ? "bg-amber-300/70 ring-4 ring-amber-300" : "bg-[#5b3516]/30"}`}>
      <span className="mb-1 block font-display text-[11px] font-extrabold uppercase tracking-wide text-white drop-shadow">{label}</span>
      <div
        data-belt={testid}
        data-values={values.join(",")}
        className="flex min-h-12 items-end gap-1 overflow-x-auto rounded-xl bg-[repeating-linear-gradient(90deg,#3d2a1a_0_10px,#4a3422_10px_20px)] px-1.5 pb-1 pt-3"
      >
        <AnimatePresence initial={false} mode="popLayout">
          {Array.from({ length: slots }, (_, rank) => {
            const value = values[rank];
            const wanted = want?.[rank];
            if (value === undefined && wanted !== undefined) return <Basket key={`want-${rank}`} value={wanted} ghost />;
            const tone = want ? (wanted === value ? "green" : "orange") : "amber";
            return (
              <motion.span
                key={`${testid}-${rank}-${value}`}
                layout
                initial={{ x: testid === "out" ? -40 : 40, opacity: 0 }}
                animate={{ x: 0, opacity: 1 }}
                exit={{ x: testid === "in" ? -40 : 40, opacity: 0 }}
                transition={{ type: "spring", stiffness: 320, damping: 24 }}
              >
                <Basket value={value!} tone={tone} />
              </motion.span>
            );
          })}
        </AnimatePresence>
      </div>
    </div>
  );
}

const CARD_TONE: Record<string, string> = {
  in: "from-[#d9f99d] to-[#86efac] text-green-950",
  out: "from-[#d9f99d] to-[#86efac] text-green-950",
  store: "from-[#e0f2fe] to-[#7dd3fc] text-sky-950",
  load: "from-[#e0f2fe] to-[#7dd3fc] text-sky-950",
  add: "from-[#fff1cc] to-[#fcd34d] text-amber-950",
  sub: "from-[#fff1cc] to-[#fcd34d] text-amber-950",
  inc: "from-[#fff1cc] to-[#fcd34d] text-amber-950",
  dec: "from-[#fff1cc] to-[#fcd34d] text-amber-950",
  mark: "from-[#ede9fe] to-[#c4b5fd] text-violet-950",
  jump: "from-[#ede9fe] to-[#c4b5fd] text-violet-950",
  jz: "from-[#ede9fe] to-[#c4b5fd] text-violet-950",
  jn: "from-[#ede9fe] to-[#c4b5fd] text-violet-950",
};

const MARK_GLYPH = { star: "★", moon: "☾" } as const;

/** Ce qu'une carte montre : un symbole et quelques lettres (la voix dit le reste). */
function cardFace(code: BoxCardCode): { icon: string; text: string } {
  const { op, box, mark } = parseCard(code);
  switch (op) {
    case "in":
      return { icon: "📥", text: "prends" };
    case "out":
      return { icon: "📤", text: "donne" };
    case "store":
      return { icon: "⤵", text: `range ${box}` };
    case "load":
      return { icon: "⤴", text: `copie ${box}` };
    case "add":
      return { icon: "＋", text: `+ ${box}` };
    case "sub":
      return { icon: "－", text: `− ${box}` };
    case "inc":
      return { icon: "＋", text: "+ 1" };
    case "dec":
      return { icon: "－", text: "− 1" };
    case "mark":
      return { icon: MARK_GLYPH[mark!], text: "" };
    case "jump":
      return { icon: "↩", text: `saute ${MARK_GLYPH[mark!]}` };
    case "jz":
      return { icon: "0?", text: `si 0 ${MARK_GLYPH[mark!]}` };
    case "jn":
      return { icon: "<0?", text: `si <0 ${MARK_GLYPH[mark!]}` };
  }
}

function CardFace({ code, compact = false }: { code: BoxCardCode; compact?: boolean }) {
  const face = cardFace(code);
  return (
    <span className="flex items-center justify-center gap-1 font-display font-extrabold leading-none">
      <span aria-hidden className={compact ? "text-sm" : "text-base"}>
        {face.icon}
      </span>
      {face.text && <span className={compact ? "text-[12px]" : "text-[13px]"}>{face.text}</span>}
    </span>
  );
}

const cardSay = (code: BoxCardCode) => consigneText(cardVoiceKey(code));

/** Une boîte de l'étal : un panier étiqueté, et son nombre. */
function BoxView({ name, value, lit }: { name: BoxName; value: number | null | undefined; lit: boolean }) {
  return (
    <div
      data-box={name}
      data-value={value ?? ""}
      aria-label={`Boîte ${name}`}
      className={`flex flex-col items-center rounded-2xl border-2 border-white bg-gradient-to-b from-[#a16207] to-[#713f12] px-2 pb-1.5 pt-1 shadow-[0_3px_0_#3f2209] ${
        lit ? "ring-4 ring-amber-300" : ""
      }`}
    >
      <span className="font-display text-lg font-black leading-none text-amber-100">{name}</span>
      <span className="mt-1 flex h-12 w-12 items-center justify-center rounded-xl bg-[#fef3c7] shadow-inner">
        <AnimatePresence mode="popLayout" initial={false}>
          {value !== null && value !== undefined ? (
            <motion.span key={value} initial={{ y: -16, opacity: 0 }} animate={{ y: 0, opacity: 1 }} exit={{ y: 16, opacity: 0 }}>
              <Basket value={value} />
            </motion.span>
          ) : (
            <span aria-hidden className="text-xs text-amber-900/40">·</span>
          )}
        </AnimatePresence>
      </span>
    </div>
  );
}

/** Bitou derrière l'étal, ce qu'il tient dans la main. */
function Stall({
  stage,
  hand,
  boxes,
  boxNames,
  litBoxes,
  busy,
}: {
  stage: GameProps<BoxesChallenge>["stage"];
  hand: number | null;
  boxes: BoxValues;
  boxNames: readonly BoxName[];
  litBoxes: readonly BoxName[];
  busy: boolean;
}) {
  return (
    <div className="flex items-end justify-center gap-2 rounded-2xl bg-gradient-to-b from-[#fde68a]/80 to-[#f59e0b]/60 p-2 shadow-inner">
      <div className="flex flex-col items-center">
        <span className={`block h-16 w-14 ${busy ? "gk-motion animate-[gk-bob_0.5s_ease-in-out_infinite]" : ""}`}>
          <Bitou stage={stage} pose={busy ? "curieux" : "idle"} className="h-full w-full object-contain" />
        </span>
        <span data-hand={hand ?? ""} aria-label="La main de Bitou" className="flex h-12 w-12 items-center justify-center rounded-full border-2 border-dashed border-amber-900/40 bg-white/60">
          <AnimatePresence mode="popLayout" initial={false}>
            {hand !== null && (
              <motion.span key={hand} initial={{ scale: 0.7, opacity: 0 }} animate={{ scale: 1, opacity: 1 }} exit={{ scale: 0.7, opacity: 0 }}>
                <Basket value={hand} />
              </motion.span>
            )}
          </AnimatePresence>
        </span>
      </div>
      {boxNames.map((name) => (
        <BoxView key={name} name={name} value={boxes[name]} lit={litBoxes.includes(name)} />
      ))}
    </div>
  );
}

/** La mémoire de Bitou : la main et les boîtes après chaque carte. */
function Memory({ rows, boxNames }: { rows: readonly BoxTraceRow[]; boxNames: readonly BoxName[] }) {
  const scroller = useRef<HTMLDivElement>(null);
  useEffect(() => {
    if (scroller.current) scroller.current.scrollTop = scroller.current.scrollHeight;
  }, [rows.length]);
  const cell = (value: number | null | undefined) => (value === null || value === undefined ? "·" : value);
  return (
    <div ref={scroller} aria-label="La mémoire de Bitou" data-memory={rows.length} className="max-h-40 overflow-y-auto rounded-xl bg-white/85">
      <table className="w-full text-center font-mono text-[12px] text-amber-950">
        <thead className="sticky top-0 bg-amber-100">
          <tr>
            <th className="px-1">#</th>
            <th className="px-1">carte</th>
            <th className="px-1">✋</th>
            {boxNames.map((name) => (
              <th key={name} className="px-1">
                {name}
              </th>
            ))}
          </tr>
        </thead>
        <tbody>
          {rows.map((row, rank) => (
            <tr key={rank} data-row={rank} className={rank === rows.length - 1 ? "bg-amber-200/70" : ""}>
              <td>{rank + 1}</td>
              <td className="whitespace-nowrap">
                <CardFace code={row.card} compact />
              </td>
              <td className="font-bold">{cell(row.hand)}</td>
              {boxNames.map((name) => (
                <td key={name}>{cell(row.boxes[name])}</td>
              ))}
            </tr>
          ))}
          {rows.length === 0 && (
            <tr>
              <td colSpan={3 + boxNames.length} className="py-2 text-amber-900/40">
                · · ·
              </td>
            </tr>
          )}
        </tbody>
      </table>
    </div>
  );
}

/** Ce que l'écran montre d'une exécution : les `shown` premières lignes. */
interface View {
  input: readonly number[];
  run: BoxRun | null;
  shown: number;
}

function viewState(view: View, boxNames: readonly BoxName[]) {
  const row = view.run && view.shown > 0 ? view.run.trace[view.shown - 1] : null;
  const empty: BoxValues = Object.fromEntries(boxNames.map((name) => [name, null]));
  return {
    rows: view.run ? view.run.trace.slice(0, view.shown) : [],
    hand: row?.hand ?? null,
    boxes: row?.boxes ?? empty,
    inbox: row?.inbox ?? view.input,
    outbox: row?.outbox ?? [],
    pc: row?.pc ?? -1,
  };
}

const STOP_LINE: Record<Exclude<BoxStop, "done">, PioConsigneKey> = {
  emptyHand: "boxes.retour.mainVide",
  emptyBox: "boxes.retour.boiteVide",
  noMark: "boxes.retour.pasDeMarque",
  tooLong: "boxes.retour.tropLong",
};

/** Les cartes qui touchent la boîte A (l'aide du mode « suivre »). */
const touchesA = (code: BoxCardCode) => parseCard(code).box === "A";

// ---------------------------------------------------------------------------
// Le jeu
// ---------------------------------------------------------------------------

export function BoxesGame(props: GameProps<BoxesChallenge>) {
  const { challenge } = props;
  return challenge.mode === "predict" ? (
    <PredictBoxes key={challenge.id} {...props} challenge={challenge} />
  ) : (
    <BuildBoxes key={challenge.id} {...props} challenge={challenge} />
  );
}

function PredictBoxes({ challenge, stage, index, total, title = "Code avec Pio", label = "Leçon", onDone, onExit, beatMs }: GameProps<BoxesPredict>) {
  const { line, say, status, replay } = useLine(challenge.consigne);
  const timers = useTimers();
  const run = useMemo(() => runBoxes(challenge.program, challenge.input, challenge.boxes), [challenge]);
  const answer = useMemo(() => predictAnswer(challenge), [challenge]);
  const [shown, setShown] = useState(0);
  const [tried, setTried] = useState<number[]>([]);
  const [won, setWon] = useState(false);
  const [hints, setHints] = useState(0);
  const [celebration, setCelebration] = useState<number | null>(null);
  const [miss, setMiss] = useState(0);
  const attempts = useRef(0);
  const state = viewState({ input: challenge.input, run, shown }, challenge.boxes);
  const step = beatMs ?? 520;

  const pick = (value: number) => {
    if (won || tried.includes(value)) return;
    buzz(8);
    if (value !== answer) {
      attempts.current++;
      buzz(40);
      setTried((list) => [...list, value]);
      setMiss((count) => count + 1);
      say("boxes.retour.predictNon");
      return;
    }
    playSfx("reussite");
    setWon(true);
    setCelebration((count) => (count ?? 0) + 1);
    say(challenge.bravo, { then: ["bouton.vert"] });
    // Bitou rejoue le programme devant l'enfant : la preuve, en mouvement.
    timers.clear();
    setShown(0);
    run.trace.forEach((_, rank) => timers.later(() => setShown(rank + 1), step * (rank + 1)));
  };

  const stepOnce = () => {
    if (shown >= run.trace.length) return;
    playSfx("pas");
    setShown((count) => count + 1);
  };

  const hint = () => {
    if (won) return;
    const level = hints + 1;
    setHints(level);
    say(level === 1 ? "boxes.aide.suivre.1" : level === 2 ? "boxes.aide.suivre.2" : "boxes.aide.suivre.3");
  };

  return (
    <Frame
      id={challenge.id}
      kind="boxes"
      title={title}
      label={label}
      index={index}
      total={total}
      line={line.shown}
      status={status}
      replay={replay}
      pio={won ? "cheer" : miss > 0 ? "encourage" : "ask"}
      stage={stage}
      mood={won ? "joie" : miss > 0 ? "curieux" : "idle"}
      won={won}
      celebration={celebration}
      onExit={onExit}
      onHint={hint}
    >
      <div className="flex flex-col gap-2" data-mode="predict">
        <Belt label="Entrée" values={state.inbox} testid="in" />
        <Stall stage={stage} hand={state.hand} boxes={state.boxes} boxNames={challenge.boxes} litBoxes={hints >= 2 ? ["A"] : []} busy={false} />
        <div className="grid gap-2 sm:grid-cols-2">
          <ol aria-label="Le programme de Bitou" className="flex flex-col gap-1 rounded-2xl bg-[#5b3516]/30 p-1.5">
            {challenge.program.map((code, rank) => (
              <li
                key={rank}
                data-line={rank}
                data-lit={hints >= 2 && touchesA(code) ? "" : undefined}
                className={`flex items-center gap-1.5 rounded-xl bg-gradient-to-b px-2 py-1.5 ${CARD_TONE[parseCard(code).op]} ${
                  state.pc === rank ? "ring-4 ring-white" : hints >= 2 && touchesA(code) ? "ring-4 ring-amber-300" : ""
                }`}
              >
                <span className="w-4 text-xs font-bold opacity-60">{rank + 1}</span>
                <CardFace code={code} />
              </li>
            ))}
          </ol>
          <Memory rows={state.rows} boxNames={challenge.boxes} />
        </div>
        {hints >= 3 && !won && (
          <button
            type="button"
            onClick={stepOnce}
            disabled={shown >= run.trace.length}
            aria-label="Pas à pas"
            className="gk-focus flex min-h-11 items-center justify-center gap-2 rounded-2xl border-2 border-white bg-gradient-to-b from-white to-[#e0f2fe] font-display font-extrabold text-sky-900 shadow-[0_3px_0_#b8862f] disabled:opacity-50"
          >
            <StepForward className="h-5 w-5" aria-hidden /> pas à pas
          </button>
        )}
      </div>
      {won ? (
        <ContinueButton onPress={() => onDone({ attempts: attempts.current, hints })} />
      ) : (
        <CodeDock>
          <div role="group" aria-label="Qu'y a-t-il dans la boîte A ?" className="flex w-full justify-center gap-3">
            {challenge.choices.map((value) => (
              <button
                key={value}
                type="button"
                onClick={() => pick(value)}
                disabled={tried.includes(value)}
                data-choice={value}
                aria-label={`A vaut ${value}`}
                className={`gk-focus flex h-16 min-w-16 items-center justify-center rounded-2xl border-2 border-white font-display text-3xl font-black shadow-[0_3px_0_#b8862f] ${
                  tried.includes(value) ? "bg-orange-100 text-orange-900/40 gk-motion animate-[gk-shake-soft_0.45s_ease-in-out]" : "bg-gradient-to-b from-white to-[#fff1cc] text-amber-950"
                }`}
              >
                {value}
              </button>
            ))}
          </div>
        </CodeDock>
      )}
    </Frame>
  );
}

type Phase = "edit" | "running" | "clients" | "won";

function BuildBoxes({ challenge, stage, index, total, title = "Code avec Pio", label = "Leçon", onDone, onExit, beatMs }: GameProps<BoxesBuild>) {
  const { line, say, sayAfter, hush, status, replay } = useLine(challenge.consigne);
  const timers = useTimers();
  const [program, setProgram] = useState<BoxCardCode[]>([]);
  const [view, setView] = useState<View>({ input: challenge.input, run: null, shown: 0 });
  const [phase, setPhase] = useState<Phase>("edit");
  const [stuck, setStuck] = useState<number | null>(null);
  /** L'épreuve surprise : pour chaque client, `null` (pas encore), vrai ou faux. */
  const [clients, setClients] = useState<(boolean | null)[]>(() => challenge.trials.map(() => null));
  const [hints, setHints] = useState(0);
  const [miss, setMiss] = useState(0);
  const [celebration, setCelebration] = useState<number | null>(null);
  const attempts = useRef(0);
  const want = useMemo(() => taskOutput(challenge.task, challenge.input), [challenge]);
  const state = viewState(view, challenge.boxes);
  const won = phase === "won";
  const editing = phase === "edit";
  const step = beatMs ?? 420;
  const reference = REFERENCE[challenge.task];

  const add = (code: BoxCardCode) => {
    if (!editing) return;
    buzz(8);
    if (program.length >= challenge.maxCards) {
      say("boxes.retour.plein");
      return;
    }
    playSfx("carte");
    setProgram((list) => [...list, code]);
    setStuck(null);
    setView({ input: challenge.input, run: null, shown: 0 });
    say(cardVoiceKey(code));
  };

  const remove = (rank: number) => {
    if (!editing) return;
    buzz(8);
    playSfx("ramasse");
    hush();
    setStuck(null);
    setView({ input: challenge.input, run: null, shown: 0 });
    setProgram((list) => list.filter((_, i) => i !== rank));
  };

  const clearAll = () => {
    if (!editing) return;
    hush();
    setProgram([]);
    setStuck(null);
    setView({ input: challenge.input, run: null, shown: 0 });
  };

  const fail = (key: PioConsigneKey) => {
    attempts.current++;
    buzz(40);
    setMiss((count) => count + 1);
    setPhase("edit");
    say(key);
  };

  const afterExample = (failedOn: number | null, example: BoxRun) => {
    if (failedOn === -1) {
      setStuck(example.stuckAt);
      fail(example.stop === "done" ? "boxes.retour.sortie" : STOP_LINE[example.stop]);
      return;
    }
    // L'exemple passe : l'épreuve surprise, un client après l'autre.
    setPhase("clients");
    say("boxes.retour.exempleOk");
    const gap = Math.max(step * 2, 60);
    // Le premier client qui bloque arrête l'épreuve.
    const seen = failedOn === null ? challenge.trials.length : failedOn + 1;
    challenge.trials.slice(0, seen).forEach((_, rank) => {
      timers.later(() => {
        const ok = failedOn === null || rank < failedOn;
        setClients((list) => list.map((value, i) => (i === rank ? ok : value)));
        if (ok) playSfx("bip");
        if (!ok) {
          fail("boxes.retour.surprise");
        } else if (rank === challenge.trials.length - 1) {
          playSfx("reussite");
          setPhase("won");
          setCelebration((count) => (count ?? 0) + 1);
          sayAfter(challenge.bravo, { then: ["bouton.vert"] });
        }
      }, gap * (rank + 2));
    });
  };

  const launch = () => {
    if (!editing) return;
    if (program.length === 0) {
      say("boxes.retour.vide");
      return;
    }
    playSfx("lancer");
    const verdict = checkBoxes(challenge, program);
    const example = verdict.failedOn === -1 ? verdict.run : runBoxes(program, challenge.input, challenge.boxes);
    const length = example.trace.length;
    // Un long programme défile plus vite : jamais plus d'une quinzaine de secondes.
    const ms = Math.max(Math.min(step, 60), Math.min(step, Math.floor(15000 / Math.max(1, length))));
    setPhase("running");
    setStuck(null);
    setClients(challenge.trials.map(() => null));
    setView({ input: challenge.input, run: example, shown: 0 });
    say("boxes.retour.lance");
    for (let rank = 0; rank < length; rank++) {
      timers.later(() => {
        setView((current) => ({ ...current, shown: rank + 1 }));
      }, ms * (rank + 1));
    }
    timers.later(() => afterExample(verdict.failedOn, example), ms * (length + 1));
  };

  const hint = () => {
    if (won || !editing) return;
    const level = hints + 1;
    setHints(level);
    if (level === 1) say("boxes.aide.build.1");
    else if (level === 2) say("boxes.aide.build.2");
    else {
      // La carte suivante de la solution, après le début juste du programme.
      let keep = 0;
      while (keep < program.length && keep < reference.length && program[keep] === reference[keep]) keep++;
      const next = reference.slice(0, Math.min(reference.length, keep + 1));
      setProgram(next);
      setStuck(null);
      setView({ input: challenge.input, run: null, shown: 0 });
      say("boxes.aide.build.3");
    }
  };

  const failedClient = clients.findIndex((value) => value === false);
  const shownClients = phase === "clients" || won || failedClient >= 0;

  return (
    <Frame
      id={challenge.id}
      kind="boxes"
      title={title}
      label={label}
      index={index}
      total={total}
      line={line.shown}
      status={status}
      replay={replay}
      pio={won ? "cheer" : miss > 0 && editing ? "encourage" : "ask"}
      stage={stage}
      mood={won ? "joie" : phase === "running" ? "danse" : miss > 0 ? "curieux" : "idle"}
      won={won}
      celebration={celebration}
      onExit={onExit}
      onHint={hint}
    >
      <div className="flex flex-col gap-2" data-mode="build" data-phase-boxes={phase} data-program={program.join(" ")}>
        <div className="grid grid-cols-2 gap-1.5">
          <Belt label="Entrée" values={state.inbox} testid="in" />
          <Belt label="Sortie" values={state.outbox} want={want} testid="out" lit={hints >= 2 && editing} />
        </div>
        <Stall stage={stage} hand={state.hand} boxes={state.boxes} boxNames={challenge.boxes} litBoxes={[]} busy={phase === "running"} />

        {shownClients && (
          <div aria-label="L'épreuve surprise" className="flex flex-wrap justify-center gap-1.5">
            {challenge.trials.map((trial, rank) => {
              const value = clients[rank];
              return (
                <span
                  key={rank}
                  data-client={rank}
                  data-state={value === null ? "wait" : value ? "ok" : "ko"}
                  className={`flex flex-col items-center rounded-xl border-2 px-1.5 py-1 text-[11px] font-bold transition-colors ${
                    value === null ? "border-white bg-white/50 text-amber-900/60" : value ? "border-green-500 bg-green-50 text-green-900" : "border-orange-400 bg-orange-50 text-orange-900"
                  }`}
                >
                  <span aria-hidden className="text-lg leading-none">
                    {value === null ? "🧺" : value ? "😊" : "🤔"}
                  </span>
                  <span className="font-mono">{trial.join(" ")}</span>
                  {value === false && <span className="font-mono text-green-800">→ {taskOutput(challenge.task, trial).join(" ")}</span>}
                </span>
              );
            })}
          </div>
        )}

        <div className="grid gap-2 sm:grid-cols-2">
          <div className="rounded-2xl bg-[#5b3516]/30 p-1.5">
            <span className="mb-1 flex items-center justify-between px-1 font-display text-[11px] font-extrabold uppercase text-white drop-shadow">
              <span>Programme</span>
              <span>
                {program.length}/{challenge.maxCards}
              </span>
            </span>
            <ol aria-label="Le programme de Bitou" className="flex min-h-12 flex-col gap-1">
              {program.map((code, rank) => (
                <li key={`${rank}-${code}`}>
                  <button
                    type="button"
                    onClick={() => remove(rank)}
                    disabled={!editing}
                    data-line={rank}
                    data-card={code}
                    data-stuck={stuck === rank ? "" : undefined}
                    aria-label={`Retirer la carte ${rank + 1} : ${cardSay(code)}`}
                    className={`gk-focus flex min-h-11 w-full items-center gap-1.5 rounded-xl bg-gradient-to-b px-2 ${CARD_TONE[parseCard(code).op]} ${
                      state.pc === rank && phase === "running" ? "ring-4 ring-white" : stuck === rank ? "ring-4 ring-orange-400" : ""
                    } ${parseCard(code).op === "mark" ? "border-l-8 border-violet-500" : ""}`}
                  >
                    <span className="w-4 text-xs font-bold opacity-60">{rank + 1}</span>
                    <CardFace code={code} />
                  </button>
                </li>
              ))}
            </ol>
          </div>
          <Memory rows={state.rows} boxNames={challenge.boxes} />
        </div>

        {editing && (
          <div role="group" aria-label="Les cartes" className="grid grid-cols-3 gap-1.5 sm:grid-cols-4">
            {challenge.cards.map((code) => (
              <button
                key={code}
                type="button"
                onClick={() => add(code)}
                data-palette={code}
                aria-label={`Ajouter : ${cardSay(code)}`}
                className={`gk-focus min-h-11 rounded-xl border-2 border-white bg-gradient-to-b px-1 shadow-[0_3px_0_#b8862f] ${CARD_TONE[parseCard(code).op]} ${
                  hints >= 2 && reference.includes(code) ? "ring-2 ring-amber-300" : ""
                }`}
              >
                <CardFace code={code} />
              </button>
            ))}
          </div>
        )}
      </div>
      {won ? (
        <ContinueButton onPress={() => onDone({ attempts: attempts.current, hints })} />
      ) : (
        <CodeDock>
          <div className="flex w-full items-center justify-center gap-2">
            <button
              type="button"
              onClick={clearAll}
              disabled={!editing || program.length === 0}
              aria-label="Tout effacer"
              className="gk-focus flex size-12 items-center justify-center rounded-2xl border-2 border-white bg-white/80 text-amber-900 shadow-[0_3px_0_#b8862f] disabled:opacity-40"
            >
              <RotateCcw className="h-5 w-5" aria-hidden />
            </button>
            <ActionButton3D tone="green" onClick={launch} disabled={!editing} shine={editing && program.length > 0} icon={<Play className="h-6 w-6" strokeWidth={3} aria-hidden />}>
              Lance Bitou
            </ActionButton3D>
          </div>
        </CodeDock>
      )}
    </Frame>
  );
}
