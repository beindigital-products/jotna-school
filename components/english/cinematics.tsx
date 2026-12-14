"use client";

/**
 * LES CINÉMATIQUES DU VOYAGE EN ANGLAIS — l'immersion entre deux leçons.
 *
 * Quatre petits films, joués par la leçon (`lecon/page.tsx`) selon les règles
 * de `lib/english/cinema.ts` :
 *   - `TravelCinematic` : Pio s'envole dans son petit avion sur la carte peinte
 *     de l'Afrique de l'Ouest, la caméra le suit, un tampon tombe à l'arrivée
 *     et l'ami du pays souhaite la bienvenue (en anglais, à voix haute) ;
 *   - `LessonIntro` : l'ouverture de chaque leçon, façon générique de film ;
 *   - `StampCinematic` : le passeport s'ouvre et prend le tampon du pays fini ;
 *   - `LondonFinale` : Londres au soir, feu d'artifice, à la toute fin.
 *
 * TOUT SE PASSE AU DOIGT : chaque film a « Passer », et finit seul. Sous
 * `prefers-reduced-motion`, le film saute à sa dernière image.
 */

import { useCallback, useEffect, useMemo, useRef, useState } from "react";
import { animate, motion, useMotionValue, useReducedMotion, useTransform } from "framer-motion";
import { useConfetti } from "@/components/student/game-kit/use-confetti";
import { ChevronRight } from "lucide-react";
import type { EnglishLesson } from "@/convex/english/curriculum";
import { COACH, type CoachKey } from "@/convex/english/coach";
import { GameButton } from "@/components/student/game/game-button";
import { useFrameSize } from "@/components/student/world/use-frame-size";
import { getSoundEnabledLocal, play } from "@/lib/sounds";
import type { Place } from "@/lib/english/cinema";
import { GOAL_LONDON, WORLD, sceneOf } from "@/lib/english/world";
import { Pio, pioPosterSrc } from "@/components/student/pio";
import { coachUtterance } from "./coach";
import type { Utterance } from "./use-english-voice";

type Say = (utterances: Utterance[], options?: { rate?: number }) => Promise<boolean>;

const TRAVEL_MAP = "/images/anglais/travel-map.jpg";
const PIO_PLANE = "/images/anglais/pio-plane.webp";
const MAP_RATIO = 1024 / 1536;

/** Où sont les lieux sur la carte peinte, en fraction de l'image. Londres est au nord, hors carte. */
const MAP_POINTS: Record<string, { x: number; y: number }> = {
  home: { x: 0.07, y: 0.08 },
  "1": { x: 0.14, y: 0.4 },
  "2": { x: 0.5, y: 0.6 },
  "3": { x: 0.8, y: 0.56 },
  london: { x: 0.92, y: -0.35 },
};

const WELCOME: Record<string, CoachKey> = {
  "1": "welcome_gambia",
  "2": "welcome_ghana",
  "3": "welcome_nigeria",
  london: "welcome_london",
};

function placeName(place: Place): string {
  if (place === "home") return "Sénégal";
  if (place === "london") return "London";
  return WORLD[place].country;
}

function chime(sound: "badge" | "levelUp" | "correct") {
  if (getSoundEnabledLocal()) void play(sound);
}

/**
 * LE DOUBLE TOUCHER NE SAUTE PAS UN FILM. Un enfant tape deux fois sur
 * « Finir la leçon » : le second toucher tombait sur le bouton du film qui
 * venait d'apparaître. Pendant ses 600 premières millisecondes, un film ignore
 * les touchers.
 */
function useTapGuard() {
  const mountedAt = useRef<number | null>(null);
  useEffect(() => {
    mountedAt.current = performance.now();
  }, []);
  // Appelée au toucher seulement (jamais pendant le rendu) : `onClick={() => guard(finish)}`.
  return useCallback((action: () => void) => {
    if (mountedAt.current === null || performance.now() - mountedAt.current < 600) return;
    action();
  }, []);
}

