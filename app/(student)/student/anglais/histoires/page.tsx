"use client";

/**
 * LES HISTOIRES DE PIO — `/student/anglais/histoires` (la bibliothèque) et
 * `/student/anglais/histoires?key=<histoire>` (la lecture).
 *
 * Une histoire par thème et par étape (`convex/english/stories.ts`), lue page
 * après page par l'ami du pays (Lamin, Ama ou Tunde) et Pio, chacun avec sa voix : la phrase
 * s'allume mot après mot pendant la lecture, les choses nommées sont en image,
 * la traduction est à la demande. Une question à la fin, avec trois images.
 * Comme partout : jamais « faux », on réécoute et on retrouve.
 *
 * Une histoire s'ouvre quand la leçon de son thème est finie, ou quand l'enfant
 * a commencé plus haut ; il peut la relire autant qu'il veut. La bibliothèque
 * montre l'étape de l'enfant d'abord, puis celles d'avant (le personnel : tout). La finir allume le feu de camp du jour
 * (`finishPractice`, mode « story »), sans cauris.
 *
 * La clé est un paramètre, pas un segment : l'application est un export
 * statique (même choix que la leçon).
 */

import { Suspense, useCallback, useEffect, useRef, useState } from "react";
import Link from "next/link";
import { useSearchParams } from "next/navigation";
import { useMutation, useQuery } from "convex/react";
import { AnimatePresence, motion } from "framer-motion";
import { useConfetti } from "@/components/student/game-kit/use-confetti";
import { ArrowLeft, ArrowRight, BookOpen, Ear, Languages, Lock, RotateCcw, X } from "lucide-react";
import { api } from "@/convex/_generated/api";
import { getStory, storiesOfStage, storyOpen, type EnglishStory } from "@/convex/english/stories";
import { stageOfLevel, type Stage } from "@/convex/english/levels";
import { getLesson } from "@/convex/english/curriculum";
import { getWord } from "@/convex/english/words";
import { choiceOfWord, seeded, shuffle, type Choice } from "@/lib/english/session";
import { PIO_CHEER, PIO_HELLO, WORLD } from "@/lib/english/world";
import { GameButton } from "@/components/student/game/game-button";
import { WordPicture } from "@/components/english/word-picture";
import { coachUtterance } from "@/components/english/coach";
import { useEnglishVoice, type Utterance } from "@/components/english/use-english-voice";

/** Où vit l'ami de chaque étape, pour le titre de son rayon. */
const WHERE: Readonly<Record<Stage, string>> = { 1: "en Gambie", 2: "au Ghana", 3: "au Nigeria" };

/** La lecture d'un mot, à peu près : sert à allumer la phrase mot après mot. */
const MS_PER_WORD = 430;

export default function EnglishStoriesPage() {
  return (
    <Suspense fallback={<Loading />}>
      <StoriesScreen />
    </Suspense>
  );
}

function Loading() {
  return (
    <div className="flex min-h-[60vh] flex-col items-center justify-center gap-3">
      {/* eslint-disable-next-line @next/next/no-img-element -- vignette, export statique */}
      <img src={PIO_HELLO} alt="" className="h-32 w-24 animate-bounce object-contain" />
      <p className="font-display text-lg font-bold text-amber-950">Pio ouvre la bibliothèque…</p>
    </div>
  );
}

function StoriesScreen() {
  const key = useSearchParams().get("key");
  const path = useQuery(api.english.lessons.getPath);
  if (path === undefined) return <Loading />;
  if (!path.enabled) {
    return (
      <div className="mx-auto flex max-w-md flex-col items-center gap-4 p-6 text-center">
        <p className="font-display text-xl font-bold">Le module d&apos;anglais n&apos;est pas ouvert pour ce compte.</p>
        <GameButton href="/student/home" tone="sky">Retour au camp</GameButton>
      </div>
    );
  }
  const completed = new Set(path.progress.filter((p) => p.status === "completed").map((p) => p.lessonKey));
  // Le personnel parcourt tout, comme le chemin.
  const isOpen = (story: EnglishStory) => !path.isStudent || storyOpen(story, completed, path.floor);
  const story = key ? getStory(key) : null;
  if (story && isOpen(story)) return <StoryReader key={story.key} story={story} isStudent={path.isStudent} />;
  // L'étape de l'enfant d'abord, puis celles d'avant ; le personnel voit tout.
  const own = path.isStudent ? stageOfLevel(path.level) : 3;
  const stages = ([3, 2, 1] as const).filter((s) => s <= own);
  return <Library isOpen={isOpen} stages={stages} />;
}

