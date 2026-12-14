"use client";

/**
 * LE DÉFI DU JOUR ET L'ENTRAÎNEMENT — `/student/anglais/entrainement?mode=jour|libre`.
 *
 * Une manche courte sur les mots de l'album (`lib/english/practice.ts`) :
 * des ballons (les mots dus d'abord), deux mots épelés à partir du CE1, puis
 * une chose à nommer au micro. Rien de neuf : on fait revenir ce qui est appris.
 *
 *   - `mode=jour` : le défi du jour, le même toute la journée. Des étoiles, et
 *     des cauris une fois par jour (`english.lessons.finishPractice`) ;
 *   - `mode=libre` : l'entraînement. Une nouvelle manche à chaque fois, sans
 *     cauris, autant que l'enfant veut.
 *
 * Les deux allument le feu de camp du jour. Les réponses des ballons font
 * aussi avancer la révision des mots dus (`recordReview`, sans effet sur un
 * mot qui n'est pas encore dû). Comme partout : jamais « faux », rien ne bloque.
 */

import { Suspense, useCallback, useMemo, useRef, useState } from "react";
import Link from "next/link";
import { useSearchParams } from "next/navigation";
import { useMutation, useQuery } from "convex/react";
import { AnimatePresence, motion } from "framer-motion";
import { useConfetti } from "@/components/student/game-kit/use-confetti";
import { Dumbbell, RotateCcw, Star, Sun, X } from "lucide-react";
import { api } from "@/convex/_generated/api";
import { coachText } from "@/convex/english/coach";
import { buildPractice, practiceTotal, type PracticeSet } from "@/lib/english/practice";
import { choiceOfWord } from "@/lib/english/session";
import { PIO_CHEER, PIO_HELLO, WORLD, sceneOf } from "@/lib/english/world";
import { GameButton } from "@/components/student/game/game-button";
import { coachUtterance } from "@/components/english/coach";
import { BalloonsStep, SpeakTask, type RecordDevice } from "@/components/english/steps";
import { useEnglishVoice } from "@/components/english/use-english-voice";

type Mode = "jour" | "libre";
type Phase = "balloons" | "listen" | "speak" | "end";

export default function EnglishPracticePage() {
  return (
    <Suspense fallback={<Loading />}>
      <PracticeScreen />
    </Suspense>
  );
}

function Loading() {
  return (
    <div className="flex min-h-[60vh] flex-col items-center justify-center gap-3">
      {/* eslint-disable-next-line @next/next/no-img-element -- vignette, export statique */}
      <img src={PIO_HELLO} alt="" className="h-32 w-24 animate-bounce object-contain" />
      <p className="font-display text-lg font-bold text-amber-950">Pio prépare tes mots…</p>
    </div>
  );
}

function Message({ children }: { children: React.ReactNode }) {
  return (
    <div className="mx-auto flex max-w-md flex-col items-center gap-4 p-6 text-center">
      {/* eslint-disable-next-line @next/next/no-img-element -- vignette, export statique */}
      <img src={PIO_HELLO} alt="" className="h-32 w-24 object-contain" />
      <p className="font-display text-xl font-bold text-amber-950">{children}</p>
      <GameButton href="/student/anglais" tone="sky">
        Retour au camp
      </GameButton>
    </div>
  );
}

type Path = NonNullable<ReturnType<typeof useQuery<typeof api.english.lessons.getPath>>>;

function PracticeScreen() {
  const mode: Mode = useSearchParams().get("mode") === "jour" ? "jour" : "libre";
  const path = useQuery(api.english.lessons.getPath);
  const [round, setRound] = useState(0);

  if (path === undefined) return <Loading />;
  if (!path.enabled) return <Message>Le module d&apos;anglais n&apos;est pas ouvert pour ce compte.</Message>;
  if (!path.isStudent) return <Message>Le défi du jour et l&apos;entraînement se jouent avec un compte élève.</Message>;
  return <PracticeRound key={`${mode}-${round}`} mode={mode} round={round} path={path} onAgain={() => setRound((r) => r + 1)} />;
}

