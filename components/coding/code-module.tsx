"use client";

/**
 * « CODE AVEC PIO » : LE MODULE ENTIER, D'UN ÉCRAN À L'AUTRE.
 *
 * Le parcours d'un enfant :
 *   camp → cinématique « L'étoile tombée » → « La première pile » → chemin
 *   → histoire de la leçon → défis → récolte → chemin …
 *   → Gardien → récolte → cinématique « Debout ! » → chemin.
 *
 * LA PROGRESSION VIT SUR L'APPAREIL pour l'instant (`useCodingProgress`,
 * stockage local). Les règles sont pures (`lib/coding/progress.ts`) : quand
 * Convex portera la progression, seul ce crochet changera.
 */

import { MotionConfig } from "framer-motion";
import { useCallback, useMemo, useState, useSyncExternalStore } from "react";
import type { CodingRun } from "@/lib/offline/types";
import { CINEMATICS, type BitouStage, type CinematicId } from "@/lib/coding/assets";
import { LEVELS, challengeId, findLesson, lessonCountry, levelByNumber, levelOf, lessonLabel, type Lesson } from "@/lib/coding/curriculum";
import {
  bitouStage,
  bridgeRepairPending,
  bridgeSeenKey,
  challengeStars,
  completeLesson,
  currentLevel,
  givePile,
  guardianSeenKey,
  initialProgress,
  lessonStars,
  markSeen,
  parseProgress,
  repairPending,
  type CodingProgress,
  type LessonReward,
  type SeenKey,
} from "@/lib/coding/progress";
import { ChallengePlayer, type ChallengeRun } from "./challenge-player";
import { CinematicPlayer } from "./cinematic";
import { OrderGame, PatternGame, PixelGame, QuizGame } from "./mini-games";
import { CatchGame, DuoGame, EventGame, PredictGame } from "./more-games";
import { BinaryGame, CoordGame, SortGame, TurtleGame } from "./city-games";
import { CodeTextGame, GuessGame, ListGame, NetworkGame, TrainGame } from "./station-games";
import { WorldScreen } from "./world-screen";
import {
  BitouScreen,
  CampScreen,
  DiplomaScreen,
  PathScreen,
  RewardScreen,
  StoryScreen,
  type CodingTrophy,
} from "./screens";

// ---------------------------------------------------------------------------
// La progression, gardée sur l'appareil
// ---------------------------------------------------------------------------

const STORAGE_KEY = "jotna.code.progress.v1";
let cache: CodingProgress | null = null;
const listeners = new Set<() => void>();

function read(): CodingProgress {
  if (cache) return cache;
  let raw: string | null = null;
  try {
    raw = window.localStorage.getItem(STORAGE_KEY);
  } catch {
    // Stockage refusé (navigation privée) : on joue sans garder.
  }
  cache = parseProgress(raw);
  return cache;
}

function write(next: CodingProgress) {
  cache = next;
  try {
    window.localStorage.setItem(STORAGE_KEY, JSON.stringify(next));
  } catch {
    // Voir `read`.
  }
  listeners.forEach((listener) => listener());
}

function subscribe(listener: () => void) {
  listeners.add(listener);
  return () => {
    listeners.delete(listener);
  };
}

export function resetCodingProgress() {
  write(initialProgress);
}

export function useCodingProgress() {
  const progress = useSyncExternalStore(subscribe, read, () => initialProgress);
  const update = useCallback(
    (change: (current: CodingProgress) => CodingProgress) => write(change(read())),
    [],
  );
  return [progress, update] as const;
}

/**
 * OÙ VIT LA PROGRESSION. Le module ne sait pas s'il joue sur la page de
 * démonstration (l'appareil garde tout) ou dans l'espace élève (le serveur
 * rejoue et garde, l'application hors ligne aussi) : il passe par ce magasin.
 */
