"use client";

import Link from "next/link";
import { useSearchParams } from "next/navigation";
import { MotionConfig } from "framer-motion";
import { ENGLISH_CURRICULUM } from "@/convex/english/curriculum";
import { getLetter } from "@/convex/arabic/alphabet";
import { ArabicGlyph } from "@/components/arabic/arabic-glyph";
import { BalloonPick as ArabicBalloonPick } from "@/components/arabic/drills";
import { BalloonsStep, PioSaysStep, TapSpellStep, WordsStep } from "@/components/english/steps";
import { SortStep, StoryStep } from "@/components/english/more-games";
import type { Utterance } from "@/components/english/use-english-voice";
import { buildSession, type Step } from "@/lib/english/session";

const GAMES = ["ballons-arabe", "ballons-anglais", "mots", "pio-says", "epeler", "ranger", "histoire"] as const;
type Game = (typeof GAMES)[number];

/** Sans serveur : aucune voix, la page sert à voir. */
async function say(_utterances: Utterance[]): Promise<boolean> {
  return false;
}
const noop = () => {};

/** La première leçon qui a l'étape demandée. */
function firstStep<K extends Step["kind"]>(kind: K): { lesson: (typeof ENGLISH_CURRICULUM)[number]; step: Extract<Step, { kind: K }> } | null {
  for (const lesson of ENGLISH_CURRICULUM) {
    const step = buildSession(lesson).find((s) => s.kind === kind);
    if (step) return { lesson, step: step as Extract<Step, { kind: K }> };
  }
  return null;
}

function Screen({ game }: { game: Game }) {
  switch (game) {
    case "ballons-arabe":
      return (
        <ArabicBalloonPick
          options={["alif", "ba", "ta"]}
          target="ba"
          renderLabel={(key) => <ArabicGlyph text={getLetter(key)?.isolated ?? ""} className="h-20 w-20" />}
          ariaLabel={(key) => `La lettre ${getLetter(key)?.nameFr ?? key}`}
          onFirstAnswer={noop}
          onSolved={noop}
        />
      );
    case "ballons-anglais": {
      const found = firstStep("balloons");
      return found ? <BalloonsStep lesson={found.lesson} rounds={found.step.rounds} lang="fr" say={say} record={noop} activity="balloon" onDone={noop} /> : null;
    }
    case "mots": {
      const found = firstStep("words");
      return found ? <WordsStep lesson={found.lesson} choices={found.step.choices.slice(0, 6)} lang="fr" say={say} onDone={noop} /> : null;
    }
    case "pio-says": {
      const found = firstStep("pioSays");
      return found ? <PioSaysStep lesson={found.lesson} rounds={found.step.rounds} lang="fr" say={say} record={noop} onDone={noop} /> : null;
    }
    case "epeler": {
      const found = firstStep("tapSpell");
      return found ? <TapSpellStep item={found.step.item} tiles={found.step.tiles} lang="fr" say={say} record={noop} onDone={noop} /> : null;
    }
    case "ranger": {
      const found = firstStep("sort");
      return found ? <SortStep lesson={found.lesson} baskets={found.step.baskets} rounds={found.step.rounds} lang="fr" say={say} record={noop} onDone={noop} /> : null;
    }
    case "histoire": {
      const found = firstStep("story");
      return found ? <StoryStep lesson={found.lesson} lines={found.step.lines} shown={found.step.shown} lang="fr" say={say} onDone={noop} /> : null;
    }
  }
}

export function DaDemo() {
  const params = useSearchParams();
  const requested = params.get("jeu");
  const game: Game = (GAMES as readonly string[]).includes(requested ?? "") ? (requested as Game) : "ballons-arabe";
  return (
    <MotionConfig reducedMotion="user">
      <div className="min-h-screen bg-[linear-gradient(180deg,#bfe6fb_0%,#f9efd2_45%,#f6dfa4_100%)] px-4 pb-12 pt-4 text-amber-950">
        <nav className="mx-auto mb-4 flex max-w-xl flex-wrap gap-2 text-xs font-bold">
          {GAMES.map((g) => (
            <Link key={g} href={`/dev/da?jeu=${g}`} className={`rounded-full px-3 py-1 ${g === game ? "bg-amber-900 text-white" : "bg-white/80"}`}>
              {g}
            </Link>
          ))}
        </nav>
        <div className="mx-auto max-w-xl">
          <Screen key={game} game={game} />
        </div>
      </div>
    </MotionConfig>
  );
}
