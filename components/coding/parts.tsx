"use client";

/**
 * LES PIÈCES COMMUNES DES ÉCRANS DE « CODE AVEC PIO » : Bitou, Pio qui parle,
 * le bouton haut-parleur, les étoiles.
 *
 * Le dessin suit la maquette du 3 décembre 2026
 * (https://claude.ai/artifact/66R4uZ4tbniXSzpCtnyPpJ) et la direction du jeu
 * (`docs/direction-jeu-exercices.md`) : crème, ambre, boutons en relief.
 */

import type { ReactNode } from "react";
import { Pio, type PioState } from "@/components/student/pio";
import { SpeechBubble } from "@/components/student/game/speech-bubble";
import {
  BITOU_ALT,
  bitouSrc,
  type BitouPose,
  type BitouStage,
} from "@/lib/coding/assets";
import { consigneText, type ConsigneKey } from "@/lib/coding/consignes";
import type { VoiceStatus } from "./audio";

export function Bitou({
  stage,
  pose = "idle",
  className = "",
  alt,
}: {
  stage: BitouStage;
  pose?: BitouPose;
  className?: string;
  alt?: string;
}) {
  return (
    // eslint-disable-next-line @next/next/no-img-element
    <img
      src={bitouSrc(stage, pose)}
      alt={alt ?? BITOU_ALT[stage]}
      draggable={false}
      data-bitou-stage={stage}
      data-bitou-pose={pose}
      className={`select-none object-contain ${className}`}
    />
  );
}

/** Le haut-parleur rond : redit la phrase affichée. */
export function SpeakerButton({
  status,
  onPress,
  label = "Réécouter",
  className = "",
}: {
  status: VoiceStatus;
  onPress: () => void;
  label?: string;
  className?: string;
}) {
  const playing = status === "playing";
  return (
    <button
      type="button"
      onClick={onPress}
      aria-label={label}
      data-voice-status={status}
      className={`btn-chunky gk-focus flex size-12 shrink-0 items-center justify-center rounded-full bg-gradient-to-b from-sky-300 to-sky-500 text-white ${playing ? "gk-motion animate-[gk-speak_0.9s_ease-in-out_infinite]" : ""} ${className}`}
      style={{ "--btn-depth": "#0369a1" } as React.CSSProperties}
    >
      <svg viewBox="0 0 24 24" className="size-6" fill="none" stroke="currentColor" strokeWidth={2.6} strokeLinecap="round" strokeLinejoin="round" aria-hidden>
        <path d="M4 9v6h4l5 4V5L8 9z" fill="currentColor" />
        <path d="M16.5 8.5a5 5 0 0 1 0 7" />
        {playing && <path d="M19 6a8.5 8.5 0 0 1 0 12" />}
      </svg>
    </button>
  );
}

/**
 * Pio, sa bulle et le haut-parleur. La bulle affiche mot pour mot la phrase
 * qui est dite : c'est le texte pour l'adulte, la voix est pour l'enfant.
 */
export function Coach({
  line,
  status,
  onReplay,
  pio = "idle",
  pioSize = 84,
  className = "",
}: {
  line: ConsigneKey;
  status: VoiceStatus;
  onReplay: () => void;
  pio?: PioState;
  pioSize?: number;
  className?: string;
}) {
  return (
    <div className={`flex items-center gap-2 ${className}`} data-coach-line={line}>
      <div className="shrink-0" style={{ width: pioSize, height: pioSize }}>
        <Pio state={pio} size={pioSize} />
      </div>
      <SpeechBubble bubbleKey={line} compact tail="left" align="start" className="min-w-0 flex-1">
        <span data-testid="coach-line">{consigneText(line)}</span>
      </SpeechBubble>
      <SpeakerButton status={status} onPress={onReplay} label="Réécouter la consigne" />
    </div>
  );
}

const STAR_PATH =
  "M12 2.5l2.9 6 6.6.9-4.8 4.6 1.2 6.5L12 17.4 6.1 20.5l1.2-6.5L2.5 9.4l6.6-.9z";