export interface CodingStore {
  progress: CodingProgress;
  /** Finir une leçon : rend la récolte. `runs` porte les preuves de chaque défi (les programmes gagnants). */
  completeLesson: (lessonId: string, stars: number, runs: CodingRun[]) => Promise<LessonReward>;
  markSeen: (key: SeenKey) => void;
  givePile: () => void;
  /** Le nom de l'enfant, écrit sur son diplôme. */
  studentName?: string | null;
  /**
   * Ce que la récolte fête du reste du jeu (espace élève seulement) : la
   * mission « Fais une leçon avec Bitou » finie, un trophée gagné pas encore vu.
   */
  celebrations?: { missionDoneAt: number | null; trophy: CodingTrophy | null };
  /** Le trophée a été montré : il ne se refête pas. */
  markTrophySeen?: (badgeId: string) => void;
  /** Les objets achetés au marché : ceux de Bitou se posent autour de lui, au camp. */
  ownedItemIds?: readonly string[];
  /** Le solde de la bourse de l'élève, montré au camp comme dans l'en-tête de l'application. */
  walletCauris?: number | null;
}

/** Le magasin de la page de démonstration : tout reste sur l'appareil. */
export function useLocalCodingStore(): CodingStore {
  const [progress, update] = useCodingProgress();
  return useMemo(
    () => ({
      progress,
      completeLesson: async (lessonId, stars) => {
        const result = completeLesson(read(), lessonId, stars);
        write(result.progress);
        return result.reward;
      },
      markSeen: (key) => update((value) => markSeen(value, key)),
      givePile: () => update(givePile),
    }),
    [progress, update],
  );
}

// ---------------------------------------------------------------------------
// Une leçon : l'histoire, puis les défis l'un après l'autre
// ---------------------------------------------------------------------------

function LessonFlow({
  lesson,
  stage,
  onExit,
  onFinish,
}: {
  lesson: Lesson;
  stage: BitouStage;
  onExit: () => void;
  onFinish: (stars: number, runs: CodingRun[]) => void;
}) {
  const [step, setStep] = useState<"story" | number>(lesson.story ? "story" : 0);
  const [stars, setStars] = useState<number[]>([]);
  // Les preuves de chaque défi, que le serveur rejoue : essais, aides, programme gagnant.
  const [runs, setRuns] = useState<CodingRun[]>([]);
  const total = lesson.challenges.length + 1;

  if (step === "story" && lesson.story) {
    return (
      // L'histoire est une scène de téléphone : elle garde sa colonne.
      <div className="relative mx-auto max-w-[430px] overflow-hidden pt-[env(safe-area-inset-top)] [--code-screen-h:calc(100dvh-env(safe-area-inset-top,0px))]">
        <StoryScreen
          lesson={lesson}
          story={lesson.story}
          stage={stage}
          total={total}
          onStart={() => setStep(0)}
          onExit={onExit}
        />
      </div>
    );
  }

  const rank = step === "story" ? 0 : step;
  const challenge = lesson.challenges[rank];
  if (!challenge) return null;
  // En CI, la troisième étoile ne regarde pas le nombre de cartes ; ensuite, si.
  const country = lessonCountry(lesson.id);
  const done = (run: ChallengeRun) => {
    const next = [...stars, challengeStars(country >= 2 ? run : { attempts: run.attempts, hints: run.hints })];
    const evidence: CodingRun = { attempts: run.attempts, hints: run.hints };
    if (run.program) evidence.program = run.program;
    if (run.lines) evidence.lines = run.lines;
    const nextRuns = [...runs, evidence];
    if (rank + 1 < lesson.challenges.length) {
      setStars(next);
      setRuns(nextRuns);
      setStep(rank + 1);
    } else {
      onFinish(lessonStars(next), nextRuns);
    }
  };
  const id = challengeId(challenge);
  const shared = {
    title: lesson.title,
    label: lessonLabel(lesson),
    stage,
    index: rank + 1,
    total,
    onExit,
    onDone: done,
  };
  return (
    <div className="min-h-dvh" data-screen="challenge">
      {challenge.kind === "grid" ? (
        <ChallengePlayer key={id} {...shared} challenge={challenge} country={country} />
      ) : challenge.kind === "order" ? (
        <OrderGame key={id} {...shared} challenge={challenge} />
      ) : challenge.kind === "pattern" ? (
        <PatternGame key={id} {...shared} challenge={challenge} />
      ) : challenge.kind === "pixel" ? (
        <PixelGame key={id} {...shared} challenge={challenge} />
      ) : challenge.kind === "predict" ? (
        <PredictGame key={id} {...shared} challenge={challenge} country={country} />
      ) : challenge.kind === "event" ? (
        <EventGame key={id} {...shared} challenge={challenge} />
      ) : challenge.kind === "turtle" ? (
        <TurtleGame key={id} {...shared} challenge={challenge} />
      ) : challenge.kind === "coords" ? (
        <CoordGame key={id} {...shared} challenge={challenge} />
      ) : challenge.kind === "binary" ? (
        <BinaryGame key={id} {...shared} challenge={challenge} />
      ) : challenge.kind === "sort" ? (
        <SortGame key={id} {...shared} challenge={challenge} />
      ) : challenge.kind === "catch" ? (
        <CatchGame key={id} {...shared} challenge={challenge} />
      ) : challenge.kind === "duo" ? (
        <DuoGame key={id} {...shared} challenge={challenge} country={country} />
      ) : challenge.kind === "guess" ? (
        <GuessGame key={id} {...shared} challenge={challenge} />
      ) : challenge.kind === "network" ? (
        <NetworkGame key={id} {...shared} challenge={challenge} />
      ) : challenge.kind === "list" ? (
        <ListGame key={id} {...shared} challenge={challenge} />
      ) : challenge.kind === "train" ? (
        <TrainGame key={id} {...shared} challenge={challenge} />
      ) : challenge.kind === "code" ? (
        <CodeTextGame key={id} {...shared} challenge={challenge} country={country} />
      ) : (
        <QuizGame key={id} {...shared} challenge={challenge} />
      )}
    </div>
  );
}

