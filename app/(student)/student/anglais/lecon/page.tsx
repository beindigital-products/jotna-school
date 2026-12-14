"use client";

/**
 * UNE LEÇON D'ANGLAIS — `/student/anglais/lecon?key=<leçon>`.
 *
 * Le déroulé vient de `lib/english/session.ts` (bonjour, scène, mots, jeux,
 * parole, défi, album) ; chaque étape est un jeu de `components/english/steps`.
 * Le contenu est du code, déjà dans le paquet ; le serveur reçoit les
 * tentatives et clôt la leçon (étoiles, album, cauris).
 *
 * L'URL porte la clé en paramètre, pas en segment : l'application est un
 * export statique (Capacitor), où une route `[key]` n'existe pas sans
 * `generateStaticParams`. Même choix que la leçon d'arabe.
 */

import { Suspense, useCallback, useEffect, useRef, useState } from "react";
import Link from "next/link";
import { useSearchParams } from "next/navigation";
import { useMutation, useQuery } from "convex/react";
import { AnimatePresence, motion } from "framer-motion";
import { useConfetti } from "@/components/student/game-kit/use-confetti";
import { ArrowRight, Languages, Map, Star, X } from "lucide-react";
import { api } from "@/convex/_generated/api";
import { ENGLISH_CURRICULUM, LESSON_ORDER, getLesson, type EnglishLesson } from "@/convex/english/curriculum";
import { isLessonUnlocked } from "@/convex/english/progressRules";
import { buildSession, choiceOfWord, reviewRounds, type Step } from "@/lib/english/session";
import { PIO_CHEER, WORLD, sceneOf } from "@/lib/english/world";
import { GameButton } from "@/components/student/game/game-button";
import { CoachBubble, coachUtterance } from "@/components/english/coach";
import { BalloonsStep, PioSaysStep, SpeakTask, TapSpellStep, WordsStep, type RecordDevice } from "@/components/english/steps";
import { WordPicture } from "@/components/english/word-picture";
import { useEnglishVoice } from "@/components/english/use-english-voice";
import { LessonIntro, LondonFinale, StampCinematic, TravelCinematic } from "@/components/english/cinematics";
import { ChantStep, SortStep, StoryStep } from "@/components/english/more-games";
import { endsStage, travelBefore } from "@/lib/english/cinema";

type Cinema = "travel" | "intro" | "stamp" | "finale" | null;

/** Un vol ne se joue qu'une fois par appareil : rejouer une leçon ne refait pas le voyage. */
function flightKey(lesson: EnglishLesson): string | null {
  const flight = travelBefore(lesson);
  return flight ? `jotna.en.flight.${flight.from}-${flight.to}` : null;
}

function flightSeen(key: string): boolean {
  try {
    return window.localStorage.getItem(key) === "1";
  } catch {
    return false;
  }
}

function markFlightSeen(key: string) {
  try {
    window.localStorage.setItem(key, "1");
  } catch {
    // Stockage refusé : le vol se rejouera, ce n'est pas grave.
  }
}

export default function EnglishLessonPage() {
  return (
    <Suspense fallback={<Loading />}>
      <LessonScreen />
    </Suspense>
  );
}

function Loading() {
  return (
    <div className="flex min-h-[60vh] flex-col items-center justify-center gap-3">
      {/* eslint-disable-next-line @next/next/no-img-element -- vignette, export statique */}
      <img src="/images/anglais/pio-hello.webp" alt="" className="h-32 w-24 animate-bounce object-contain" />
      <p className="font-display text-lg font-bold text-amber-950">Pio prépare la leçon…</p>
    </div>
  );
}

