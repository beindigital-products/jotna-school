"use client";

/**
 * LES JEUX D'UNE LEÇON D'ANGLAIS (docs/module-anglais.md, section 5).
 *
 * Chaque étape reçoit ce qu'elle joue (`lib/english/session.ts`) et appelle
 * `onDone` quand l'enfant a fini. AUCUNE ÉTAPE NE BLOQUE : un mauvais ballon
 * se dégonfle et l'enfant retente ; au micro, l'aide monte d'un cran à chaque
 * essai, et au troisième Pio dit « on le redira plus tard » et laisse passer.
 * On ne dit jamais « faux » (section 7).
 */

import { useCallback, useEffect, useMemo, useRef, useState } from "react";
import { AnimatePresence, motion } from "framer-motion";
import { Ear, Hand, Play, RotateCcw, Snail, Volume2 } from "lucide-react";
import type { EnglishLesson, LessonItem } from "@/convex/english/curriculum";
import type { CoachKey } from "@/convex/english/coach";
import { pioSaysOrder } from "@/convex/english/pioSays";
import type { BalloonRound, Choice, PioSaysRound } from "@/lib/english/session";
import { GameButton } from "@/components/student/game/game-button";
import { CoachBubble, coachUtterance } from "./coach";
import { EnglishMic, type MicOutcome } from "./mic";
import { WordPicture } from "./word-picture";
import type { Utterance } from "./use-english-voice";

type Say = (utterances: Utterance[], options?: { rate?: number }) => Promise<boolean>;
export type RecordDevice = (activity: "balloon" | "pioSays" | "challenge" | "tap" | "listen" | "review", itemKey: string, correct: boolean) => void;

const BALLOON_COLORS = ["from-rose-300 to-rose-500", "from-sky-300 to-sky-500", "from-lime-300 to-green-500"];
const BRAVOS: CoachKey[] = ["bravo1", "bravo2", "bravo3", "bravo4"];

export function choiceUtterance(lesson: EnglishLesson, choice: Choice): Utterance {
  if (choice.letter) return { ref: { kind: "letter", letter: choice.letter }, text: choice.letter, lang: "en" };
  if (choice.digit !== null) {
    return { ref: { kind: "item", lessonKey: lesson.key, itemKey: choice.itemKey }, text: choice.word?.en ?? String(choice.digit), lang: "en" };
  }
  return { ref: { kind: "word", wordKey: choice.word?.key ?? "" }, text: choice.word?.en ?? choice.label, lang: "en" };
}

/** Un mot dit lettre par lettre : chaque lettre est un son du cache, joué à la suite. */
export function spelledUtterances(word: string): Utterance[] {
  return word
    .toUpperCase()
    .replace(/[^A-Z]/g, "")
    .split("")
    .map((letter) => ({ ref: { kind: "letter", letter }, text: letter, lang: "en" }) as Utterance);
}

export function itemUtterance(lesson: EnglishLesson, item: LessonItem): Utterance {
  return { ref: { kind: "item", lessonKey: lesson.key, itemKey: item.key }, text: item.en, lang: "en" };
}

// ---------------------------------------------------------------------------
// Les mots du jour
// ---------------------------------------------------------------------------

export function WordsStep({ lesson, choices, lang, say, onDone }: { lesson: EnglishLesson; choices: Choice[]; lang: "fr" | "en"; say: Say; onDone: () => void }) {
  const [heard, setHeard] = useState<Set<string>>(new Set());
  useEffect(() => {
    void say([coachUtterance("words", lang)]);
  }, [lang, say]);
  return (
    <div className="flex flex-col gap-4">
      <CoachBubble coachKey="words" lang={lang} onSay={(u) => void say(u)} />
      <div className="grid grid-cols-3 gap-3 sm:grid-cols-4">
        {choices.map((choice) => (
          <motion.button
            key={choice.itemKey}
            type="button"
            whileTap={{ scale: 0.93 }}
            onClick={() => {
              setHeard((prev) => new Set(prev).add(choice.itemKey));
              void say([choiceUtterance(lesson, choice)]);
            }}
            className={`flex flex-col items-center gap-1 rounded-3xl border-[3px] bg-white p-2 shadow-md ${heard.has(choice.itemKey) ? "border-green-400" : "border-amber-200"}`}
          >
            <WordPicture choice={choice} size={64} />
            <span className="font-display text-base font-extrabold text-amber-950" lang="en">{choice.label}</span>
            {choice.word && <span className="text-[11px] leading-tight text-amber-800">{choice.word.fr}</span>}
          </motion.button>
        ))}
      </div>
      <GameButton tone="sky" size="lg" onClick={onDone} icon={<Play className="h-5 w-5" />}>
        {lang === "en" ? "Let's play!" : "On joue !"}
      </GameButton>
    </div>
  );
}

