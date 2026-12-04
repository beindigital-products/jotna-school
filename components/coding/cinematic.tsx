"use client";

/**
 * LE LECTEUR DE CINÉMATIQUES : PLEIN ÉCRAN, AVEC LE SON.
 *
 * Une cinématique est une vraie vidéo (`public/videos/code/`), avec la voix de
 * Pio, une musique et des bruitages DANS sa bande-son. C'est le seul `<video>`
 * de l'application qui joue avec le son : il part d'un toucher de l'enfant
 * (le bouton qui l'ouvre), donc le navigateur l'autorise. S'il le refuse quand
 * même, un gros bouton « Lancer » apparaît au lieu d'une vidéo muette.
 *
 * Les sous-titres doublent la voix à l'écran, phrase par phrase
 * (`captionAt`) : pour l'adulte, et pour un appareil sans son.
 *
 * Après une cinématique de RÉPARATION, l'écran montre Bitou avant et après, et
 * Pio dit le nouveau pouvoir à voix haute.
 */

import { useCallback, useEffect, useRef, useState } from "react";
import { Reward } from "@/components/student/game-kit/reward";
import { Pio } from "@/components/student/pio";
import { captionAt, PILE_SRC, type Cinematic } from "@/lib/coding/assets";
import { consigneText } from "@/lib/coding/consignes";
import { typeset } from "@/components/landing/typeset";
import { stopPlaying } from "@/lib/voice-player";
import { playSfx, useSpoken } from "./audio";
import { Bitou, SpeakerButton } from "./parts";

type Phase = "video" | "blocked" | "end" | "reveal";

/** Le fondu au noir tient dans la dernière demi-seconde : on se pose une seconde avant la fin. */
const HOLD_BEFORE_END = 1;

