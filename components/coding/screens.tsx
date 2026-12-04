"use client";

/**
 * LES ÉCRANS DE « CODE AVEC PIO » HORS DÉFI : le camp, le chemin, l'histoire
 * d'une leçon, la récolte, la fiche de Bitou.
 *
 * Chaque écran DIT sa phrase à l'arrivée (`useSpoken`) et l'affiche dans une
 * bulle, avec le haut-parleur pour la réentendre. Le dessin suit la maquette
 * du 3 décembre 2026.
 */

import { motion } from "framer-motion";
import { useEffect, useRef, useState } from "react";
import { GameButton } from "@/components/student/game/game-button";
import { SpeechBubble } from "@/components/student/game/speech-bubble";
import { Reward } from "@/components/student/game-kit/reward";
import { Pio } from "@/components/student/pio";
import {
  BITOU_STAGES,
  BOLT_SRC,
  PILE_SRC,
  type BitouPose,
  type BitouStage,
} from "@/lib/coding/assets";
import {
  consigneText,
  type BitouLineKey,
  type ConsigneKey,
  type PioConsigneKey,
} from "@/lib/coding/consignes";
import { LEVEL_1, type Lesson } from "@/lib/coding/curriculum";
import {
  BOLTS_TOTAL,
  MAX_ENERGY,
  boltsCount,
  isDone,
  isUnlocked,
  nextLesson,
  type CodingProgress,
  type LessonReward,
} from "@/lib/coding/progress";
import { buzz, playSfx, useSpoken, useVoice } from "./audio";
import {
  ArrowIcon,
  BackIcon,
  Bitou,
  CloseIcon,
  NoteIcon,
  PlayIcon,
  RoundButton,
  Segments,
  SpeakerButton,
  StarIcon,
  Stars,
  WrenchIcon,
} from "./parts";

const SAVANNA = "/images/world/hub-savanna-portrait.jpg";
const TRAIL = "/images/world/map-trail-bg.jpg";

const PileIcon = () => (
  // eslint-disable-next-line @next/next/no-img-element
  <img src={PILE_SRC} alt="" className="size-7 rounded-full" />
);

function Backdrop({ src }: { src: string }) {
  return (
    <>
      {/* eslint-disable-next-line @next/next/no-img-element */}
      <img src={src} alt="" className="absolute inset-0 size-full object-cover" />
      <div className="absolute inset-x-0 bottom-0 h-96 bg-gradient-to-t from-amber-900/55 to-transparent" />
    </>
  );
}

function CauriPill({ count }: { count: number }) {
  return (
    <div className="flex items-center gap-1.5 rounded-full border-2 border-amber-200 bg-[#fff7e0] px-3.5 py-2 font-display text-[15px] font-bold text-amber-950">
      <svg viewBox="0 0 20 24" width={16} height={19} aria-hidden>
        <ellipse cx="10" cy="12" rx="8" ry="10.5" fill="#fff8e6" stroke="#a5602c" strokeWidth={2} />
        <path d="M10 4v16" stroke="#a5602c" strokeWidth={2} strokeLinecap="round" />
      </svg>
      <span aria-label={`${count} cauris`}>{count}</span>
    </div>
  );
}

/** Une bulle centrée, avec le haut-parleur accroché à son coin. */
function SpokenBubble({
  line,
  status,
  onReplay,
  className = "",
}: {
  line: ConsigneKey;
  status: ReturnType<typeof useSpoken>["status"];
  onReplay: () => void;
  className?: string;
}) {
  return (
    <div className={`relative ${className}`} data-spoken-line={line}>
      <SpeechBubble bubbleKey={line}>{consigneText(line)}</SpeechBubble>
      <SpeakerButton status={status} onPress={onReplay} className="absolute -right-2 -top-4 z-20" />
    </div>
  );
}

// ---------------------------------------------------------------------------
// Le camp
// ---------------------------------------------------------------------------

