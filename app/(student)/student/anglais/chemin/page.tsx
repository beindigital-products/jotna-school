"use client";

/**
 * LE CHEMIN DU VOYAGE EN ANGLAIS — la carte du module, vue par l'enfant.
 *
 * Pio part du camp et monte jusqu'à Londres : la Gambie avec Lamin (CI-CP),
 * le Ghana avec Ama (CE1-CE2), le Nigeria avec Tunde (CM1-CM2). 165 étapes,
 * une leçon chacune, dans l'ordre du programme (docs/module-anglais.md). Même
 * carte de jeu que les matières et le Coran : Pio se tient sur l'étape du
 * jour et y marche quand l'enfant touche une autre étape ; la carte de
 * l'étape se lève en bas, avec LE bouton qui ouvre la leçon.
 *
 * LE NIVEAU OUVRE LE CHEMIN, IL NE LE REMPLIT PAS. Un parent ou le maître peut
 * placer l'enfant plus haut que sa classe ; tout ce qui précède reste ouvert,
 * et rien n'est compté comme fait (`progressRules.isLessonUnlocked`).
 */

import { useMemo, useState } from "react";
import Link from "next/link";
import { useQuery } from "convex/react";
import { AnimatePresence, motion } from "framer-motion";
import { ArrowLeft, BookOpen, Lock, Play, RotateCcw, Stamp, Star, Volume2 } from "lucide-react";
import { api } from "@/convex/_generated/api";
import { ENGLISH_CURRICULUM, LESSON_ORDER, type EnglishLesson } from "@/convex/english/curriculum";
import { LEVEL_INFO } from "@/convex/english/levels";
import { isLessonUnlocked } from "@/convex/english/progressRules";
import { COACH, type CoachKey } from "@/convex/english/coach";
import type { PioState } from "@/components/student/pio";
import { GameButton } from "@/components/student/game/game-button";
import { GameMap, type MapNodeContext } from "@/components/student/world/game-map";
import { TrailNode, type TrailNodeStatus } from "@/components/student/world/trail";
import {
  CountryRibbon,
  ENGLISH_TRAIL,
  JOURNEY_POINTS,
  JourneyBackdrop,
  LONDON_INDEX,
  LONDON_POINT,
  LondonNode,
  StartMark,
} from "@/components/english/journey-map";
import { coachUtterance } from "@/components/english/coach";
import { useEnglishVoice } from "@/components/english/use-english-voice";
import { useDeviceTier } from "@/hooks/use-device-tier";
import { journeyState } from "@/lib/english/journey";
import { GOAL_LONDON, MEDALLION, PIO_HELLO, WORLD } from "@/lib/english/world";

const SHAKE_MS = 480;

