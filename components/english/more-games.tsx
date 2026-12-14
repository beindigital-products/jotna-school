"use client";

/**
 * TROIS JEUX DE PLUS POUR LA LEÇON D'ANGLAIS (docs/module-anglais.md, section 5).
 *
 *   - `StoryStep` (jeu 4, l'histoire en ordre) : Pio raconte trois répliques
 *     de la scène, l'enfant les remet dans l'ordre (first, after, last). Rien
 *     n'est noté : c'est l'écoute qu'on exerce ;
 *   - `SortStep` (jeu 3, écoute et range) : Pio dit un mot, l'enfant le range
 *     dans le bon panier (les couleurs, les choses, les gestes…). Le premier
 *     geste est noté, comme aux ballons ;
 *   - `ChantStep` (jeu 9, chante avec Pio) : une comptine dite en rythme, sur
 *     un tambour joué par l'appareil. L'enfant dit avec Pio ; rien n'est noté.
 *
 * Comme partout dans le module : rien ne bloque, on ne dit jamais « faux ».
 */

import { useCallback, useEffect, useRef, useState } from "react";
import { motion } from "framer-motion";
import { Ear, Play, RotateCcw } from "lucide-react";
import type { EnglishLesson } from "@/convex/english/curriculum";
import { CHANTS, type ChantKey } from "@/convex/english/chants";
import type { WordKind } from "@/convex/english/words";
import type { Choice } from "@/lib/english/session";
import { WORLD } from "@/lib/english/world";
import { playClip } from "@/lib/sounds/synth";
import { GameButton } from "@/components/student/game/game-button";
import { ActionButton3D } from "@/components/student/game-kit/action-button-3d";
import { Tile3D } from "@/components/student/game-kit/tile-3d";
import { pioPosterSrc } from "@/components/student/pio";
import { CoachBubble, coachUtterance } from "./coach";
import { choiceUtterance, type RecordDevice } from "./steps";
import { WordPicture } from "./word-picture";
import type { Utterance } from "./use-english-voice";

type Say = (utterances: Utterance[], options?: { rate?: number }) => Promise<boolean>;

// ---------------------------------------------------------------------------
// L'histoire en ordre (jeu 4)
// ---------------------------------------------------------------------------

const ORDER_WORDS = ["First", "After", "Last"] as const;

export function StoryStep({
  lesson,
  lines,
  shown,
  lang,
  say,
  onDone,
}: {
  lesson: EnglishLesson;
  lines: number[];
  shown: number[];
  lang: "fr" | "en";
  say: Say;
  onDone: () => void;
}) {
  const world = WORLD[lesson.stage];
  const [placed, setPlaced] = useState<number[]>([]);
  const [shake, setShake] = useState<number | null>(null);
  const [telling, setTelling] = useState<number | null>(null);
  const done = placed.length === lines.length;
  const lineUtterance = useCallback(
    (i: number): Utterance => ({ ref: { kind: "line", lessonKey: lesson.key, index: i }, text: lesson.scene[i][1], lang: "en" }),
    [lesson],
  );

  const tell = useCallback(async () => {
    await say([coachUtterance("story", lang)]);
    for (const i of lines) {
      setTelling(i);
      if (!(await say([lineUtterance(i)]))) break;
    }
    setTelling(null);
  }, [lang, lineUtterance, lines, say]);

  useEffect(() => {
    // L'histoire se raconte en entrant, au tour suivant de la boucle.
    const start = setTimeout(() => void tell(), 0);
    return () => clearTimeout(start);
    // eslint-disable-next-line react-hooks/exhaustive-deps -- une fois, en entrant
  }, []);

  const pick = (i: number) => {
    if (done || placed.includes(i)) return;
    void say([lineUtterance(i)]);
    if (i === lines[placed.length]) {
      setPlaced((prev) => [...prev, i]);
    } else {
      setShake(i);
      setTimeout(() => setShake(null), 450);
    }
  };

  const speakerName = (i: number) => (lesson.scene[i][0] === "F" ? world.friend : "Pio");

  return (
    <div className="flex flex-col gap-4">
      <CoachBubble coachKey="story" lang={lang} cheer={done} onSay={() => void tell()} />
      <div className="grid grid-cols-3 gap-2">
        {ORDER_WORDS.map((word, k) => {
          const i = placed[k];
          return (
            <div key={word} className={`flex min-h-24 flex-col items-center justify-center rounded-2xl border-[3px] border-dashed p-2 text-center ${i !== undefined ? "border-green-500 bg-green-50" : "border-amber-300 bg-white/70"}`}>
              <span lang="en" className="font-display text-xs font-black uppercase tracking-wide text-amber-800">
                {word}
              </span>
              {i !== undefined && (
                <motion.span initial={{ scale: 0.6 }} animate={{ scale: 1 }} lang="en" className="mt-1 font-display text-sm font-bold leading-tight text-green-900">
                  {lesson.scene[i][1]}
                </motion.span>
              )}
            </div>
          );
        })}
      </div>
      {!done && (
        <div className="flex flex-col gap-2">
          {shown
            .filter((i) => !placed.includes(i))
            .map((i) => (
              // La tuile du kit : la réplique que Pio lit reste soulevée et
              // entourée de l'anneau de la voix ; une mauvaise place dit non.
              <Tile3D
                key={i}
                tone="neutre"
                state={shake === i ? "fausse" : "repos"}
                speaking={telling === i}
                onPress={() => pick(i)}
              >
                <span className="flex items-center gap-3">
                  {/* eslint-disable-next-line @next/next/no-img-element -- qui parle */}
                  <img src={lesson.scene[i][0] === "F" ? world.friendImage : pioPosterSrc("hello")} alt="" className="h-12 w-10 shrink-0 object-contain" />
                  <span className="min-w-0">
                    <span className="block text-[11px] font-black uppercase opacity-70">{speakerName(i)}</span>
                    <span lang="en" className="block text-base font-bold leading-snug">
                      {lesson.scene[i][1]}
                    </span>
                  </span>
                </span>
              </Tile3D>
            ))}
        </div>
      )}
      <div className="flex gap-3">
        <GameButton tone="white" onClick={() => void tell()} icon={<Ear className="h-5 w-5" />}>
          {lang === "en" ? "Again" : "Réécouter"}
        </GameButton>
        {done && (
          <ActionButton3D tone="green" className="flex-1" onClick={onDone} icon={<Play className="h-5 w-5" />}>
            {lang === "en" ? "Next" : "Continuer"}
          </ActionButton3D>
        )}
      </div>
    </div>
  );
}

