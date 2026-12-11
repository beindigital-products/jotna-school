"use client";

/**
 * LE MICRO DU MODULE « ANGLAIS » : l'enfant appuie, parle, et Pio l'écoute.
 *
 *   1. le micro se demande au premier toucher (le navigateur s'en souvient) ;
 *   2. `MediaRecorder` enregistre, six secondes au plus ;
 *   3. les octets partent à `english/voice.verify`, qui transcrit et juge ;
 *   4. l'appelant reçoit le verdict et l'affiche avec l'aide de Pio.
 *
 * LE MICRO SE COUPE TOUJOURS (fin, erreur, démontage). RIEN N'EST GARDÉ :
 * l'enregistrement vit le temps de l'envoi, ou le temps de l'écran quand il
 * n'y a pas de juge (pas de clé, pas de réseau) et que l'enfant se réécoute.
 *
 * UN SILENCE NE PART PAS : si la jauge n'a jamais bougé, on le dit à l'adulte
 * plutôt que de payer une transcription vide (même règle que l'arabe). Au
 * deuxième silence d'affilée on envoie quand même : la jauge peut se tromper.
 */

import { useCallback, useEffect, useRef, useState } from "react";
import { useAction } from "convex/react";
import { motion } from "framer-motion";
import { Loader2, Mic, Square } from "lucide-react";
import { api } from "@/convex/_generated/api";
import { stopPlaying } from "@/lib/voice-player";
import type { TalkResult, VerifyResult } from "@/convex/english/voice";

const MAX_MS = 6000;
const SILENCE_LEVEL = 0.02;
const MIME_CANDIDATES = ["audio/webm;codecs=opus", "audio/webm", "audio/mp4", "audio/ogg;codecs=opus", "audio/ogg"];

export type MicOutcome =
  | { kind: "judged"; result: Extract<VerifyResult, { status: "judged" }> }
  | { kind: "talk"; result: Extract<TalkResult, { status: "heard" }> }
  | { kind: "practice"; url: string | null }
  | { kind: "silent" }
  | { kind: "blocked"; reason: "denied" | "quota" | "unsupported" };

type Phase = "idle" | "recording" | "sending";

