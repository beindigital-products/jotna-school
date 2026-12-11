"use client";

/**
 * LA VOIX DU MODULE « ANGLAIS » CÔTÉ ÉCRAN — un son à la fois.
 *
 * `say([...refs])` demande les sons au serveur (`english/voice.speak`, mis en
 * cache), puis les joue l'un après l'autre par le lecteur partagé de la page
 * (`lib/voice-player.ts`) : toucher un mot pendant que Pio parle coupe Pio.
 *
 * SANS VOIX SERVEUR (pas de clé ElevenLabs, panne, pas de réseau), la page
 * parle quand même : la synthèse vocale du navigateur prend le relais, en
 * anglais britannique pour l'anglais, en français pour les consignes. La leçon
 * ne devient jamais muette, et elle ne casse jamais.
 */

import { useCallback, useEffect, useRef, useState } from "react";
import { useAction } from "convex/react";
import { api } from "@/convex/_generated/api";
import { newVoiceOwner, playUrl, stopPlaying } from "@/lib/voice-player";
import { browserPitchFor } from "@/convex/english/speakers";

export type VoiceRef =
  | { kind: "item"; lessonKey: string; itemKey: string }
  | { kind: "line"; lessonKey: string; index: number }
  | { kind: "word"; wordKey: string }
  | { kind: "letter"; letter: string }
  | { kind: "coach"; key: string; lang: "fr" | "en" }
  | { kind: "pioSays"; lessonKey: string; wordKey: string; trap: boolean }
  | { kind: "chant"; chantKey: string; line: number }
  | { kind: "story"; storyKey: string; index: number }
  | { kind: "talk"; talkKey: string; turn: number; part: "ask" | "model" | "reply"; value?: string };

/** Un son à dire : la référence du serveur, et le texte de secours du navigateur. */
export interface Utterance {
  ref: VoiceRef;
  text: string;
  lang: "fr" | "en";
}

const urlCache = new Map<string, string | null>();

function browserSay(text: string, lang: "fr" | "en", rate: number, pitch = 1): Promise<boolean> {
  return new Promise((resolve) => {
    if (typeof window === "undefined" || !("speechSynthesis" in window)) return resolve(false);
    const utterance = new SpeechSynthesisUtterance(text);
    utterance.lang = lang === "en" ? "en-GB" : "fr-FR";
    utterance.rate = 0.9 * rate;
    // Un ami (Lamin, Ama, Tunde) ne parle pas avec la voix de Pio, même en secours.
    utterance.pitch = pitch;
    // Certains navigateurs ne signalent jamais la fin (onglet masqué, pas de
    // voix installée) : on n'attend pas plus que la phrase ne dure, pour que la
    // scène ne reste jamais figée sur une bulle.
    const words = text.split(/\s+/).length;
    const timer = setTimeout(() => resolve(true), Math.min(9000, 1200 + (words * 450) / rate));
    utterance.onend = () => {
      clearTimeout(timer);
      resolve(true);
    };
    utterance.onerror = () => {
      clearTimeout(timer);
      resolve(false);
    };
    window.speechSynthesis.cancel();
    window.speechSynthesis.speak(utterance);
  });
}

export function useEnglishVoice() {
  const speak = useAction(api.english.voice.speak);
  const [owner] = useState(newVoiceOwner);
  const tokenRef = useRef(0);

  const urlFor = useCallback(
    async (ref: VoiceRef): Promise<string | null> => {
      const key = JSON.stringify(ref);
      if (urlCache.has(key)) return urlCache.get(key) ?? null;
      try {
        const result = await speak({ ref });
        if (result.status !== "ready") return null;
        // Seul un son prêt se garde : une panne passagère ne condamne pas le mot
        // à la voix du navigateur pour toute la séance.
        urlCache.set(key, result.url);
        return result.url;
      } catch {
        return null;
      }
    },
    [speak],
  );

  const say = useCallback(
    async (utterances: Utterance[], options?: { rate?: number }): Promise<boolean> => {
      const token = ++tokenRef.current;
      stopPlaying();
      if (typeof window !== "undefined" && "speechSynthesis" in window) window.speechSynthesis.cancel();
      const rate = options?.rate ?? 1;
      try {
        const urls = await Promise.all(utterances.map((u) => urlFor(u.ref)));
        for (let i = 0; i < utterances.length; i += 1) {
          if (tokenRef.current !== token) return false;
          const url = urls[i];
          const finished = url ? await playUrl(url, owner, rate) : await browserSay(utterances[i].text, utterances[i].lang, rate, browserPitchFor(utterances[i].ref));
          if (!finished && tokenRef.current !== token) return false;
        }
        return true;
      } catch {
        return false;
      }
    },
    [owner, urlFor],
  );

  const stop = useCallback(() => {
    tokenRef.current += 1;
    stopPlaying(owner);
    if (typeof window !== "undefined" && "speechSynthesis" in window) window.speechSynthesis.cancel();
  }, [owner]);

  useEffect(() => () => stop(), [stop]);

  return { say, stop };
}