/** Un bouton qui n'arrive qu'après un temps : invisible, il ne prend pas de toucher. */
function LateAction({ delay, children }: { delay: number; children: React.ReactNode }) {
  const [live, setLive] = useState(false);
  return (
    <motion.div
      initial={{ opacity: 0 }}
      animate={{ opacity: 1 }}
      transition={{ delay }}
      onAnimationComplete={() => setLive(true)}
      className={`z-40 w-full max-w-xs ${live ? "" : "pointer-events-none"}`}
    >
      {children}
    </motion.div>
  );
}

/** Les bandes noires du cinéma, en haut et en bas. */
function Letterbox() {
  return (
    <>
      <motion.div aria-hidden className="absolute inset-x-0 top-0 z-30 h-[7dvh] origin-top bg-black" initial={{ scaleY: 0 }} animate={{ scaleY: 1 }} transition={{ duration: 0.5 }} />
      <motion.div aria-hidden className="absolute inset-x-0 bottom-0 z-30 h-[7dvh] origin-bottom bg-black" initial={{ scaleY: 0 }} animate={{ scaleY: 1 }} transition={{ duration: 0.5 }} />
    </>
  );
}

function SkipButton({ onClick }: { onClick: () => void }) {
  return (
    <button
      type="button"
      onClick={onClick}
      className="absolute right-3 top-[calc(7dvh+0.75rem)] z-40 inline-flex items-center gap-1 rounded-full bg-black/45 px-3 py-1.5 font-display text-sm font-bold text-white backdrop-blur"
    >
      Passer <ChevronRight className="h-4 w-4" aria-hidden />
    </button>
  );
}

/** Le tampon du passeport : il tombe de haut et frappe la page. */
function PassportStamp({ place, delay = 0 }: { place: Place; delay?: number }) {
  const color = place === "london" ? "#7c3aed" : place === "home" ? "#b45309" : WORLD[place].color;
  return (
    <motion.div
      initial={{ scale: 3.2, opacity: 0, rotate: -30 }}
      animate={{ scale: 1, opacity: 1, rotate: -12 }}
      transition={{ delay, type: "spring", stiffness: 420, damping: 18 }}
      className="flex h-36 w-36 flex-col items-center justify-center rounded-full border-[6px] border-double bg-white/80 text-center shadow-[0_0_0_4px_rgba(255,255,255,0.35)]"
      style={{ borderColor: color, color }}
    >
      <span className="font-display text-[11px] font-black uppercase tracking-[0.2em]">Pio in English</span>
      <span lang="en" className="px-2 font-display text-xl font-black uppercase leading-tight">
        {placeName(place)}
      </span>
      <span className="font-display text-lg" aria-hidden>
        ✈ ★ ★
      </span>
    </motion.div>
  );
}

// ---------------------------------------------------------------------------
// Le vol
// ---------------------------------------------------------------------------

const FLIGHT_MS = 3600;
const ARRIVAL_MS = 5200;