// ---------------------------------------------------------------------------
// Écoute et range (jeu 3)
// ---------------------------------------------------------------------------

const BASKETS: Record<WordKind, { icon: string; fr: string; en: string }> = {
  thing: { icon: "🧺", fr: "Les choses", en: "Things" },
  color: { icon: "🎨", fr: "Les couleurs", en: "Colours" },
  number: { icon: "🔢", fr: "Les nombres", en: "Numbers" },
  letter: { icon: "🔤", fr: "Les lettres", en: "Letters" },
  greeting: { icon: "👋", fr: "Se saluer", en: "Greetings" },
  action: { icon: "🏃", fr: "Les gestes", en: "Actions" },
  feeling: { icon: "🙂", fr: "Ce qu'on ressent", en: "Feelings" },
  time: { icon: "⏰", fr: "Le temps qui passe", en: "Time" },
  weather: { icon: "☀️", fr: "Le temps qu'il fait", en: "Weather" },
  word: { icon: "💬", fr: "Les mots", en: "Words" },
};

export function SortStep({
  lesson,
  baskets,
  rounds,
  lang,
  say,
  record,
  onDone,
}: {
  lesson: EnglishLesson;
  baskets: WordKind[];
  rounds: Choice[];
  lang: "fr" | "en";
  say: Say;
  record: RecordDevice;
  onDone: () => void;
}) {
  const [index, setIndex] = useState(0);
  const [landed, setLanded] = useState<Choice[]>([]);
  const [shake, setShake] = useState<WordKind | null>(null);
  const missed = useRef(false);
  const busy = useRef(false);
  const round = rounds[index];

  useEffect(() => {
    if (!round) return;
    if (index === 0) void say([coachUtterance("sort", lang), choiceUtterance(lesson, round)]);
    else void say([choiceUtterance(lesson, round)]);
    // eslint-disable-next-line react-hooks/exhaustive-deps -- un tour = un mot
  }, [index]);

  const choose = (basket: WordKind) => {
    if (!round || busy.current) return;
    if (round.word?.kind === basket) {
      busy.current = true;
      if (!missed.current) record("listen", round.itemKey, true);
      setLanded((prev) => [...prev, round]);
      setTimeout(() => {
        busy.current = false;
        missed.current = false;
        setIndex((i) => i + 1);
      }, 900);
    } else {
      if (!missed.current) record("listen", round.itemKey, false);
      missed.current = true;
      setShake(basket);
      setTimeout(() => setShake(null), 450);
      void say([choiceUtterance(lesson, round)]);
    }
  };

  const done = index >= rounds.length;
  return (
    <div className="flex flex-col gap-4">
      <CoachBubble coachKey="sort" lang={lang} cheer={done} onSay={(u) => void say(u)} />
      {!done && round && (
        <div className="flex items-center justify-between">
          <span className="font-display text-sm font-bold text-amber-900">
            {index + 1} / {rounds.length}
          </span>
          <GameButton tone="white" onClick={() => void say([choiceUtterance(lesson, round)])} icon={<Ear className="h-5 w-5" />}>
            {lang === "en" ? "Again" : "Réécouter"}
          </GameButton>
        </div>
      )}
      <div className="grid grid-cols-2 gap-3">
        {baskets.map((basket, rank) => {
          const info = BASKETS[basket];
          return (
            // Le panier est une tuile du kit, comme les cases à ranger du code.
            <Tile3D
              key={basket}
              tone={rank}
              align="center"
              disabled={done}
              state={shake === basket ? "fausse" : "repos"}
              onPress={() => choose(basket)}
              className="h-full"
            >
              <span className="flex min-h-32 flex-col items-center gap-1">
              <span className="text-5xl" aria-hidden>
                {info.icon}
              </span>
              <span className="text-base font-black">{info.fr}</span>
              <span lang="en" className="text-xs font-bold opacity-80">
                {info.en}
              </span>
              <span className="mt-1 flex flex-wrap justify-center gap-1">
                {landed
                  .filter((c) => c.word?.kind === basket)
                  .map((c) => (
                    <motion.span key={c.itemKey} initial={{ y: -40, scale: 0.4, opacity: 0 }} animate={{ y: 0, scale: 1, opacity: 1 }} className="rounded-xl bg-white p-1 shadow">
                      <WordPicture choice={c} size={36} />
                    </motion.span>
                  ))}
              </span>
              </span>
            </Tile3D>
          );
        })}
      </div>
      {done && (
        <ActionButton3D tone="green" onClick={onDone} icon={<Play className="h-5 w-5" />}>
          {lang === "en" ? "Next" : "Continuer"}
        </ActionButton3D>
      )}
    </div>
  );
}