// ---------------------------------------------------------------------------
// La bibliothèque
// ---------------------------------------------------------------------------

function Library({ isOpen, stages }: { isOpen: (story: EnglishStory) => boolean; stages: readonly Stage[] }) {
  const world = WORLD[stages[0] ?? 1];
  return (
    <div className="relative min-h-dvh overflow-hidden" style={{ background: "#fff7e0" }}>
      {/* eslint-disable-next-line @next/next/no-img-element -- décor plein écran, export statique */}
      <img src={world.scene} alt="" aria-hidden className="pointer-events-none fixed inset-0 h-full w-full object-cover opacity-30 blur-[2px]" />
      <div className="relative mx-auto flex max-w-xl flex-col gap-4 px-4 pb-10 pt-4">
        <header className="flex items-center gap-3">
          <Link href="/student/anglais" aria-label="Retour au camp d'anglais" className="flex h-11 w-11 shrink-0 items-center justify-center rounded-full border-[3px] border-amber-200 bg-amber-50 shadow">
            <ArrowLeft className="h-5 w-5 text-amber-900" />
          </Link>
          <div>
            <h1 className="font-display text-2xl font-black text-amber-950" lang="en">Story time</h1>
            <p className="text-sm font-semibold text-amber-900">Les histoires de Pio et de ses amis</p>
          </div>
        </header>
        {stages.map((stage) => (
          <section key={stage} className="flex flex-col gap-2" aria-label={`Les histoires de ${WORLD[stage].friend}`}>
            <h2 className="flex items-center gap-2 font-display text-lg font-black text-amber-950">
              {/* eslint-disable-next-line @next/next/no-img-element -- vignette, export statique */}
              <img src={WORLD[stage].friendImage} alt="" className="h-9 w-9 rounded-full border-2 border-white object-cover shadow" />
              <span>
                Avec {WORLD[stage].friend}, {WHERE[stage]}
                <span className="ml-1 text-sm font-bold text-amber-800">· {WORLD[stage].classes}</span>
              </span>
            </h2>
            <div className="grid grid-cols-2 gap-3">
              {storiesOfStage(stage).map((story, i) => {
                const open = isOpen(story);
                const cover = getWord(story.question.answer);
                const lesson = getLesson(story.unlockAfter);
                const body = (
                  <>
                    <span className="flex h-20 items-center justify-center">
                      {cover ? <WordPicture choice={choiceOfWord(cover)} size={64} /> : <BookOpen className="h-12 w-12 text-amber-700" />}
                    </span>
                    <span className="font-display text-base font-extrabold leading-tight text-amber-950" lang="en">
                      {story.title}
                    </span>
                    <span className="text-xs font-semibold text-amber-800">{story.titleFr}</span>
                    {!open && (
                      <span className="mt-1 inline-flex items-center gap-1 rounded-full bg-amber-900/10 px-2 py-0.5 text-[11px] font-bold text-amber-900">
                        <Lock className="h-3 w-3" aria-hidden /> Après « {lesson?.title ?? "la leçon"} »
                      </span>
                    )}
                  </>
                );
                return (
                  <motion.div key={story.key} initial={{ y: 20, opacity: 0 }} animate={{ y: 0, opacity: 1 }} transition={{ delay: 0.04 * i }}>
                    {open ? (
                      <Link
                        href={`/student/anglais/histoires?key=${story.key}`}
                        className="btn-chunky flex h-full flex-col items-center gap-1 rounded-3xl border-4 border-white bg-gradient-to-b from-amber-50 to-amber-100 p-3 text-center shadow-lg"
                        style={{ "--btn-depth": "#d9b46a" } as React.CSSProperties}
                      >
                        {body}
                      </Link>
                    ) : (
                      <div aria-disabled className="flex h-full flex-col items-center gap-1 rounded-3xl border-4 border-white/70 bg-white/60 p-3 text-center opacity-75 grayscale">
                        {body}
                      </div>
                    )}
                  </motion.div>
                );
              })}
            </div>
          </section>
        ))}
      </div>
    </div>
  );
}