// ---------------------------------------------------------------------------
// Les ballons (et le petit défi, qui joue de la même façon)
// ---------------------------------------------------------------------------

export function BalloonsStep({
  lesson,
  rounds,
  lang,
  say,
  record,
  activity,
  coach,
  onDone,
}: {
  lesson: EnglishLesson;
  rounds: BalloonRound[];
  lang: "fr" | "en";
  say: Say;
  record: RecordDevice;
  activity: "balloon" | "challenge" | "listen" | "review";
  /** Une autre consigne d'ouverture que celle du jeu (le défi du jour, l'entraînement). */
  coach?: CoachKey;
  onDone: () => void;
}) {
  const [index, setIndex] = useState(0);
  const [popped, setPopped] = useState<string | null>(null);
  const [wrong, setWrong] = useState<string | null>(null);
  const missed = useRef(false);
  const timer = useRef<ReturnType<typeof setTimeout> | null>(null);
  useEffect(() => () => {
    if (timer.current) clearTimeout(timer.current);
  }, []);
  const round = rounds[index];
  const coachKey: CoachKey =
    coach ??
    (activity === "challenge" ? "challenge" : activity === "listen" ? "listenSpell" : activity === "review" ? "review" : "balloons");
  // Ce que Pio fait entendre : le mot, ou ses lettres une à une (écoute de l'épellation).
  const prompt = useCallback(
    (target: Choice): Utterance[] =>
      activity === "listen" && target.word ? spelledUtterances(target.word.en) : [choiceUtterance(lesson, target)],
    [activity, lesson],
  );

  const play = useCallback(() => {
    if (round) void say(prompt(round.target), activity === "listen" ? { rate: 0.85 } : undefined);
  }, [activity, prompt, round, say]);

  useEffect(() => {
    if (index === 0) void say([coachUtterance(coachKey, lang), ...prompt(rounds[0].target)], activity === "listen" ? { rate: 0.85 } : undefined);
    else play();
    // eslint-disable-next-line react-hooks/exhaustive-deps -- un tour = une consigne
  }, [index]);

  if (!round) return null;
  const pick = (choice: Choice) => {
    if (popped) return;
    if (choice.itemKey === round.target.itemKey) {
      setPopped(choice.itemKey);
      // La note est celle du PREMIER geste ; l'enfant finit toujours par trouver.
      // La note est celle du PREMIER geste : un raté l'a déjà écrite (`false`).
      if (!missed.current) record(activity, round.target.itemKey, true);
      void say([coachUtterance(BRAVOS[index % BRAVOS.length], lang)]);
      timer.current = setTimeout(() => {
        if (index + 1 >= rounds.length) return onDone();
        missed.current = false;
        setPopped(null);
        setWrong(null);
        setIndex(index + 1);
      }, 1100);
    } else {
      if (!missed.current) record(activity, round.target.itemKey, false);
      missed.current = true;
      setWrong(choice.itemKey);
      setTimeout(() => setWrong(null), 500);
      play();
    }
  };

  return (
    <div className="flex flex-col gap-4">
      <CoachBubble coachKey={coachKey} lang={lang} onSay={(u) => void say(u)} />
      <div className="flex items-center justify-between">
        <span className="font-display text-sm font-bold text-amber-900">
          {index + 1} / {rounds.length}
        </span>
        <GameButton tone="white" onClick={play} icon={<Ear className="h-5 w-5" />}>
          {lang === "en" ? "Again" : "Réécouter"}
        </GameButton>
      </div>
      <div className="grid grid-cols-3 gap-3 pt-2">
        {round.options.map((choice, i) => {
          const isPopped = popped === choice.itemKey;
          return (
            <motion.button
              key={`${index}-${choice.itemKey}`}
              type="button"
              onClick={() => pick(choice)}
              aria-label={choice.label}
              initial={{ y: 40, opacity: 0 }}
              animate={
                isPopped
                  ? { scale: [1, 1.25, 0], opacity: [1, 1, 0] }
                  : wrong === choice.itemKey
                    ? { x: [0, -8, 8, -4, 0] }
                    : { y: [0, -8, 0], opacity: 1 }
              }
              transition={
                isPopped
                  ? { duration: 0.5 }
                  : wrong === choice.itemKey
                    ? { duration: 0.4 }
                    : // Only the bob loops: a looping opacity would restart at 0 and make the balloons blink.
                      { y: { duration: 2.6 + i * 0.3, repeat: Infinity, ease: "easeInOut" }, opacity: { duration: 0.4, delay: i * 0.1 } }
              }
              className={`relative flex aspect-[4/5] flex-col items-center justify-center gap-1 rounded-[45%] bg-gradient-to-b ${BALLOON_COLORS[i % 3]} p-2 shadow-lg ring-4 ring-white`}
            >
              <span className="flex items-center justify-center rounded-full bg-white/90 p-1">
                <WordPicture choice={choice} size={56} />
              </span>
              <span className="font-display text-sm font-extrabold text-white [text-shadow:0_1px_2px_rgb(0_0_0_/_0.4)]" lang="en">
                {choice.label}
              </span>
              <span aria-hidden className="absolute -bottom-5 h-6 w-0.5 bg-white/80" />
            </motion.button>
          );
        })}
      </div>
    </div>
  );
}

