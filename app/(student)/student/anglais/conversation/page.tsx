"use client";

/**
 * « TALK WITH PIO » — `/student/anglais/conversation` (la liste) et
 * `/student/anglais/conversation?key=<conversation>` (la conversation).
 *
 * La conversation du CM (`convex/english/talks.ts`) : Pio pose une question sur
 * l'enfant, l'enfant répond au micro comme il veut, et Pio REDIT la phrase
 * juste dans sa réponse. Une étiquette montre la phrase complète (« Pio a
 * redit »), jamais une erreur. Si Pio n'a rien reconnu, il propose un modèle
 * (« Tu peux dire : … ») ; au deuxième essai manqué, on continue quand même.
 *
 * Sans micro ou sans clé de transcription, l'enfant entend la question et le
 * modèle, le répète, et passe : rien n'est noté. Finir une conversation allume
 * le feu de camp du jour (`finishPractice`, mode « talk »), sans cauris.
 *
 * Ouverte aux élèves de l'étape 3 (CM) et au personnel.
 */

import { Suspense, useCallback, useEffect, useRef, useState } from "react";
import Link from "next/link";
import { useSearchParams } from "next/navigation";
import { useMutation, useQuery } from "convex/react";
import { AnimatePresence, motion } from "framer-motion";
import { useConfetti } from "@/components/student/game-kit/use-confetti";
import { ArrowLeft, ArrowRight, Ear, Languages, Lightbulb, Lock, MessagesSquare, RotateCcw, X } from "lucide-react";
import { api } from "@/convex/_generated/api";
import { ENGLISH_TALKS, getTalk, talkModel, talkOpen, talkReply, type EnglishTalk } from "@/convex/english/talks";
import { getLesson } from "@/convex/english/curriculum";
import { stageOfLevel } from "@/convex/english/levels";
import { PIO_CHEER, PIO_HELLO, WORLD } from "@/lib/english/world";
import { GameButton } from "@/components/student/game/game-button";
import { EnglishMic, type MicOutcome } from "@/components/english/mic";
import { coachUtterance } from "@/components/english/coach";
import { useEnglishVoice, type Utterance } from "@/components/english/use-english-voice";

export default function EnglishTalkPage() {
  return (
    <Suspense fallback={<Loading />}>
      <TalkScreen />
    </Suspense>
  );
}

function Loading() {
  return (
    <div className="flex min-h-[60vh] flex-col items-center justify-center gap-3">
      {/* eslint-disable-next-line @next/next/no-img-element -- vignette, export statique */}
      <img src={PIO_HELLO} alt="" className="h-32 w-24 animate-bounce object-contain" />
      <p className="font-display text-lg font-bold text-amber-950">Pio arrive…</p>
    </div>
  );
}

function TalkScreen() {
  const key = useSearchParams().get("key");
  const path = useQuery(api.english.lessons.getPath);
  if (path === undefined) return <Loading />;
  const forCm = !path.isStudent || stageOfLevel(path.level) === 3;
  if (!path.enabled || !forCm) {
    return (
      <div className="mx-auto flex max-w-md flex-col items-center gap-4 p-6 text-center">
        {/* eslint-disable-next-line @next/next/no-img-element -- vignette, export statique */}
        <img src={PIO_HELLO} alt="" className="h-28 w-20 object-contain" />
        <p className="font-display text-xl font-bold text-amber-950">
          {path.enabled ? "La conversation avec Pio s'ouvre au CM." : "Le module d'anglais n'est pas ouvert pour ce compte."}
        </p>
        <GameButton href="/student/anglais" tone="sky">
          Retour au camp
        </GameButton>
      </div>
    );
  }
  const completed = new Set(path.progress.filter((p) => p.status === "completed").map((p) => p.lessonKey));
  const isOpen = (talk: EnglishTalk) => !path.isStudent || talkOpen(talk, completed, path.floor);
  const talk = key ? getTalk(key) : null;
  if (talk && isOpen(talk)) return <Conversation key={talk.key} talk={talk} isStudent={path.isStudent} />;
  return <TalkList isOpen={isOpen} />;
}

// ---------------------------------------------------------------------------
// La liste
// ---------------------------------------------------------------------------