// ---------------------------------------------------------------------------
// La lecture
// ---------------------------------------------------------------------------

function pageUtterance(story: EnglishStory, index: number): Utterance {
  const text = index < story.pages.length ? story.pages[index].en : story.question.en;
  return { ref: { kind: "story", storyKey: story.key, index }, text, lang: "en" };
}

function wordChoice(key: string): Choice | null {
  const word = getWord(key);
  return word ? choiceOfWord(word) : null;
}

function StoryReader({ story, isStudent }: { story: EnglishStory; isStudent: boolean }) {
  const { say, stop } = useEnglishVoice();
  const finishPractice = useMutation(api.english.lessons.finishPractice);
  const [page, setPage] = useState(0);
  const [lit, setLit] = useState<number | null>(null);
  const [french, setFrench] = useState(false);
  const [speaking, setSpeaking] = useState(false);
  const atQuestion = page >= story.pages.length;
  const [done, setDone] = useState(false);
  const runRef = useRef(0);
  const world = WORLD[story.stage];

  const read = useCallback(
    async (index: number) => {
      const run = ++runRef.current;
      const words = index < story.pages.length ? story.pages[index].en.split(/\s+/).length : 0;
      setSpeaking(true);
      setLit(0);
      // La phrase s'allume mot après mot, au rythme d'une lecture posée.
      const timer = setInterval(() => {
        setLit((w) => (w === null || w + 1 >= words ? w : w + 1));
      }, MS_PER_WORD);
      await say([pageUtterance(story, index)]);
      clearInterval(timer);
      if (runRef.current === run) {
        setSpeaking(false);
        setLit(null);
      }
    },
    [say, story],
  );

  useEffect(() => {
    // La page se lit en entrant, au tour suivant de la boucle.
    const start = setTimeout(() => void read(page), 0);
    const runs = runRef;
    return () => {
      clearTimeout(start);
      runs.current += 1;
    };
    // eslint-disable-next-line react-hooks/exhaustive-deps -- une lecture par page
  }, [page]);

  // Les confettis de toute l'appli : plafonnés par le budget du jeu.
  const confetti = useConfetti();
  const finish = useCallback(
    async (firstTry: boolean) => {
      setDone(true);
      confetti({ particleCount: 90, spread: 70, origin: { y: 0.6 } });
      if (!isStudent) return;
      try {
        await finishPractice({ mode: "story", correct: firstTry ? 1 : 0, total: 1 });
      } catch {
        // Sans réseau, l'histoire est lue quand même : seul le feu de camp attendra.
      }
    },
    [confetti, finishPractice, isStudent],
  );

  const current = atQuestion ? null : story.pages[page];
  const speaker = current?.speaker ?? "P";

  return (
    <div className="relative min-h-dvh overflow-hidden" style={{ background: "#fff7e0" }}>
      <div className="relative mx-auto flex max-w-xl flex-col gap-4 px-4 pb-10 pt-4">
        <header className="flex items-center gap-3">
          <Link
            href="/student/anglais/histoires"
            onClick={() => stop()}
            aria-label="Retour à la bibliothèque"
            className="flex h-11 w-11 shrink-0 items-center justify-center rounded-full border-[3px] border-amber-200 bg-amber-50 shadow"
          >
            <X className="h-5 w-5 text-amber-900" />
          </Link>
          <div className="flex flex-1 gap-1">
            {[...story.pages, null].map((_, i) => (
              <span key={i} className="h-2.5 flex-1 rounded-full" style={{ background: i <= page || done ? world.color : "rgb(120 53 15 / 0.15)" }} />
            ))}
          </div>
        </header>
        <h1 className="font-display text-2xl font-black text-amber-950" lang="en">
          {story.title}
        </h1>

        <AnimatePresence mode="wait">
          <motion.div key={done ? "end" : page} initial={{ x: 40, opacity: 0 }} animate={{ x: 0, opacity: 1 }} exit={{ x: -40, opacity: 0 }}>
            {done ? (
              <StoryEnd
                story={story}
                onAgain={() => {
                  setDone(false);
                  setPage(0);
                  if (page === 0) void read(0);
                }}
              />
            ) : atQuestion ? (
              <StoryQuestion story={story} say={say} onReplay={() => void read(story.pages.length)} onDone={finish} />
            ) : current ? (
              <div className="flex flex-col gap-3">
                <div className="relative h-[min(460px,58dvh)] overflow-hidden rounded-[2rem] border-4 border-white shadow-xl">
                  {/* eslint-disable-next-line @next/next/no-img-element -- décor, export statique */}
                  <img src={world.scene} alt="" className="absolute inset-0 h-full w-full object-cover" />
                  <button
                    type="button"
                    onClick={() => setFrench(!french)}
                    className="absolute right-3 top-3 z-10 inline-flex items-center gap-1 rounded-full bg-white/90 px-3 py-1 text-xs font-bold text-sky-900 shadow"
                  >
                    <Languages className="h-3.5 w-3.5" /> {french ? "Sans français" : "En français ?"}
                  </button>
                  {current.pictures.length > 0 && (
                    <div className="absolute inset-x-0 top-14 flex justify-center gap-3">
                      {current.pictures.map((key, i) => {
                        const choice = wordChoice(key);
                        if (!choice) return null;
                        return (
                          <motion.button
                            key={key}
                            type="button"
                            initial={{ scale: 0.4, opacity: 0 }}
                            animate={{ scale: 1, opacity: 1 }}
                            transition={{ delay: 0.2 + 0.15 * i, type: "spring" }}
                            onClick={() => void say([{ ref: { kind: "word", wordKey: key }, text: choice.label, lang: "en" }])}
                            aria-label={choice.label}
                            className="flex flex-col items-center gap-1 rounded-3xl border-4 border-white bg-white/90 p-2 shadow-lg"
                          >
                            <WordPicture choice={choice} size={72} />
                            <span className="font-display text-sm font-bold text-amber-950" lang="en">
                              {choice.label}
                            </span>
                          </motion.button>
                        );
                      })}
                    </div>
                  )}
                  <motion.img
                    src={speaker === "P" && speaking ? PIO_CHEER : PIO_HELLO}
                    alt="Pio"
                    animate={speaker === "P" && speaking ? { y: [0, -10, 0] } : { y: 0 }}
                    transition={{ duration: 0.6, repeat: speaker === "P" && speaking ? Infinity : 0 }}
                    className="absolute bottom-2 left-3 h-36 w-24 object-contain drop-shadow-xl"
                  />
                  <motion.img
                    src={world.friendImage}
                    alt={world.friend}
                    animate={speaker === "F" && speaking ? { y: [0, -10, 0] } : { y: 0 }}
                    transition={{ duration: 0.6, repeat: speaker === "F" && speaking ? Infinity : 0 }}
                    className="absolute bottom-2 right-3 h-36 w-28 object-contain drop-shadow-xl"
                  />
                </div>
                <button
                  type="button"
                  onClick={() => void read(page)}
                  className={`rounded-3xl border-4 bg-white px-4 py-3 text-left shadow-md ${speaker === "F" ? "border-yellow-400" : "border-sky-300"}`}
                >
                  <span className="block text-[11px] font-black uppercase tracking-wide text-slate-500">{speaker === "F" ? world.friend : "Pio"}</span>
                  <span className="block font-display text-xl font-bold leading-snug text-slate-900" lang="en">
                    {current.en.split(/\s+/).map((word, i) => (
                      <span key={i} className={`rounded px-0.5 transition-colors ${lit === i ? "bg-yellow-300" : ""}`}>
                        {word}{" "}
                      </span>
                    ))}
                  </span>
                  {french && <span className="mt-1 block text-sm text-slate-600">{current.fr}</span>}
                </button>
                <div className="flex gap-3">
                  {page > 0 && (
                    <button
                      type="button"
                      onClick={() => setPage(page - 1)}
                      aria-label="Page d'avant"
                      className="flex h-12 w-12 shrink-0 items-center justify-center self-center rounded-full border-[3px] border-amber-200 bg-white shadow"
                    >
                      <ArrowLeft className="h-5 w-5 text-amber-900" />
                    </button>
                  )}
                  <GameButton tone="white" onClick={() => void read(page)} icon={<Ear className="h-5 w-5" />}>
                    Again
                  </GameButton>
                  <GameButton tone="sky" size="lg" className="flex-1" onClick={() => setPage(page + 1)} icon={<ArrowRight className="h-5 w-5" />}>
                    {page + 1 < story.pages.length ? "Next" : "Question"}
                  </GameButton>
                </div>
              </div>
            ) : null}
          </motion.div>
        </AnimatePresence>
      </div>
    </div>
  );
}