export default function EnglishJourneyPage() {
  const path = useQuery(api.english.lessons.getPath);
  const tier = useDeviceTier();
  const [selected, setSelected] = useState<number | null>(null);
  const [shaking, setShaking] = useState<number | null>(null);
  const journey = useMemo(() => journeyState(path?.progress ?? [], path?.floor ?? 0), [path]);

  if (path === undefined) {
    return (
      <div className="flex min-h-[70vh] flex-col items-center justify-center gap-3">
        {/* eslint-disable-next-line @next/next/no-img-element -- vignette, export statique */}
        <img src={PIO_HELLO} alt="" className="h-32 w-24 animate-bounce object-contain" />
        <p className="font-display text-lg font-bold">Pio prépare son sac…</p>
      </div>
    );
  }
  if (!path.enabled) {
    return (
      <div className="mx-auto flex max-w-md flex-col items-center gap-4 p-6 text-center">
        <p className="font-display text-xl font-bold">Le voyage en anglais n&apos;est pas ouvert pour ce compte.</p>
        <GameButton href="/student/home" tone="sky">Retour au camp</GameButton>
      </div>
    );
  }

  const floor = path.floor;
  const { completed, stars, allDone, done } = journey;
  const currentIndex = allDone ? LONDON_INDEX : journey.current.index;
  // Sans rien toucher, la carte montre l'étape du jour ; dès qu'il touche,
  // c'est l'enfant qui choisit. Dérivé, pas posé dans un effet.
  const shown = selected ?? currentIndex;
  const remaining = ENGLISH_CURRICULUM.length - done;

  const statusOf = (lesson: EnglishLesson): TrailNodeStatus => {
    if (completed.has(lesson.key)) return "completed";
    if (!allDone && lesson.key === journey.current.key) return "in_progress";
    return isLessonUnlocked({ order: LESSON_ORDER, index: lesson.index, completed, floor }) ? "available" : "locked";
  };

  function poseAt(index: number): PioState {
    if (index === LONDON_INDEX) return allDone ? "cheer" : "hello";
    const lesson = ENGLISH_CURRICULUM[index];
    return lesson && completed.has(lesson.key) ? "cheer" : "hello";
  }

  function shake(index: number) {
    setSelected(index);
    setShaking(index);
    window.setTimeout(() => setShaking(null), SHAKE_MS);
  }

  function renderNode(ctx: MapNodeContext) {
    if (ctx.index === LONDON_INDEX) {
      return (
        <LondonNode
          key="london"
          reached={allDone}
          remaining={remaining}
          selected={shown === LONDON_INDEX}
          onSelect={() => {
            if (allDone) ctx.walkTo();
            else setSelected(LONDON_INDEX);
          }}
        />
      );
    }
    const lesson = ENGLISH_CURRICULUM[ctx.index];
    const status = statusOf(lesson);
    const firstOfStage = ctx.index === 0 || ENGLISH_CURRICULUM[ctx.index - 1].stage !== lesson.stage;
    return (
      <div key={lesson.key}>
        {firstOfStage && <CountryRibbon world={WORLD[lesson.stage]} x={ctx.x} y={ctx.y} />}
        {ctx.index === 0 && <StartMark y={ctx.y} />}
        <TrailNode
          x={ctx.x}
          y={ctx.y}
          index={ctx.index}
          status={status}
          stars={stars.get(lesson.key) ?? 0}
          label={lesson.title}
          selected={shown === ctx.index}
          shaking={shaking === ctx.index}
          onSelect={() => {
            if (status === "locked") {
              shake(ctx.index);
              return;
            }
            ctx.walkTo();
          }}
        />
      </div>
    );
  }

  const level = LEVEL_INFO[path.level];

  return (
    // Plein écran : le module est une route « focus », sans en-tête ni barre du bas.
    <div className="fixed inset-x-0 bottom-0 top-[env(safe-area-inset-top)]">
    <GameMap
      layout={ENGLISH_TRAIL}
      count={JOURNEY_POINTS}
      initialPioIndex={currentIndex}
      currentIndex={currentIndex}
      onArrive={(index) => setSelected(index)}
      poseAt={poseAt}
      renderNode={renderNode}
      pioSize={96}
      endPoint={LONDON_POINT}
      backdrop={<JourneyBackdrop tier={tier} />}
      frameImage={WORLD[journey.current.stage].zone}
      className="h-full w-full"
      hud={
        <>
          <div className="pointer-events-none absolute left-3 top-3 z-20 flex max-w-[calc(100%-5rem)] flex-col items-start gap-2">
            <div className="flex max-w-full items-center gap-2">
              <Link
                href="/student/anglais"
                aria-label="Retour au camp d'anglais"
                className="btn-chunky pointer-events-auto flex h-11 w-11 shrink-0 items-center justify-center rounded-full border-[3px] border-white bg-gradient-to-b from-amber-50 to-amber-200 text-amber-900 focus-visible:outline-none focus-visible:ring-4 focus-visible:ring-sky-300"
                style={{ "--btn-depth": "#c9a35a" } as React.CSSProperties}
              >
                <ArrowLeft className="h-6 w-6" strokeWidth={3} aria-hidden />
              </Link>
              <div className="pointer-events-auto flex min-w-0 items-center gap-2.5 rounded-full border-[3px] border-white bg-gradient-to-br from-sky-600 to-sky-800 py-1 pl-1.5 pr-4 text-white shadow-lg">
                {/* eslint-disable-next-line @next/next/no-img-element -- vignette du module */}
                <img src={MEDALLION} alt="" className="h-9 w-9 shrink-0 rounded-full border-2 border-amber-200 object-cover" />
                <div className="min-w-0">
                  <h1 lang="en" className="text-outline truncate font-display text-lg font-extrabold leading-tight">
                    The journey
                  </h1>
                  <p className="truncate font-display text-xs font-bold opacity-95">
                    {level.title} · {done}/{ENGLISH_CURRICULUM.length}
                    {journey.totalStars > 0 && (
                      <>
                        {" · "}
                        <Star className="-mt-0.5 inline h-3.5 w-3.5 fill-yellow-300 text-yellow-300" aria-hidden /> {journey.totalStars}
                      </>
                    )}
                  </p>
                </div>
              </div>
            </div>
            <div className="pointer-events-auto flex flex-wrap items-center gap-2 pl-[3.25rem]">
              <Link
                href="/student/anglais/album"
                className="btn-chunky inline-flex h-9 items-center gap-1.5 rounded-full border-[3px] border-white bg-gradient-to-b from-teal-400 to-teal-600 px-3 font-display text-sm font-extrabold text-white"
                style={{ "--btn-depth": "#115e59" } as React.CSSProperties}
              >
                <BookOpen className="h-4 w-4" aria-hidden />
                {path.wordsDue > 0 ? `${path.wordsDue} à revoir` : "Album"}
              </Link>
              <Link
                href="/student/anglais/passeport"
                aria-label="Mon passeport"
                className="btn-chunky inline-flex h-9 items-center gap-1.5 rounded-full border-[3px] border-white bg-gradient-to-b from-red-500 to-red-700 px-3 font-display text-sm font-extrabold text-amber-100"
                style={{ "--btn-depth": "#7f1d1d" } as React.CSSProperties}
              >
                <Stamp className="h-4 w-4" aria-hidden />
                <span lang="en">Passport</span>
              </Link>
            </div>
          </div>

          <div className="pointer-events-none absolute inset-x-0 bottom-0 z-20 p-3 pb-[calc(env(safe-area-inset-bottom)+0.75rem)]">
            <AnimatePresence mode="wait">
              <motion.div
                key={shown}
                className="pointer-events-auto mx-auto max-w-lg"
                initial={{ opacity: 0, y: 40 }}
                animate={{ opacity: 1, y: 0 }}
                exit={{ opacity: 0, y: 40 }}
                transition={{ duration: 0.22 }}
                onPointerDown={(e) => e.stopPropagation()}
              >
                {shown === LONDON_INDEX ? (
                  <LondonCard reached={allDone} remaining={remaining} />
                ) : (
                  <LessonCard
                    lesson={ENGLISH_CURRICULUM[shown]}
                    status={statusOf(ENGLISH_CURRICULUM[shown])}
                    stars={stars.get(ENGLISH_CURRICULUM[shown].key) ?? 0}
                    firstEver={done === 0}
                  />
                )}
              </motion.div>
            </AnimatePresence>
          </div>
        </>
      }
    />
    </div>
  );
}