function TalkList({ isOpen }: { isOpen: (talk: EnglishTalk) => boolean }) {
  const world = WORLD[3];
  return (
    <div className="relative min-h-dvh overflow-hidden" style={{ background: "#fff7e0" }}>
      {/* eslint-disable-next-line @next/next/no-img-element -- décor plein écran, export statique */}
      <img src={world.scene} alt="" aria-hidden className="pointer-events-none fixed inset-0 h-full w-full object-cover opacity-30 blur-[2px]" />
      <div className="relative mx-auto flex max-w-xl flex-col gap-4 px-4 pb-10 pt-4">
        <header className="flex items-center gap-3">
          <Link
            href="/student/anglais"
            aria-label="Retour au camp d'anglais"
            className="flex h-11 w-11 shrink-0 items-center justify-center rounded-full border-[3px] border-amber-200 bg-amber-50 shadow"
          >
            <ArrowLeft className="h-5 w-5 text-amber-900" />
          </Link>
          <div>
            <h1 className="font-display text-2xl font-black text-amber-950" lang="en">
              Talk with Pio
            </h1>
            <p className="text-sm font-semibold text-amber-900">Pio te pose des questions, tu réponds en anglais.</p>
          </div>
        </header>
        <div className="flex flex-col gap-3">
          {ENGLISH_TALKS.map((talk, i) => {
            const open = isOpen(talk);
            const lesson = getLesson(talk.unlockAfter);
            const body = (
              <>
                <span className="flex h-12 w-12 shrink-0 items-center justify-center rounded-2xl bg-sky-100">
                  <MessagesSquare className="h-6 w-6 text-sky-700" aria-hidden />
                </span>
                <span className="flex flex-1 flex-col text-left">
                  <span className="font-display text-lg font-extrabold leading-tight text-amber-950" lang="en">
                    {talk.title}
                  </span>
                  <span className="text-xs font-semibold text-amber-800">
                    {talk.titleFr} · {talk.turns.length} questions
                  </span>
                  {!open && (
                    <span className="mt-1 inline-flex w-fit items-center gap-1 rounded-full bg-amber-900/10 px-2 py-0.5 text-[11px] font-bold text-amber-900">
                      <Lock className="h-3 w-3" aria-hidden /> Après « {lesson?.title ?? "la leçon"} »
                    </span>
                  )}
                </span>
              </>
            );
            return (
              <motion.div key={talk.key} initial={{ y: 20, opacity: 0 }} animate={{ y: 0, opacity: 1 }} transition={{ delay: 0.04 * i }}>
                {open ? (
                  <Link
                    href={`/student/anglais/conversation?key=${talk.key}`}
                    className="btn-chunky flex items-center gap-3 rounded-3xl border-4 border-white bg-gradient-to-b from-amber-50 to-amber-100 p-3 shadow-lg"
                    style={{ "--btn-depth": "#d9b46a" } as React.CSSProperties}
                  >
                    {body}
                  </Link>
                ) : (
                  <div aria-disabled className="flex items-center gap-3 rounded-3xl border-4 border-white/70 bg-white/60 p-3 opacity-75 grayscale">
                    {body}
                  </div>
                )}
              </motion.div>
            );
          })}
        </div>
      </div>
    </div>
  );
}

// ---------------------------------------------------------------------------
// La conversation
// ---------------------------------------------------------------------------

type Exchange =
  /** Pio a posé la question, l'enfant répond. */
  | { kind: "asking" }
  /** Pio a reconnu l'information et redit la phrase. */
  | { kind: "replied"; heard: string; value: string | null; sentence: string | null; complete: boolean }
  /** Pio n'a rien reconnu : il propose un modèle. `last` : on passe ensuite. */
  | { kind: "model"; heard: string | null; last: boolean }
  /** Pas de juge (pas de micro, pas de clé) : l'enfant répète le modèle et passe. */
  | { kind: "practice"; reason: string };

function askUtterance(talk: EnglishTalk, turn: number): Utterance {
  return { ref: { kind: "talk", talkKey: talk.key, turn, part: "ask" }, text: talk.turns[turn].en, lang: "en" };
}

function modelUtterance(talk: EnglishTalk, turn: number): Utterance {
  return { ref: { kind: "talk", talkKey: talk.key, turn, part: "model" }, text: talkModel(talk.turns[turn]), lang: "en" };
}