function StoryQuestion({
  story,
  say,
  onReplay,
  onDone,
}: {
  story: EnglishStory;
  say: ReturnType<typeof useEnglishVoice>["say"];
  onReplay: () => void;
  onDone: (firstTry: boolean) => void;
}) {
  const [options] = useState<Choice[]>(() =>
    shuffle([story.question.answer, ...story.question.others], seeded(`${story.key}:question`))
      .map(wordChoice)
      .filter((c): c is Choice => c !== null),
  );
  const [wrong, setWrong] = useState<string | null>(null);
  const [found, setFound] = useState(false);
  const missed = useRef(false);

  const pick = (choice: Choice) => {
    if (found) return;
    if (choice.word?.key === story.question.answer) {
      setFound(true);
      void say([coachUtterance("bravo1", "en")]);
      setTimeout(() => onDone(!missed.current), 900);
    } else {
      // Jamais « faux » : la question revient, l'enfant cherche encore.
      missed.current = true;
      setWrong(choice.itemKey);
      setTimeout(() => setWrong(null), 500);
      onReplay();
    }
  };

  return (
    <div className="flex flex-col gap-4">
      <div className="flex items-start gap-2">
        {/* eslint-disable-next-line @next/next/no-img-element -- Pio, export statique */}
        <img src={PIO_HELLO} alt="Pio" className="h-20 w-14 shrink-0 object-contain" />
        <div className="rounded-3xl border-4 border-sky-300 bg-white px-4 py-3 shadow-md">
          <p className="font-display text-xl font-bold text-slate-900" lang="en">
            {story.question.en}
          </p>
          <p className="text-sm text-slate-600">{story.question.fr}</p>
        </div>
      </div>
      <GameButton tone="white" onClick={onReplay} icon={<Ear className="h-5 w-5" />}>
        Réécouter
      </GameButton>
      <div className="grid grid-cols-3 gap-3">
        {options.map((choice) => (
          <motion.button
            key={choice.itemKey}
            type="button"
            onClick={() => pick(choice)}
            aria-label={choice.label}
            animate={
              found && choice.word?.key === story.question.answer
                ? { scale: [1, 1.15, 1] }
                : wrong === choice.itemKey
                  ? { x: [0, -8, 8, -4, 0] }
                  : {}
            }
            className={`flex flex-col items-center gap-1 rounded-3xl border-4 bg-white p-2 shadow-lg ${found && choice.word?.key === story.question.answer ? "border-green-400" : "border-amber-200"}`}
          >
            <WordPicture choice={choice} size={64} />
            <span className="font-display text-sm font-bold text-amber-950" lang="en">
              {choice.label}
            </span>
          </motion.button>
        ))}
      </div>
    </div>
  );
}

