"use client";

/**
 * LA VOIX ET LES BRUITAGES DE « CODE AVEC PIO », CÔTÉ ÉCRAN.
 *
 * LA VOIX JOUE TOUJOURS. Une phrase du catalogue (`lib/coding/consignes.ts`)
 * est un fichier du site : `useSpoken` la dit dès qu'elle arrive à l'écran, et
 * le bouton haut-parleur la redit. Elle ne dépend pas du réglage des sons :
 * c'est l'énoncé, et un enfant qui lit mal n'a qu'elle.
 *
 * Elle passe par `lib/voice-player.ts`, le lecteur partagé de l'application :
 * un seul son à la fois, et un refus de lecture automatique (aucun toucher
 * encore sur la page) se rattrape au premier geste.
 *
 * LES BRUITAGES, eux, suivent le réglage des sons de l'élève
 * (`getSoundEnabledLocal`), coupé par défaut comme dans le reste du jeu.
 */

import { useCallback, useEffect, useRef, useState } from "react";
import { sfxSrc, type SfxName } from "@/lib/coding/assets";
import { consigneAudioSrc, type ConsigneKey } from "@/lib/coding/consignes";
import { getSoundEnabledLocal } from "@/lib/sounds";
import {
  newVoiceOwner,
  onNextGesture,
  playUrl,
  stopPlaying,
} from "@/lib/voice-player";

export type VoiceStatus = "idle" | "playing" | "unavailable";

export interface Voice {
  /**
   * Dit une phrase. Vrai si elle est allée au bout. `after` donne la phrase à
   * enchaîner quand celle-ci finit : elle est demandée À CE MOMENT-LÀ, et elle
   * suit la phrase même si le navigateur l'a d'abord bloquée.
   */
  say: (key: ConsigneKey, after?: () => ConsigneKey | null) => Promise<boolean>;
  stop: () => void;
  status: VoiceStatus;
}

export function useVoice(): Voice {
  const [owner] = useState(() => newVoiceOwner());
  const [status, setStatus] = useState<VoiceStatus>("idle");
  const run = useRef(0);
  const cancelGesture = useRef<(() => void) | null>(null);
  // La phrase bloquée par le navigateur se redit au premier geste : `say`
  // s'appelle donc lui-même, par cette référence.
  const sayAgain = useRef<
    (key: ConsigneKey, after?: () => ConsigneKey | null) => void
  >(() => {});

  const say = useCallback(
    (key: ConsigneKey, after?: () => ConsigneKey | null): Promise<boolean> => {
      cancelGesture.current?.();
      cancelGesture.current = null;
      const mine = ++run.current;
      setStatus("playing");
      const retryOnGesture = () => {
        cancelGesture.current = onNextGesture(() => {
          if (run.current === mine) sayAgain.current(key, after);
        });
      };
      return playUrl(
        consigneAudioSrc(key),
        owner,
        1,
        () => {
          if (run.current === mine) setStatus("unavailable");
        },
        retryOnGesture,
      ).then((finished) => {
        // Une phrase plus récente a pris la suite : son état n'est pas le nôtre.
        if (run.current === mine) {
          setStatus((current) => (current === "unavailable" ? current : "idle"));
          const next = finished ? after?.() : null;
          // `after` est redemandé à la fin de chaque phrase : il rend la
          // suivante d'une file, puis `null` quand la file est vide.
          if (next) sayAgain.current(next, after);
        }
        return finished;
      });
    },
    [owner],
  );

  useEffect(() => {
    sayAgain.current = (key, after) => void say(key, after);
  }, [say]);

  const stop = useCallback(() => {
    run.current++;
    cancelGesture.current?.();
    cancelGesture.current = null;
    stopPlaying(owner);
    setStatus("idle");
  }, [owner]);

  useEffect(
    () => () => {
      cancelGesture.current?.();
      stopPlaying(owner);
    },
    [owner],
  );

  return { say, stop, status };
}

/**
 * Dit `key` dès qu'elle change. `nonce` permet de redire la MÊME phrase (un
 * deuxième choc de suite doit se redire). Rend de quoi la réécouter.
 *
 * `then` (une phrase, ou une file de phrases) s'enchaîne quand `key` est allée au bout : c'est la phrase qui dit
 * quel bouton toucher, pour un enfant qui ne lit pas le mot écrit dessus. Une
 * phrase coupée (l'enfant a déjà agi) n'enchaîne rien. Une phrase que le
 * navigateur a bloquée (aucun toucher encore) se redit au premier toucher, et
 * `then` la suit quand même.
 */
export function useSpoken(
  key: ConsigneKey | null,
  nonce = 0,
  then: ConsigneKey | readonly ConsigneKey[] | null = null,
) {
  const voice = useVoice();
  const { say } = voice;
  // Une file de phrases à enchaîner : sa forme écrite sert de dépendance stable.
  const chain = then === null ? "" : typeof then === "string" ? then : then.join("|");

  useEffect(() => {
    if (!key) return;
    let alive = true;
    const queue = chain ? (chain.split("|") as ConsigneKey[]) : [];
    void say(key, () => (alive ? (queue.shift() ?? null) : null));
    return () => {
      alive = false;
    };
  }, [key, nonce, say, chain]);

  const replay = useCallback(() => {
    if (key) void say(key);
  }, [key, say]);

  return { status: voice.status, replay, say, stop: voice.stop };
}

/** Le volume des bruitages, celui de `lib/sounds` (décision D34). */
const SFX_VOLUME = 0.45;

/**
 * Joue un bruitage, si l'élève a accepté les sons. Ne casse jamais l'écran.
 * Aucun bruitage ne marque un échec (décision D9) : un choc se dit par la voix
 * de Pio et par une vibration.
 */
export function playSfx(name: SfxName): void {
  if (typeof Audio === "undefined" || !getSoundEnabledLocal()) return;
  try {
    const audio = new Audio(sfxSrc(name));
    audio.volume = SFX_VOLUME;
    void audio.play().catch(() => {});
  } catch {
    // Un appareil sans audio : le jeu continue en silence.
  }
}

/** Une petite vibration, là où l'appareil sait vibrer. */
export function buzz(pattern: number | number[]): void {
  if (typeof navigator !== "undefined" && "vibrate" in navigator) {
    navigator.vibrate(pattern);
  }
}

/**
 * Joue la note d'une perle de frise. C'est le CONTENU de la leçon (on écoute
 * la musique pour la continuer), pas un bruitage : elle joue même quand les
 * bruitages sont coupés.
 */
export function playNote(name: SfxName): void {
  if (typeof Audio === "undefined") return;
  try {
    const audio = new Audio(sfxSrc(name));
    audio.volume = 0.7;
    void audio.play().catch(() => {});
  } catch {
    // Un appareil sans audio : la frise reste en couleurs.
  }
}