export function TravelCinematic({ from, to, say, onDone }: { from: Place; to: Place; say: Say; onDone: () => void }) {
  const guard = useTapGuard();
  const [frameRef, frame] = useFrameSize();
  const reduced = useReducedMotion();
  const [arrived, setArrived] = useState(Boolean(reduced));
  const progress = useMotionValue(reduced ? 1 : 0);
  const finished = useRef(false);

  const finish = () => {
    if (finished.current) return;
    finished.current = true;
    onDone();
  };

  // La carte, plus grande que l'écran : la caméra s'y promène.
  const mapW = frame ? Math.max(frame.w * 1.7, frame.h * 2.1) : 0;
  const mapH = mapW * MAP_RATIO;
  const a = MAP_POINTS[String(from)];
  const b = MAP_POINTS[String(to)];
  // Une courbe qui monte : l'avion décolle, plane, redescend.
  const ctrl = { x: (a.x + b.x) / 2, y: Math.min(a.y, b.y) - 0.28 };
  const at = (t: number) => ({
    x: ((1 - t) ** 2 * a.x + 2 * (1 - t) * t * ctrl.x + t ** 2 * b.x) * mapW,
    y: ((1 - t) ** 2 * a.y + 2 * (1 - t) * t * ctrl.y + t ** 2 * b.y) * mapH,
  });
  const clampX = (x: number) => (frame ? Math.min(0, Math.max(frame.w - mapW, x)) : 0);
  const clampY = (y: number) => (frame ? Math.min(0, Math.max(frame.h - mapH, y)) : 0);
  const camX = useTransform(progress, (t) => clampX((frame?.w ?? 0) / 2 - at(t).x));
  const camY = useTransform(progress, (t) => clampY((frame?.h ?? 0) / 2 - at(t).y));
  const planeX = useTransform(progress, (t) => at(t).x);
  const planeY = useTransform(progress, (t) => at(t).y);
  const planeTilt = useTransform(progress, (t) => (t < 0.5 ? -10 + t * 16 : -2 + (t - 0.5) * 24));
  const measured = frame !== null;

  useEffect(() => {
    if (!measured || reduced) return;
    const controls = animate(progress, 1, { duration: FLIGHT_MS / 1000, ease: [0.45, 0, 0.3, 1] });
    const land = setTimeout(() => {
      setArrived(true);
      chime("badge");
    }, FLIGHT_MS);
    return () => {
      controls.stop();
      clearTimeout(land);
    };
  }, [measured, progress, reduced]);

  useEffect(() => {
    if (!arrived) return;
    const key = WELCOME[String(to)];
    if (key) void say([coachUtterance(key, "en")]);
    const end = setTimeout(finish, ARRIVAL_MS);
    return () => clearTimeout(end);
    // eslint-disable-next-line react-hooks/exhaustive-deps -- l'arrivée se joue une fois
  }, [arrived]);

  const welcome = WELCOME[String(to)];
  const line: { fr: string; en?: string } | null = welcome ? COACH[welcome] : null;
  const friendImage = to === "london" || to === "home" ? pioPosterSrc("bravo") : WORLD[to].friendImage;
  const pathD = useMemo(() => {
    if (mapW === 0) return "";
    const start = { x: a.x * mapW, y: a.y * mapH };
    const end = { x: b.x * mapW, y: b.y * mapH };
    return `M ${start.x} ${start.y} Q ${ctrl.x * mapW} ${ctrl.y * mapH} ${end.x} ${end.y}`;
  }, [a.x, a.y, b.x, b.y, ctrl.x, ctrl.y, mapH, mapW]);

  return (
    <div ref={frameRef} className="fixed inset-0 z-[60] overflow-hidden bg-sky-900" role="dialog" aria-modal="true" aria-label={`Pio s'envole vers ${placeName(to)}`}>
      {frame && (
        <motion.div className="absolute left-0 top-0" style={{ width: mapW, height: mapH, x: camX, y: camY }}>
          {/* eslint-disable-next-line @next/next/no-img-element -- carte peinte, export statique */}
          <img src={TRAVEL_MAP} alt="" draggable={false} className="absolute inset-0 h-full w-full select-none" />
          <svg className="pointer-events-none absolute inset-0 overflow-visible" width={mapW} height={mapH} aria-hidden>
            {/* Le trajet en pointillés, qui se dessine derrière l'avion : un masque suit le vol. */}
            <defs>
              <mask id="flight-mask">
                <motion.path d={pathD} fill="none" stroke="white" strokeWidth={14} style={{ pathLength: progress }} />
              </mask>
            </defs>
            <path d={pathD} fill="none" stroke="white" strokeWidth={6} strokeDasharray="2 14" strokeLinecap="round" opacity={0.95} mask="url(#flight-mask)" />
          </svg>
          <motion.div
            className="absolute"
            style={{ left: planeX, top: planeY, rotate: planeTilt, x: "-50%", y: "-50%" }}
            animate={arrived ? { opacity: 0, scale: 0.5 } : { opacity: 1, scale: 1 }}
            transition={{ duration: 0.5 }}
          >
            <motion.img
              src={PIO_PLANE}
              alt=""
              draggable={false}
              animate={{ y: [0, -10, 0] }}
              transition={{ duration: 1.1, repeat: Infinity, ease: "easeInOut" }}
              className="w-[min(40vw,240px)] max-w-none drop-shadow-[0_24px_18px_rgba(0,0,0,0.35)]"
              style={{ transform: b.x < a.x ? "scaleX(-1)" : undefined }}
            />
          </motion.div>
        </motion.div>
      )}

      {/* Londres n'est pas sur la carte : à l'arrivée, la ville prend l'écran. */}
      {arrived && to === "london" && (
         
        <motion.img src={GOAL_LONDON} alt="" initial={{ opacity: 0, scale: 1.15 }} animate={{ opacity: 1, scale: 1 }} transition={{ duration: 1 }} className="absolute inset-0 h-full w-full object-cover" />
      )}

      <Letterbox />
      <motion.p
        initial={{ opacity: 0, y: -10 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ delay: 0.4 }}
        className="text-outline absolute inset-x-0 top-[calc(7dvh+0.9rem)] z-30 text-center font-display text-lg font-black text-white"
      >
        {placeName(from)} → <span lang="en">{placeName(to)}</span>
      </motion.p>

      {arrived && (
        <div className="absolute inset-0 z-30 flex flex-col items-center justify-center gap-4 bg-black/15 px-6">
          <PassportStamp place={to} />
          <motion.div initial={{ y: 120, opacity: 0 }} animate={{ y: 0, opacity: 1 }} transition={{ delay: 0.35, type: "spring", damping: 16 }} className="flex items-end gap-2">
            {/* eslint-disable-next-line @next/next/no-img-element -- l'ami du pays */}
            <img src={friendImage} alt="" className="h-32 w-24 object-contain drop-shadow-xl" />
            {line && (
              <div className="mb-8 rounded-3xl border-[3px] border-amber-200 bg-white px-4 py-2 shadow-xl">
                <p lang="en" className="font-display text-xl font-black text-amber-950">
                  {line.en}
                </p>
                <p className="text-xs font-semibold text-amber-800">{line.fr}</p>
              </div>
            )}
          </motion.div>
        </div>
      )}

      {arrived ? (
        <div className="absolute inset-x-0 bottom-[calc(7dvh+1rem)] z-40 mx-auto w-full max-w-xs px-4">
          <GameButton tone="orange" size="lg" className="w-full" onClick={() => guard(finish)}>
            C&apos;est parti !
          </GameButton>
        </div>
      ) : (
        <SkipButton onClick={() => guard(finish)} />
      )}
    </div>
  );
}