export function EnglishMic({
  lessonKey = "",
  itemKey = "",
  talk,
  onOutcome,
  disabled = false,
  label = "Appuie et parle",
}: {
  lessonKey?: string;
  itemKey?: string;
  /** Une question de « Talk with Pio » : la réponse est écoutée, pas notée (`answerTalk`). */
  talk?: { talkKey: string; turn: number };
  onOutcome: (outcome: MicOutcome) => void;
  disabled?: boolean;
  label?: string;
}) {
  const verify = useAction(api.english.voice.verify);
  const answerTalk = useAction(api.english.voice.answerTalk);
  const talkKey = talk?.talkKey;
  const talkTurn = talk?.turn;
  const [phase, setPhase] = useState<Phase>("idle");
  const [level, setLevel] = useState(0);
  const recorderRef = useRef<MediaRecorder | null>(null);
  const streamRef = useRef<MediaStream | null>(null);
  const timerRef = useRef<ReturnType<typeof setTimeout> | null>(null);
  const meterRef = useRef<{ ctx: AudioContext; raf: number } | null>(null);
  const peakRef = useRef(0);
  const silentStreak = useRef(0);
  const mounted = useRef(true);
  /** Vrai pendant la demande du micro : trois touchers n'ouvrent pas trois micros. */
  const starting = useRef(false);
  /** L'enregistrement gardé pour « Ma voix », libéré au suivant et au démontage. */
  const practiceUrl = useRef<string | null>(null);

  const release = useCallback(() => {
    if (timerRef.current) clearTimeout(timerRef.current);
    timerRef.current = null;
    if (meterRef.current) {
      cancelAnimationFrame(meterRef.current.raf);
      void meterRef.current.ctx.close().catch(() => {});
      meterRef.current = null;
    }
    streamRef.current?.getTracks().forEach((track) => track.stop());
    streamRef.current = null;
    recorderRef.current = null;
    setLevel(0);
  }, []);

  useEffect(() => {
    mounted.current = true;
    return () => {
      mounted.current = false;
      release();
      if (practiceUrl.current) URL.revokeObjectURL(practiceUrl.current);
    };
  }, [release]);

  const keepForPractice = useCallback((blob: Blob): string => {
    if (practiceUrl.current) URL.revokeObjectURL(practiceUrl.current);
    practiceUrl.current = URL.createObjectURL(blob);
    return practiceUrl.current;
  }, []);

  const send = useCallback(
    async (blob: Blob, mimeType: string) => {
      const peak = peakRef.current;
      if (peak < SILENCE_LEVEL && silentStreak.current === 0) {
        silentStreak.current += 1;
        setPhase("idle");
        onOutcome({ kind: "silent" });
        return;
      }
      silentStreak.current = 0;
      setPhase("sending");
      try {
        if (talkKey !== undefined && talkTurn !== undefined) {
          const heard = await answerTalk({ talkKey, turn: talkTurn, audio: await blob.arrayBuffer(), mimeType, peakLevel: peak });
          if (!mounted.current) return;
          setPhase("idle");
          if (heard.status === "heard") onOutcome({ kind: "talk", result: heard });
          else if (heard.status === "quota_reached") onOutcome({ kind: "blocked", reason: "quota" });
          else onOutcome({ kind: "practice", url: keepForPractice(blob) });
          return;
        }
        const result = await verify({ lessonKey, itemKey, audio: await blob.arrayBuffer(), mimeType, peakLevel: peak });
        if (!mounted.current) return;
        setPhase("idle");
        if (result.status === "judged") onOutcome({ kind: "judged", result });
        else if (result.status === "quota_reached") onOutcome({ kind: "blocked", reason: "quota" });
        // Pas de juge (pas de clé, panne) : l'enfant se réécoute, rien n'est noté.
        else onOutcome({ kind: "practice", url: keepForPractice(blob) });
      } catch {
        if (!mounted.current) return;
        setPhase("idle");
        onOutcome({ kind: "practice", url: keepForPractice(blob) });
      }
    },
    [answerTalk, itemKey, keepForPractice, lessonKey, onOutcome, talkKey, talkTurn, verify],
  );

  const start = useCallback(async () => {
    if (phase !== "idle" || disabled || starting.current) return;
    starting.current = true;
    try {
      await startRecording();
    } finally {
      starting.current = false;
    }
  }, [disabled, phase]); // eslint-disable-line react-hooks/exhaustive-deps -- `startRecording` est recréée à chaque rendu, sans état à elle

  async function startRecording() {
    // Pio se tait avant que le micro écoute : sa voix serait jugée comme celle de l'enfant.
    stopPlaying();
    if (typeof window !== "undefined" && "speechSynthesis" in window) window.speechSynthesis.cancel();
    if (typeof navigator === "undefined" || !navigator.mediaDevices?.getUserMedia || typeof MediaRecorder === "undefined") {
      onOutcome({ kind: "blocked", reason: "unsupported" });
      return;
    }
    // L'AudioContext naît au toucher, sinon iOS le laisse muet.
    const Ctor =
      window.AudioContext ?? (window as unknown as { webkitAudioContext?: typeof AudioContext }).webkitAudioContext;
    let audioCtx: AudioContext | null = null;
    try {
      audioCtx = Ctor ? new Ctor() : null;
    } catch {
      audioCtx = null;
    }
    let stream: MediaStream;
    try {
      stream = await navigator.mediaDevices.getUserMedia({ audio: true });
    } catch {
      void audioCtx?.close().catch(() => {});
      onOutcome({ kind: "blocked", reason: "denied" });
      return;
    }
    if (!mounted.current) {
      // L'écran est parti pendant la demande : on rend le micro tout de suite.
      stream.getTracks().forEach((track) => track.stop());
      void audioCtx?.close().catch(() => {});
      return;
    }
    streamRef.current = stream;
    peakRef.current = 0;
    if (audioCtx) {
      try {
        const analyser = audioCtx.createAnalyser();
        analyser.fftSize = 512;
        audioCtx.createMediaStreamSource(stream).connect(analyser);
        void audioCtx.resume().catch(() => {});
        const data = new Uint8Array(analyser.fftSize);
        const meter = { ctx: audioCtx, raf: 0 };
        const tick = () => {
          analyser.getByteTimeDomainData(data);
          let sum = 0;
          for (const value of data) sum += ((value - 128) / 128) ** 2;
          const current = Math.min(1, Math.sqrt(sum / data.length) * 5);
          peakRef.current = Math.max(peakRef.current, current);
          setLevel(current);
          meter.raf = requestAnimationFrame(tick);
        };
        meter.raf = requestAnimationFrame(tick);
        meterRef.current = meter;
      } catch {
        // Sans jauge, on enregistre quand même ; le silence ne sera pas détecté.
        peakRef.current = 1;
      }
    } else {
      peakRef.current = 1;
    }

    const mimeType = MIME_CANDIDATES.find((m) => MediaRecorder.isTypeSupported?.(m)) ?? "";
    let recorder: MediaRecorder;
    try {
      recorder = mimeType ? new MediaRecorder(stream, { mimeType }) : new MediaRecorder(stream);
    } catch {
      release();
      onOutcome({ kind: "blocked", reason: "unsupported" });
      return;
    }
    const chunks: Blob[] = [];
    recorder.ondataavailable = (event) => {
      if (event.data.size > 0) chunks.push(event.data);
    };
    recorder.onstop = () => {
      const type = recorder.mimeType || mimeType || "audio/webm";
      release();
      if (!mounted.current) return;
      void send(new Blob(chunks, { type }), type);
    };
    recorderRef.current = recorder;
    recorder.start();
    setPhase("recording");
    timerRef.current = setTimeout(() => recorder.state === "recording" && recorder.stop(), MAX_MS);
  }

  const stop = useCallback(() => {
    const recorder = recorderRef.current;
    if (recorder && recorder.state === "recording") recorder.stop();
  }, []);

  const recording = phase === "recording";
  return (
    <div className="flex flex-col items-center gap-2">
      <motion.button
        type="button"
        onClick={recording ? stop : start}
        disabled={disabled || phase === "sending"}
        aria-label={recording ? "J'ai fini de parler" : label}
        whileTap={{ scale: 0.94 }}
        className={`relative flex h-28 w-28 items-center justify-center rounded-full border-[6px] border-white shadow-xl outline-none focus-visible:ring-4 focus-visible:ring-sky-300 disabled:opacity-60 ${
          recording ? "bg-gradient-to-b from-sky-400 to-sky-700" : "bg-gradient-to-b from-orange-400 to-orange-700"
        }`}
        style={{ boxShadow: recording ? "0 7px 0 #0c4a6e" : "0 7px 0 #7c2d12" }}
      >
        {!recording && phase === "idle" && (
          <motion.span
            aria-hidden
            className="absolute -inset-2 rounded-full border-4 border-orange-300"
            animate={{ scale: [1, 1.18], opacity: [0.7, 0] }}
            transition={{ duration: 1.6, repeat: Infinity }}
          />
        )}
        {phase === "sending" ? (
          <Loader2 className="h-12 w-12 animate-spin text-white" />
        ) : recording ? (
          <span className="flex items-end gap-1" aria-hidden>
            {[0.6, 1, 0.8, 0.5, 0.9].map((k, i) => (
              <span key={i} className="w-2 rounded-full bg-white" style={{ height: `${12 + Math.min(1, level * 2.5) * 34 * k}px` }} />
            ))}
          </span>
        ) : (
          <Mic className="h-12 w-12 text-white" />
        )}
      </motion.button>
      <span className="font-display text-base font-bold text-amber-950">
        {phase === "sending" ? "Pio réfléchit…" : recording ? (
          <span className="inline-flex items-center gap-1">
            <Square className="h-4 w-4" /> Touche quand tu as fini
          </span>
        ) : (
          label
        )}
      </span>
    </div>
  );
}