export function CampScreen({
  progress,
  stage,
  onRepair,
  onBitou,
  onStory,
}: {
  progress: CodingProgress;
  stage: BitouStage;
  onRepair: () => void;
  onBitou: () => void;
  onStory: () => void;
}) {
  // Un enfant qui revient n'entend pas deux fois l'histoire de la découverte.
  const line: PioConsigneKey = progress.seen.firstPile ? "camp.retour" : "camp.decouverte";
  const spoken = useSpoken(line, 0, "bouton.orange");
  return (
    <div className="relative flex min-h-dvh flex-col overflow-hidden" data-screen="camp">
      <Backdrop src={SAVANNA} />
      <div className="relative flex justify-end p-4">
        <CauriPill count={progress.cauris} />
      </div>
      <SpokenBubble line={line} status={spoken.status} onReplay={spoken.replay} className="relative mx-7 mt-2" />
      <div className="relative mt-auto flex items-end justify-center px-2">
        <div className="-mr-4">
          <Pio state="hello" size={236} className="drop-shadow-[0_18px_22px_rgba(60,30,0,0.45)]" />
        </div>
        <button
          type="button"
          onClick={stage === 0 ? onRepair : onBitou}
          aria-label={stage === 0 ? "Bitou, le robot cassé" : "Jouer avec Bitou"}
          className="gk-focus relative mb-2 rounded-3xl active:scale-95"
        >
          <Bitou stage={stage} className="h-[190px] drop-shadow-[0_12px_10px_rgba(60,30,0,0.4)]" />
          {stage === 0 && (
            <span className="absolute -top-1 right-2 rounded-full border-2 border-white bg-red-600 px-2.5 py-1 font-display text-[13px] font-bold text-white">
              Nouveau
            </span>
          )}
        </button>
      </div>
      <div className="relative flex flex-col items-stretch gap-3 px-8 pb-8 pt-4">
        <GameButton tone="orange" size="lg" onClick={onRepair} icon={<WrenchIcon />}>
          Réparer Bitou
        </GameButton>
        {progress.seen.discovery && (
          <button
            type="button"
            onClick={onStory}
            className="gk-focus flex min-h-11 items-center justify-center gap-2 rounded-full font-display text-[15px] font-semibold text-white [text-shadow:0_1px_0_rgba(0,0,0,0.4),0_2px_8px_rgba(0,0,0,0.4)]"
          >
            <svg viewBox="0 0 24 24" className="size-5" aria-hidden>
              <circle cx="12" cy="12" r="10" fill="none" stroke="#fff" strokeWidth={2.4} />
              <path d="M10 8v8l6-4z" fill="#fff" />
            </svg>
            Revoir l&apos;histoire de Bitou
          </button>
        )}
      </div>
    </div>
  );
}

// ---------------------------------------------------------------------------
// Le chemin
// ---------------------------------------------------------------------------

const NODE_GAP = 108;
const NODE_X = [92, 214, 300, 204, 104, 196, 296, 206, 196];
const MAP_WIDTH = 390;

function nodePoint(rank: number, count: number) {
  return { x: NODE_X[rank % NODE_X.length], y: 96 + (count - 1 - rank) * NODE_GAP };
}

type NodeState = "done" | "current" | "locked" | "soon";