/** Une manche : elle se fige à son début, une réponse (qui change l'album) ne la refait pas. */
function PracticeRound({ mode, round, path, onAgain }: { mode: Mode; round: number; path: Path; onAgain: () => void }) {
  const [frozen] = useState(() => {
    if (!path.days) return null;
    const completed = path.progress.filter((p) => p.status === "completed").map((p) => p.lessonKey);
    const set = buildPractice({
      learnedWordKeys: path.learnedWordKeys,
      dueWordKeys: path.dueWordKeys,
      completedLessonKeys: completed,
      // Le défi du jour : la même manche toute la journée. L'entraînement : une nouvelle à chaque fois.
      seed: mode === "jour" ? `daily:${path.days.today}` : `practice:${Date.now()}:${round}`,
    });
    return set ? { set, dayKey: path.days.today, due: path.dueWordKeys } : null;
  });
  if (!frozen) return <Message>Finis d&apos;abord une leçon : ton album a besoin de mots pour jouer.</Message>;
  return <PracticePlayer mode={mode} set={frozen.set} dayKey={frozen.dayKey} dueWordKeys={frozen.due} onAgain={onAgain} />;
}

function PracticePlayer({
  mode,
  set,
  dayKey,
  dueWordKeys,
  onAgain,
}: {
  mode: Mode;
  set: PracticeSet;
  dayKey: string;
  dueWordKeys: readonly string[];
  onAgain: () => void;
}) {
  const lesson = set.lesson;
  const world = WORLD[lesson.stage];
  // L'immersion : consignes en français en CI-CP, en anglais ensuite.
  const lang: "fr" | "en" = lesson.stage === 1 ? "fr" : "en";
  const { say } = useEnglishVoice();
  const recordReview = useMutation(api.english.lessons.recordReview);
  const finishPractice = useMutation(api.english.lessons.finishPractice);

  const phases = useMemo<Phase[]>(() => {
    const out: Phase[] = ["balloons"];
    if (set.listen.length > 0) out.push("listen");
    if (set.speak) out.push("speak");
    return out;
  }, [set]);
  const [phaseIndex, setPhaseIndex] = useState(0);
  const phase: Phase = phaseIndex < phases.length ? phases[phaseIndex] : "end";
  const correct = useRef(0);
  const due = useMemo(() => new Set(dueWordKeys), [dueWordKeys]);
  const [result, setResult] = useState<{ stars: number; cauris: number } | null>(null);
  const [error, setError] = useState<string | null>(null);

  const record: RecordDevice = useCallback(
    (_activity, itemKey, ok) => {
      // Une note par tour : celle du premier geste (`BalloonsStep`).
      if (ok) correct.current += 1;
      const wordKey = itemKey.replace(/^w:/, "");
      if (itemKey.startsWith("w:") && due.has(wordKey)) {
        void recordReview({ wordKey, correct: ok }).catch(() => {});
      }
    },
    [due, recordReview],
  );

  // Les confettis de toute l'appli : plafonnés par le budget du jeu.
  const confetti = useConfetti();
  const finish = useCallback(async () => {
    setError(null);
    try {
      const outcome = await finishPractice({
        mode: mode === "jour" ? "daily" : "practice",
        ...(mode === "jour" ? { dayKey } : {}),
        correct: correct.current,
        total: Math.max(1, practiceTotal(set)),
      });
      setResult({ stars: outcome.stars, cauris: outcome.cauris });
      void say([coachUtterance(mode === "jour" ? "daily_done" : "practice_done", lang)]);
      confetti({ particleCount: 90, spread: 70, origin: { y: 0.6 } });
    } catch (e) {
      const message = e instanceof Error ? e.message.replace(/^.*ConvexError: /, "") : "La manche n'a pas pu se terminer.";
      setError(message);
    }
  }, [confetti, dayKey, finishPractice, lang, mode, say, set]);

  const next = useCallback(() => {
    setPhaseIndex((i) => {
      const n = i + 1;
      if (n >= phases.length) void finish();
      return n;
    });
  }, [finish, phases.length]);

  const progress = Math.round((Math.min(phaseIndex, phases.length) / phases.length) * 100);
  const title = mode === "jour" ? "Le défi du jour" : "S'entraîner";

  return (
    <div className="relative min-h-dvh overflow-hidden" style={{ background: "#fff7e0" }}>
      {/* eslint-disable-next-line @next/next/no-img-element -- décor plein écran, export statique */}
      <img src={sceneOf(lesson)} alt="" aria-hidden className="pointer-events-none fixed inset-0 h-full w-full object-cover opacity-35 blur-[2px]" />
      <div className="pointer-events-none fixed inset-0 bg-gradient-to-b from-sky-900/30 via-amber-50/40 to-amber-100/80" />

      <div className="relative mx-auto flex max-w-xl flex-col gap-4 px-4 pb-10 pt-4">
        <header className="flex items-center gap-3">
          <Link href="/student/anglais" aria-label="Quitter" className="flex h-11 w-11 shrink-0 items-center justify-center rounded-full border-[3px] border-amber-200 bg-amber-50 shadow">
            <X className="h-5 w-5 text-amber-900" />
          </Link>
          <div className="h-4 flex-1 overflow-hidden rounded-full border-2 border-white/80 bg-white/50">
            <motion.div className="h-full rounded-full" style={{ background: world.color }} animate={{ width: `${result ? 100 : progress}%` }} />
          </div>
        </header>
        <h1 className="flex items-center gap-2 font-display text-2xl font-black text-amber-950">
          {mode === "jour" ? <Sun className="h-6 w-6 text-orange-500" aria-hidden /> : <Dumbbell className="h-6 w-6 text-sky-600" aria-hidden />}
          {title}
        </h1>

        <AnimatePresence mode="wait">
          <motion.div key={result ? "end" : phase} initial={{ x: 40, opacity: 0 }} animate={{ x: 0, opacity: 1 }} exit={{ x: -40, opacity: 0 }}>
            {result ? (
              <EndScreen mode={mode} stars={result.stars} cauris={result.cauris} lang={lang} onAgain={onAgain} />
            ) : phase === "balloons" ? (
              <BalloonsStep
                lesson={lesson}
                rounds={set.balloons}
                lang={lang}
                say={say}
                record={record}
                activity="review"
                coach={mode === "jour" ? "daily_intro" : "practice_intro"}
                onDone={next}
              />
            ) : phase === "listen" ? (
              <BalloonsStep lesson={lesson} rounds={set.listen} lang={lang} say={say} record={record} activity="listen" onDone={next} />
            ) : phase === "speak" && set.speak ? (
              <SpeakTask
                lesson={set.speak.lesson}
                item={set.speak.item}
                lang={lang}
                say={say}
                canRecord
                picture={choiceOfWord(set.speak.word)}
                onDone={next}
              />
            ) : (
              <Loading />
            )}
          </motion.div>
        </AnimatePresence>
        {error && (
          <div className="flex flex-col items-center gap-2">
            <p className="rounded-2xl bg-orange-100 px-3 py-2 text-center font-semibold text-orange-900">{error}</p>
            <GameButton tone="white" onClick={() => void finish()}>
              Réessayer
            </GameButton>
          </div>
        )}
      </div>
    </div>
  );
}