function LessonCard({
  lesson,
  status,
  stars,
  firstEver,
}: {
  lesson: EnglishLesson;
  status: TrailNodeStatus;
  stars: number;
  firstEver: boolean;
}) {
  const world = WORLD[lesson.stage];
  const isLocked = status === "locked";
  const isDone = status === "completed";
  const isCurrent = status === "in_progress";
  return (
    <div className="rounded-3xl border-[3px] bg-white/95 p-4 shadow-xl backdrop-blur" style={{ borderColor: isLocked ? "#e5e7eb" : world.color }}>
      <div className="flex items-start gap-3">
        {/* eslint-disable-next-line @next/next/no-img-element -- l'ami du pays */}
        <img src={world.friendImage} alt="" className={`h-16 w-12 shrink-0 object-contain ${isLocked ? "grayscale" : ""}`} />
        <div className="min-w-0 flex-1">
          <p className="truncate font-display text-xs font-extrabold uppercase tracking-wide" style={{ color: isLocked ? "#6b7280" : world.color }}>
            <span lang="en">{world.country}</span> · {lesson.className} · étape {lesson.index + 1}
          </p>
          <h2 className="font-display text-lg font-extrabold leading-tight text-amber-950">{lesson.title}</h2>
          <p className="mt-0.5 line-clamp-2 text-sm text-amber-900/80">
            {lesson.themeTitle}
            {lesson.party ? " · leçon de fête" : ""}
          </p>
          <div className="mt-2 flex flex-wrap items-center gap-2 font-display text-xs font-bold">
            {isDone && (
              <span className="inline-flex items-center gap-1 rounded-full bg-green-100 px-2.5 py-1 text-green-800">
                Faite
                {stars > 0 && (
                  <>
                    {" · "}
                    <Star className="h-3 w-3 fill-yellow-500 text-yellow-500" aria-hidden /> {stars}
                  </>
                )}
              </span>
            )}
            {isCurrent && <span className="rounded-full bg-orange-100 px-2.5 py-1 text-orange-800">L&apos;étape du jour</span>}
            {isLocked && (
              <span className="inline-flex items-center gap-1 rounded-full bg-gray-100 px-2.5 py-1 text-gray-600">
                <Lock className="h-3 w-3" aria-hidden /> Termine l&apos;étape d&apos;avant
              </span>
            )}
          </div>
        </div>
      </div>
      {!isLocked && (
        <div className="mt-3">
          <GameButton
            href={`/student/anglais/lecon?key=${lesson.key}`}
            tone={isDone ? "white" : "sky"}
            size="lg"
            className="w-full"
            icon={isDone ? <RotateCcw className="h-5 w-5" aria-hidden /> : <Play className="h-5 w-5 fill-current" aria-hidden />}
            ariaLabel={isDone ? `Refaire ${lesson.title}` : `Commencer ${lesson.title}`}
          >
            {isDone ? "Rejouer" : isCurrent && !firstEver ? "Continuer" : "Let's go!"}
          </GameButton>
        </div>
      )}
    </div>
  );
}