export function PathScreen({
  progress,
  stage,
  onPlay,
  onBack,
  onBitou,
}: {
  progress: CodingProgress;
  stage: BitouStage;
  onPlay: (lessonId: string) => void;
  onBack: () => void;
  onBitou: () => void;
}) {
  const upcoming = nextLesson(progress);
  const [selectedId, setSelectedId] = useState(upcoming?.id ?? "n1-gardien");
  const [line, setLine] = useState<{ key: PioConsigneKey; nonce: number }>({
    key: upcoming ? "chemin.accueil" : "chemin.fini",
    nonce: 0,
  });
  const spoken = useSpoken(line.key, line.nonce, line.key === "chemin.accueil" ? "chemin.bitou" : null);
  const currentNode = useRef<HTMLButtonElement>(null);

  useEffect(() => {
    currentNode.current?.scrollIntoView?.({ block: "center" });
  }, []);

  const count = LEVEL_1.length;
  const height = 96 + (count - 1) * NODE_GAP + 150;
  const stateOf = (lesson: Lesson): NodeState =>
    lesson.soon
      ? "soon"
      : isDone(progress, lesson.id)
        ? "done"
        : isUnlocked(progress, lesson.id)
          ? "current"
          : "locked";
  const selected = LEVEL_1.find((lesson) => lesson.id === selectedId) ?? LEVEL_1[0];
  const selectedState = stateOf(selected);
  const focusRank = LEVEL_1.findIndex((lesson) => lesson.id === (upcoming?.id ?? "n1-gardien"));
  const focus = nodePoint(focusRank, count);
  const totalStars = Object.values(progress.lessons).reduce((sum, entry) => sum + entry.stars, 0);
  const trail = LEVEL_1.map((_, rank) => nodePoint(rank, count))
    .map((point, rank) => `${rank === 0 ? "M" : "L"}${point.x} ${point.y}`)
    .join(" ");

  const select = (lesson: Lesson) => {
    buzz(8);
    setSelectedId(lesson.id);
    const state = stateOf(lesson);
    // « Touche l'étape qui brille » : la toucher la lance, sans autre bouton.
    if (state === "current") {
      onPlay(lesson.id);
      return;
    }
    if (state === "soon") setLine((current) => ({ key: "chemin.bientot", nonce: current.nonce + 1 }));
    if (state === "locked") setLine((current) => ({ key: "chemin.ferme", nonce: current.nonce + 1 }));
  };

  return (
    <div className="relative flex h-dvh flex-col overflow-hidden" data-screen="path">
      <Backdrop src={TRAIL} />
      <div className="relative z-20 flex items-center gap-2.5 p-4">
        <RoundButton label="Retour au camp" onPress={onBack}>
          <BackIcon />
        </RoundButton>
        <div className="flex-1 rounded-full border-2 border-white bg-teal-700 px-4 py-2 text-center font-display text-[17px] font-bold text-white">
          Code avec Pio
        </div>
        <div className="flex items-center gap-1.5 rounded-full border-2 border-amber-200 bg-[#fff7e0] px-3 py-2 font-display text-[15px] font-bold text-amber-950">
          <svg viewBox="0 0 24 24" className="size-[18px]" aria-hidden>
            <path d="M12 2.5l2.9 6 6.6.9-4.8 4.6 1.2 6.5L12 17.4 6.1 20.5l1.2-6.5L2.5 9.4l6.6-.9z" fill="#ffb020" stroke="#b45309" strokeWidth={1.5} strokeLinejoin="round" />
          </svg>
          <span aria-label={`${totalStars} étoiles`}>{totalStars}</span>
        </div>
      </div>

      <div className="relative z-10 flex-1 overflow-y-auto overflow-x-hidden overscroll-contain">
        <div className="relative left-1/2" style={{ width: MAP_WIDTH, height, marginLeft: -MAP_WIDTH / 2 }}>
          <svg viewBox={`0 0 ${MAP_WIDTH} ${height}`} width={MAP_WIDTH} height={height} aria-hidden className="absolute inset-0">
            <path d={trail} fill="none" stroke="#fff8e6" strokeWidth={20} strokeLinecap="round" strokeLinejoin="round" />
            <path d={trail} fill="none" stroke="#e9a83a" strokeWidth={4} strokeLinecap="round" strokeLinejoin="round" strokeDasharray="2 14" />
          </svg>
          <div className="absolute left-4 top-3 rounded-2xl border-2 border-white bg-savanna-earth px-3.5 py-1.5 font-display text-[15px] font-bold text-white shadow-[0_6px_12px_-6px_rgba(0,0,0,0.5)]">
            Niveau 1 · Le camp
          </div>
          {LEVEL_1.map((lesson, rank) => {
            const point = nodePoint(rank, count);
            const state = stateOf(lesson);
            const guardian = lesson.kind === "guardian";
            const size = guardian ? 72 : state === "current" ? 64 : 56;
            const tone =
              state === "done"
                ? "bg-green-600 text-white shadow-[0_5px_0_#166534]"
                : state === "current"
                  ? "bg-gradient-to-b from-amber-400 to-orange-500 text-white shadow-[0_5px_0_#b45309]"
                  : state === "soon"
                    ? "border-dashed bg-[#fff8e6]/80 text-[#5b4a2a]"
                    : "bg-[#e7d9b8] text-[#5b4a2a] shadow-[0_5px_0_#b8a67c]";
            const label = `${lesson.number ? `Leçon ${lesson.number}` : "Le Gardien"}, ${lesson.title}, ${
              state === "done"
                ? `${progress.lessons[lesson.id].stars} étoiles`
                : state === "current"
                  ? "à jouer"
                  : state === "soon"
                    ? "bientôt"
                    : "fermée"
            }`;
            return (
              <div key={lesson.id} className="absolute" style={{ left: point.x - size / 2, top: point.y - size / 2 }}>
                {state === "current" && (
                  <div className="absolute -inset-1.5 gk-motion animate-[gk-ring_1.6s_ease-out_infinite] rounded-full bg-savanna-sun/50" />
                )}
                <button
                  type="button"
                  ref={state === "current" ? currentNode : undefined}
                  onClick={() => select(lesson)}
                  aria-label={label}
                  aria-pressed={selectedId === lesson.id}
                  data-node={lesson.id}
                  data-node-state={state}
                  className={`gk-focus relative flex items-center justify-center rounded-full border-4 border-white font-display text-xl font-bold ${tone} ${selectedId === lesson.id ? "ring-4 ring-white/80" : ""}`}
                  style={{ width: size, height: size }}
                >
                  {guardian ? (
                    <svg viewBox="0 0 24 24" className="size-8" fill="none" stroke="currentColor" strokeWidth={2.4} strokeLinecap="round" strokeLinejoin="round" aria-hidden>
                      <path d="M12 3l8 3v6c0 5-3.5 8-8 9-4.500-1-8-4-8-9V6z" />
                      <path d="M9 12l2 2 4-4" />
                    </svg>
                  ) : (
                    lesson.number
                  )}
                </button>
                {state === "done" && (
                  <Stars count={progress.lessons[lesson.id].stars} size={16} className="absolute left-1/2 top-full mt-1.5 -translate-x-1/2" />
                )}
              </div>
            );
          })}
          <motion.div
            className="pointer-events-none absolute z-10"
            initial={false}
            style={{ left: 0, top: 0 }}
            animate={{ x: focus.x + 20, y: focus.y - 96 }}
            transition={{ type: "spring", stiffness: 160, damping: 18 }}
          >
            <Bitou stage={stage} className="h-[84px]" />
          </motion.div>
        </div>
      </div>

      <div className="relative z-20 flex flex-col gap-3 rounded-t-[2rem] border-t-4 border-amber-200 bg-[#fff8e6] px-5 pb-6 pt-4 shadow-[0_-12px_30px_-12px_rgba(0,0,0,0.4)]">
        <div className="flex items-center gap-2.5" data-spoken-line={line.key}>
          <div className="size-14 shrink-0">
            <Pio state={selectedState === "locked" ? "think" : "idle"} size={56} />
          </div>
          <p className="flex-1 font-display text-[15px] font-semibold leading-snug text-amber-950">
            {consigneText(line.key)}
          </p>
          <SpeakerButton status={spoken.status} onPress={spoken.replay} />
        </div>
        <div className="flex items-center justify-between gap-3">
          <div className="min-w-0">
            <div className="font-display text-[13px] font-semibold text-teal-700">
              {selected.number ? `Leçon ${selected.number} sur 8` : "Le défi de fin de niveau"}
            </div>
            <div className="truncate font-display text-[22px] font-bold text-amber-950">{selected.title}</div>
          </div>
          <Stars count={progress.lessons[selected.id]?.stars ?? 0} size={26} />
        </div>
        {selectedState === "done" || selectedState === "current" ? (
          <GameButton tone="green" size="lg" onClick={() => onPlay(selected.id)} icon={<PlayIcon />}>
            {selectedState === "done" ? "Rejouer" : "Jouer"}
          </GameButton>
        ) : (
          <div className="flex h-14 items-center justify-center rounded-2xl border-2 border-dashed border-[#b8a67c] font-display text-base font-semibold text-[#5b4a2a]">
            {selectedState === "soon" ? "Bientôt" : "Fermée"}
          </div>
        )}
        <GameButton tone="white" onClick={onBitou} icon={<Bitou stage={stage} alt="" className="h-7" />}>
          Voir Bitou
        </GameButton>
      </div>
    </div>
  );
}