export function CinematicPlayer({
  cinematic,
  onDone,
  endLabel = "Continuer",
}: {
  cinematic: Cinematic;
  onDone: () => void;
  /** Le mot du bouton de fin, quand il n'y a pas de réparation à montrer. */
  endLabel?: string;
}) {
  const video = useRef<HTMLVideoElement>(null);
  const [phase, setPhase] = useState<Phase>("video");
  const [time, setTime] = useState(0);
  const [muted, setMuted] = useState(false);
  // La réparation est une fête : l'éclat du jeu jaillit sur le nouveau Bitou.
  const [celebration, setCelebration] = useState<number | null>(null);
  const reveal = cinematic.reveal;
  // Après la vidéo, Pio dit le nouveau pouvoir, puis quel bouton toucher.
  const power = useSpoken(
    phase === "reveal" && reveal ? reveal.power : phase === "end" ? "bouton.orange" : null,
    0,
    phase === "reveal" ? "bouton.vert" : null,
  );

  const start = useCallback(() => {
    const element = video.current;
    if (!element) return;
    setPhase("video");
    const playing = element.play();
    if (playing) {
      playing.catch((error: unknown) => {
        // Seul un refus de lecture automatique demande le bouton « Lancer » :
        // « Passer » met la vidéo en pause, ce qui rejette aussi cette promesse.
        if ((error as { name?: string } | null)?.name !== "NotAllowedError") return;
        setPhase((current) => (current === "video" ? "blocked" : current));
      });
    }
  }, []);

  useEffect(() => {
    // La bande-son de la vidéo porte la voix : on coupe toute autre phrase.
    stopPlaying();
    start();
  }, [start]);

  useEffect(() => {
    if (video.current) video.current.muted = muted;
  }, [muted]);

  const finish = useCallback(() => {
    const element = video.current;
    element?.pause();
    // Chaque vidéo finit en fondu au noir. L'écran de fin se pose donc sur la
    // dernière image CLAIRE : sans cela le bouton s'affiche sur un fond noir.
    if (element && Number.isFinite(element.duration) && element.duration > HOLD_BEFORE_END) {
      element.currentTime = element.duration - HOLD_BEFORE_END;
    }
    if (reveal) {
      setPhase("reveal");
      setCelebration((count) => (count ?? 0) + 1);
      playSfx("reussite");
    } else {
      setPhase("end");
    }
  }, [reveal]);

  const caption = captionAt(cinematic, time);
  const captionRank = cinematic.captions.findIndex((entry) => entry.key === caption);

  return (
    <div
      className="fixed inset-0 z-50 flex items-center justify-center bg-[#0b1226]"
      data-cinematic={cinematic.id}
      data-cinematic-phase={phase}
    >
      <div className="relative h-full max-w-full overflow-hidden font-display text-white" style={{ aspectRatio: "9 / 16" }}>
        <video
          ref={video}
          src={cinematic.video}
          poster={cinematic.poster}
          playsInline
          preload="auto"
          onTimeUpdate={(event) => setTime(event.currentTarget.currentTime)}
          onEnded={finish}
          aria-label={`Cinématique : ${cinematic.title}`}
          className="absolute inset-0 size-full object-cover"
        />
        <div className="pointer-events-none absolute inset-x-0 top-0 h-36 bg-gradient-to-b from-[#0b1226]/80 to-transparent" />
        <div className="pointer-events-none absolute inset-x-0 bottom-0 h-80 bg-gradient-to-t from-[#0b1226]/90 to-transparent" />

        <div className="absolute inset-x-4 top-[calc(1rem+env(safe-area-inset-top))] flex items-center justify-between gap-2">
          <div className="rounded-full border-2 border-white/50 bg-[#0b1226]/60 px-3.5 py-2 text-sm font-semibold">
            {cinematic.title}
          </div>
          <div className="flex items-center gap-2">
            <button
              type="button"
              onClick={() => setMuted((value) => !value)}
              aria-label={muted ? "Remettre le son" : "Couper le son"}
              aria-pressed={muted}
              className="gk-focus flex size-11 items-center justify-center rounded-full border-2 border-white/50 bg-[#0b1226]/60"
            >
              <svg viewBox="0 0 24 24" className="size-5" fill="none" stroke="currentColor" strokeWidth={2.6} strokeLinecap="round" strokeLinejoin="round" aria-hidden>
                <path d="M4 9v6h4l5 4V5L8 9z" fill="currentColor" />
                {muted ? <path d="M17 9l5 6M22 9l-5 6" /> : <path d="M16.5 8.5a5 5 0 0 1 0 7" />}
              </svg>
            </button>
            {(phase === "video" || phase === "blocked") && (
              <button
                type="button"
                onClick={finish}
                className="gk-focus flex min-h-11 items-center gap-1.5 rounded-full border-2 border-white/50 bg-[#0b1226]/60 px-4 text-[15px] font-semibold"
              >
                Passer
                <svg viewBox="0 0 24 24" className="size-[18px]" fill="none" stroke="currentColor" strokeWidth={3} strokeLinecap="round" strokeLinejoin="round" aria-hidden>
                  <path d="M5 5l7 7-7 7M13 5l7 7-7 7" />
                </svg>
              </button>
            )}
          </div>
        </div>

        {phase === "blocked" && (
          <button
            type="button"
            onClick={start}
            aria-label="Lancer la cinématique"
            className="btn-chunky gk-focus absolute left-1/2 top-1/2 flex size-28 -translate-x-1/2 -translate-y-1/2 items-center justify-center rounded-full bg-gradient-to-b from-amber-400 to-orange-500"
            style={{ "--btn-depth": "#b45309" } as React.CSSProperties}
          >
            <svg viewBox="0 0 24 24" className="size-14" aria-hidden>
              <path d="M7 4.5v15l13-7.5z" fill="#fff" />
            </svg>
          </button>
        )}

        {(phase === "video" || phase === "blocked" || phase === "end") && (
          <div className="absolute inset-x-5 bottom-6 flex flex-col gap-3">
            <div className="flex items-end gap-2.5">
              {/* Pio raconte : assez grand pour qu'on le reconnaisse d'un coup d'œil. */}
              <div className="size-[108px] shrink-0">
                <Pio state="idle" size={108} animated={false} />
              </div>
              <p
                data-testid="cinematic-caption"
                data-caption={caption}
                className="flex-1 rounded-[1.4rem] bg-white px-4 py-3.5 text-lg font-semibold leading-snug text-amber-950 shadow-[0_10px_24px_-8px_rgba(0,0,0,0.6)]"
              >
                {typeset(consigneText(caption))}
              </p>
            </div>
            <div
              role="img"
              aria-label={`Plan ${captionRank + 1} sur ${cinematic.captions.length}`}
              className="grid gap-1.5"
              style={{ gridTemplateColumns: `repeat(${cinematic.captions.length}, minmax(0, 1fr))` }}
            >
              {cinematic.captions.map((entry, rank) => (
                <div
                  key={entry.key}
                  className={`h-1.5 rounded-full ${rank <= captionRank ? "bg-[#ffd23f]" : "bg-white/35"}`}
                />
              ))}
            </div>
            {phase === "end" && (
              <button
                type="button"
                onClick={onDone}
                className="btn-chunky gk-focus flex h-[58px] gk-motion animate-[gk-pop_0.45s_ease-out] items-center justify-center rounded-2xl bg-gradient-to-b from-amber-400 to-orange-500 text-xl font-extrabold"
                style={{ "--btn-depth": "#b45309" } as React.CSSProperties}
              >
                {endLabel}
              </button>
            )}
          </div>
        )}

        {phase === "reveal" && reveal && (
          <div className="absolute inset-x-5 bottom-6 flex gk-motion animate-[gk-pop_0.45s_ease-out] flex-col gap-3.5">
            <h1 className="text-center text-4xl font-extrabold leading-tight [text-shadow:0_2px_0_rgba(0,0,0,0.4)]">
              {reveal.headline}
            </h1>
            <div className="flex items-center gap-2 rounded-3xl bg-white/95 p-3.5 text-amber-950">
              <div className="flex flex-1 flex-col items-center gap-1">
                <Bitou stage={reveal.before} className="h-[104px]" />
                <span className="text-[13px] font-semibold text-amber-900">Avant</span>
              </div>
              <svg viewBox="0 0 24 24" className="size-8 text-orange-500" fill="none" stroke="currentColor" strokeWidth={3.2} strokeLinecap="round" strokeLinejoin="round" aria-hidden>
                <path d="M4 12h16M14 6l6 6-6 6" />
              </svg>
              <div className="relative flex flex-1 flex-col items-center gap-1">
                <Reward fire={celebration} />
                <Bitou stage={reveal.after} className="h-[116px] gk-motion animate-[gk-pop_0.6s_ease-out]" />
                <span className="text-[13px] font-bold text-teal-700">Maintenant</span>
              </div>
            </div>
            <div className="flex items-center gap-2.5 rounded-2xl border-2 border-teal-300 bg-teal-700/90 px-3.5 py-2.5">
              {/* eslint-disable-next-line @next/next/no-img-element */}
              <img src={PILE_SRC} alt="" className="size-11 shrink-0 rounded-xl" />
              <p data-testid="cinematic-power" className="flex-1 text-[15px] font-semibold leading-snug">
                {typeset(consigneText(reveal.power))}
              </p>
              <SpeakerButton status={power.status} onPress={power.replay} label="Réécouter le nouveau pouvoir" />
            </div>
            <button
              type="button"
              onClick={onDone}
              className="btn-chunky gk-focus flex h-[58px] items-center justify-center rounded-2xl bg-gradient-to-b from-lime-400 to-green-600 text-xl font-extrabold"
              style={{ "--btn-depth": "#166534" } as React.CSSProperties}
            >
              Continuer
            </button>
          </div>
        )}
      </div>
    </div>
  );
}