function LessonScreen() {
  const key = useSearchParams().get("key") ?? "";
  const lesson = getLesson(key);
  const path = useQuery(api.english.lessons.getPath);
  if (!lesson) {
    return (
      <div className="mx-auto max-w-md p-6 text-center">
        <p className="font-display text-xl font-bold">Cette leçon n&apos;existe pas.</p>
        <GameButton href="/student/anglais" tone="sky">Retour au voyage</GameButton>
      </div>
    );
  }
  if (path === undefined) return <Loading />;
  if (!path.enabled) {
    return (
      <div className="mx-auto max-w-md p-6 text-center">
        <p className="font-display text-xl font-bold">Le module d&apos;anglais n&apos;est pas ouvert pour ce compte.</p>
        <GameButton href="/student/home" tone="sky">Retour au camp</GameButton>
      </div>
    );
  }
  const completed = new Set(path.progress.filter((p) => p.status === "completed").map((p) => p.lessonKey));
  const open = isLessonUnlocked({ order: LESSON_ORDER, index: lesson.index, completed, floor: path.floor });
  if (!open) {
    return (
      <div className="mx-auto flex max-w-md flex-col items-center gap-4 p-6 text-center">
        <p className="font-display text-xl font-bold text-amber-950">Cette étape n&apos;est pas encore ouverte. Termine celle d&apos;avant !</p>
        <GameButton href="/student/anglais" tone="sky">Retour au voyage</GameButton>
      </div>
    );
  }
  return <LessonPlayer key={lesson.key} lesson={lesson} isStudent={path.isStudent} dueWordKeys={path.dueWordKeys} />;
}

