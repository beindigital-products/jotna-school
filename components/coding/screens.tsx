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
import { BadgeShield } from "@/components/student/badge-icon";
import { SHOP_ITEMS } from "@/convex/gameCatalog";
import { campItemImageSrc } from "@/lib/game-assets";
import { Map as MapIcon } from "lucide-react";
import { GameButton } from "@/components/student/game/game-button";
import { SpeechBubble } from "@/components/student/game/speech-bubble";
import { Reward } from "@/components/student/game-kit/reward";
import { StageBackdrop } from "@/components/student/game-kit/stage-backdrop";
import { Pio } from "@/components/student/pio";
import { GameMap, type MapNodeContext } from "@/components/student/world/game-map";
import { TrailNode } from "@/components/student/world/trail";
import { trailPointAt, type TrailLayout } from "@/components/student/world/trail-geometry";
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
import { typeset } from "@/components/landing/typeset";
import {
  boltLessons,
  bridgeOf,
  COUNTRIES,
  lessonCountry,
  lessonLabel,
  levelByNumber,
  levelOf,
  LEVELS,
  type Lesson,
  type LevelInfo,
} from "@/lib/coding/curriculum";
import { practiceOf } from "@/lib/coding/generator";
import {
  MAX_ENERGY,
  boltsCount,
  boltsTotal,
  currentLevel,
  isDone,
  isUnlocked,
  nextLesson,
  pathLessons,
  type CodingProgress,
  type LessonReward,
} from "@/lib/coding/progress";
import { useIsNativeApp } from "@/hooks/use-native-app";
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
      <SpeechBubble bubbleKey={line}>{typeset(consigneText(line))}</SpeechBubble>
      <SpeakerButton status={status} onPress={onReplay} className="absolute -right-2 -top-4 z-20" />
    </div>
  );
}

// ---------------------------------------------------------------------------
// Le camp
// ---------------------------------------------------------------------------

/**
 * LES OBJETS DE BITOU, achetés au marché (`gameCatalog.SHOP_ITEMS`, `owner:
 * "bitou"`), posés autour de lui au camp. Le cadre est la rangée de Pio et
 * Bitou, bornée à la largeur d'un téléphone. Décor seulement : rien ne se
 * touche, tout passe derrière Pio et Bitou ; un objet du ciel flotte (coupé
 * par `gk-motion` en mouvement réduit).
 */
function BitouItems({ ownedItemIds }: { ownedItemIds: readonly string[] }) {
  const owned = new Set(ownedItemIds);
  const items = SHOP_ITEMS.filter((item) => item.owner === "bitou" && owned.has(item.id));
  if (items.length === 0) return null;
  return (
    <div aria-hidden className="pointer-events-none absolute inset-y-0 left-1/2 w-full max-w-[400px] -translate-x-1/2" data-bitou-items>
      {items.map((item, rank) => (
        <motion.div
          key={item.id}
          initial={{ opacity: 0, scale: 0.5 }}
          animate={{ opacity: 1, scale: 1 }}
          transition={{ delay: 0.3 + rank * 0.1, type: "spring", stiffness: 260, damping: 16 }}
          className="absolute -translate-x-1/2"
          style={{ left: `${item.spot.x}%`, bottom: `${item.spot.bottom}%`, width: `${item.spot.width}%` }}
          data-bitou-item={item.id}
        >
          {/* eslint-disable-next-line @next/next/no-img-element -- objet détouré du décor */}
          <img
            src={campItemImageSrc(item.id)}
            alt=""
            draggable={false}
            className={`w-full drop-shadow-[0_8px_8px_rgba(60,30,0,0.4)] ${item.spot.bottom >= 50 ? "gk-motion animate-[float-slow_4.5s_ease-in-out_infinite]" : ""}`}
          />
        </motion.div>
      ))}
    </div>
  );
}

/** Le calendrier étoilé du défi du jour. */
function CalendarStarIcon() {
  return (
    <svg viewBox="0 0 24 24" className="size-6" aria-hidden>
      <rect x="3" y="5" width="18" height="16" rx="3" fill="#fff" />
      <rect x="3" y="5" width="18" height="5" rx="2" fill="#0369a1" />
      <path d="M8 3v4M16 3v4" stroke="#0369a1" strokeWidth={2.4} strokeLinecap="round" />
      <path d="M12 11.5l1.4 2.8 3.1.4-2.2 2.2.5 3-2.8-1.5-2.8 1.5.5-3-2.2-2.2 3.1-.4z" fill="#f59e0b" />
    </svg>
  );
}