// ---------------------------------------------------------------------------
// Pio says
// ---------------------------------------------------------------------------

export function PioSaysStep({
  lesson,
  rounds,
  lang,
  say,
  record,
  onDone,
}: {
  lesson: EnglishLesson;
  rounds: PioSaysRound[];
  lang: "fr" | "en";
  say: Say;
  record: RecordDevice;
  onDone: () => void;
}) {
  const [index, setIndex] = useState(0);
  const [toast, setToast] = useState<{ good: boolean; text: string } | null>(null);
  const timer = useRef<ReturnType<typeof setTimeout> | null>(null);
  // Le premier geste compte, comme aux ballons : un raté s'écrit une fois.
  const missed = useRef(false);
  useEffect(() => () => {
    if (timer.current) clearTimeout(timer.current);
  }, []);
  const round = rounds[index];

  const order = useCallback(
    (r: PioSaysRound): Utterance => {
      const wordKey = r.target.word?.key ?? "";
      const text = pioSaysOrder(r.target.word ?? { en: r.target.label, kind: "thing" }, r.trap);
      return { ref: { kind: "pioSays", lessonKey: lesson.key, wordKey, trap: r.trap }, text, lang: "en" };
    },
    [lesson.key],
  );

  useEffect(() => {
    if (!round) return;
    if (index === 0) void say([coachUtterance("pioSays", lang), order(round)]);
    else void say([order(round)]);
    // eslint-disable-next-line react-hooks/exhaustive-deps -- un tour = un ordre
  }, [index]);

  if (!round) return null;
  const next = (good: boolean, text: string) => {
    setToast({ good, text });
    timer.current = setTimeout(() => {
      missed.current = false;
      // Au dernier tour, la bulle reste : l'étape s'en va, et un toucher
      // pendant sa sortie ne compte pas une seconde fois.
      if (index + 1 < rounds.length) {
        setToast(null);
        setIndex(index + 1);
      } else onDone();
    }, 1300);
  };
  const miss = () => {
    if (!missed.current) record("pioSays", round.target.itemKey, false);
    missed.current = true;
  };
  const touch = (choice: Choice) => {
    if (toast) return;
    if (round.trap) {
      miss();
      next(false, "Oups ! Pio n'a pas dit « Pio says » : on ne bouge pas.");
    } else if (choice.itemKey === round.target.itemKey) {
      if (!missed.current) record("pioSays", round.target.itemKey, true);
      next(true, "Yes! Well done!");
    } else {
      miss();
      void say([order(round)]);
      setToast({ good: false, text: "Écoute encore…" });
      setTimeout(() => setToast(null), 900);
    }
  };
  const freeze = () => {
    if (toast) return;
    if (round.trap) {
      if (!missed.current) record("pioSays", round.target.itemKey, true);
      next(true, "Bravo ! Pio n'avait pas dit « Pio says ».");
    } else {
      miss();
      void say([order(round)]);
      setToast({ good: false, text: "Pio a dit « Pio says » : tu peux toucher !" });
      setTimeout(() => setToast(null), 1200);
    }
  };

  return (
    <div className="flex flex-col gap-4">
      <CoachBubble coachKey="pioSays" lang={lang} onSay={(u) => void say(u)} />
      <div className="relative rounded-3xl bg-gradient-to-b from-sky-200 to-sky-400 p-4 shadow-inner">
        <button type="button" onClick={() => void say([order(round)])} className="mb-3 flex w-full items-center justify-center gap-2 rounded-2xl bg-white/90 py-2 font-display text-lg font-extrabold text-sky-900" lang="en">
          <Volume2 className="h-5 w-5" /> {order(round).text}
        </button>
        <div className="grid grid-cols-3 gap-3">
          {round.options.map((choice) => (
            <motion.button
              key={choice.itemKey}
              type="button"
              whileTap={{ scale: 0.92 }}
              onClick={() => touch(choice)}
              className="flex flex-col items-center gap-1 rounded-3xl bg-white p-2 shadow-md ring-2 ring-white"
              aria-label={choice.label}
            >
              <WordPicture choice={choice} size={60} />
              <span className="font-display text-sm font-bold text-sky-900" lang="en">{choice.label}</span>
            </motion.button>
          ))}
        </div>
        <AnimatePresence>
          {toast && (
            <motion.div
              role="status"
              initial={{ scale: 0.6, opacity: 0 }}
              animate={{ scale: 1, opacity: 1 }}
              exit={{ opacity: 0 }}
              className={`absolute inset-x-6 top-1/2 -translate-y-1/2 rounded-2xl px-4 py-3 text-center font-display text-lg font-bold text-white shadow-xl ${toast.good ? "bg-green-600" : "bg-orange-500"}`}
            >
              {toast.text}
            </motion.div>
          )}
        </AnimatePresence>
      </div>
      <GameButton tone="white" size="lg" onClick={freeze} icon={<Hand className="h-5 w-5" />}>
        Je ne bouge pas !
      </GameButton>
    </div>
  );
}