// ---------------------------------------------------------------------------
// L'histoire qui ouvre une leçon
// ---------------------------------------------------------------------------

export function StoryScreen({
  lesson,
  story,
  stage,
  total,
  onStart,
  onExit,
}: {
  lesson: Lesson;
  story: PioConsigneKey;
  stage: BitouStage;
  total: number;
  onStart: () => void;
  onExit: () => void;
}) {
  const spoken = useSpoken(story, 0, "bouton.vert");
  return (
    <div className="relative flex min-h-dvh flex-col overflow-hidden" data-screen="story">
      <Backdrop src={SAVANNA} />
      <div className="relative flex items-center gap-2.5 p-4">
        <RoundButton label="Quitter la leçon" onPress={onExit}>
          <CloseIcon />
        </RoundButton>
        <Segments total={total} current={0} />
      </div>
      <div className="relative text-center font-display text-[15px] font-bold text-white [text-shadow:0_1px_0_rgba(0,0,0,0.35),0_2px_8px_rgba(0,0,0,0.35)]">
        {lesson.number ? `Leçon ${lesson.number} · ` : ""}
        {lesson.title}
      </div>
      <SpokenBubble line={story} status={spoken.status} onReplay={spoken.replay} className="relative mx-6 mt-4" />
      <div className="relative mt-auto flex items-end justify-center gap-1 px-2">
        <div className="-mr-6">
          <Pio state="think" size={200} className="drop-shadow-[0_16px_20px_rgba(60,30,0,0.45)]" />
        </div>
        <Bitou stage={stage} className="h-[176px] drop-shadow-[0_10px_8px_rgba(60,30,0,0.4)]" />
        <div className="mb-24 flex size-24 gk-motion animate-[float-slow_6s_ease-in-out_infinite] items-center justify-center rounded-full bg-[radial-gradient(circle,#fff7c2_0%,#ffd23f_60%,rgba(255,176,32,0)_100%)]">
          {/* eslint-disable-next-line @next/next/no-img-element */}
          <img src={lesson.id === "n1-l7" || lesson.kind === "guardian" ? BOLT_SRC : PILE_SRC} alt="" className="size-[70px] rounded-full border-4 border-white shadow-[0_6px_12px_-4px_rgba(0,0,0,0.45)]" />
        </div>
      </div>
      <div className="relative px-8 pb-10 pt-4">
        <GameButton tone="green" size="lg" onClick={onStart} className="w-full" icon={<PlayIcon />}>
          C&apos;est parti
        </GameButton>
      </div>
    </div>
  );
}