function LessonPlayer({ lesson, isStudent, dueWordKeys }: { lesson: EnglishLesson; isStudent: boolean; dueWordKeys: readonly string[] }) {
  // Le déroulé se fige à l'arrivée : la révision du jour (les mots dus à ce
  // moment-là) ouvre la leçon, et ne change pas quand l'enfant y répond.
  const [steps] = useState<Step[]>(() => {
    const review = isStudent ? reviewRounds(dueWordKeys, lesson.key) : [];
    const session = buildSession(lesson);
    return review.length > 0 ? [{ kind: "review", rounds: review }, ...session] : session;
  });
  const [index, setIndex] = useState(0);
  const [finished, setFinished] = useState<{ stars: number; cauris: number } | null>(null);
  // Le film d'abord : le vol vers un nouveau pays (une fois), puis le générique.
  const [cinema, setCinema] = useState<Cinema>(() => {
    const key = flightKey(lesson);
    return key && !flightSeen(key) ? "travel" : "intro";
  });
  const [error, setError] = useState<string | null>(null);
  const { say } = useEnglishVoice();
  const recordAttempt = useMutation(api.english.lessons.recordAttempt);
  const completeLesson = useMutation(api.english.lessons.completeLesson);
  const recordReview = useMutation(api.english.lessons.recordReview);
  // L'immersion : le français en CI-CP, l'anglais ensuite (avec « En français ? »).
  const lang: "fr" | "en" = lesson.stage === 1 ? "fr" : "en";
  const world = WORLD[lesson.stage];

  const record: RecordDevice = useCallback(
    (activity, itemKey, correct) => {
      if (!isStudent) return;
      // La révision porte sur l'album (un mot), pas sur la leçon.
      if (activity === "review") {
        void recordReview({ wordKey: itemKey.replace(/^w:/, ""), correct }).catch(() => {});
        return;
      }
      void recordAttempt({ lessonKey: lesson.key, activity, itemKey, correct }).catch(() => {});
    },
    [isStudent, lesson.key, recordAttempt, recordReview],
  );

  // Avancer depuis l'étape `from` seulement : un double toucher pendant
  // l'animation de sortie ne saute pas l'étape suivante.
  const next = useCallback((from: number) => setIndex((i) => (i === from ? i + 1 : i)), []);
  const step: Step | undefined = steps[index];

  // Les confettis de toute l'appli : plafonnés par le budget du jeu.
  const confetti = useConfetti();
  const finish = useCallback(async (): Promise<boolean> => {
    setError(null);
    if (!isStudent) {
      setFinished({ stars: 3, cauris: 0 });
      setCinema(endsStage(lesson));
      return true;
    }
    try {
      const outcome = await completeLesson({ lessonKey: lesson.key });
      setFinished({ stars: outcome.stars, cauris: outcome.cauris });
      // La fin d'un pays : le tampon du passeport ; la fin du voyage : Londres.
      const ending = endsStage(lesson);
      setCinema(ending);
      if (!ending) confetti({ particleCount: 120, spread: 80, origin: { y: 0.6 } });
      return true;
    } catch (e) {
      const message = e instanceof Error ? e.message.replace(/^.*ConvexError: /, "") : "La leçon n'a pas pu se terminer.";
      setError(message);
      // Le défi n'a pas pu s'écrire (réseau coupé à ce moment-là) : l'enfant le
      // rejoue au lieu de rester bloqué devant « Finir la leçon ».
      if (/petit défi/.test(message)) {
        const challenge = steps.findIndex((s) => s.kind === "challenge");
        if (challenge >= 0) setIndex(challenge);
      }
      return false;
    }
  }, [confetti, completeLesson, isStudent, lesson, steps]);

  const nextLesson = ENGLISH_CURRICULUM[lesson.index + 1] ?? null;
  const progress = Math.round(((finished ? steps.length : index) / steps.length) * 100);

  return (
    <div className="relative min-h-dvh overflow-hidden" style={{ background: "#fff7e0" }}>
      {/* eslint-disable-next-line @next/next/no-img-element -- décor plein écran, export statique */}
      <img src={sceneOf(lesson)} alt="" aria-hidden className="pointer-events-none fixed inset-0 h-full w-full object-cover opacity-35 blur-[2px]" />
      <div className="pointer-events-none fixed inset-0 bg-gradient-to-b from-sky-900/30 via-amber-50/40 to-amber-100/80" />

      <div className="relative mx-auto flex max-w-xl flex-col gap-4 px-4 pb-10 pt-4">
        <header className="flex items-center gap-3">
          <Link href="/student/anglais" aria-label="Quitter la leçon" className="flex h-11 w-11 shrink-0 items-center justify-center rounded-full border-[3px] border-amber-200 bg-amber-50 shadow">
            <X className="h-5 w-5 text-amber-900" />
          </Link>
          <div className="h-4 flex-1 overflow-hidden rounded-full border-2 border-white/80 bg-white/50">
            <motion.div className="h-full rounded-full" style={{ background: world.color }} animate={{ width: `${progress}%` }} />
          </div>
          <span className="rounded-full bg-white/85 px-3 py-1 font-display text-xs font-bold text-amber-950 shadow">{lesson.className}</span>
        </header>
        <div>
          <p className="font-display text-xs font-bold uppercase tracking-wide text-sky-950/80" lang="en">
            {world.country} · {lesson.themeTitle}
          </p>
          <h1 className="font-display text-2xl font-black text-amber-950">{lesson.title}</h1>
        </div>

        {!isStudent && (
          <p className="rounded-2xl bg-white/80 px-3 py-2 text-sm text-amber-900">
            Vous parcourez la leçon sans élève : rien n&apos;est noté, le micro ne s&apos;enregistre pas.
          </p>
        )}

        {cinema === "travel" && (() => {
          const flight = travelBefore(lesson);
          if (!flight) return null;
          return (
            <TravelCinematic
              from={flight.from}
              to={flight.to}
              say={say}
              onDone={() => {
                const key = flightKey(lesson);
                if (key) markFlightSeen(key);
                setCinema("intro");
              }}
            />
          );
        })()}
        {cinema === "intro" && <LessonIntro lesson={lesson} onDone={() => setCinema(null)} />}
        {cinema === "stamp" && <StampCinematic lesson={lesson} say={say} onDone={() => setCinema(null)} />}
        {cinema === "finale" && <LondonFinale say={say} onDone={() => setCinema(null)} />}

        <AnimatePresence mode="wait">
          <motion.div key={finished ? "end" : index} initial={{ x: 40, opacity: 0 }} animate={{ x: 0, opacity: 1 }} exit={{ x: -40, opacity: 0 }}>
            {finished ? (
              <FinishScreen lesson={lesson} stars={finished.stars} cauris={finished.cauris} nextLesson={nextLesson} isStudent={isStudent} />
            ) : step && cinema === null ? (
              <StepView lesson={lesson} step={step} lang={lang} say={say} record={record} isStudent={isStudent} onDone={() => next(index)} onFinish={finish} />
            ) : null}
          </motion.div>
        </AnimatePresence>
        {error && <p className="rounded-2xl bg-orange-100 px-3 py-2 text-center font-semibold text-orange-900">{error}</p>}
      </div>
    </div>
  );
}