/** La carte de Londres : où en est l'enfant, et Pio qui le dit en anglais. */
function LondonCard({ reached, remaining }: { reached: boolean; remaining: number }) {
  const { say } = useEnglishVoice();
  const key: CoachKey = reached ? "goal_london_reached" : "goal_london";
  const line: { fr: string; en?: string } = COACH[key];
  return (
    <div className="rounded-3xl border-[3px] border-amber-300 bg-gradient-to-br from-indigo-950 via-violet-900 to-indigo-900 p-4 text-white shadow-xl">
      <div className="flex items-center gap-3">
        {/* eslint-disable-next-line @next/next/no-img-element -- vignette de Londres */}
        <img src={GOAL_LONDON} alt="" className="h-16 w-16 shrink-0 rounded-2xl border-2 border-amber-300 object-cover" />
        <div className="min-w-0 flex-1">
          <p lang="en" className="font-display text-xs font-extrabold uppercase tracking-wide text-amber-300">London</p>
          <h2 lang="en" className="font-display text-lg font-extrabold leading-tight">{line.en}</h2>
          <p className="mt-0.5 text-sm text-white/85">
            {reached ? line.fr : `Encore ${remaining} étape${remaining > 1 ? "s" : ""}. Pio voyage avec toi.`}
          </p>
        </div>
        <button
          type="button"
          onClick={() => void say([coachUtterance(key, "en")])}
          aria-label="Écouter Pio"
          className="btn-chunky flex h-11 w-11 shrink-0 items-center justify-center rounded-full border-[3px] border-white bg-gradient-to-b from-sky-400 to-sky-600 text-white"
          style={{ "--btn-depth": "#075985" } as React.CSSProperties}
        >
          <Volume2 className="h-5 w-5" strokeWidth={2.75} aria-hidden />
        </button>
      </div>
    </div>
  );
}
