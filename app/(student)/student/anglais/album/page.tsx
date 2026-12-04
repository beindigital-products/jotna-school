"use client";

/**
 * MY WORD BOOK — l'album des mots appris, et la révision du jour.
 *
 * Chaque mot d'une leçon finie y devient un autocollant ; il est DORÉ quand
 * l'enfant l'a dit « Bravo » au micro. Les mots reviennent à intervalles qui
 * s'allongent (`progressRules.nextReview`) : la révision du jour est un jeu de
 * ballons d'une minute, qui ouvre la journée.
 */

import { useMemo, useState } from "react";
import Link from "next/link";
import { useMutation, useQuery } from "convex/react";
import { motion } from "framer-motion";
import { ArrowLeft, Play, Volume2 } from "lucide-react";
import { api } from "@/convex/_generated/api";
import { getWord } from "@/convex/english/words";
import { ENGLISH_CURRICULUM } from "@/convex/english/curriculum";
import { choiceOfWord, seeded, shuffle, type Choice } from "@/lib/english/session";
import { WORLD } from "@/lib/english/world";
import { GameButton } from "@/components/student/game/game-button";
import { WordPicture } from "@/components/english/word-picture";
import { CoachBubble, coachUtterance } from "@/components/english/coach";
import { useEnglishVoice } from "@/components/english/use-english-voice";

/** Le pays où l'enfant a appris un mot : la première étape qui le montre. */
const STAGE_OF_WORD = new Map<string, 1 | 2 | 3>();
for (const lesson of ENGLISH_CURRICULUM) {
  for (const word of lesson.words) if (!STAGE_OF_WORD.has(word.key)) STAGE_OF_WORD.set(word.key, lesson.stage);
}

export default function WordBookPage() {
  const book = useQuery(api.english.lessons.getWordBook);
  const { say } = useEnglishVoice();
  // Les mots de la révision, figés au moment où l'enfant touche « Jouer » :
  // un mot revu sort de la liste due, il ne doit pas décaler la partie en cours.
  const [reviewing, setReviewing] = useState<string[] | null>(null);
  // L'instant de l'ouverture de l'album : ce qui est dû se juge une fois.
  const [now] = useState(() => Date.now());

  const entries = useMemo(
    () =>
      (book ?? [])
        .map((row) => ({ row, word: getWord(row.wordKey) }))
        .filter((e): e is { row: NonNullable<typeof book>[number]; word: NonNullable<ReturnType<typeof getWord>> } => e.word !== null),
    [book],
  );
  const due = entries.filter((e) => e.row.dueAt <= now);

  if (reviewing) {
    return <Review words={reviewing} onClose={() => setReviewing(null)} />;
  }

  return (
    <div className="mx-auto max-w-xl px-4 pb-24 pt-4">
      <header className="mb-4 flex items-center gap-3">
        <Link href="/student/anglais" aria-label="Retour au voyage" className="flex h-11 w-11 items-center justify-center rounded-full border-[3px] border-amber-200 bg-amber-50 shadow">
          <ArrowLeft className="h-5 w-5 text-amber-900" />
        </Link>
        <div>
          <h1 className="font-display text-2xl font-black text-amber-950" lang="en">My word book</h1>
          <p className="text-sm text-amber-800">
            {entries.length} mot{entries.length > 1 ? "s" : ""} · {entries.filter((e) => e.row.golden).length} doré{entries.filter((e) => e.row.golden).length > 1 ? "s" : ""} (dits au micro)
          </p>
        </div>
      </header>

      <div className="mb-5 flex items-center gap-3 rounded-3xl border-[3px] border-amber-200 bg-amber-50 p-4 shadow">
        <div className="flex-1">
          <p className="font-display text-lg font-black text-amber-950">
            {due.length > 0 ? `${due.length} mot${due.length > 1 ? "s" : ""} reviennent aujourd'hui` : "Aucun mot à revoir aujourd'hui"}
          </p>
          <p className="text-sm text-amber-800">{due.length > 0 ? "Une minute de ballons pour ne pas les oublier." : "Reviens demain : tes mots reviendront."}</p>
        </div>
        <GameButton tone="orange" disabled={due.length === 0} onClick={() => setReviewing(due.map((e) => e.word.key))} icon={<Play className="h-5 w-5" />}>
          Jouer
        </GameButton>
      </div>

      {book === undefined ? (
        <p className="text-center text-amber-900">Pio ouvre ton album…</p>
      ) : entries.length === 0 ? (
        <p className="rounded-3xl bg-white/80 p-6 text-center font-display text-lg font-bold text-amber-900">
          Ton album est vide. Finis ta première leçon : ses mots viendront ici !
        </p>
      ) : (
        ([1, 2, 3] as const).map((stage) => {
          const list = entries.filter((e) => (STAGE_OF_WORD.get(e.word.key) ?? 1) === stage);
          if (list.length === 0) return null;
          return (
            <section key={stage} className="mb-6">
              <h2 className="mb-2 font-display text-lg font-black" style={{ color: WORLD[stage].color }} lang="en">
                {WORLD[stage].country}
              </h2>
              <div className="grid grid-cols-3 gap-3 sm:grid-cols-4">
                {list.map(({ row, word }) => (
                  <motion.button
                    key={word.key}
                    type="button"
                    whileTap={{ scale: 0.93 }}
                    onClick={() => void say([{ ref: { kind: "word", wordKey: word.key }, text: word.en, lang: "en" }])}
                    className={`flex flex-col items-center gap-1 rounded-3xl border-4 p-2 shadow-md ${
                      row.golden ? "border-amber-400 bg-gradient-to-b from-amber-50 to-amber-200" : "border-slate-200 bg-white"
                    }`}
                    aria-label={`${word.en}, ${word.fr}`}
                  >
                    <WordPicture choice={choiceOfWord(word)} size={56} />
                    <span className="font-display text-sm font-extrabold text-amber-950" lang="en">{word.en}</span>
                    <span className="text-[11px] leading-tight text-amber-800">{word.fr}</span>
                    <Volume2 className="h-3.5 w-3.5 text-sky-700" />
                  </motion.button>
                ))}
              </div>
            </section>
          );
        })
      )}
    </div>
  );
}