function StepView({
  lesson,
  step,
  lang,
  say,
  record,
  isStudent,
  onDone,
  onFinish,
}: {
  lesson: EnglishLesson;
  step: Step;
  lang: "fr" | "en";
  say: ReturnType<typeof useEnglishVoice>["say"];
  record: RecordDevice;
  isStudent: boolean;
  onDone: () => void;
  onFinish: () => Promise<boolean>;
}) {
  switch (step.kind) {
    case "hello":
      return <SpeakTask lesson={lesson} item={step.item} lang={lang} say={say} canRecord={isStudent} onDone={onDone} />;
    case "scene":
      return <SceneStep lesson={lesson} lang={lang} say={say} onDone={onDone} />;
    case "words":
      return <WordsStep lesson={lesson} choices={step.choices} lang={lang} say={say} onDone={onDone} />;
    case "balloons":
      return <BalloonsStep lesson={lesson} rounds={step.rounds} lang={lang} say={say} record={record} activity="balloon" onDone={onDone} />;
    case "review":
      return <BalloonsStep lesson={lesson} rounds={step.rounds} lang={lang} say={say} record={record} activity="review" onDone={onDone} />;
    case "listenSpell":
      return <BalloonsStep lesson={lesson} rounds={step.rounds} lang={lang} say={say} record={record} activity="listen" onDone={onDone} />;
    case "tapSpell":
      return <TapSpellStep item={step.item} tiles={step.tiles} lang={lang} say={say} record={record} onDone={onDone} />;
    case "challenge":
      return <ChallengeStep lesson={lesson} step={step} lang={lang} say={say} record={record} isStudent={isStudent} onDone={onDone} />;
    case "pioSays":
      return <PioSaysStep lesson={lesson} rounds={step.rounds} lang={lang} say={say} record={record} onDone={onDone} />;
    case "story":
      return <StoryStep lesson={lesson} lines={step.lines} shown={step.shown} lang={lang} say={say} onDone={onDone} />;
    case "sort":
      return <SortStep lesson={lesson} baskets={step.baskets} rounds={step.rounds} lang={lang} say={say} record={record} onDone={onDone} />;
    case "chant":
      return <ChantStep chantKey={step.chantKey} lang={lang} say={say} onDone={onDone} />;
    case "rolePlay":
    case "repeat":
    case "answer":
      return <SpeakSeries lesson={lesson} items={step.items} lang={lang} say={say} isStudent={isStudent} onDone={onDone} />;
    case "spell":
      return <SpeakTask lesson={lesson} item={step.item} lang={lang} say={say} canRecord={isStudent} onDone={onDone} />;
    case "album":
      return <AlbumStep lesson={lesson} step={step} lang={lang} say={say} onFinish={onFinish} />;
  }
}