// ---------------------------------------------------------------------------
// La récolte
// ---------------------------------------------------------------------------

export function RewardScreen({
  lesson,
  stars,
  reward,
  progress,
  stage,
  onContinue,
}: {
  lesson: Lesson;
  stars: number;
  reward: LessonReward;
  progress: CodingProgress;
  stage: BitouStage;
  onContinue: () => void;
}) {
  const guardian = lesson.kind === "guardian";
  // Une leçon rejouée ne redonne pas de boulon : Pio ne le promet pas.
  const line: PioConsigneKey = reward.bolt
    ? "recolte.lecon"
    : guardian && reward.pile
      ? "recolte.gardien"
      : "recolte.rejoue";
  const spoken = useSpoken(line, 0, "bouton.vert");
  const bolts = boltsCount(progress);

  // L'éclat part une fois l'écran posé : anneau, étoiles en roue, confettis.
  const [celebration, setCelebration] = useState<number | null>(null);
  useEffect(() => {
    playSfx("reussite");
    const timer = setTimeout(() => setCelebration(1), 200);
    return () => clearTimeout(timer);
  }, []);

  return (
    <div className="relative flex min-h-dvh flex-col bg-[#fff8e6]" data-screen="reward">
      <div className="relative h-[392px] shrink-0 overflow-hidden rounded-b-[2rem] bg-[linear-gradient(180deg,#5db9f2_0%,#9ddcfb_55%,#f6c452_100%)]">
        <div className="absolute left-1/2 top-[70px] size-[300px] -translate-x-1/2 gk-motion animate-[sun-pulse_6s_ease-in-out_infinite] rounded-full bg-[radial-gradient(circle,#fff7c2_0%,#ffd23f_45%,rgba(255,176,32,0)_72%)]" />
        <h1 className="absolute inset-x-0 top-7 text-center font-display text-[40px] font-bold text-white [text-shadow:0_2px_0_rgba(0,0,0,0.3),0_4px_12px_rgba(0,0,0,0.3)]">
          Bravo !
        </h1>
        <div className="absolute bottom-2 left-6">
          <Pio state="cheer" size={210} />
        </div>
        <Bitou stage={stage} pose="joie" className="absolute bottom-3.5 right-6 h-[196px] gk-motion animate-[gk-pop_0.6s_ease-out]" />
        <Reward fire={celebration} />
      </div>

      <div className="relative z-10 -mt-9 flex flex-1 flex-col gap-3.5 px-5 pb-8">
        <div className="flex items-center justify-between rounded-3xl border-2 border-amber-200 bg-white px-4 py-3.5 shadow-[0_10px_20px_-12px_rgba(0,0,0,0.4)]">
          <Stars count={stars} size={46} reveal />
          <div className="flex items-center gap-1.5 rounded-full border-2 border-amber-200 bg-[#fff7e0] px-3.5 py-2 font-display text-xl font-bold text-amber-950" data-testid="reward-cauris">
            +{reward.cauris}
            <svg viewBox="0 0 20 24" width={18} height={22} aria-hidden>
              <ellipse cx="10" cy="12" rx="8" ry="10.5" fill="#fff8e6" stroke="#a5602c" strokeWidth={2} />
              <path d="M10 4v16" stroke="#a5602c" strokeWidth={2} strokeLinecap="round" />
            </svg>
            <span className="text-sm font-semibold">cauris</span>
          </div>
        </div>

        <div className="flex items-center gap-3.5 rounded-3xl border-2 border-teal-300 bg-teal-50 px-4 py-3.5" data-spoken-line={line}>
          <div className="flex size-16 shrink-0 items-center justify-center rounded-2xl border-2 border-teal-300 bg-white">
            {/* eslint-disable-next-line @next/next/no-img-element */}
            <img src={BOLT_SRC} alt="" className="size-[52px] rounded-xl" />
          </div>
          <div className="flex min-w-0 flex-1 flex-col gap-1.5">
            <p className="font-display text-[17px] font-bold leading-snug text-teal-900">{consigneText(line)}</p>
            <div
              role="img"
              aria-label={`${bolts} boulons sur ${BOLTS_TOTAL}`}
              className="grid gap-1"
              style={{ gridTemplateColumns: `repeat(${BOLTS_TOTAL}, minmax(0, 1fr))` }}
            >
              {Array.from({ length: BOLTS_TOTAL }, (_, rank) => (
                <div key={rank} className={`h-2.5 rounded-full ${rank < bolts ? "bg-teal-700" : "border border-teal-300 bg-teal-100"}`} />
              ))}
            </div>
          </div>
          <SpeakerButton status={spoken.status} onPress={spoken.replay} />
        </div>

        <div className="mt-auto">
          <GameButton tone="green" size="lg" onClick={onContinue} className="w-full" icon={<ArrowIcon />}>
            Continuer
          </GameButton>
        </div>
      </div>
    </div>
  );
}