// ---------------------------------------------------------------------------
// L'ouverture d'une leçon
// ---------------------------------------------------------------------------

const INTRO_MS = 2800;

export function LessonIntro({ lesson, onDone }: { lesson: EnglishLesson; onDone: () => void }) {
  const guard = useTapGuard();
  const reduced = useReducedMotion();
  const world = WORLD[lesson.stage];
  const done = useRef(false);
  const finish = () => {
    if (done.current) return;
    done.current = true;
    onDone();
  };
  useEffect(() => {
    const t = setTimeout(finish, reduced ? 900 : INTRO_MS);
    return () => clearTimeout(t);
    // eslint-disable-next-line react-hooks/exhaustive-deps -- un générique par leçon
  }, []);

  return (
    <button type="button" onClick={() => guard(finish)} className="fixed inset-0 z-[60] block h-full w-full overflow-hidden bg-black text-left" aria-label="Commencer la leçon">
      { }
      <motion.img src={sceneOf(lesson)} alt="" initial={{ scale: 1.25 }} animate={{ scale: 1.02 }} transition={{ duration: INTRO_MS / 1000 + 0.6, ease: "easeOut" }} className="absolute inset-0 h-full w-full object-cover" />
      <div aria-hidden className="absolute inset-0 bg-gradient-to-b from-black/30 via-transparent to-black/50" />
      <Letterbox />
      <div className="absolute inset-x-0 top-[22%] z-20 flex flex-col items-center gap-2 px-6 text-center">
        <motion.span
          initial={{ opacity: 0, y: -12 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ delay: 0.25 }}
          className="rounded-full border-2 border-white/80 px-3 py-1 font-display text-xs font-black uppercase tracking-[0.18em] text-white"
          style={{ background: world.color }}
        >
          Étape {lesson.index + 1} · <span lang="en">{world.country}</span>
        </motion.span>
        <motion.h2
          initial={{ opacity: 0, scale: 0.8, letterSpacing: "0.3em" }}
          animate={{ opacity: 1, scale: 1, letterSpacing: "0em" }}
          transition={{ delay: 0.45, duration: 0.7, ease: "easeOut" }}
          className="text-outline font-display text-3xl font-black leading-tight text-white sm:text-4xl"
        >
          {lesson.title}
        </motion.h2>
        <motion.p initial={{ opacity: 0 }} animate={{ opacity: 1 }} transition={{ delay: 0.9 }} className="text-outline font-display text-sm font-bold text-white/90">
          {lesson.themeTitle}
        </motion.p>
      </div>
      { }
      <motion.div initial={{ x: "-120%" }} animate={{ x: 0 }} transition={{ delay: 0.6, type: "spring", damping: 15 }} className="absolute bottom-[8dvh] left-[6%] z-20 drop-shadow-2xl">
        <Pio state="hello" size="min(30dvh, 16rem)" />
      </motion.div>
      { }
      <motion.img src={world.friendImage} alt="" initial={{ x: "120%" }} animate={{ x: 0 }} transition={{ delay: 0.8, type: "spring", damping: 15 }} className="absolute bottom-[8dvh] right-[6%] z-20 h-[27dvh] max-h-56 object-contain drop-shadow-2xl" />
    </button>
  );
}