/** Le petit défi : trois ballons, puis « What is it? » au micro sur une chose de la leçon. */
function ChallengeStep({
  lesson,
  step,
  lang,
  say,
  record,
  isStudent,
  onDone,
}: {
  lesson: EnglishLesson;
  step: Extract<Step, { kind: "challenge" }>;
  lang: "fr" | "en";
  say: ReturnType<typeof useEnglishVoice>["say"];
  record: RecordDevice;
  isStudent: boolean;
  onDone: () => void;
}) {
  const [speaking, setSpeaking] = useState(false);
  const word = step.speak ? lesson.words.find((w) => `w:${w.key}` === step.speak?.key) : undefined;
  if (speaking && step.speak && word) {
    return <SpeakTask lesson={lesson} item={step.speak} lang={lang} say={say} canRecord={isStudent} picture={choiceOfWord(word)} onDone={onDone} />;
  }
  return (
    <BalloonsStep
      lesson={lesson}
      rounds={step.rounds}
      lang={lang}
      say={say}
      record={record}
      activity="challenge"
      onDone={() => (step.speak && word ? setSpeaking(true) : onDone())}
    />
  );
}

/** Plusieurs choses à dire d'affilée : une à la fois. */
function SpeakSeries({
  lesson,
  items,
  lang,
  say,
  isStudent,
  onDone,
}: {
  lesson: EnglishLesson;
  items: Extract<Step, { kind: "repeat" | "rolePlay" }>["items"];
  lang: "fr" | "en";
  say: ReturnType<typeof useEnglishVoice>["say"];
  isStudent: boolean;
  onDone: () => void;
}) {
  const [i, setI] = useState(0);
  const item = items[i];
  if (!item) return null;
  // La question de l'ami, juste avant la réplique de l'enfant dans la scène.
  // Une réplique de la scène (la sienne, `y:`, ou celle de l'ami qu'il joue, `r:`).
  const lineIndex = item.key.startsWith("y:") || item.key.startsWith("r:") ? Number(item.key.slice(2)) : -1;
  const before = lineIndex > 0 ? lesson.scene[lineIndex - 1] : null;
  const question = before && before[0] !== "Y" ? { text: before[1], index: lineIndex - 1 } : null;
  return (
    <SpeakTask
      key={item.key}
      lesson={lesson}
      item={item}
      lang={lang}
      say={say}
      question={question}
      canRecord={isStudent}
      onDone={() => (i + 1 < items.length ? setI(i + 1) : onDone())}
    />
  );
}