// ---------------------------------------------------------------------------
// Le module
// ---------------------------------------------------------------------------

type Screen =
  | { name: "camp" }
  | { name: "world" }
  | { name: "path"; level: number }
  | { name: "bitou"; from: "camp" | "path" }
  | {
      name: "cinematic";
      id: CinematicId;
      replay: boolean;
      back: "camp" | "path" | "bitou";
      /** La réparation qui suit une passerelle finie : le pays d'entrée de l'élève. */
      bridge?: number;
    }
  | { name: "lesson"; id: string }
  | { name: "diploma" }
  | {
      name: "reward";
      lesson: Lesson;
      stars: number;
      reward: LessonReward;
    };

const MISSION_CELEBRATED_KEY = "jotna.code.missionCelebrated";

/** Le moment de la mission avec Bitou déjà fêtée dans cette session, ou `null`. */
function readCelebratedMission(): number | null {
  try {
    const raw = typeof sessionStorage === "undefined" ? null : sessionStorage.getItem(MISSION_CELEBRATED_KEY);
    const at = raw === null ? NaN : Number(raw);
    return Number.isFinite(at) ? at : null;
  } catch {
    return null;
  }
}

/** Le pays dont cette cinématique répare Bitou, ou `null`. */
const repairedBy = (id: CinematicId) => LEVELS.find((level) => level.repair === id) ?? null;