function StoryEnd({ story, onAgain }: { story: EnglishStory; onAgain: () => void }) {
  return (
    <div className="flex flex-col items-center gap-4 rounded-[2rem] border-4 border-white bg-gradient-to-b from-sky-100 to-amber-50 p-6 text-center shadow-xl">
      <motion.img src={PIO_CHEER} alt="Pio est content" initial={{ y: 30, scale: 0.6 }} animate={{ y: [0, -12, 0], scale: 1 }} transition={{ y: { repeat: Infinity, duration: 1.4 } }} className="h-40 w-28 object-contain drop-shadow-xl" />
      <p className="font-display text-2xl font-black text-amber-950" lang="en">
        The end!
      </p>
      <p className="font-display text-base font-bold text-amber-900">Tu as lu « {story.titleFr} » en anglais !</p>
      <div className="flex w-full flex-col gap-2">
        <GameButton onClick={onAgain} tone="green" size="lg" icon={<RotateCcw className="h-5 w-5" />}>
          Relire l&apos;histoire
        </GameButton>
        <GameButton href="/student/anglais/histoires" tone="sky" icon={<BookOpen className="h-5 w-5" />}>
          Autres histoires
        </GameButton>
        <GameButton href="/student/anglais" tone="white">
          Retour au camp
        </GameButton>
      </div>
    </div>
  );
}