/** La scène : l'ami du pays et Pio se parlent, bulle après bulle. */
function SceneStep({ lesson, lang, say, onDone }: { lesson: EnglishLesson; lang: "fr" | "en"; say: ReturnType<typeof useEnglishVoice>["say"]; onDone: () => void }) {
  const [shown, setShown] = useState(0);
  const [playing, setPlaying] = useState<number | null>(null);
  // Un seul déroulé à la fois : chaque lecture (automatique, « Encore », une
  // bulle touchée) prend un numéro ; une ancienne boucle s'arrête d'elle-même.
  const runRef = useRef(0);
  const listRef = useRef<HTMLDivElement | null>(null);
  const [french, setFrench] = useState(lang === "fr");
  const world = WORLD[lesson.stage];

  const playLine = useCallback(
    async (i: number): Promise<boolean> => {
      const line = lesson.scene[i];
      setPlaying(i);
      const done = await say([{ ref: { kind: "line", lessonKey: lesson.key, index: i }, text: line[1], lang: "en" }]);
      setPlaying((p) => (p === i ? null : p));
      return done;
    },
    [lesson, say],
  );

  const playAll = useCallback(
    async (withIntro: boolean) => {
      const run = ++runRef.current;
      if (withIntro && !(await say([coachUtterance("scene", lang)]))) return;
      for (let i = 0; i < lesson.scene.length; i += 1) {
        if (runRef.current !== run) return;
        setShown((s) => Math.max(s, i + 1));
        if (!(await playLine(i)) || runRef.current !== run) return;
      }
    },
    [lang, lesson.scene.length, playLine, say],
  );

  useEffect(() => {
    void playAll(true);
    const runs = runRef;
    return () => {
      runs.current += 1;
    };
    // eslint-disable-next-line react-hooks/exhaustive-deps -- la scène se joue une fois en entrant
  }, []);

  useEffect(() => {
    // La dernière bulle apparue reste visible, même quand la scène est longue.
    const list = listRef.current;
    if (list) list.scrollTop = list.scrollHeight;
  }, [shown]);

  const speaker = playing !== null ? lesson.scene[playing][0] : null;
  return (
    <div className="flex flex-col gap-3">
      <div className="relative h-[min(520px,68dvh)] overflow-hidden rounded-[2rem] border-4 border-white shadow-xl">
        {/* eslint-disable-next-line @next/next/no-img-element -- décor, export statique */}
        <img src={sceneOf(lesson)} alt="" className="absolute inset-0 h-full w-full object-cover" />
        <button
          type="button"
          onClick={() => setFrench(!french)}
          className="absolute right-3 top-3 z-10 inline-flex items-center gap-1 rounded-full bg-white/90 px-3 py-1 text-xs font-bold text-sky-900 shadow"
        >
          <Languages className="h-3.5 w-3.5" /> {french ? "Sans français" : "En français ?"}
        </button>
        {/* Les bulles s'arrêtent au-dessus des personnages : la dernière réplique ne passe jamais derrière Pio. */}
        <div ref={listRef} className="absolute inset-x-3 bottom-40 top-12 flex flex-col gap-2 overflow-y-auto">
          {lesson.scene.slice(0, shown).map((line, i) => {
            const fromFriend = line[0] === "F";
            const fromChild = line[0] === "Y";
            return (
              <motion.button
                key={i}
                type="button"
                initial={{ scale: 0.7, opacity: 0 }}
                animate={{ scale: playing === i ? 1.04 : 1, opacity: 1 }}
                onClick={() => {
                  runRef.current += 1;
                  void playLine(i);
                }}
                className={`max-w-[80%] rounded-2xl border-[3px] px-3 py-2 text-left shadow-md ${
                  fromFriend ? "self-end border-yellow-400 bg-yellow-50" : fromChild ? "self-start border-orange-300 bg-orange-50" : "self-start border-sky-300 bg-sky-50"
                } ${playing === i ? "ring-4 ring-sky-300" : ""}`}
              >
                <span className="block text-[11px] font-black uppercase tracking-wide text-slate-500">{fromFriend ? world.friend : fromChild ? "Toi (avec Pio)" : "Pio"}</span>
                <span className="block font-display text-base font-bold leading-snug text-slate-900" lang="en">{line[1]}</span>
                {french && <span className="block text-xs text-slate-600">{line[2]}</span>}
              </motion.button>
            );
          })}
        </div>
        { }
        <motion.img src="/images/anglais/pio-hello.webp" alt="Pio" animate={speaker === "P" || speaker === "Y" ? { y: [0, -10, 0] } : { y: 0 }} transition={{ duration: 0.6, repeat: speaker === "P" || speaker === "Y" ? Infinity : 0 }} className="absolute bottom-2 left-3 h-36 w-24 object-contain drop-shadow-xl" />
        { }
        <motion.img src={world.friendImage} alt={world.friend} animate={speaker === "F" ? { y: [0, -10, 0] } : { y: 0 }} transition={{ duration: 0.6, repeat: speaker === "F" ? Infinity : 0 }} className="absolute bottom-2 right-3 h-36 w-28 object-contain drop-shadow-xl" />
      </div>
      <div className="flex gap-3">
        <GameButton tone="white" onClick={() => void playAll(false)}>
          Encore
        </GameButton>
        <GameButton tone="sky" size="lg" className="flex-1" onClick={onDone} icon={<ArrowRight className="h-5 w-5" />}>
          {lang === "en" ? "Next" : "Continuer"}
        </GameButton>
      </div>
    </div>
  );
}