function EndScreen({ mode, stars, cauris, lang, onAgain }: { mode: Mode; stars: number; cauris: number; lang: "fr" | "en"; onAgain: () => void }) {
  const line = coachText(mode === "jour" ? "daily_done" : "practice_done", lang);
  const other = lang === "en" ? coachText(mode === "jour" ? "daily_done" : "practice_done", "fr").text : null;
  return (
    <div className="flex flex-col items-center gap-4 rounded-[2rem] border-4 border-white bg-gradient-to-b from-sky-100 to-amber-50 p-6 text-center shadow-xl">
      <motion.img src={PIO_CHEER} alt="Pio est content" initial={{ y: 30, scale: 0.6 }} animate={{ y: [0, -12, 0], scale: 1 }} transition={{ y: { repeat: Infinity, duration: 1.4 } }} className="h-40 w-28 object-contain drop-shadow-xl" />
      <p className="font-display text-2xl font-black text-amber-950" lang={line.lang}>
        {line.text}
      </p>
      {other && <p className="-mt-2 text-sm font-semibold text-amber-800/80">{other}</p>}
      <div role="img" className="flex gap-1" aria-label={`${stars} étoile${stars > 1 ? "s" : ""} sur 3`}>
        {[1, 2, 3].map((n) => (
          <motion.span key={n} initial={{ scale: 0 }} animate={{ scale: 1 }} transition={{ delay: 0.3 * n, type: "spring" }}>
            <Star className={`h-11 w-11 ${n <= stars ? "fill-yellow-400 text-yellow-500" : "text-amber-200"}`} />
          </motion.span>
        ))}
      </div>
      {cauris > 0 && <p className="rounded-full bg-amber-100 px-4 py-1 font-display font-bold text-amber-900">+{cauris} cauris</p>}
      <div className="flex w-full flex-col gap-2">
        {mode === "libre" ? (
          <GameButton tone="green" size="lg" onClick={onAgain} icon={<RotateCcw className="h-5 w-5" />}>
            Encore une manche
          </GameButton>
        ) : (
          <GameButton href="/student/anglais/entrainement?mode=libre" tone="sky" size="lg" icon={<Dumbbell className="h-5 w-5" />}>
            S&apos;entraîner encore
          </GameButton>
        )}
        <GameButton href="/student/anglais" tone="white">
          Retour au camp
        </GameButton>
      </div>
    </div>
  );
}