// ---------------------------------------------------------------------------
// Parler au micro : répéter, répondre, épeler — avec l'aide qui monte
// ---------------------------------------------------------------------------

type SpeakVerdict =
  | { kind: "judged"; verdict: "ok" | "close" | "retry"; heard: string; marks: { word: string; status: string }[]; letters: { expected: string; heard: string | null; status: string }[]; firstWrong: number | null; saidWord: boolean; tip: string | null }
  | { kind: "practice"; url: string | null }
  | { kind: "message"; text: string };

const TIP_COACH: Record<string, CoachKey> = { h: "tip_h", th: "tip_th", plural_s: "tip_plural_s" };

export function SpeakTask({
  lesson,
  item,
  lang,
  say,
  question,
  canRecord,
  picture = null,
  onDone,
}: {
  lesson: EnglishLesson;
  item: LessonItem;
  lang: "fr" | "en";
  say: Say;
  /** La question de l'ami avant une réponse (une réplique de la scène). */
  question?: { text: string; index: number } | null;
  /** Faux pour le personnel : il écoute, il ne s'enregistre pas. */
  canRecord: boolean;
  /**
   * « What is it? » (jeu 7) : l'image seule, sans le modèle. Le mot écrit et la
   * voix de Pio n'arrivent qu'en aide, ou après le premier essai.
   */
  picture?: Choice | null;
  onDone: () => void;
}) {
  const [tries, setTries] = useState(0);
  const [revealed, setRevealed] = useState(!picture);
  const [verdict, setVerdict] = useState<SpeakVerdict | null>(null);
  const [passable, setPassable] = useState(!canRecord);
  const isSpell = item.kind === "spell";
  const isLetter = item.kind === "letter";
  const coachKey: CoachKey = picture
    ? picture.word?.kind === "color"
      ? "whatColour"
      : "whatIsIt"
    : isSpell
      ? "spell"
      : item.key.startsWith("r:")
        ? "rolePlay"
        : item.kind === "answer"
        ? "answer"
        : item.kind === "hello"
          ? "hello"
          : "repeat";
  const model = useMemo(() => itemUtterance(lesson, item), [item, lesson]);
  const expectedLetters = useMemo(
    () => (isSpell || isLetter ? item.expected.toUpperCase().replace(/[^A-Z]/g, "").split("") : []),
    [isLetter, isSpell, item.expected],
  );

  const intro = useCallback(() => {
    const parts: Utterance[] = [coachUtterance(coachKey, lang)];
    if (question) parts.push({ ref: { kind: "line", lessonKey: lesson.key, index: question.index }, text: question.text, lang: "en" });
    else if (!picture) parts.push(model);
    // « What is it? » : la question en anglais aussi, jamais la réponse.
    if (picture && lang === "fr") parts.push(coachUtterance(coachKey, "en"));
    void say(parts);
  }, [coachKey, lang, lesson.key, model, picture, question, say]);

  useEffect(() => {
    intro();
    // eslint-disable-next-line react-hooks/exhaustive-deps -- une consigne par item
  }, [item.key]);

  const onOutcome = useCallback(
    (outcome: MicOutcome) => {
      if (outcome.kind === "silent") {
        setVerdict({ kind: "message", text: "Je n'entends rien du tout. Un adulte peut vérifier que le micro est autorisé." });
        void say([coachUtterance("silence", "fr")]);
        return;
      }
      if (outcome.kind === "blocked") {
        setPassable(true);
        setVerdict({
          kind: "message",
          text:
            outcome.reason === "quota"
              ? "Pio a beaucoup écouté aujourd'hui. Continue sans le micro, on reprend demain."
              : outcome.reason === "denied"
                ? "Le micro n'est pas autorisé. Un adulte peut l'autoriser ; tu peux continuer sans."
                : "Ce téléphone ne permet pas d'enregistrer. Continue sans le micro.",
        });
        return;
      }
      if (outcome.kind === "practice") {
        // Pas de juge : l'enfant se réécoute et compare avec Pio. Rien n'est noté.
        setPassable(true);
        setVerdict({ kind: "practice", url: outcome.url });
        return;
      }
      if (outcome.kind === "talk") return; // la conversation a son propre écran
      const r = outcome.result;
      const attempt = tries + 1;
      setTries(attempt);
      setRevealed(true);
      setVerdict({ kind: "judged", verdict: r.verdict, heard: r.heard, marks: r.marks, letters: r.letters, firstWrong: r.firstWrong, saidWord: r.saidWord, tip: r.tip });

      if (r.verdict === "ok") {
        setPassable(true);
        void say([coachUtterance(BRAVOS[attempt % BRAVOS.length], lang)]);
        return;
      }
      if (r.verdict === "close") {
        // En CM, « presque » demande un essai de plus ; avant, il compte comme réussi.
        if (lesson.stage < 3 || attempt >= 2) setPassable(true);
        const parts: Utterance[] = [coachUtterance("almost", lang)];
        // En CE, Pio redit le modèle une fois (section 7).
        if (lesson.stage === 2) parts.push(model);
        if (r.tip && TIP_COACH[r.tip]) parts.push(coachUtterance(TIP_COACH[r.tip], "fr"));
        if (r.firstWrong !== null && expectedLetters[r.firstWrong]) {
          parts.push(coachUtterance("letter_tip", "fr"), { ref: { kind: "letter", letter: expectedLetters[r.firstWrong] }, text: expectedLetters[r.firstWrong], lang: "en" });
        }
        void say(parts);
        return;
      }
      // Pas encore : l'aide monte d'un cran à chaque essai.
      if (attempt === 1) void say([coachUtterance(r.saidWord ? "said_word" : "louder", "fr"), model]);
      else if (attempt === 2) void say([coachUtterance("retry", lang), model], { rate: 0.75 });
      else {
        setPassable(true);
        void say([coachUtterance("later", "fr")]);
      }
    },
    [expectedLetters, lang, lesson.stage, model, say, tries],
  );

  const judged = verdict?.kind === "judged" ? verdict : null;
  return (
    <div className="flex flex-col gap-4">
      <CoachBubble
        coachKey={coachKey}
        lang={lang}
        cheer={judged?.verdict === "ok"}
        onSay={(u) => void say(u)}
        extra={
          question ? (
            <p className="mt-1 rounded-xl bg-sky-50 px-3 py-1.5 font-display text-base font-bold text-sky-900" lang="en">
              {question.text}
            </p>
          ) : null
        }
      />

      <div className="flex flex-col items-center gap-3 rounded-3xl border-4 border-amber-200 bg-gradient-to-b from-white to-amber-50 px-4 py-4 shadow-md">
        {isSpell || isLetter ? (
          <div className="flex flex-wrap justify-center gap-2">
            {expectedLetters.map((letter, i) => {
              const mark = judged?.letters[i];
              const tone = !mark
                ? "border-sky-300 bg-white text-sky-900"
                : mark.status === "ok"
                  ? "border-green-500 bg-green-50 text-green-800"
                  : "border-orange-500 bg-orange-50 text-orange-700 ring-4 ring-orange-200";
              return (
                <span key={i} className={`flex h-14 w-12 flex-col items-center justify-center rounded-2xl border-4 font-display text-3xl font-black ${tone}`}>
                  {letter}
                  {mark && mark.status !== "ok" && <span className="text-[10px] font-bold">{mark.heard ?? "?"}</span>}
                </span>
              );
            })}
          </div>
        ) : picture ? (
          <div className="flex flex-col items-center gap-2">
            <motion.div initial={{ scale: 0.5, rotate: -8 }} animate={{ scale: 1, rotate: 0 }} transition={{ type: "spring" }}>
              <WordPicture choice={picture} size={132} />
            </motion.div>
            {revealed ? (
              <p className="text-center font-display text-3xl font-black text-sky-900" lang="en">
                {item.en}
              </p>
            ) : (
              <p className="font-display text-4xl font-black text-sky-300">?</p>
            )}
          </div>
        ) : (
          <p className="text-center font-display text-3xl font-black text-sky-900" lang="en">
            {item.en}
          </p>
        )}
        {item.kind === "answer" && item.expected !== item.en && (
          <p className="text-center text-sm text-amber-900">
            Dis-le avec tes mots : <span className="font-bold" lang="en">{item.expected.replace(/\{name\}/g, "…").replace(/\{age\}|\{number\}/g, "…").replace(/\{place\}/g, "…").replace(/\{word\}/g, "…")}</span>
          </p>
        )}
        {revealed && <p className="text-center text-sm text-amber-800">{item.fr}</p>}
        <div className="flex gap-2">
          <GameButton
            tone="sky"
            onClick={() => {
              setRevealed(true);
              void say([model]);
            }}
            icon={<Volume2 className="h-5 w-5" />}
          >
            {revealed ? "Écouter Pio" : "Aide : écouter Pio"}
          </GameButton>
          {revealed && (
            <GameButton tone="white" onClick={() => void say([model], { rate: 0.7 })} icon={<Snail className="h-5 w-5" />} ariaLabel="Écouter lentement">
              Lentement
            </GameButton>
          )}
        </div>
      </div>

      {canRecord && !(judged?.verdict === "ok") && (
        <EnglishMic key={`${item.key}-${tries}`} lessonKey={lesson.key} itemKey={item.key} onOutcome={onOutcome} />
      )}

      <AnimatePresence mode="wait">
        {verdict && (
          <motion.div
            key={JSON.stringify(verdict).slice(0, 60)}
            initial={{ y: 30, opacity: 0 }}
            animate={{ y: 0, opacity: 1 }}
            className={`rounded-3xl border-4 px-4 py-3 ${
              judged?.verdict === "ok"
                ? "border-green-400 bg-green-50"
                : judged?.verdict === "close"
                  ? "border-orange-300 bg-orange-50"
                  : "border-sky-300 bg-sky-50"
            }`}
          >
            {judged && (
              <>
                <p className="font-display text-2xl font-black text-amber-950">
                  {judged.verdict === "ok" ? "Great! C'est ça !" : judged.verdict === "close" ? "Presque !" : "On réessaie ensemble"}
                </p>
                {judged.marks.length > 0 && judged.heard && (
                  <div className="mt-2 flex flex-wrap gap-1.5">
                    {judged.marks.filter((m) => !m.word.startsWith("{")).map((m, i) => (
                      <span
                        key={i}
                        lang="en"
                        className={`rounded-xl border-2 px-2 py-0.5 font-display text-base font-bold ${
                          m.status === "ok" ? "border-green-500 text-green-800" : m.status === "close" ? "border-dashed border-orange-500 text-orange-700" : "border-dotted border-slate-400 text-slate-500"
                        }`}
                      >
                        {m.word}
                      </span>
                    ))}
                  </div>
                )}
                {judged.heard ? (
                  <p className="mt-2 text-sm text-slate-600">Pio a entendu : « <span lang="en">{judged.heard}</span> »</p>
                ) : (
                  // Une transcription vide : Pio n'a rien compris, ce n'est pas une erreur de l'enfant.
                  <p className="mt-2 text-sm font-semibold text-sky-900">
                    Pio n&apos;a rien entendu de clair. Attends que les barres bougent, puis parle fort, tout près du micro.
                  </p>
                )}
                {judged.tip && judged.tip in TIP_COACH && <p className="mt-1 text-sm font-semibold text-orange-800">💡 {tipText(judged.tip)}</p>}
                {judged.saidWord && <p className="mt-1 text-sm font-semibold text-sky-800">Tu as dit le mot ! Maintenant, dis ses lettres une par une.</p>}
                {judged.verdict === "retry" && tries >= 3 && <p className="mt-1 text-sm text-sky-800">Tu progresses ! On le redira plus tard.</p>}
              </>
            )}
            {verdict.kind === "practice" && (
              <div className="flex flex-col gap-2">
                <p className="font-display text-lg font-bold text-sky-900">Écoute ta voix, puis celle de Pio.</p>
                <div className="flex gap-2">
                  {verdict.url && (
                    <GameButton tone="white" onClick={() => void new Audio(verdict.url as string).play().catch(() => {})} icon={<RotateCcw className="h-5 w-5" />}>
                      Ma voix
                    </GameButton>
                  )}
                  <GameButton tone="sky" onClick={() => void say([model])} icon={<Volume2 className="h-5 w-5" />}>
                    Pio
                  </GameButton>
                </div>
              </div>
            )}
            {verdict.kind === "message" && <p className="font-semibold text-sky-900">{verdict.text}</p>}
          </motion.div>
        )}
      </AnimatePresence>

      {passable ? (
        <GameButton tone="green" size="lg" onClick={onDone} icon={<Play className="h-5 w-5" />}>
          {lang === "en" ? "Next" : "Continuer"}
        </GameButton>
      ) : (
        <button type="button" onClick={onDone} className="mx-auto text-sm font-semibold text-amber-800 underline underline-offset-4">
          Je n&apos;ai pas de micro : continuer sans parler
        </button>
      )}
    </div>
  );
}