export function CodeModule({
  store: given,
  onLeave,
  ownedItemIds: demoItems,
}: {
  store?: CodingStore;
  onLeave?: () => void;
  /** La page de démonstration : des objets de Bitou à montrer, sans compte. */
  ownedItemIds?: readonly string[];
} = {}) {
  const local = useLocalCodingStore();
  const store = given ?? local;
  const { progress } = store;
  const [screen, setScreen] = useState<Screen>({ name: "camp" });
  // La mission du jour déjà fêtée dans cette partie : une deuxième leçon ne la refête pas.
  // Gardée pour la session : quitter le module et revenir ne la refête pas.
  const [celebratedMissionAt, setCelebratedMissionAtState] = useState<number | null>(readCelebratedMission);
  const setCelebratedMissionAt = useCallback((at: number) => {
    setCelebratedMissionAtState(at);
    try {
      sessionStorage.setItem(MISSION_CELEBRATED_KEY, String(at));
    } catch {
      // Stockage bloqué : la fête pourra se rejouer une fois, rien de plus.
    }
  }, []);
  const stage = bitouStage(progress);
  const here = currentLevel(progress).number;
  const toPath = (level = here) => setScreen({ name: "path", level });
  const lastLevel = LEVELS[LEVELS.length - 1];
  const diplomaEarned =
    !!progress.seen[guardianSeenKey(lastLevel.number)] &&
    !!progress.lessons[lastLevel.lessons.find((lesson) => lesson.kind === "workshop")?.id ?? ""];

  /**
   * LA RÉPARATION D'UNE PASSERELLE : la cinématique du Gardien d'avant le pays
   * d'entrée, celle qui amène Bitou à l'état de ce pays (entré à la ville :
   * « Les couleurs », Bitou passe à l'état 5).
   */
  const bridgeRepair = (entry: number): Screen | null => {
    const before = levelByNumber(entry - 1);
    return before ? { name: "cinematic", id: before.repair, replay: false, back: "path", bridge: entry } : null;
  };

  const startRepair = () => {
    const pending = repairPending(progress);
    const bridged = bridgeRepairPending(progress);
    if (!progress.seen.discovery) {
      setScreen({ name: "cinematic", id: "decouverte", replay: false, back: "camp" });
    } else if (!progress.seen.firstPile) {
      setScreen({ name: "cinematic", id: "premiere-pile", replay: false, back: "camp" });
    } else if (pending) {
      setScreen({ name: "cinematic", id: pending.repair, replay: false, back: "path" });
    } else if (bridged !== null && bridgeRepair(bridged)) {
      setScreen(bridgeRepair(bridged)!);
    } else {
      toPath();
    }
  };

  const afterCinematic = (current: Extract<Screen, { name: "cinematic" }>) => {
    if (current.replay) {
      if (current.back === "bitou") setScreen({ name: "bitou", from: "path" });
      else if (current.back === "camp") setScreen({ name: "camp" });
      else toPath();
      return;
    }
    if (current.id === "decouverte") {
      store.markSeen("discovery");
      setScreen({ name: "cinematic", id: "premiere-pile", replay: false, back: "camp" });
      return;
    }
    if (current.id === "premiere-pile") {
      store.markSeen("firstPile");
      // Le pays le plus loin ouvert : le camp pour un enfant de CI, la ville
      // pour un élève de CM1 placé d'office par sa classe.
      toPath();
      return;
    }
    if (current.bridge !== undefined) {
      store.markSeen(bridgeSeenKey(current.bridge));
      // Bitou réparé entre dans le pays de l'élève : la leçon 1 brille.
      toPath(current.bridge);
      return;
    }
    const repaired = repairedBy(current.id);
    if (repaired) {
      store.markSeen(guardianSeenKey(repaired.number));
      // Bitou réparé part vers le pays suivant, s'il est écrit.
      toPath(levelByNumber(repaired.number + 1) ? repaired.number + 1 : repaired.number);
      return;
    }
    toPath();
  };

  let content;
  if (screen.name === "cinematic") {
    content = (
      <CinematicPlayer
        key={screen.id}
        cinematic={CINEMATICS[screen.id]}
        endLabel={screen.replay ? "Continuer" : "Aider Bitou"}
        onDone={() => afterCinematic(screen)}
      />
    );
  } else if (screen.name === "world") {
    content = (
      <WorldScreen
        progress={progress}
        stage={stage}
        onBack={() => setScreen({ name: "camp" })}
        onOpen={(level) => toPath(level)}
        onDiploma={diplomaEarned ? () => setScreen({ name: "diploma" }) : undefined}
      />
    );
  } else if (screen.name === "path") {
    const level = levelByNumber(screen.level) ?? LEVELS[0];
    content = (
      <PathScreen
        key={level.number}
        progress={progress}
        level={level}
        stage={stage}
        onWorld={() => setScreen({ name: "world" })}
        onBack={() => setScreen({ name: "camp" })}
        onBitou={() => setScreen({ name: "bitou", from: "path" })}
        onPlay={(id) => setScreen({ name: "lesson", id })}
      />
    );
  } else if (screen.name === "bitou") {
    content = (
      <BitouScreen
        progress={progress}
        stage={stage}
        onBack={() => (screen.from === "camp" ? setScreen({ name: "camp" }) : toPath())}
        onGivePile={store.givePile}
        onStory={() => setScreen({ name: "cinematic", id: "decouverte", replay: true, back: "bitou" })}
      />
    );
  } else if (screen.name === "lesson") {
    const lesson = findLesson(screen.id);
    content = lesson ? (
      <LessonFlow
        key={lesson.id}
        lesson={lesson}
        stage={stage}
        onExit={() => toPath(levelOf(lesson.id)?.number ?? here)}
        onFinish={(stars, runs) => {
          void store.completeLesson(lesson.id, stars, runs).then((reward) =>
            setScreen({ name: "reward", lesson, stars, reward }),
          );
        }}
      />
    ) : null;
  } else if (screen.name === "diploma") {
    content = <DiplomaScreen progress={progress} stage={stage} name={store.studentName} onContinue={() => toPath()} />;
  } else if (screen.name === "reward") {
    content = (
      <RewardScreen
        lesson={screen.lesson}
        stars={screen.stars}
        reward={screen.reward}
        progress={progress}
        stage={stage}
        missionDoneAt={
          store.celebrations?.missionDoneAt != null && store.celebrations.missionDoneAt !== celebratedMissionAt
            ? store.celebrations.missionDoneAt
            : null
        }
        trophy={store.celebrations?.trophy ?? null}
        onMissionCelebrated={setCelebratedMissionAt}
        onTrophySeen={store.markTrophySeen}
        onContinue={() => {
          const level = levelOf(screen.lesson.id);
          // Le chef-d'œuvre du dernier pays, Bitou complet : le voyage finit sur le diplôme (§3).
          if (screen.lesson.kind === "workshop" && level === LEVELS[LEVELS.length - 1] && progress.seen[guardianSeenKey(level.number)]) {
            setScreen({ name: "diploma" });
            return;
          }
          const bridged = screen.lesson.kind === "bridge" ? bridgeRepairPending(progress) : null;
          if (screen.lesson.kind === "guardian" && level && !progress.seen[guardianSeenKey(level.number)]) {
            setScreen({ name: "cinematic", id: level.repair, replay: false, back: "path" });
          } else if (bridged !== null && bridgeRepair(bridged)) {
            // La dernière étape de la passerelle : Bitou se répare d'un coup.
            setScreen(bridgeRepair(bridged)!);
          } else {
            toPath(level?.number ?? here);
          }
        }}
      />
    );
  } else {
    content = (
      <CampScreen
        progress={progress}
        stage={stage}
        onRepair={startRepair}
        onBitou={() => setScreen({ name: "bitou", from: "camp" })}
        onStory={() => setScreen({ name: "cinematic", id: "decouverte", replay: true, back: "camp" })}
        onLeave={onLeave}
        ownedItemIds={store.ownedItemIds ?? demoItems}
        walletCauris={store.walletCauris}
      />
    );
  }

  // Le chemin et les défis prennent tout l'écran, comme la carte du monde et
  // la séance d'exercices (ils portent eux-mêmes l'encoche et leur largeur
  // utile) ; les écrans de scène (camp, histoire, récolte, fiche) restent
  // dans une colonne de téléphone.
  const wide = screen.name === "path" || screen.name === "world" || screen.name === "lesson";

  return (
    <MotionConfig reducedMotion="user">
      <div
        className={
          wide
            ? "relative min-h-dvh w-full overflow-x-clip text-amber-950"
            : "relative mx-auto min-h-dvh w-full max-w-[430px] overflow-hidden pt-[env(safe-area-inset-top)] text-amber-950 [--code-screen-h:calc(100dvh-env(safe-area-inset-top,0px))]"
        }
        data-code-screen={screen.name}
      >
        {content}
      </div>
    </MotionConfig>
  );
}