export function CampScreen({
  progress,
  stage,
  onRepair,
  onBitou,
  onStory,
  onLeave,
  ownedItemIds = [],
  walletCauris = null,
  daily = null,
  onDaily,
}: {
  progress: CodingProgress;
  stage: BitouStage;
  /**
   * Le défi du jour (`lib/coding/generator.ts`) : `"open"` à jouer, `"done"`
   * déjà réussi aujourd'hui, `null` pas encore (Bitou n'est pas rallumé).
   */
  daily?: "open" | "done" | null;
  onDaily?: () => void;
  onRepair: () => void;
  onBitou: () => void;
  onStory: () => void;
  /** Dans l'espace élève : revenir à l'accueil de l'application. */
  onLeave?: () => void;
  /** Les objets achetés au marché : ceux de Bitou se posent autour de lui. */
  ownedItemIds?: readonly string[];
  /**
   * Dans l'espace élève : le solde de la bourse, le même que l'en-tête de
   * l'application. Sans lui (démonstration), les cauris gagnés dans le module.
   */
  walletCauris?: number | null;
}) {
  // Un enfant qui revient n'entend pas deux fois l'histoire de la découverte.
  const line: PioConsigneKey = progress.seen.firstPile ? "camp.retour" : "camp.decouverte";
  const spoken = useSpoken(line, 0, "bouton.orange");
  return (
    <div className="relative flex min-h-[var(--code-screen-h,100dvh)] flex-col overflow-hidden" data-screen="camp">
      <Backdrop src={SAVANNA} />
      <div className={`relative flex p-4 ${onLeave ? "justify-between" : "justify-end"}`}>
        {onLeave && (
          <RoundButton label="Revenir à l'accueil" onPress={onLeave}>
            <BackIcon />
          </RoundButton>
        )}
        <CauriPill count={walletCauris ?? progress.cauris} />
      </div>
      <SpokenBubble line={line} status={spoken.status} onReplay={spoken.replay} className="relative mx-7 mt-2" />
      <div className="relative mt-auto flex items-end justify-center px-2">
        <BitouItems ownedItemIds={ownedItemIds} />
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
      <div className="relative flex flex-col items-stretch gap-3 px-8 pb-[calc(2rem+env(safe-area-inset-bottom,0px))] pt-4">
        <GameButton tone="orange" size="lg" onClick={onRepair} icon={<WrenchIcon />}>
          Réparer Bitou
        </GameButton>
        {daily && onDaily && (
          <GameButton tone="sky" onClick={onDaily} disabled={daily === "done"} icon={<CalendarStarIcon />}>
            {daily === "done" ? "Défi du jour réussi" : "Le défi du jour"}
          </GameButton>
        )}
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

/**
 * LE CHEMIN DU NIVEAU, SUR LA CARTE DE JEU DE L'APPLICATION.
 *
 * Demande du propriétaire (4 décembre 2026) : le chemin du module était « une
 * image avec des traits », alors que le sentier d'une matière est une carte
 * en relief où Pio marche. C'est maintenant la MÊME carte (`GameMap`), avec
 * les mêmes étapes rondes (`TrailNode`) : savane peinte, sentier qui serpente,
 * Pio qui va jusqu'à l'étape touchée, zoom au pincement. Le sentier monte (la
 * première leçon est en bas), et `bottomPad` laisse la place à la carte
 * d'étape collée en bas du cadre, comme sur le chemin du Coran.
 */
const CODE_TRAIL: TrailLayout = {
  worldWidth: 420,
  rowHeight: 150,
  topPad: 210,
  bottomPad: 400,
  swing: 92,
  direction: "up",
};

type NodeState = "done" | "current" | "locked" | "soon";

const SHAKE_MS = 450;

/** Bitou attend l'enfant à côté de l'étape à jouer. */
function BitouOnTrail({ index, count, stage }: { index: number; count: number; stage: BitouStage }) {
  // `trailPointAt` tient compte du sens du sentier (il monte) ; `trailNodePoint` non.
  const { x, y } = trailPointAt(index, count, CODE_TRAIL);
  return (
    <div
      className="pointer-events-none absolute z-10"
      style={{ left: x, top: y, transform: "translate(34%, -92%)" }}
    >
      <Bitou stage={stage} className="h-[96px] gk-motion animate-[world-bob_3s_ease-in-out_infinite]" />
    </div>
  );
}

/** L'haltère de l'entraînement. */
function DumbbellIcon() {
  return (
    <svg viewBox="0 0 24 24" className="size-6" aria-hidden>
      <rect x="2" y="9" width="3" height="6" rx="1" fill="#fff" />
      <rect x="5" y="6.5" width="3.5" height="11" rx="1.2" fill="#fff" />
      <rect x="8.5" y="11" width="7" height="2" fill="#fff" />
      <rect x="15.5" y="6.5" width="3.5" height="11" rx="1.2" fill="#fff" />
      <rect x="19" y="9" width="3" height="6" rx="1" fill="#fff" />
    </svg>
  );
}

export function PathScreen({
  progress,
  level,
  stage,
  onPlay,
  onBack,
  onBitou,
  onWorld,
  onPractice,
}: {
  progress: CodingProgress;
  /** Le pays dont on montre le chemin. */
  level: LevelInfo;
  stage: BitouStage;
  onPlay: (lessonId: string) => void;
  /** L'entraînement d'une leçon finie : des grilles neuves sans fin (`lib/coding/generator.ts`). */
  onPractice?: (lessonId: string) => void;
  onBack: () => void;
  onBitou: () => void;
  /** Ouvre la carte des pays. */
  onWorld: () => void;
}) {
  // Le pays d'entrée d'un élève placé commence par sa passerelle (§4).
  const LESSONS = pathLessons(progress, level);
  const upcoming = nextLesson(progress, level);
  const [selectedId, setSelectedId] = useState(upcoming?.id ?? LESSONS[LESSONS.length - 1].id);
  const [shakingId, setShakingId] = useState<string | null>(null);
  const [line, setLine] = useState<{ key: PioConsigneKey; nonce: number }>({
    key: !upcoming
      ? (`chemin.fini.${level.number}` as PioConsigneKey)
      : upcoming.kind === "bridge"
        ? "chemin.passerelle"
        : "chemin.accueil",
    nonce: 0,
  });
  // Pio dit l'écran, puis le bouton de Bitou ; dès le deuxième pays, celui de la carte.
  const welcome = line.key === "chemin.accueil" || line.key === "chemin.passerelle";
  const spoken = useSpoken(
    line.key,
    line.nonce,
    welcome ? (currentLevel(progress).number > 1 ? ["chemin.bitou", "chemin.carte"] : "chemin.bitou") : null,
  );

  const count = LESSONS.length;
  const stateOf = (lesson: Lesson): NodeState =>
    lesson.soon
      ? "soon"
      : isDone(progress, lesson.id)
        ? "done"
        : isUnlocked(progress, lesson.id)
          ? "current"
          : "locked";
  const selected = LESSONS.find((lesson) => lesson.id === selectedId) ?? LESSONS[0];
  const selectedState = stateOf(selected);
  const currentIndex = upcoming ? LESSONS.indexOf(upcoming) : -1;
  // Tout est fini : Pio et Bitou sont devant le Gardien, au bout du sentier.
  const focusIndex = currentIndex === -1 ? count - 1 : currentIndex;
  const totalStars = Object.values(progress.lessons).reduce((sum, entry) => sum + entry.stars, 0);
  const playable = LESSONS.filter((lesson) => !lesson.soon);
  const doneCount = playable.filter((lesson) => isDone(progress, lesson.id)).length;

  const refuse = (lesson: Lesson, key: PioConsigneKey) => {
    setLine((current) => ({ key, nonce: current.nonce + 1 }));
    setShakingId(lesson.id);
    window.setTimeout(() => setShakingId(null), SHAKE_MS);
  };

  const select = (lesson: Lesson, ctx: MapNodeContext) => {
    buzz(8);
    setSelectedId(lesson.id);
    const state = stateOf(lesson);
    if (state === "soon") return refuse(lesson, "chemin.bientot");
    if (state === "locked") return refuse(lesson, "chemin.ferme");
    // « Touche l'étape qui brille » : Pio y est déjà, la toucher la lance.
    if (state === "current" && ctx.isPioHere) return onPlay(lesson.id);
    // Sinon Pio y va à pied ; à l'arrivée, la carte de l'étape se lève.
    ctx.walkTo();
  };

  const renderNode = (ctx: MapNodeContext) => {
    const lesson = LESSONS[ctx.index];
    const state = stateOf(lesson);
    const name = lessonLabel(lesson);
    return (
      <div key={lesson.id} data-node={lesson.id} data-node-state={state}>
        <TrailNode
          x={ctx.x}
          y={ctx.y}
          index={ctx.index}
          status={state === "done" ? "completed" : state === "current" ? "in_progress" : "locked"}
          stars={progress.lessons[lesson.id]?.stars ?? 0}
          label={`${name}, ${lesson.title}${state === "soon" ? ", bientôt" : ""}`}
          selected={selectedId === lesson.id}
          shaking={shakingId === lesson.id}
          onSelect={() => select(lesson, ctx)}
        />
      </div>
    );
  };

  const controlDepth = { "--btn-depth": "#c9a35a" } as React.CSSProperties;

  return (
    <div className="relative h-dvh overflow-hidden" data-screen="path">
      <GameMap
        layout={CODE_TRAIL}
        count={count}
        initialPioIndex={focusIndex}
        currentIndex={currentIndex === -1 ? count - 1 : currentIndex}
        onArrive={(index) => setSelectedId(LESSONS[index].id)}
        poseAt={(index) => (isDone(progress, LESSONS[index].id) ? "cheer" : "hello")}
        renderNode={renderNode}
        pioSize={112}
        className="h-full"
        worldExtras={<BitouOnTrail index={focusIndex} count={count} stage={stage} />}
        hud={
          <>
            {/* L'en-tête du niveau, collé au cadre : le même bouton et la même bannière que le sentier d'une matière. */}
            <div className="pointer-events-none absolute left-3 top-[calc(0.75rem+env(safe-area-inset-top))] z-20 flex max-w-[calc(100%-5rem)] items-center gap-2">
              <button
                type="button"
                onClick={onBack}
                aria-label="Retour au camp"
                className="btn-chunky gk-focus pointer-events-auto flex h-11 w-11 shrink-0 items-center justify-center rounded-full border-[3px] border-white bg-gradient-to-b from-amber-50 to-amber-200 text-amber-900"
                style={controlDepth}
              >
                <BackIcon />
              </button>
              <button
                type="button"
                onClick={onWorld}
                aria-label="Voir les pays de Bitou"
                className="btn-chunky gk-focus pointer-events-auto flex h-11 w-11 shrink-0 items-center justify-center rounded-full border-[3px] border-white bg-gradient-to-b from-amber-50 to-amber-200 text-amber-900"
                style={controlDepth}
              >
                <MapIcon className="size-6" strokeWidth={2.6} aria-hidden />
              </button>
              <div className="pointer-events-auto flex min-w-0 items-center gap-2.5 rounded-full border-[3px] border-white bg-[linear-gradient(135deg,#0f766e,#0f766ecc)] py-1 pl-1.5 pr-4 text-white shadow-lg">
                <span className="flex h-9 w-9 shrink-0 items-center justify-center overflow-hidden rounded-full bg-white/25 shadow-inner">
                  <Bitou stage={stage} alt="" className="h-9" />
                </span>
                <div className="min-w-0">
                  <h1 className="text-outline truncate font-display text-lg font-extrabold leading-tight">Code avec Pio</h1>
                  <p className="font-display text-xs font-bold opacity-95">
                    {level.place} · {doneCount}/{playable.length} étapes
                    {totalStars > 0 && (
                      <>
                        {" · "}
                        <svg viewBox="0 0 24 24" className="-mt-0.5 inline size-3.5" aria-hidden>
                          <path d="M12 2.5l2.9 6 6.6.9-4.8 4.6 1.2 6.5L12 17.4 6.1 20.5l1.2-6.5L2.5 9.4l6.6-.9z" fill="#fde047" />
                        </svg>{" "}
                        <span aria-label={`${totalStars} étoiles`}>{totalStars}</span>
                      </>
                    )}
                  </p>
                </div>
              </div>
            </div>

            {/* La carte de l'étape choisie, levée en bas du cadre. */}
            <div className="pointer-events-none absolute inset-x-0 bottom-0 z-20 p-3 pb-[calc(0.75rem+env(safe-area-inset-bottom))]">
              <div
                className="pointer-events-auto mx-auto flex max-w-lg flex-col gap-3 rounded-3xl border-[3px] border-teal-600 bg-white/95 p-4 shadow-xl"
                onPointerDown={(event) => event.stopPropagation()}
              >
                <div className="flex items-center gap-2.5" data-spoken-line={line.key}>
                  <p className="flex-1 font-display text-[15px] font-semibold leading-snug text-amber-950">
                    {typeset(consigneText(line.key))}
                  </p>
                  <SpeakerButton status={spoken.status} onPress={spoken.replay} />
                </div>
                <div className="flex items-center justify-between gap-3">
                  <div className="min-w-0">
                    <p className="font-display text-xs font-extrabold uppercase tracking-wide text-teal-700">
                      {selected.kind === "bridge"
                        ? `Passerelle · étape ${selected.number} sur ${bridgeOf(selected.id)?.lessons.length ?? 0}`
                        : selected.number
                        ? `Leçon ${selected.number} sur ${boltLessons(level).length}`
                        : selected.kind === "guardian"
                          ? "Le défi de fin de niveau"
                          : selected.kind === "workshop"
                            ? "L'atelier libre"
                            : lessonLabel(selected)}
                    </p>
                    <h2 className="truncate font-display text-xl font-extrabold leading-tight text-amber-950">
                      {selected.title}
                    </h2>
                  </div>
                  <Stars count={progress.lessons[selected.id]?.stars ?? 0} size={26} />
                </div>
                {selectedState === "done" && onPractice && practiceOf(selected.id) ? (
                  // Une leçon finie qui s'entraîne : rejouer, ou des grilles neuves sans fin.
                  <div className="flex gap-2.5">
                    <GameButton tone="green" size="lg" className="min-w-0 flex-1 !px-3" onClick={() => onPlay(selected.id)} icon={<PlayIcon />}>
                      Rejouer
                    </GameButton>
                    <GameButton tone="sky" size="lg" className="min-w-0 flex-1 !px-3" onClick={() => onPractice(selected.id)} icon={<DumbbellIcon />}>
                      S&apos;entraîner
                    </GameButton>
                  </div>
                ) : selectedState === "done" || selectedState === "current" ? (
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
          </>
        }
      />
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
    <div className="relative flex min-h-[var(--code-screen-h,100dvh)] flex-col overflow-hidden" data-screen="story">
      <Backdrop src={SAVANNA} />
      <div className="relative flex items-center gap-2.5 p-4">
        <RoundButton label="Quitter la leçon" onPress={onExit}>
          <CloseIcon />
        </RoundButton>
        <Segments total={total} current={0} />
      </div>
      <div className="relative text-center font-display text-[15px] font-bold text-white [text-shadow:0_1px_0_rgba(0,0,0,0.35),0_2px_8px_rgba(0,0,0,0.35)]">
        {lesson.number ? `${lessonLabel(lesson)} · ` : ""}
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

/** Un trophée gagné, tel que le carnet de l'élève le donne (`unseenBadges`). */
export interface CodingTrophy {
  badgeId: string;
  name: string;
  description: string;
  icon: string;
  rarity: "common" | "rare" | "epic" | "legendary";
}

/** Une mission finie il y a plus longtemps que ça n'est plus fêtée : ce n'est pas cette leçon. */
const MISSION_FRESH_MS = 10 * 60_000;

export function RewardScreen({
  lesson,
  stars,
  reward,
  progress,
  stage,
  onContinue,
  missionDoneAt = null,
  trophy = null,
  onMissionCelebrated,
  onTrophySeen,
}: {
  lesson: Lesson;
  stars: number;
  reward: LessonReward;
  progress: CodingProgress;
  stage: BitouStage;
  onContinue: () => void;
  /** Quand la mission « Fais une leçon avec Bitou » a été finie, si elle n'a pas encore été fêtée. */
  missionDoneAt?: number | null;
  /** Un trophée gagné et pas encore vu. Il peut arriver après l'écran : le serveur le décerne juste après. */
  trophy?: CodingTrophy | null;
  onMissionCelebrated?: (at: number) => void;
  onTrophySeen?: (badgeId: string) => void;
}) {
  const guardian = lesson.kind === "guardian";
  // Une leçon rejouée ne redonne pas de boulon : Pio ne le promet pas.
  // L'atelier et la capsule ne donnent pas de boulon, mais une pile la première fois.
  const extra = lesson.kind === "workshop" || lesson.kind === "citizen" || lesson.kind === "bridge" || lesson.kind === "strand";
  // Le défi du jour : « Ton programme marche ! », puis le bouton vert.
  const line: PioConsigneKey = lesson.kind === "daily"
    ? "retour.bravo.2"
    : reward.bolt
    ? "recolte.lecon"
    : guardian && reward.pile
      ? "recolte.gardien"
      : extra && reward.pile
        ? lesson.kind === "workshop"
          ? "recolte.atelier"
          : lesson.kind === "bridge"
            ? "recolte.passerelle"
            : lesson.kind === "strand"
              ? "recolte.fil"
              : "recolte.citoyen"
        : "recolte.rejoue";
  const spoken = useSpoken(line, 0, "bouton.vert");
  // Une passerelle montre ses étapes faites ; un pays, ses boulons.
  const bridge = bridgeOf(lesson.id);
  const lessonLevel = levelOf(lesson.id) ?? levelByNumber(lessonCountry(lesson.id)) ?? LEVELS[0];
  const bolts = bridge ? bridge.lessons.filter((step) => isDone(progress, step.id)).length : boltsCount(progress, lessonLevel);
  const BOLTS_TOTAL = bridge ? bridge.lessons.length : boltsTotal(lessonLevel);
  const meterLabel = bridge ? `${bolts} étapes de la passerelle sur ${BOLTS_TOTAL}` : `${bolts} boulons sur ${BOLTS_TOTAL}`;

  // LA FÊTE DU RESTE DU JEU : la mission avec Bitou réussie, un trophée gagné.
  // Chaque carte se montre une fois (instantané), et Pio la dit APRÈS la
  // récolte et le bouton vert, jamais par-dessus.
  // Les garde-fous sont des refs : en mode strict, React rejoue chaque effet
  // une fois au montage, et un état encore `false` laisserait Pio dire la
  // même phrase deux fois (et marquer le trophée vu deux fois).
  const [mission, setMission] = useState(false);
  const [shownTrophy, setShownTrophy] = useState<CodingTrophy | null>(null);
  const missionTaken = useRef(false);
  const trophyTaken = useRef(false);
  const extraLines = useRef<ConsigneKey[]>([]);
  const firstLineStarted = useRef(false);
  useEffect(() => {
    if (missionTaken.current || missionDoneAt === null || Date.now() - missionDoneAt > MISSION_FRESH_MS) return;
    missionTaken.current = true;
    extraLines.current.push("recolte.mission");
    onMissionCelebrated?.(missionDoneAt);
     
    setMission(true);
  }, [missionDoneAt, onMissionCelebrated]);
  useEffect(() => {
    if (trophyTaken.current || !trophy) return;
    trophyTaken.current = true;
    extraLines.current.push("recolte.trophee");
    onTrophySeen?.(trophy.badgeId);
    playSfx("reussite");
     
    setShownTrophy(trophy);
  }, [trophy, onTrophySeen]);
  const { status, say } = spoken;
  useEffect(() => {
    if (status === "playing") {
      firstLineStarted.current = true;
      return;
    }
    if (!firstLineStarted.current || extraLines.current.length === 0) return;
    const next = extraLines.current.shift()!;
    void say(next, () => extraLines.current.shift() ?? null);
  }, [status, say, mission, shownTrophy]);

  // L'éclat part une fois l'écran posé : anneau, étoiles en roue, confettis.
  const [celebration, setCelebration] = useState<number | null>(null);
  useEffect(() => {
    playSfx("reussite");
    const timer = setTimeout(() => setCelebration(1), 200);
    return () => clearTimeout(timer);
  }, []);

  return (
    <div className="relative flex min-h-[var(--code-screen-h,100dvh)] flex-col bg-[#fff8e6]" data-screen="reward">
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
            <img src={extra ? PILE_SRC : BOLT_SRC} alt="" className="size-[52px] rounded-xl" />
          </div>
          <div className="flex min-w-0 flex-1 flex-col gap-1.5">
            <p className="font-display text-[17px] font-bold leading-snug text-teal-900">{typeset(consigneText(line))}</p>
            <div
              role="img"
              aria-label={meterLabel}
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

        {mission && (
          <motion.div
            initial={{ opacity: 0, scale: 0.9, y: 8 }}
            animate={{ opacity: 1, scale: 1, y: 0 }}
            transition={{ delay: 0.5, type: "spring", stiffness: 180 }}
            className="flex items-center gap-3 rounded-3xl border-2 border-lime-300 bg-gradient-to-br from-lime-50 to-emerald-50 px-4 py-3"
            data-testid="reward-mission"
          >
            <span className="flex size-12 shrink-0 items-center justify-center rounded-2xl bg-gradient-to-br from-lime-400 to-green-600 text-2xl text-white" aria-hidden>
              ✓
            </span>
            <p className="font-display text-[16px] font-bold leading-snug text-green-900">{typeset(consigneText("recolte.mission"))}</p>
          </motion.div>
        )}

        {shownTrophy && (
          <motion.div
            initial={{ opacity: 0, scale: 0.9, y: 8 }}
            animate={{ opacity: 1, scale: 1, y: 0 }}
            transition={{ delay: 0.3, type: "spring", stiffness: 180 }}
            className="flex items-center gap-3 rounded-3xl border-2 border-purple-300 bg-gradient-to-br from-purple-50 to-fuchsia-50 px-4 py-3"
            data-testid="reward-trophy"
          >
            <BadgeShield iconName={shownTrophy.icon} badgeName={shownTrophy.name} tier={shownTrophy.rarity} locked={false} size={64} />
            <div className="min-w-0 flex-1">
              <p className="font-display text-xs font-extrabold uppercase tracking-wider text-purple-700">Nouveau trophée</p>
              <p className="truncate font-display text-lg font-extrabold text-purple-900">{shownTrophy.name}</p>
              <p className="text-xs text-purple-700">{shownTrophy.description}</p>
            </div>
          </motion.div>
        )}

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
// Le diplôme « Codeur de Pio » : la fin du voyage, après le cœur d'étoile
// ---------------------------------------------------------------------------

export function DiplomaScreen({
  progress,
  stage,
  name,
  onContinue,
}: {
  progress: CodingProgress;
  stage: BitouStage;
  /** Le nom de l'enfant, dans l'espace élève. La page de démonstration n'en a pas. */
  name?: string | null;
  onContinue: () => void;
}) {
  // Imprimer n'existe que sur le web : l'application (Capacitor) n'a pas d'imprimante.
  const canPrint = !useIsNativeApp();
  const spoken = useSpoken("diplome", 0, canPrint ? ["diplome.imprimer", "bouton.vert"] : "bouton.vert");
  const stars = Object.values(progress.lessons).reduce((sum, entry) => sum + entry.stars, 0);
  const today = new Date().toLocaleDateString("fr-FR", { day: "numeric", month: "long", year: "numeric" });
  const [celebration, setCelebration] = useState<number | null>(null);
  useEffect(() => {
    playSfx("reussite");
    const timer = setTimeout(() => setCelebration(1), 300);
    return () => clearTimeout(timer);
  }, []);

  return (
    <div className="relative flex min-h-[var(--code-screen-h,100dvh)] flex-col bg-[linear-gradient(180deg,#5db9f2_0%,#9ddcfb_55%,#f6c452_100%)]" data-screen="diploma">
      {/* Le ciel et le soleil de la récolte : le diplôme est une récolte, la dernière. */}
      <div className="pointer-events-none absolute left-1/2 top-[40px] size-[320px] -translate-x-1/2 gk-motion animate-[sun-pulse_6s_ease-in-out_infinite] rounded-full bg-[radial-gradient(circle,#fff7c2_0%,#ffd23f_45%,rgba(255,176,32,0)_72%)]" />
      <Reward fire={celebration} />
      <div className="relative mx-4 mt-6 flex flex-col items-center gap-2 rounded-3xl border-2 border-amber-200 bg-white px-4 pb-4 pt-5 text-center shadow-[0_10px_20px_-12px_rgba(0,0,0,0.4)] print:shadow-none">
        <p className="font-display text-sm font-extrabold uppercase tracking-[0.18em] text-amber-700">Diplôme</p>
        <h1 className="font-display text-[30px] font-bold leading-tight text-amber-950">Codeur de Pio</h1>
        {name?.trim() && (
          <p className="font-display text-sm font-semibold text-amber-800">
            décerné à{" "}
            <span className="block text-[22px] font-extrabold leading-tight text-teal-800" data-testid="diploma-name">
              {name.trim()}
            </span>
          </p>
        )}
        <p className="max-w-[300px] font-display text-[15px] font-semibold leading-snug text-amber-900">
          {typeset("Pour avoir réparé Bitou, pays après pays, du camp jusqu'à la station des étoiles.")}
        </p>
        <ol className="mt-1 grid w-full grid-cols-3 gap-1.5" aria-label="Les six pays du voyage">
          {COUNTRIES.map((country) => (
            <li
              key={country.number}
              className="flex flex-col items-center rounded-xl border-2 border-teal-300 bg-teal-50 px-1 py-1.5 font-display text-[11px] font-extrabold leading-tight text-teal-900"
            >
              <span className="flex size-6 items-center justify-center rounded-full bg-teal-600 text-[13px] text-white" aria-hidden>
                ✓
              </span>
              {country.place}
              <span className="text-[10px] font-bold text-teal-700">{country.grade}</span>
            </li>
          ))}
        </ol>
        <div className="mt-1 flex items-center gap-2 font-display text-lg font-bold text-amber-950" data-testid="diploma-stars">
          <StarIcon />
          {stars} étoiles
        </div>
        <p className="font-display text-xs font-semibold text-amber-800">Le {today}</p>
      </div>
      <div className="relative mt-auto flex items-end justify-center">
        <div className="-mr-8">
          <Pio state="cheer" size={190} className="drop-shadow-[0_16px_20px_rgba(0,0,0,0.45)]" />
        </div>
        <Bitou stage={stage} pose="danse" className="h-[170px] drop-shadow-[0_10px_8px_rgba(0,0,0,0.45)]" />
      </div>
      <div className="relative flex items-center gap-3 px-6 pb-8 pt-2 print:hidden" data-spoken-line="diplome">
        <SpeakerButton status={spoken.status} onPress={spoken.replay} />
        {canPrint && (
          <GameButton tone="sky" size="md" onClick={() => window.print()} className="flex-1">
            Imprimer
          </GameButton>
        )}
        <GameButton tone="green" size="md" onClick={onContinue} className="flex-1" icon={<ArrowIcon />}>
          Continuer
        </GameButton>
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
  const here = currentLevel(progress);
  const bolts = boltsCount(progress, here);
  const BOLTS_TOTAL = boltsTotal(here);
  // Ce que Pio explique suit la réparation : les pieds au camp, la suite
  // ensuite, et un Bitou tout réparé n'attend plus de boulon pour ses pieds.
  const ficheLine: PioConsigneKey = stage >= 7 ? "fiche.complet" : here.number > 1 ? "fiche.suite" : "bitou.fiche";

  useEffect(() => {
    // Bitou salue, puis Pio explique l'écran : les deux textes affichés sont dits.
    void say("bitou.idle")
      .then((finished) => finished && say(ficheLine))
      .then((finished) => {
        if (finished) void say("fiche.boutons");
      });
    // La phrase ne change qu'avec l'avancée du voyage (une chaîne : même valeur, même effet).
  }, [say, ficheLine]);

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
    <div className="relative isolate flex min-h-[var(--code-screen-h,100dvh)] flex-col gap-3 p-4" data-screen="bitou">
      {/* La savane du camp derrière la fiche, comme derrière une séance. */}
      <div aria-hidden className="pointer-events-none absolute inset-0 -z-10">
        <StageBackdrop className="h-full" horizon={72} horizonFrom="screen" painted />
      </div>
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
          <SpeechBubble bubbleKey={line} compact>{typeset(consigneText(line))}</SpeechBubble>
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
          <p className="flex-1 text-[13px] leading-snug text-teal-900">{typeset(consigneText(ficheLine))}</p>
          <SpeakerButton status="idle" onPress={() => void say(ficheLine)} label="Écouter l'explication de Pio" />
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

      <div className="relative flex flex-col gap-2 overflow-hidden rounded-[1.4rem] border-2 border-[#5b3516] bg-[linear-gradient(180deg,#9a5827_0%,#7f4720_100%)] p-3 text-white shadow-[inset_0_2px_0_rgb(255_255_255_/_0.2),0_6px_0_#5b3516]">
        <div
          aria-hidden
          className="pointer-events-none absolute inset-0 opacity-25"
          style={{ backgroundImage: "repeating-linear-gradient(0deg, transparent 0 9px, rgba(0,0,0,0.18) 9px 10px)" }}
        />
        <div className="text-outline relative font-display text-base font-extrabold">Sa réparation</div>
        <div className="relative grid grid-cols-8 items-end gap-1" role="img" aria-label={`Étape ${stage + 1} sur 8 de la réparation`}>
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
