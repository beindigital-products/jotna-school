"use client";

/**
 * LE CAMP D'ANGLAIS DE PIO — l'entrée du module « Pio in English ».
 *
 * Même idée que le camp de l'accueil (`app/(student)/student/home/page.tsx`) :
 * une scène peinte qui remplit l'écran, Pio grandeur nature au milieu, qui
 * parle et réagit au doigt, et un seul gros bouton qui reprend le voyage.
 * Ici, le camp mélange l'Afrique anglophone et une touche de Londres
 * (`components/english/camp-scene.tsx`), et Pio y parle ANGLAIS : la bulle
 * dit la phrase en anglais, le français en petit dessous.
 *
 * L'AMI DU PAYS se tient à côté de Pio : Lamin en CI-CP, Ama en CE, Tunde en
 * CM. Le toucher, c'est l'entendre se présenter en anglais.
 *
 * TROIS LIEUX, accrochés à la peinture : le panneau mène au chemin
 * (`/student/anglais/chemin`), le bus-bibliothèque à l'album des mots, la
 * cabine rouge au passeport.
 */

import { useEffect, useMemo, useRef, useState } from "react";
import Link from "next/link";
import { useQuery } from "convex/react";
import { motion } from "framer-motion";
import { ArrowLeft, BookOpen, BookOpenText, Dumbbell, Map as MapIcon, MessagesSquare, Play, Signpost, Stamp, Star, Sun } from "lucide-react";
import { api } from "@/convex/_generated/api";
import { COACH, type CoachKey } from "@/convex/english/coach";
import { ENGLISH_CURRICULUM } from "@/convex/english/curriculum";
import { LEVEL_INFO, stageOfLevel } from "@/convex/english/levels";
import { Pio, type PioState } from "@/components/student/pio";
import { GameButton } from "@/components/student/game/game-button";
import { SpeechBubble } from "@/components/student/game/speech-bubble";
import { CampBackdrop, CampSpot, spotPosition } from "@/components/english/camp-scene";
import { Campfire } from "@/components/english/campfire";
import { PRACTICE_MIN_WORDS } from "@/convex/english/dailyRules";
import { coachUtterance } from "@/components/english/coach";
import { useEnglishVoice } from "@/components/english/use-english-voice";
import { useFrameSize } from "@/components/student/world/use-frame-size";
import { useDeviceTier } from "@/hooks/use-device-tier";
import { journeyState } from "@/lib/english/journey";
import { MEDALLION, PIO_HELLO, WORLD } from "@/lib/english/world";

const TAP_LINES: CoachKey[] = ["camp_tap_1", "camp_tap_2", "camp_tap_3", "camp_tap_4"];
const TAP_POSES: PioState[] = ["hello", "cheer", "amazed", "encourage"];
const IDLE_POSES: PioState[] = ["idle", "hello", "think", "amazed", "ask"];
const IDLE_ROTATION_MS = 6000;
const TAP_WINDOW_MS = 2000;
const SECRET_TAPS = 5;
const LINE_HOLD_MS = 4000;

type Speaker = "pio" | "friend";