function AlbumStep({ lesson, step, lang, say, onFinish }: { lesson: EnglishLesson; step: Extract<Step, { kind: "album" }>; lang: "fr" | "en"; say: ReturnType<typeof useEnglishVoice>["say"]; onFinish: () => Promise<boolean> }) {
  const [busy, setBusy] = useState(false);
  useEffect(() => {
    void say([coachUtterance("album", lang)]);
  }, [lang, say]);
  return (
    <div className="flex flex-col gap-4">
      <CoachBubble coachKey="album" lang={lang} cheer onSay={(u) => void say(u)} />
      {step.choices.length > 0 && (
        <div className="grid grid-cols-3 gap-3 sm:grid-cols-4">
          {step.choices.map((choice, i) => (
            <motion.div
              key={choice.itemKey}
              initial={{ rotate: -12, scale: 0.4, opacity: 0 }}
              animate={{ rotate: 0, scale: 1, opacity: 1 }}
              transition={{ delay: 0.15 * i, type: "spring" }}
              className="flex flex-col items-center gap-1 rounded-3xl border-4 border-amber-300 bg-gradient-to-b from-amber-50 to-amber-100 p-2 shadow-md"
            >
              <WordPicture choice={choice} size={56} />
              <span className="font-display text-sm font-bold text-amber-950" lang="en">{choice.label}</span>
            </motion.div>
          ))}
        </div>
      )}
      <GameButton
        tone="green"
        size="lg"
        disabled={busy}
        onClick={() => {
          setBusy(true);
          // Le bouton reste désactivé après une fin réussie : pas de seconde clôture.
          void onFinish().then((ok) => {
            if (!ok) setBusy(false);
          });
        }}
        icon={<Star className="h-5 w-5" />}
      >
        {lang === "en" ? "Finish the lesson" : "Finir la leçon"}
      </GameButton>
      {lesson.party && <p className="text-center text-sm text-amber-900">Fête finie : un autocollant spécial t&apos;attend dans ton album !</p>}
    </div>
  );
}

function FinishScreen({ lesson, stars, cauris, nextLesson, isStudent }: { lesson: EnglishLesson; stars: number; cauris: number; nextLesson: EnglishLesson | null; isStudent: boolean }) {
  return (
    <div className="flex flex-col items-center gap-4 rounded-[2rem] border-4 border-white bg-gradient-to-b from-sky-100 to-amber-50 p-6 text-center shadow-xl">
      { }
      <motion.img src={PIO_CHEER} alt="Pio est content" initial={{ y: 30, scale: 0.6 }} animate={{ y: [0, -12, 0], scale: 1 }} transition={{ y: { repeat: Infinity, duration: 1.4 } }} className="h-44 w-32 object-contain drop-shadow-xl" />
      <p className="font-display text-3xl font-black text-amber-950" lang="en">Well done!</p>
      <p className="font-display text-lg font-bold text-amber-900">{lesson.title} : c&apos;est fait !</p>
      <div role="img" className="flex gap-1" aria-label={`${stars} étoile${stars > 1 ? "s" : ""} sur 3`}>
        {[1, 2, 3].map((n) => (
          <motion.span key={n} initial={{ scale: 0 }} animate={{ scale: 1 }} transition={{ delay: 0.3 * n, type: "spring" }}>
            <Star className={`h-12 w-12 ${n <= stars ? "fill-yellow-400 text-yellow-500" : "text-amber-200"}`} />
          </motion.span>
        ))}
      </div>
      {isStudent && cauris > 0 && <p className="rounded-full bg-amber-100 px-4 py-1 font-display font-bold text-amber-900">+{cauris} cauris</p>}
      <div className="flex w-full flex-col gap-2">
        {nextLesson && (
          <GameButton href={`/student/anglais/lecon?key=${nextLesson.key}`} tone="green" size="lg" icon={<ArrowRight className="h-5 w-5" />}>
            Leçon suivante
          </GameButton>
        )}
        <GameButton href="/student/anglais/chemin" tone="white" icon={<Map className="h-5 w-5" />}>
          Retour au voyage
        </GameButton>
      </div>
    </div>
  );
}