// ---------------------------------------------------------------------------
// Chante avec Pio (jeu 9)
// ---------------------------------------------------------------------------

/** Deux coups de tambour avant chaque ligne : le rythme de la comptine. */
const BEAT = [
  { f: 110, d: 260, k: "drum" as const },
  { f: 0, d: 140 },
  { f: 110, d: 260, k: "drum" as const },
  { f: 0, d: 160 },
];

export function ChantStep({ chantKey, lang, say, onDone }: { chantKey: ChantKey; lang: "fr" | "en"; say: Say; onDone: () => void }) {
  const chant = CHANTS[chantKey];
  const [line, setLine] = useState<number | null>(null);
  const [yourTurn, setYourTurn] = useState(false);
  const [rounds, setRounds] = useState(0);
  const run = useRef(0);

  useEffect(() => {
    void say([coachUtterance("chant", lang)]);
    const runs = run;
    return () => {
      runs.current += 1;
    };
  }, [lang, say]);

  const perform = async () => {
    const me = ++run.current;
    for (let i = 0; i < chant.lines.length; i += 1) {
      if (run.current !== me) return;
      setLine(i);
      setYourTurn(false);
      await playClip(BEAT);
      if (run.current !== me) return;
      await say([{ ref: { kind: "chant", chantKey, line: i }, text: chant.lines[i], lang: "en" }], { rate: 0.9 });
      if (run.current !== me) return;
      // L'enfant redit la ligne : un temps pour lui, sans micro ni note.
      setYourTurn(true);
      await new Promise((resolve) => setTimeout(resolve, 1800));
    }
    if (run.current !== me) return;
    setLine(null);
    setYourTurn(false);
    setRounds((n) => n + 1);
  };

  const playing = line !== null;
  return (
    <div className="flex flex-col gap-4">
      <CoachBubble coachKey="chant" lang={lang} cheer={rounds > 0} onSay={(u) => void say(u)} />
      <div className="rounded-3xl border-4 border-amber-200 bg-gradient-to-b from-white to-amber-50 p-4 shadow-md">
        <p lang="en" className="mb-2 text-center font-display text-lg font-black text-sky-900">
          🥁 {chant.title}
        </p>
        <ol className="flex flex-col gap-1.5">
          {chant.lines.map((text, i) => (
            <motion.li
              key={i}
              animate={line === i ? { scale: 1.04 } : { scale: 1 }}
              lang="en"
              className={`rounded-2xl px-3 py-2 font-display text-base font-bold ${
                line === i ? (yourTurn ? "bg-orange-100 text-orange-900 ring-4 ring-orange-300" : "bg-sky-100 text-sky-900 ring-4 ring-sky-300") : "text-slate-700"
              }`}
            >
              {text}
              {line === i && yourTurn && <span className="ml-2 text-sm font-black text-orange-700">À toi !</span>}
            </motion.li>
          ))}
        </ol>
      </div>
      <div className="flex gap-3">
        <ActionButton3D tone={rounds > 0 ? "white" : "sky"} className="flex-1" disabled={playing} onClick={() => void perform()} icon={rounds > 0 ? <RotateCcw className="h-5 w-5" /> : <Play className="h-5 w-5" />}>
          {rounds > 0 ? (lang === "en" ? "Again!" : "Encore !") : lang === "en" ? "Let's go!" : "On y va !"}
        </ActionButton3D>
        {rounds > 0 && (
          <ActionButton3D tone="green" className="flex-1" onClick={onDone} icon={<Play className="h-5 w-5" />}>
            {lang === "en" ? "Next" : "Continuer"}
          </ActionButton3D>
        )}
      </div>
      {rounds === 0 && !playing && (
        <button type="button" onClick={onDone} className="mx-auto text-sm font-semibold text-amber-800 underline underline-offset-4">
          Passer la comptine
        </button>
      )}
    </div>
  );
}