// ---------------------------------------------------------------------------
// Le tampon du pays fini
// ---------------------------------------------------------------------------

export function StampCinematic({ lesson, say, onDone }: { lesson: EnglishLesson; say: Say; onDone: () => void }) {
  const confetti = useConfetti();
  const world = WORLD[lesson.stage];
  const next = lesson.stage < 3 ? WORLD[(lesson.stage + 1) as 2 | 3] : null;
  useEffect(() => {
    const t = setTimeout(() => {
      chime("badge");
      confetti({ particleCount: 140, spread: 90, origin: { y: 0.45 }, colors: [world.color, "#facc15", "#ffffff"] });
      void say([coachUtterance("stamp", "en")]);
    }, 1300);
    return () => clearTimeout(t);
    // eslint-disable-next-line react-hooks/exhaustive-deps -- un tampon par fin de pays
  }, []);

  return (
    <div className="fixed inset-0 z-[60] flex flex-col items-center justify-center gap-5 overflow-hidden bg-gradient-to-b from-indigo-950 via-sky-900 to-indigo-950 px-6" role="dialog" aria-modal="true" aria-label={`Tampon : ${world.country}`}>
      <Letterbox />
      <div className="relative" style={{ perspective: 1200 }}>
        {/* La page intérieure du passeport. */}
        <div className="flex h-64 w-52 items-center justify-center rounded-2xl border-4 border-amber-100 bg-[repeating-linear-gradient(0deg,#fff8e7_0px,#fff8e7_22px,#f3e3c2_23px)] shadow-2xl">
          <PassportStamp place={lesson.stage} delay={1.2} />
        </div>
        {/* La couverture rouge, qui s'ouvre. */}
        <motion.div
          initial={{ rotateY: 0 }}
          animate={{ rotateY: -165 }}
          transition={{ delay: 0.35, duration: 0.9, ease: "easeInOut" }}
          className="absolute inset-0 flex origin-left flex-col items-center justify-center gap-2 rounded-2xl border-4 border-red-300 bg-gradient-to-br from-red-700 to-red-900 text-amber-200 shadow-2xl [backface-visibility:hidden]"
        >
          <span className="text-4xl" aria-hidden>
            🌍
          </span>
          <span lang="en" className="font-display text-lg font-black uppercase tracking-widest">
            Passport
          </span>
        </motion.div>
      </div>
      <motion.div initial={{ opacity: 0, y: 20 }} animate={{ opacity: 1, y: 0 }} transition={{ delay: 1.7 }} className="z-20 text-center">
        <p lang="en" className="font-display text-2xl font-black text-white">
          A new stamp in your passport!
        </p>
        <p className="font-display text-base font-bold text-sky-100">
          Tu as fini <span lang="en">{world.country}</span> avec {world.friend}.
          {next && (
            <>
              {" "}Prochaine escale : <span lang="en">{next.country}</span> !
            </>
          )}
        </p>
      </motion.div>
      <LateAction delay={2.2}>
        <GameButton tone="orange" size="lg" className="w-full" onClick={onDone}>
          Continuer
        </GameButton>
      </LateAction>
    </div>
  );
}