export default function EnglishCampPage() {
  const path = useQuery(api.english.lessons.getPath);
  const [frameRef, frame] = useFrameSize();
  const { say } = useEnglishVoice();
  const tier = useDeviceTier();

  const journey = useMemo(() => journeyState(path?.progress ?? [], path?.floor ?? 0), [path]);
  const stage = journey.current.stage;
  const world = WORLD[stage];

  // --- Ce que dit le camp ---------------------------------------------------
  const [spoken, setSpoken] = useState<{ key: CoachKey; speaker: Speaker } | null>(null);
  const [tapPose, setTapPose] = useState<PioState | null>(null);
  const [idlePose, setIdlePose] = useState<PioState | null>(null);
  const tapTimes = useRef<number[]>([]);
  const resetTimer = useRef<ReturnType<typeof setTimeout> | null>(null);

  useEffect(
    () => () => {
      if (resetTimer.current) clearTimeout(resetTimer.current);
    },
    [],
  );

  // Pio change de pose au repos, comme au camp de l'accueil (appareil « full »).
  useEffect(() => {
    if (tier !== "full") return;
    const timer = setInterval(() => {
      setIdlePose((current) => {
        const others = IDLE_POSES.filter((candidate) => candidate !== current);
        return others[Math.floor(Math.random() * others.length)];
      });
    }, IDLE_ROTATION_MS);
    return () => clearInterval(timer);
  }, [tier]);

  function speak(key: CoachKey, speaker: Speaker, pose: PioState | null) {
    setSpoken({ key, speaker });
    setTapPose(pose);
    void say([coachUtterance(key, "en")]);
    if (resetTimer.current) clearTimeout(resetTimer.current);
    resetTimer.current = setTimeout(() => {
      setSpoken(null);
      setTapPose(null);
    }, LINE_HOLD_MS);
  }

  function tapPio() {
    const now = Date.now();
    tapTimes.current = [...tapTimes.current.filter((t) => now - t < TAP_WINDOW_MS), now];
    const secret = tapTimes.current.length >= SECRET_TAPS;
    if (secret) tapTimes.current = [];
    const key = secret ? "camp_secret" : TAP_LINES[Math.floor(Math.random() * TAP_LINES.length)];
    speak(key, "pio", secret ? "cheer" : TAP_POSES[Math.floor(Math.random() * TAP_POSES.length)]);
    try {
      navigator.vibrate?.(secret ? [20, 40, 20] : 12);
    } catch {
      // Pas de vibreur : Pio parle quand même.
    }
  }

  if (path === undefined) {
    return (
      <div className="flex min-h-[70vh] flex-col items-center justify-center gap-3">
        {/* eslint-disable-next-line @next/next/no-img-element -- vignette, export statique */}
        <img src={PIO_HELLO} alt="" className="h-32 w-24 animate-bounce object-contain" />
        <p className="font-display text-lg font-bold">Pio monte le camp…</p>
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

  const level = LEVEL_INFO[path.level];
  const baseKey: CoachKey = journey.done === 0 ? "camp_welcome" : "camp_back";
  const line = spoken ?? { key: baseKey, speaker: "pio" as Speaker };
  const text: { fr: string; en?: string } = COACH[line.key];
  const pose = tapPose ?? idlePose ?? "hello";
  const pioSize = frame ? Math.round(Math.min(300, Math.max(170, frame.h * 0.3))) : 220;
  const friendSize = Math.round(pioSize * 0.62);
  const lessonHref = `/student/anglais/lecon?key=${journey.current.key}`;
  const stageLessons = ENGLISH_CURRICULUM.filter((lesson) => lesson.stage === stage);
  const stageStep = stageLessons.findIndex((lesson) => lesson.key === journey.current.key) + 1;
  // Le défi du jour et l'entraînement font rejouer l'album : il faut quelques mots.
  const canPractice = path.isStudent && path.learnedWordKeys.length >= PRACTICE_MIN_WORDS;
  // La conversation est celle du CM : les élèves de l'étape 3, et le personnel.
  const canTalk = !path.isStudent || stageOfLevel(path.level) === 3;

  return (
    <div ref={frameRef} className="fixed inset-0 overflow-hidden bg-sky-300">
      <CampBackdrop />
      {/* Un voile doux en bas : la bulle et le bouton se lisent sur le sable. */}
      <div aria-hidden className="pointer-events-none absolute inset-x-0 bottom-0 h-2/5 bg-gradient-to-t from-amber-950/45 via-amber-900/10 to-transparent" />

      {/* ── L'en-tête ──────────────────────────────────────────────────── */}
      <header className="absolute inset-x-0 top-0 z-20 flex items-start gap-2 px-3 pt-[max(0.75rem,env(safe-area-inset-top))]">
        <Link
          href="/student/home"
          aria-label="Retour au camp de Pio"
          className="btn-chunky flex h-11 w-11 shrink-0 items-center justify-center rounded-full border-[3px] border-white bg-gradient-to-b from-amber-50 to-amber-200 text-amber-900"
          style={{ "--btn-depth": "#c9a35a" } as React.CSSProperties}
        >
          <ArrowLeft className="h-6 w-6" strokeWidth={3} aria-hidden />
        </Link>
        <div className="flex min-w-0 items-center gap-2.5 rounded-full border-[3px] border-white bg-gradient-to-br from-sky-600 to-sky-800 py-1 pl-1.5 pr-4 text-white shadow-lg">
          {/* eslint-disable-next-line @next/next/no-img-element -- vignette du module */}
          <img src={MEDALLION} alt="" className="h-9 w-9 shrink-0 rounded-full border-2 border-amber-200 object-cover" />
          <div className="min-w-0">
            <h1 lang="en" className="text-outline truncate font-display text-lg font-extrabold leading-tight">
              Pio in English
            </h1>
            <p className="truncate font-display text-xs font-bold opacity-95">
              {level.title} · {journey.done}/{ENGLISH_CURRICULUM.length}
              {journey.totalStars > 0 && (
                <>
                  {" · "}
                  <Star className="-mt-0.5 inline h-3.5 w-3.5 fill-yellow-300 text-yellow-300" aria-hidden /> {journey.totalStars}
                </>
              )}
            </p>
          </div>
        </div>
        {path.days && (
          <div className="ml-auto">
            <Campfire week={path.days.week} fire={path.days.fire} streak={path.days.streak} onTap={() => speak("camp_fire", "pio", "cheer")} />
          </div>
        )}
      </header>

      {/* ── Les lieux du camp, posés sur la peinture ──────────────────── */}
      {frame && (
        <>
          <CampSpot
            position={spotPosition(frame, "journey")}
            href="/student/anglais/chemin"
            icon={<Signpost className="h-7 w-7" strokeWidth={2.5} aria-hidden />}
            label="Journey"
            ariaLabel="Le chemin du voyage"
            delay={0.2}
          />
          <CampSpot
            position={spotPosition(frame, "passport")}
            href="/student/anglais/passeport"
            icon={<Stamp className="h-7 w-7" strokeWidth={2.5} aria-hidden />}
            label="Passport"
            ariaLabel="Mon passeport"
            delay={0.3}
          />
          <CampSpot
            position={spotPosition(frame, "wordBook")}
            href="/student/anglais/album"
            icon={<BookOpen className="h-7 w-7" strokeWidth={2.5} aria-hidden />}
            label="Word book"
            ariaLabel={path.wordsDue > 0 ? `Mon album : ${path.wordsDue} mots à revoir` : "Mon album de mots"}
            badge={path.wordsDue}
            delay={0.4}
          />
        </>
      )}

      {/* ── Pio, son ami, la bulle et le bouton ───────────────────────── */}
      {/* Le bloc couvre toute la largeur : il laisse passer les touchers vers
          les lieux du camp, seuls ses éléments en prennent. */}
      <div className="pointer-events-none absolute inset-x-0 bottom-0 z-10 flex flex-col items-center px-4 pb-[calc(env(safe-area-inset-bottom)+1rem)] [&>*]:pointer-events-auto">
        <SpeechBubble bubbleKey={`${line.speaker}-${line.key}`} compact className="mb-2 max-w-[17rem]">
          {line.speaker === "friend" && (
            <span className="block text-xs font-extrabold uppercase tracking-wide" style={{ color: world.color }}>
              {world.friend}
            </span>
          )}
          <span lang="en" className="block">{text.en}</span>
          <span className="mt-0.5 block text-xs font-semibold text-amber-800/80">{text.fr}</span>
        </SpeechBubble>

        <div className="relative flex items-end justify-center">
          <button
            type="button"
            onClick={tapPio}
            aria-label="Toucher Pio"
            className="relative z-10 rounded-full outline-none focus-visible:ring-4 focus-visible:ring-white/80"
          >
            <Pio state={pose} size={pioSize} priority className="drop-shadow-[0_18px_22px_rgba(60,30,0,0.45)]" />
          </button>
          <motion.button
            type="button"
            onClick={() => speak(world.friendLine, "friend", "amazed")}
            aria-label={`Toucher ${world.friend}`}
            initial={{ x: 40, opacity: 0 }}
            animate={{ x: 0, opacity: 1 }}
            transition={{ delay: 0.5, type: "spring", stiffness: 200, damping: 18 }}
            whileTap={{ scale: 0.92, rotate: -4 }}
            className="-ml-6 mb-1 rounded-full outline-none focus-visible:ring-4 focus-visible:ring-white/80"
          >
            {/* eslint-disable-next-line @next/next/no-img-element -- l'ami du pays, détouré */}
            <img
              src={world.friendImage}
              alt=""
              draggable={false}
              className="object-contain drop-shadow-[0_12px_14px_rgba(60,30,0,0.45)]"
              style={{ height: friendSize, width: Math.round(friendSize * 0.76) }}
            />
          </motion.button>
        </div>

        <div className="mt-3 flex w-full max-w-sm flex-col items-center gap-2">
          <GameButton
            href={lessonHref}
            tone="orange"
            size="lg"
            className="w-full"
            icon={<Play className="h-6 w-6 fill-current" aria-hidden />}
          >
            {journey.done === 0 ? "Commencer le voyage" : journey.allDone ? "Rejouer le voyage" : "Continuer le voyage"}
          </GameButton>
          {canTalk ? (
            // Au CM, la conversation avec Pio rejoint les histoires (`talks.ts`).
            <div className="flex w-full gap-2">
              <GameButton
                href="/student/anglais/histoires"
                tone="white"
                className="flex-1"
                icon={<BookOpenText className="h-5 w-5" aria-hidden />}
              >
                Histoires
              </GameButton>
              <GameButton
                href="/student/anglais/conversation"
                tone="white"
                className="flex-1"
                icon={<MessagesSquare className="h-5 w-5" aria-hidden />}
              >
                <span lang="en">Talk with Pio</span>
              </GameButton>
            </div>
          ) : (
            <GameButton
              href="/student/anglais/histoires"
              tone="white"
              className="w-full"
              icon={<BookOpenText className="h-5 w-5" aria-hidden />}
            >
              <span lang="en">Story time</span> · Histoires
            </GameButton>
          )}
          {canPractice && path.days && (
            <div className="flex w-full gap-2">
              <GameButton
                href="/student/anglais/entrainement?mode=jour"
                tone={path.days.dailyStars === null ? "green" : "white"}
                className="flex-1"
                icon={<Sun className="h-5 w-5" aria-hidden />}
              >
                {path.days.dailyStars === null ? "Défi du jour" : `Défi fait · ${"★".repeat(path.days.dailyStars)}`}
              </GameButton>
              <GameButton
                href="/student/anglais/entrainement?mode=libre"
                tone="sky"
                className="flex-1"
                icon={<Dumbbell className="h-5 w-5" aria-hidden />}
              >
                S&apos;entraîner
              </GameButton>
            </div>
          )}
          <Link
            href="/student/anglais/chemin"
            className="text-outline inline-flex items-center gap-1.5 font-display text-sm font-extrabold text-white underline-offset-4 hover:underline"
          >
            <MapIcon className="h-4 w-4" aria-hidden />
            <span lang="en">{world.country}</span> · étape {stageStep} sur {stageLessons.length}
          </Link>
        </div>
      </div>
    </div>
  );
}