export function Stars({
  count,
  size = 28,
  className = "",
  reveal = false,
}: {
  count: number;
  size?: number;
  className?: string;
  /**
   * Les étoiles gagnées se posent UNE À UNE (`gk-star-in`), comme dans la
   * scène de réponse des exercices : c'est la récolte, pas un compteur.
   */
  reveal?: boolean;
}) {
  return (
    <div
      role="img"
      aria-label={`${count} étoile${count > 1 ? "s" : ""} sur 3`}
      className={`flex gap-0.5 ${className}`}
    >
      {[1, 2, 3].map((rank) => (
        <svg
          key={rank}
          viewBox="0 0 24 24"
          width={size}
          height={size}
          aria-hidden
          data-star-earned={rank <= count ? "" : undefined}
          className={reveal && rank <= count ? "gk-motion animate-[gk-star-in_0.45s_ease-out_both]" : undefined}
          style={reveal && rank <= count ? { animationDelay: `${250 + (rank - 1) * 220}ms` } : undefined}
        >
          <path
            d={STAR_PATH}
            fill={rank <= count ? "#ffb020" : "#fff1cc"}
            stroke={rank <= count ? "#b45309" : "#d6a94a"}
            strokeWidth={1.5}
            strokeLinejoin="round"
          />
        </svg>
      ))}
    </div>
  );
}

/** Le bouton rond crème des en-têtes (retour, quitter, aide). */
export function RoundButton({
  label,
  onPress,
  children,
  className = "",
}: {
  label: string;
  onPress: () => void;
  children: ReactNode;
  className?: string;
}) {
  return (
    <button
      type="button"
      onClick={onPress}
      aria-label={label}
      className={`gk-focus flex size-11 shrink-0 items-center justify-center rounded-full border-2 border-amber-200 bg-[#fff7e0] text-amber-900 active:translate-y-px ${className}`}
    >
      {children}
    </button>
  );
}

export const CloseIcon = () => (
  <svg viewBox="0 0 24 24" className="size-5" fill="none" stroke="currentColor" strokeWidth={3} strokeLinecap="round" aria-hidden>
    <path d="M6 6l12 12M18 6L6 18" />
  </svg>
);

export const BackIcon = () => (
  <svg viewBox="0 0 24 24" className="size-[22px]" fill="none" stroke="currentColor" strokeWidth={3} strokeLinecap="round" strokeLinejoin="round" aria-hidden>
    <path d="M15 5l-7 7 7 7" />
  </svg>
);

export const BulbIcon = () => (
  <svg viewBox="0 0 24 24" className="size-[22px]" fill="none" stroke="currentColor" strokeWidth={2.4} strokeLinecap="round" strokeLinejoin="round" aria-hidden>
    <path d="M9 18h6M10 21h4M12 3a6 6 0 0 0-3.5 10.9c.6.5 1 1.3 1 2.1h5c0-.8.4-1.6 1-2.1A6 6 0 0 0 12 3z" />
  </svg>
);

const iconProps = {
  viewBox: "0 0 24 24",
  className: "size-6",
  fill: "none",
  stroke: "currentColor",
  strokeWidth: 3,
  strokeLinecap: "round" as const,
  strokeLinejoin: "round" as const,
  "aria-hidden": true,
};

/** Les images des boutons : un enfant qui ne lit pas reconnaît le geste. */
export const PlayIcon = () => (
  <svg {...iconProps}>
    <path d="M7 4.5v15l13-7.5z" fill="currentColor" />
  </svg>
);

export const ArrowIcon = () => (
  <svg {...iconProps}>
    <path d="M5 12h14M13 6l6 6-6 6" />
  </svg>
);

export const WrenchIcon = () => (
  <svg {...iconProps} strokeWidth={2.6}>
    <path d="M14.5 6.5a4 4 0 0 0 5 5L11 20a2.1 2.1 0 0 1-3-3z" />
  </svg>
);

export const NoteIcon = () => (
  <svg {...iconProps} strokeWidth={2.6}>
    <path d="M9 18V5l11-2v13" />
    <circle cx="6.5" cy="18" r="2.500" fill="currentColor" />
    <circle cx="17.5" cy="16" r="2.500" fill="currentColor" />
  </svg>
);

export const StarIcon = () => (
  <svg {...iconProps} strokeWidth={2}>
    <path d="M12 2.5l2.9 6 6.6.9-4.8 4.6 1.2 6.5L12 17.4 6.1 20.5l1.2-6.5L2.5 9.4l6.6-.9z" fill="currentColor" />
  </svg>
);

/** La jauge en segments du haut d'une leçon. */
export function Segments({ total, current }: { total: number; current: number }) {
  return (
    <div
      role="img"
      aria-label={`Étape ${Math.min(current + 1, total)} sur ${total}`}
      className="grid flex-1 gap-1.5"
      style={{ gridTemplateColumns: `repeat(${total}, minmax(0, 1fr))` }}
    >
      {Array.from({ length: total }, (_, rank) => (
        <div
          key={rank}
          className={`h-3 rounded-full border-2 border-white ${
            rank < current ? "bg-green-600" : rank === current ? "bg-orange-500" : "bg-white/70"
          }`}
        />
      ))}
    </div>
  );
}
