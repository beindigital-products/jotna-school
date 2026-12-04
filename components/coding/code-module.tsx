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
import { useCallback, useState, useSyncExternalStore } from "react";
import { CINEMATICS, type BitouStage, type CinematicId } from "@/lib/coding/assets";
import { findLesson, type Lesson } from "@/lib/coding/curriculum";
import {
  bitouStage,
  challengeStars,
  completeLesson,
  givePile,
  initialProgress,
  lessonStars,
  markSeen,
  parseProgress,
  repairPending,
  type CodingProgress,
  type LessonReward,
} from "@/lib/coding/progress";
import { ChallengePlayer } from "./challenge-player";
import { CinematicPlayer } from "./cinematic";
import {
  BitouScreen,
  CampScreen,
  PathScreen,
  RewardScreen,
  StoryScreen,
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
  onFinish: (stars: number) => void;
}) {
  const [step, setStep] = useState<"story" | number>(lesson.story ? "story" : 0);
  const [stars, setStars] = useState<number[]>([]);
  const total = lesson.challenges.length + 1;

  if (step === "story" && lesson.story) {
    return (
      <StoryScreen
        lesson={lesson}
        story={lesson.story}
        stage={stage}
        total={total}
        onStart={() => setStep(0)}
        onExit={onExit}
      />
    );
  }

  const rank = step === "story" ? 0 : step;
  const challenge = lesson.challenges[rank];
  return (
    <div className="min-h-dvh bg-[linear-gradient(180deg,#bfe6fb_0%,#f9efd2_45%,#f6dfa4_100%)]" data-screen="challenge">
      <ChallengePlayer
        key={challenge.level.id}
        challenge={challenge}
        stage={stage}
        index={rank + 1}
        total={total}
        onExit={onExit}
        onDone={(run) => {
          const next = [...stars, challengeStars(run)];
          if (rank + 1 < lesson.challenges.length) {
            setStars(next);
            setStep(rank + 1);
          } else {
            onFinish(lessonStars(next));
          }
        }}
      />
    </div>
  );
}

// ---------------------------------------------------------------------------
// Le module
// ---------------------------------------------------------------------------

type Screen =
  | { name: "camp" }
  | { name: "path" }
  | { name: "bitou"; from: "camp" | "path" }
  | { name: "cinematic"; id: CinematicId; replay: boolean; back: "camp" | "path" | "bitou" }
  | { name: "lesson"; id: string }
  | {
      name: "reward";
      lesson: Lesson;
      stars: number;
      reward: LessonReward;
    };

export function CodeModule() {
  const [progress, update] = useCodingProgress();
  const [screen, setScreen] = useState<Screen>({ name: "camp" });
  const stage = bitouStage(progress);

  const startRepair = () => {
    if (!progress.seen.discovery) {
      setScreen({ name: "cinematic", id: "decouverte", replay: false, back: "camp" });
    } else if (!progress.seen.firstPile) {
      setScreen({ name: "cinematic", id: "premiere-pile", replay: false, back: "camp" });
    } else if (repairPending(progress)) {
      setScreen({ name: "cinematic", id: "debout", replay: false, back: "path" });
    } else {
      setScreen({ name: "path" });
    }
  };

  const afterCinematic = (current: Extract<Screen, { name: "cinematic" }>) => {
    if (current.replay) {
      setScreen(
        current.back === "bitou"
          ? { name: "bitou", from: "path" }
          : current.back === "camp"
            ? { name: "camp" }
            : { name: "path" },
      );
      return;
    }
    if (current.id === "decouverte") {
      update((value) => markSeen(value, "discovery"));
      setScreen({ name: "cinematic", id: "premiere-pile", replay: false, back: "camp" });
      return;
    }
    update((value) => markSeen(value, current.id === "premiere-pile" ? "firstPile" : "guardian1"));
    setScreen({ name: "path" });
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
  } else if (screen.name === "path") {
    content = (
      <PathScreen
        progress={progress}
        stage={stage}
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
        onBack={() => setScreen(screen.from === "camp" ? { name: "camp" } : { name: "path" })}
        onGivePile={() => update(givePile)}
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
        onExit={() => setScreen({ name: "path" })}
        onFinish={(stars) => {
          const result = completeLesson(progress, lesson.id, stars);
          update(() => result.progress);
          setScreen({ name: "reward", lesson, stars, reward: result.reward });
        }}
      />
    ) : null;
  } else if (screen.name === "reward") {
    content = (
      <RewardScreen
        lesson={screen.lesson}
        stars={screen.stars}
        reward={screen.reward}
        progress={progress}
        stage={stage}
        onContinue={() => {
          if (screen.lesson.kind === "guardian" && !progress.seen.guardian1) {
            setScreen({ name: "cinematic", id: "debout", replay: false, back: "path" });
          } else {
            setScreen({ name: "path" });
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
      />
    );
  }

  return (
    <MotionConfig reducedMotion="user">
      <div className="relative mx-auto min-h-dvh w-full max-w-[430px] overflow-hidden pt-[env(safe-area-inset-top)] text-amber-950" data-code-screen={screen.name}>
        {content}
      </div>
    </MotionConfig>
  );
}