function replyUtterance(talk: EnglishTalk, turn: number, value: string | null): Utterance | null {
  const text = talkReply(talk.turns[turn], value);
  if (!text) return null;
  // Un prénom n'est jamais envoyé : la réponse de Pio à un prénom ne le contient pas.
  const ref = talk.turns[turn].slot === "name" || value === null
    ? { kind: "talk" as const, talkKey: talk.key, turn, part: "reply" as const }
    : { kind: "talk" as const, talkKey: talk.key, turn, part: "reply" as const, value };
  return { ref, text, lang: "en" };
}

function Conversation({ talk, isStudent }: { talk: EnglishTalk; isStudent: boolean }) {
  const { say, stop } = useEnglishVoice();
  const finishPractice = useMutation(api.english.lessons.finishPractice);
  const [turn, setTurn] = useState(0);
  const [exchange, setExchange] = useState<Exchange>({ kind: "asking" });
  const [tries, setTries] = useState(0);
  const [french, setFrench] = useState(false);
  const [showModel, setShowModel] = useState(false);
  const [hint, setHint] = useState<string | null>(null);
  const [done, setDone] = useState(false);
  const [talking, setTalking] = useState(false);
  const understood = useRef(0);
  const world = WORLD[3];
  const current = talk.turns[turn];

  const speak = useCallback(
    async (utterances: Utterance[]) => {
      setTalking(true);
      await say(utterances);
      setTalking(false);
    },
    [say],
  );

  useEffect(() => {
    // La question se pose en entrant, au tour suivant de la boucle ; la toute
    // première est précédée de la présentation de Pio.
    const start = setTimeout(() => {
      void speak(turn === 0 ? [coachUtterance("talk_intro", "en"), askUtterance(talk, 0)] : [askUtterance(talk, turn)]);
    }, 0);
    return () => clearTimeout(start);
    // eslint-disable-next-line react-hooks/exhaustive-deps -- une question par tour
  }, [turn]);

  const onOutcome = useCallback(
    (outcome: MicOutcome) => {
      setHint(null);
      if (outcome.kind === "silent") {
        setHint("Je n'ai rien entendu. Parle un peu plus fort, près du micro.");
        return;
      }
      if (outcome.kind === "blocked" || outcome.kind === "practice") {
        setExchange({
          kind: "practice",
          reason:
            outcome.kind === "blocked" && outcome.reason === "quota"
              ? "Pio a beaucoup écouté aujourd'hui. Répète la phrase avec lui, puis continue."
              : "Pio ne peut pas t'écouter pour l'instant. Répète la phrase avec lui, puis continue.",
        });
        setShowModel(true);
        void speak([modelUtterance(talk, turn)]);
        return;
      }
      if (outcome.kind !== "talk") return;
      const r = outcome.result;
      if (r.value !== null) {
        understood.current += 1;
        setExchange({ kind: "replied", heard: r.heard, value: r.value, sentence: r.sentence, complete: r.complete });
        const reply = replyUtterance(talk, turn, r.value);
        if (reply) void speak([reply]);
        return;
      }
      const attempt = tries + 1;
      setTries(attempt);
      const last = attempt >= 2;
      setExchange({ kind: "model", heard: r.heard || null, last });
      setShowModel(true);
      void speak(last ? [modelUtterance(talk, turn), coachUtterance("talk_next", "en")] : [coachUtterance("talk_sorry", "en"), modelUtterance(talk, turn)]);
    },
    [speak, talk, tries, turn],
  );

  // Les confettis de toute l'appli : plafonnés par le budget du jeu.
  const confetti = useConfetti();
  const next = useCallback(async () => {
    stop();
    setTries(0);
    setShowModel(false);
    setHint(null);
    setExchange({ kind: "asking" });
    if (turn + 1 < talk.turns.length) {
      setTurn(turn + 1);
      return;
    }
    setDone(true);
    confetti({ particleCount: 90, spread: 70, origin: { y: 0.7 } });
    void speak([coachUtterance("talk_done", "en")]);
    if (!isStudent) return;
    try {
      await finishPractice({ mode: "talk", correct: understood.current, total: talk.turns.length });
    } catch {
      // Sans réseau, ou un album encore vide : la conversation a eu lieu, seul le feu attendra.
    }
  }, [confetti, finishPractice, isStudent, speak, stop, talk.turns.length, turn]);

  const again = () => {
    understood.current = 0;
    setDone(false);
    setTurn(0);
    setExchange({ kind: "asking" });
    if (turn === 0) void speak([askUtterance(talk, 0)]);
  };

  const canAnswer = exchange.kind === "asking" || (exchange.kind === "model" && !exchange.last);

  return (
    <div className="relative min-h-dvh overflow-hidden" style={{ background: "#fff7e0" }}>
      <div className="relative mx-auto flex max-w-xl flex-col gap-4 px-4 pb-10 pt-4">
        <header className="flex items-center gap-3">
          <Link
            href="/student/anglais/conversation"
            onClick={() => stop()}
            aria-label="Retour aux conversations"
            className="flex h-11 w-11 shrink-0 items-center justify-center rounded-full border-[3px] border-amber-200 bg-amber-50 shadow"
          >
            <X className="h-5 w-5 text-amber-900" />
          </Link>
          <div className="flex flex-1 gap-1">
            {talk.turns.map((_, i) => (
              <span key={i} className="h-2.5 flex-1 rounded-full" style={{ background: i < turn || done || (i === turn && exchange.kind === "replied") ? world.color : "rgb(120 53 15 / 0.15)" }} />
            ))}
          </div>
        </header>
        <h1 className="font-display text-2xl font-black text-amber-950" lang="en">
          {talk.title}
        </h1>

        <AnimatePresence mode="wait">
          <motion.div key={done ? "end" : turn} initial={{ x: 40, opacity: 0 }} animate={{ x: 0, opacity: 1 }} exit={{ x: -40, opacity: 0 }} className="flex flex-col gap-3">
            {done ? (
              <div className="flex flex-col items-center gap-4 rounded-[2rem] border-4 border-white bg-white/90 p-6 text-center shadow-xl">
                {/* eslint-disable-next-line @next/next/no-img-element -- Pio, export statique */}
                <img src={PIO_CHEER} alt="Pio" className="h-36 w-28 object-contain" />
                <p className="font-display text-2xl font-black text-amber-950" lang="en">
                  Great talk!
                </p>
                <p className="text-base font-semibold text-amber-900">
                  Tu as répondu à {talk.turns.length} questions en anglais. Ton anglais grandit !
                </p>
                <div className="flex w-full flex-col gap-2">
                  <GameButton tone="sky" size="lg" onClick={again} icon={<RotateCcw className="h-5 w-5" />}>
                    Encore une fois
                  </GameButton>
                  <GameButton tone="white" href="/student/anglais/conversation" icon={<MessagesSquare className="h-5 w-5" />}>
                    Autres conversations
                  </GameButton>
                  <GameButton tone="white" href="/student/anglais" icon={<ArrowLeft className="h-5 w-5" />}>
                    Retour au camp
                  </GameButton>
                </div>
              </div>
            ) : (
              <>
                {/* La question de Pio */}
                <div className="flex items-start gap-2">
                  <motion.img
                    src={talking ? PIO_CHEER : PIO_HELLO}
                    alt="Pio"
                    animate={talking ? { y: [0, -8, 0] } : { y: 0 }}
                    transition={{ duration: 0.6, repeat: talking ? Infinity : 0 }}
                    className="h-24 w-16 shrink-0 object-contain"
                  />
                  <button
                    type="button"
                    onClick={() => void speak([askUtterance(talk, turn)])}
                    className="flex-1 rounded-3xl border-4 border-sky-300 bg-white px-4 py-3 text-left shadow-md"
                  >
                    <span className="block font-display text-xl font-bold text-slate-900" lang="en">
                      {current.en}
                    </span>
                    {french && <span className="mt-1 block text-sm text-slate-600">{current.fr}</span>}
                  </button>
                </div>
                <div className="flex flex-wrap gap-2">
                  <GameButton tone="white" onClick={() => void speak([askUtterance(talk, turn)])} icon={<Ear className="h-5 w-5" />}>
                    Réécouter
                  </GameButton>
                  <button
                    type="button"
                    onClick={() => setFrench(!french)}
                    className="inline-flex items-center gap-1 rounded-full bg-white/90 px-3 py-1 text-xs font-bold text-sky-900 shadow"
                  >
                    <Languages className="h-3.5 w-3.5" /> {french ? "Sans français" : "En français ?"}
                  </button>
                  {canAnswer && !showModel && (
                    <button
                      type="button"
                      onClick={() => {
                        setShowModel(true);
                        void speak([modelUtterance(talk, turn)]);
                      }}
                      className="inline-flex items-center gap-1 rounded-full bg-white/90 px-3 py-1 text-xs font-bold text-orange-800 shadow"
                    >
                      <Lightbulb className="h-3.5 w-3.5" /> Une idée ?
                    </button>
                  )}
                </div>

                {showModel && (
                  <button
                    type="button"
                    onClick={() => void speak([modelUtterance(talk, turn)])}
                    className="rounded-2xl border-2 border-dashed border-orange-300 bg-orange-50 px-4 py-2 text-left"
                  >
                    <span className="block text-xs font-bold text-orange-800">Tu peux dire, par exemple :</span>
                    <span className="block font-display text-lg font-bold text-slate-900" lang="en">
                      {talkModel(current)}
                    </span>
                  </button>
                )}

                {/* La réponse de l'enfant, puis celle de Pio */}
                {exchange.kind === "replied" && (
                  <motion.div initial={{ y: 20, opacity: 0 }} animate={{ y: 0, opacity: 1 }} className="flex flex-col gap-2">
                    <div className="ml-auto max-w-[85%] rounded-3xl rounded-br-md bg-green-600 px-4 py-2 text-white shadow">
                      <span className="block text-[11px] font-black uppercase tracking-wide text-green-100">Toi</span>
                      <span className="font-display text-lg font-bold" lang="en">
                        {exchange.heard || "…"}
                      </span>
                    </div>
                    <div className="flex items-start gap-2">
                      {/* eslint-disable-next-line @next/next/no-img-element -- Pio, export statique */}
                      <img src={PIO_CHEER} alt="Pio" className="h-16 w-12 shrink-0 object-contain" />
                      <div className="rounded-3xl rounded-tl-md border-4 border-sky-300 bg-white px-4 py-2 shadow">
                        <span className="font-display text-lg font-bold text-slate-900" lang="en">
                          {talkReply(current, exchange.value)}
                        </span>
                      </div>
                    </div>
                    {exchange.sentence && (
                      <p className={`rounded-2xl px-3 py-2 text-sm font-semibold ${exchange.complete ? "bg-green-100 text-green-900" : "bg-sky-100 text-sky-900"}`}>
                        {exchange.complete ? (
                          <>Phrase complète, bravo ! « <span lang="en">{exchange.sentence}</span> »</>
                        ) : (
                          <>
                            Pio a redit : « <span lang="en" className="font-bold">{exchange.sentence}</span> »
                          </>
                        )}
                      </p>
                    )}
                  </motion.div>
                )}
                {exchange.kind === "model" && (
                  <p className="rounded-2xl bg-sky-100 px-3 py-2 text-sm font-semibold text-sky-900">
                    {exchange.heard ? (
                      <>
                        Pio a entendu « <span lang="en">{exchange.heard}</span> ». {exchange.last ? "Écoute la phrase, puis on continue." : "Essaie avec la phrase de Pio !"}
                      </>
                    ) : exchange.last ? (
                      "Écoute la phrase, puis on continue."
                    ) : (
                      "Pio n'a pas bien compris. Essaie avec sa phrase !"
                    )}
                  </p>
                )}
                {exchange.kind === "practice" && <p className="rounded-2xl bg-amber-100 px-3 py-2 text-sm font-semibold text-amber-900">{exchange.reason}</p>}
                {hint && <p className="rounded-2xl bg-amber-100 px-3 py-2 text-sm font-semibold text-amber-900">{hint}</p>}

                {canAnswer && isStudent && (
                  <div className="flex justify-center pt-2">
                    <EnglishMic talk={{ talkKey: talk.key, turn }} onOutcome={onOutcome} label="Appuie et réponds" />
                  </div>
                )}
                {(!canAnswer || !isStudent) && (
                  <GameButton tone="sky" size="lg" onClick={() => void next()} icon={<ArrowRight className="h-5 w-5" />}>
                    {turn + 1 < talk.turns.length ? "Next" : "Finish"}
                  </GameButton>
                )}
              </>
            )}
          </motion.div>
        </AnimatePresence>
      </div>
    </div>
  );
}