/** La révision du jour : un ballon par mot dû, la réponse écrite au serveur. */
function Review({ words, onClose }: { words: string[]; onClose: () => void }) {
  const recordReview = useMutation(api.english.lessons.recordReview);
  const { say } = useEnglishVoice();
  const rounds = useMemo(() => {
    const rand = seeded(words.join("|"));
    return words.slice(0, 10).map((key) => {
      const word = getWord(key);
      if (!word) return null;
      const target = choiceOfWord(word);
      const pool = shuffle(
        ENGLISH_CURRICULUM.flatMap((l) => l.words).filter((w) => w.kind === word.kind && w.key !== word.key),
        rand,
      );
      const options: Choice[] = shuffle([target, ...dedupe(pool).slice(0, 2).map(choiceOfWord)], rand);
      return { target, options };
    }).filter((r): r is { target: Choice; options: Choice[] } => r !== null);
  }, [words]);
  const [i, setI] = useState(0);
  const [missed, setMissed] = useState(false);
  const round = rounds[i];

  if (!round) {
    return (
      <div className="mx-auto flex max-w-md flex-col items-center gap-4 p-6 text-center">
        <p className="font-display text-2xl font-black text-amber-950" lang="en">Great job!</p>
        <p className="text-amber-900">Tes mots sont revus pour aujourd&apos;hui.</p>
        <GameButton tone="green" onClick={onClose}>Retour à l&apos;album</GameButton>
      </div>
    );
  }
  const speakTarget = () => void say([{ ref: { kind: "word", wordKey: round.target.word?.key ?? "" }, text: round.target.label, lang: "en" }]);
  return (
    <div className="mx-auto flex max-w-xl flex-col gap-4 px-4 pt-4">
      <CoachBubble coachKey="review" lang="fr" onSay={(u) => void say(u)} />
      <p className="text-center font-display font-bold text-amber-900">{i + 1} / {rounds.length}</p>
      <GameButton tone="white" onClick={speakTarget} icon={<Volume2 className="h-5 w-5" />}>Écouter le mot</GameButton>
      <div className="grid grid-cols-3 gap-3">
        {round.options.map((choice) => (
          <motion.button
            key={`${i}-${choice.itemKey}`}
            type="button"
            initial={{ y: 30, opacity: 0 }}
            animate={{ y: 0, opacity: 1 }}
            onClick={() => {
              const right = choice.itemKey === round.target.itemKey;
              if (!right) {
                if (!missed) void recordReview({ wordKey: round.target.word?.key ?? "", correct: false }).catch(() => {});
                setMissed(true);
                speakTarget();
                return;
              }
              if (!missed) void recordReview({ wordKey: round.target.word?.key ?? "", correct: true }).catch(() => {});
              void say([coachUtterance("bravo2", "en")]);
              setMissed(false);
              setI(i + 1);
            }}
            className="flex aspect-[4/5] flex-col items-center justify-center gap-1 rounded-[45%] bg-gradient-to-b from-sky-300 to-sky-500 p-2 shadow-lg ring-4 ring-white"
          >
            <span className="rounded-full bg-white/90 p-1"><WordPicture choice={choice} size={52} /></span>
            <span className="font-display text-sm font-extrabold text-white" lang="en">{choice.label}</span>
          </motion.button>
        ))}
      </div>
    </div>
  );
}

function dedupe<T extends { key: string }>(list: T[]): T[] {
  const seen = new Set<string>();
  return list.filter((item) => (seen.has(item.key) ? false : (seen.add(item.key), true)));
}