// ---------------------------------------------------------------------------
// La finale à Londres
// ---------------------------------------------------------------------------

export function LondonFinale({ say, onDone }: { say: Say; onDone: () => void }) {
  const confetti = useConfetti();
  const reduced = useReducedMotion();
  useEffect(() => {
    chime("levelUp");
    void say([coachUtterance("goal_london_reached", "en")]);
    if (reduced) return;
    const colors = ["#f43f5e", "#facc15", "#38bdf8", "#a3e635", "#ffffff"];
    let bursts = 0;
    const timer = setInterval(() => {
      bursts += 1;
      confetti({ particleCount: 70, spread: 360, startVelocity: 32, ticks: 90, gravity: 0.6, origin: { x: 0.15 + Math.random() * 0.7, y: 0.15 + Math.random() * 0.3 }, colors });
      if (bursts >= 8) clearInterval(timer);
    }, 550);
    return () => clearInterval(timer);
    // eslint-disable-next-line react-hooks/exhaustive-deps -- la finale se joue une fois
  }, []);

  return (
    <div className="fixed inset-0 z-[60] overflow-hidden bg-indigo-950" role="dialog" aria-modal="true" aria-label="Arrivée à Londres">
      { }
      <motion.img src={GOAL_LONDON} alt="" initial={{ scale: 1.2 }} animate={{ scale: 1 }} transition={{ duration: 4 }} className="absolute inset-0 h-full w-full object-cover" />
      <div aria-hidden className="absolute inset-0 bg-gradient-to-b from-indigo-950/40 via-transparent to-indigo-950/70" />
      <Letterbox />
      { }
      <motion.img src={PIO_PLANE} alt="" initial={{ x: "-60vw", y: "10dvh", rotate: -8 }} animate={{ x: "110vw", y: "-4dvh", rotate: 4 }} transition={{ duration: 4.5, ease: "easeInOut" }} className="absolute left-0 top-[18dvh] z-20 w-[min(36vw,220px)] drop-shadow-2xl" />
      <div className="absolute inset-x-0 bottom-[calc(7dvh+1rem)] z-30 flex flex-col items-center gap-3 px-6 text-center">
        <motion.p initial={{ opacity: 0, scale: 0.7 }} animate={{ opacity: 1, scale: 1 }} transition={{ delay: 1, type: "spring" }} lang="en" className="text-outline font-display text-4xl font-black text-white">
          You made it to London!
        </motion.p>
        <motion.p initial={{ opacity: 0 }} animate={{ opacity: 1 }} transition={{ delay: 1.6 }} className="text-outline font-display text-base font-bold text-amber-100">
          De la Gambie à Londres, 165 étapes. Bravo, grand voyageur !
        </motion.p>
        <LateAction delay={2.4}>
          <GameButton tone="orange" size="lg" className="w-full" onClick={onDone}>
            Continuer
          </GameButton>
        </LateAction>
      </div>
    </div>
  );
}