// ---------------------------------------------------------------------------
// La fiche de Bitou : jouer avec lui, voir sa réparation
// ---------------------------------------------------------------------------

const REACTIONS: readonly { pose: BitouPose; line: BitouLineKey }[] = [
  { pose: "joie", line: "bitou.joie" },
  { pose: "curieux", line: "bitou.curieux" },
  { pose: "danse", line: "bitou.danse" },
];

export function BitouScreen({
  progress,
  stage,
  onBack,
  onStory,
  onGivePile,
}: {
  progress: CodingProgress;
  stage: BitouStage;
  onBack: () => void;
  onStory: () => void;
  onGivePile: () => void;
}) {
  const voice = useVoice();
  const { say } = voice;
  const [line, setLine] = useState<ConsigneKey>("bitou.idle");
  const [pose, setPose] = useState<BitouPose>("idle");
  const [taps, setTaps] = useState(0);
  const [pop, setPop] = useState(0);
  const bolts = boltsCount(progress);

  useEffect(() => {
    // Bitou salue, puis Pio explique l'écran : les deux textes affichés sont dits.
    void say("bitou.idle")
      .then((finished) => finished && say("bitou.fiche"))
      .then((finished) => {
        if (finished) void say("fiche.boutons");
      });
  }, [say]);

  const react = (nextPose: BitouPose, nextLine: ConsigneKey) => {
    setPose(nextPose);
    setLine(nextLine);
    setPop((value) => value + 1);
    playSfx("bip");
    buzz(12);
    void say(nextLine);
  };

  const tapBitou = () => {
    const reaction = REACTIONS[taps % REACTIONS.length];
    setTaps(taps + 1);
    react(reaction.pose, reaction.line);
  };

  const givePile = () => {
    if (progress.piles <= 0) return react("curieux", "bitou.vide");
    if (progress.energy >= MAX_ENERGY) return react("joie", "bitou.plein");
    onGivePile();
    react("joie", "bitou.pile");
  };

  return (
    <div className="relative flex min-h-dvh flex-col gap-3 bg-[linear-gradient(180deg,#bfe6fb_0%,#f9efd2_45%,#f6dfa4_100%)] p-4" data-screen="bitou">
      <div className="flex items-center gap-2.5">
        <RoundButton label="Retour" onPress={onBack}>
          <BackIcon />
        </RoundButton>
        <div className="flex flex-1 flex-col gap-1 rounded-2xl border-2 border-amber-200 bg-[#fff7e0] px-3 py-2">
          <div className="flex justify-between font-display text-[13px] font-semibold text-amber-950">
            <span>L&apos;énergie de Bitou</span>
            <span data-testid="energy">{progress.energy} sur {MAX_ENERGY}</span>
          </div>
          <div className="grid grid-cols-5 gap-1" role="img" aria-label={`Énergie : ${progress.energy} sur ${MAX_ENERGY}`}>
            {Array.from({ length: MAX_ENERGY }, (_, rank) => (
              <div key={rank} className={`h-3 rounded-full border-2 border-green-800 ${rank < progress.energy ? "bg-green-400" : "bg-white"}`} />
            ))}
          </div>
        </div>
        <div className="flex items-center gap-1 rounded-full border-2 border-amber-200 bg-[#fff7e0] py-1.5 pl-1.5 pr-3 font-display text-base font-bold text-amber-950">
          {/* eslint-disable-next-line @next/next/no-img-element */}
          <img src={PILE_SRC} alt="Piles" className="size-[30px] rounded-full" />
          <span data-testid="piles">{progress.piles}</span>
        </div>
      </div>

      <div className="relative flex flex-col items-center overflow-hidden rounded-[1.75rem] border-4 border-white bg-[linear-gradient(180deg,#5db9f2_0%,#9ddcfb_60%,#f6c452_100%)] px-3 pb-3 pt-4 shadow-[0_10px_20px_-12px_rgba(0,0,0,0.45)]">
        <div className="absolute left-1/2 top-10 size-60 -translate-x-1/2 rounded-full bg-[radial-gradient(circle,#fff7c2_0%,#ffd23f_45%,rgba(255,176,32,0)_72%)]" />
        <div className="relative w-full" data-spoken-line={line}>
          <SpeechBubble bubbleKey={line} compact>{consigneText(line)}</SpeechBubble>
          <SpeakerButton status={voice.status} onPress={() => void say(line)} className="absolute -right-1 -top-3 z-20" />
        </div>
        <button
          type="button"
          onClick={tapBitou}
          aria-label="Toucher Bitou"
          className="gk-focus relative mt-1 rounded-3xl"
        >
          <motion.div key={pop} initial={{ scale: 0.92, y: 8 }} animate={{ scale: 1, y: 0 }} transition={{ type: "spring", stiffness: 380, damping: 14 }}>
            <Bitou stage={stage} pose={pose} className="h-[210px]" />
          </motion.div>
        </button>
        <button
          type="button"
          onClick={onStory}
          className="gk-focus absolute bottom-2.5 right-2.5 flex min-h-11 items-center gap-1.5 rounded-full bg-[#0b1226]/70 px-3.5 font-display text-[13px] font-semibold text-white"
        >
          <svg viewBox="0 0 24 24" className="size-[18px]" aria-hidden>
            <circle cx="12" cy="12" r="10" fill="none" stroke="#fff" strokeWidth={2.4} />
            <path d="M10 8v8l6-4z" fill="#fff" />
          </svg>
          Son histoire
        </button>
      </div>

      <div className="grid grid-cols-3 gap-2">
        <GameButton tone="green" onClick={givePile} ariaLabel="Donner une pile à Bitou" icon={<PileIcon />}>
          Une pile
        </GameButton>
        <GameButton tone="orange" onClick={() => react("danse", "bitou.danse")} ariaLabel="Faire danser Bitou" icon={<NoteIcon />}>
          Danse
        </GameButton>
        <GameButton tone="sky" onClick={() => react("curieux", "bitou.origine")} ariaLabel="Demander à Bitou d'où il vient" icon={<StarIcon />}>
          D&apos;où ?
        </GameButton>
      </div>

      <div className="flex flex-col gap-2 rounded-[1.4rem] border-2 border-teal-300 bg-[#fff8e6] p-3">
        <div className="flex items-center gap-2.5">
          <p className="flex-1 text-[13px] leading-snug text-teal-900">{consigneText("bitou.fiche")}</p>
          <SpeakerButton status="idle" onPress={() => void say("bitou.fiche")} label="Écouter l'explication de Pio" />
        </div>
        <div className="grid gap-1.5" style={{ gridTemplateColumns: `repeat(${BOLTS_TOTAL}, minmax(0, 1fr))` }} role="img" aria-label={`${bolts} boulons sur ${BOLTS_TOTAL}`}>
          {Array.from({ length: BOLTS_TOTAL }, (_, rank) =>
            rank < bolts ? (
              // eslint-disable-next-line @next/next/no-img-element
              <img key={rank} src={BOLT_SRC} alt="" className="aspect-square w-full rounded-lg border-2 border-teal-700" />
            ) : (
              <div key={rank} className="aspect-square rounded-lg border-2 border-dashed border-teal-300" />
            ),
          )}
        </div>
      </div>

      <div className="flex flex-col gap-2 rounded-[1.4rem] bg-savanna-night p-3 text-white">
        <div className="font-display text-base font-bold">Sa réparation</div>
        <div className="grid grid-cols-8 items-end gap-1" role="img" aria-label={`Étape ${stage + 1} sur 8 de la réparation`}>
          {BITOU_STAGES.map((step) => (
            <Bitou
              key={step}
              stage={step}
              alt=""
              className={`h-[52px] w-full ${step > stage ? "opacity-30 brightness-0 invert" : ""} ${step === stage ? "border-b-[3px] border-[#ffd23f] pb-0.5" : ""}`}
            />
          ))}
        </div>
      </div>
    </div>
  );
}