function tipText(tip: string): string {
  if (tip === "h") return "Le h se souffle, comme sur une vitre : hhh.";
  if (tip === "th") return "Pour th, mets le bout de ta langue entre tes dents.";
  return "On entend le s à la fin du mot.";
}

// ---------------------------------------------------------------------------
// Épeler au toucher (jeu 11) : l'épellation sans micro
// ---------------------------------------------------------------------------

/**
 * Pio épelle le mot ; l'enfant touche les lettres dans l'ordre. Une lettre
 * juste se pose dans sa case et se fait entendre ; une lettre fausse secoue la
 * tuile et Pio redit la lettre attendue. La note est celle du premier essai :
 * sans faute du début à la fin, l'épellation est réussie.
 */
export function TapSpellStep({
  item,
  tiles,
  lang,
  say,
  record,
  onDone,
}: {
  item: LessonItem;
  tiles: string[];
  lang: "fr" | "en";
  say: Say;
  record: RecordDevice;
  onDone: () => void;
}) {
  const word = useMemo(() => item.expected.toUpperCase().replace(/[^A-Z]/g, ""), [item.expected]);
  const [placed, setPlaced] = useState(0);
  const [used, setUsed] = useState<Set<number>>(new Set());
  const [shake, setShake] = useState<number | null>(null);
  const missed = useRef(false);
  const done = placed >= word.length;

  const spell = useCallback(() => void say(spelledUtterances(word), { rate: 0.85 }), [say, word]);

  useEffect(() => {
    void say([coachUtterance("tapSpell", lang), ...spelledUtterances(word)], { rate: 0.9 });
    // eslint-disable-next-line react-hooks/exhaustive-deps -- une consigne en entrant
  }, []);

  const tap = (letter: string, i: number) => {
    if (done || used.has(i)) return;
    if (letter === word[placed]) {
      const next = placed + 1;
      setUsed((prev) => new Set(prev).add(i));
      setPlaced(next);
      const sound: Utterance = { ref: { kind: "letter", letter }, text: letter, lang: "en" };
      if (next >= word.length) {
        record("tap", item.key, !missed.current);
        void say([sound, coachUtterance(BRAVOS[next % BRAVOS.length], lang)]);
      } else {
        void say([sound]);
      }
    } else {
      missed.current = true;
      setShake(i);
      setTimeout(() => setShake(null), 450);
      void say([{ ref: { kind: "letter", letter: word[placed] }, text: word[placed], lang: "en" }]);
    }
  };

  return (
    <div className="flex flex-col gap-4">
      <CoachBubble coachKey="tapSpell" lang={lang} cheer={done} onSay={(u) => void say(u)} />
      <div className="flex flex-col items-center gap-4 rounded-3xl border-4 border-amber-200 bg-gradient-to-b from-white to-amber-50 px-4 py-5 shadow-md">
        <div role="img" className="flex flex-wrap justify-center gap-2" aria-label={`Le mot, ${placed} lettres sur ${word.length}`}>
          {word.split("").map((letter, i) => (
            <motion.span
              key={i}
              animate={i < placed ? { scale: [0.6, 1.15, 1], rotate: [0, -6, 0] } : { scale: 1 }}
              className={`flex h-14 w-11 items-center justify-center rounded-2xl border-4 font-display text-3xl font-black ${
                i < placed ? "border-green-500 bg-green-50 text-green-800" : i === placed ? "border-dashed border-sky-400 bg-sky-50 text-transparent" : "border-dashed border-amber-200 bg-white text-transparent"
              }`}
            >
              {i < placed ? letter : "·"}
            </motion.span>
          ))}
        </div>
        {done && (
          <motion.p initial={{ scale: 0.6, opacity: 0 }} animate={{ scale: 1, opacity: 1 }} className="font-display text-2xl font-black text-green-700" lang="en">
            {item.en}
          </motion.p>
        )}
        <GameButton tone="white" onClick={spell} icon={<Ear className="h-5 w-5" />}>
          {lang === "en" ? "Listen again" : "Réécouter"}
        </GameButton>
      </div>
      {!done && (
        <div className="grid grid-cols-5 gap-2 sm:gap-3">
          {tiles.map((letter, i) => (
            <motion.button
              key={i}
              type="button"
              disabled={used.has(i)}
              onClick={() => tap(letter, i)}
              whileTap={{ scale: 0.9 }}
              animate={shake === i ? { x: [0, -8, 8, -4, 0] } : used.has(i) ? { scale: 0.85, opacity: 0.25 } : { scale: 1, opacity: 1 }}
              aria-label={`Lettre ${letter}`}
              className="btn-chunky flex aspect-square min-h-12 items-center justify-center rounded-2xl border-[3px] border-white bg-gradient-to-b from-sky-300 to-sky-500 font-display text-2xl font-black text-white shadow-md sm:text-3xl"
              style={{ "--btn-depth": "#075985" } as React.CSSProperties}
            >
              {letter}
            </motion.button>
          ))}
        </div>
      )}
      {done && (
        <GameButton tone="green" size="lg" onClick={onDone} icon={<Play className="h-5 w-5" />}>
          {lang === "en" ? "Next" : "Continuer"}
        </GameButton>
      )}
    </div>
  );
}
