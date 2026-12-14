"use client";

/**
 * LES DÉFIS SANS GRILLE : RANGER LE MATIN DE BITOU, CONTINUER SA MUSIQUE,
 * CHOISIR LA BONNE IMAGE (la capsule « Citoyen du numérique »).
 *
 * Même coque que les défis de grille (`CodeStage`, `CodeDock`) : la planche
 * de bois, le grand Pio et sa bulle, la carte crème, le socle du bas. Même
 * règles aussi :
 * - TOUT EST DIT À VOIX HAUTE : l'énoncé à l'arrivée, chaque image quand on
 *   la touche, chaque retour, puis le bouton à toucher ;
 * - aucune phrase ne dit « faux » : Pio encourage, et on recommence ;
 * - l'aide monte d'un cran : Pio redit, puis montre ce qui vient.
 *
 * Le verdict vient des fonctions pures de `lib/coding/games.ts`.
 */

import { ArrowRight, Music } from "lucide-react";
import { useCallback, useEffect, useMemo, useRef, useState, type ReactNode } from "react";
import { ActionButton3D, Reward, Tile3D } from "@/components/student/game-kit";
import type { PioState } from "@/components/student/pio";
import type { BitouPose, BitouStage, SfxName } from "@/lib/coding/assets";
import { consigneText, type PioConsigneKey } from "@/lib/coding/consignes";
import type { OrderChallenge, PatternChallenge, PixelChallenge, QuizChallenge } from "@/lib/coding/curriculum";
import { BEAD_COLORS, isOrdered, orderTarget, patternAnswerOk, shuffled, type Bead } from "@/lib/coding/games";
import { pixelDone, pixelKey, pixelTarget, runsOf } from "@/lib/coding/pixel";
import { toolLabel, toolOf } from "@/lib/coding/tools";
import { buzz, playNote, playSfx, useSpoken } from "./audio";
import type { ChallengeRun } from "./challenge-player";
import { Bitou } from "./parts";
import { ToolGlyph } from "./program-editor";
import { CodeDock, CodeStage } from "./stage";

export interface GameProps<C> {
  challenge: C;
  stage: BitouStage;
  /** Le défi affiché, base 1. */
  index: number;
  /** Le nombre d'écrans de la leçon (l'histoire comprise). */
  total: number;
  title?: string;
  label?: string;
  onDone: (run: ChallengeRun) => void;
  onExit: () => void;
  /** Le temps d'une note de la frise, en ms (raccourci par les tests). */
  beatMs?: number;
}

/**
 * Ce que Pio dit : la phrase de sa bulle, ce que sa voix dit d'abord (une
 * image qu'on vient de toucher), puis la file qui suit (le verdict, le bouton).
 */
interface Line {
  shown: PioConsigneKey;
  first: PioConsigneKey;
  then: readonly PioConsigneKey[];
  nonce: number;
}

type SayOptions = { first?: PioConsigneKey; then?: readonly PioConsigneKey[] };

export function useLine(initial: PioConsigneKey, initialThen: readonly PioConsigneKey[] = []) {
  const [line, setLine] = useState<Line>({ shown: initial, first: initial, then: initialThen, nonce: 0 });
  const spoken = useSpoken(line.first, line.nonce, line.then.length > 0 ? line.then : null);

  // La file de `sayAfter` : chaque phrase attend que Pio ait fini la sienne
  // (« Regarde le bloc polygone dessiner… ») ; un bravo ne coupe pas Pio.
  // `busy` couvre le court moment entre la demande d'une phrase et le début de
  // sa lecture, où l'état de la voix dit encore « au repos ».
  const status = useRef(spoken.status);
  const busy = useRef(false);
  const queue = useRef<{ shown: PioConsigneKey; options: SayOptions }[]>([]);
  const timer = useRef<ReturnType<typeof setTimeout> | null>(null);
  const since = useRef(0);
  useEffect(() => {
    status.current = spoken.status;
    if (spoken.status !== "idle") busy.current = false;
  });

  const speak = useCallback((shown: PioConsigneKey, options: SayOptions) => {
    busy.current = true;
    since.current = Date.now();
    setLine((current) => ({
      shown,
      first: options.first ?? shown,
      then: options.then ?? [],
      nonce: current.nonce + 1,
    }));
  }, []);

  const pump = useCallback(() => {
    const tick = () => {
      timer.current = null;
      const next = queue.current[0];
      if (!next) return;
      // Douze secondes au plus (la plus longue phrase en dure neuf) : une voix
      // bloquée ne garde pas la suite en otage.
      const talking = (status.current === "playing" || busy.current) && Date.now() - since.current < 12000;
      if (!talking) {
        queue.current.shift();
        speak(next.shown, next.options);
      }
      if (queue.current.length > 0) timer.current = setTimeout(tick, 120);
    };
    tick();
  }, [speak]);

  const clearQueue = useCallback(() => {
    queue.current = [];
    if (timer.current) clearTimeout(timer.current);
    timer.current = null;
  }, []);
  useEffect(() => clearQueue, [clearQueue]);

  /** Dit tout de suite, et oublie ce qui attendait : l'enfant a agi, la suite d'avant n'a plus lieu d'être. */
  const say = useCallback(
    (shown: PioConsigneKey, options: SayOptions = {}) => {
      clearQueue();
      speak(shown, options);
    },
    [clearQueue, speak],
  );
  /** Dit après la phrase en cours, et après celles déjà en attente, dans l'ordre. */
  const sayAfter = useCallback(
    (shown: PioConsigneKey, options: SayOptions = {}) => {
      queue.current.push({ shown, options });
      if (!timer.current) pump();
    },
    [pump],
  );
  // Le haut-parleur redit toute la file, pas seulement sa première phrase.
  const replay = useCallback(() => say(line.shown, { first: line.first, then: line.then }), [line, say]);
  // `hush` : l'enfant agit sans que Pio parle (un réglage, une carte retirée) ;
  // la phrase qui attendait n'a plus lieu d'être.
  return { line, say, sayAfter, hush: clearQueue, status: spoken.status, replay };
}

/** Une graine stable par défi : le même mélange à chaque partie. */
const seedOf = (id: string) => [...id].reduce((sum, char) => sum * 31 + char.charCodeAt(0), 7) >>> 0;

/** Les tailles du socle sur un écran court, comme dans les défis de grille. */
export const DOCK_TILE =
  "[&_.gk-face-light]:!px-1 [&_.gk-face-light]:!py-1 [@media(max-height:700px)]:[&_.gk-face-light]:!min-h-[44px]";

/** Comment Bitou bouge pour chaque humeur (sans mouvement : il reste posé). */
const MOOD_MOTION: Record<BitouPose, string> = {
  idle: "",
  joie: "gk-motion animate-[gk-dance_0.55s_ease-in-out_4]",
  curieux: "gk-motion animate-[gk-shake-soft_0.45s_ease-in-out_2]",
  danse: "gk-motion animate-[gk-dance_0.6s_ease-in-out_infinite]",
};

/**
 * BITOU DANS LA SAVANE, À CÔTÉ DU DÉFI. Il suit la partie : il danse sur sa
 * musique, sautille de joie à la réussite, penche la tête après un essai
 * manqué. Le toucher le fait biper et sautiller.
 */
function Companion({ stage, mood }: { stage: BitouStage; mood: BitouPose }) {
  const [hops, setHops] = useState(0);
  const motion = hops > 0 && mood === "idle" ? MOOD_MOTION.joie : MOOD_MOTION[mood];
  return (
    <button
      type="button"
      onClick={() => {
        playSfx("bip");
        buzz(8);
        setHops((count) => count + 1);
      }}
      aria-label="Bitou"
      data-companion
      data-mood={mood}
      className="pointer-events-auto block h-[clamp(84px,18svh,176px)] rounded-full gk-focus"
    >
      <span key={`${mood}-${hops}`} className={`flex h-full origin-bottom items-end ${motion}`}>
        <Bitou stage={stage} pose={mood} className="h-full drop-shadow-[0_6px_6px_rgba(60,30,0,0.35)]" />
      </span>
    </button>
  );
}

/** Le bouton « Continuer » d'un défi gagné. */
export function ContinueButton({ onPress }: { onPress: () => void }) {
  return (
    <CodeDock>
      <ActionButton3D
        tone="green"
        shine
        onClick={onPress}
        icon={<ArrowRight className="h-6 w-6" strokeWidth={3} aria-hidden />}
      >
        Continuer
      </ActionButton3D>
    </CodeDock>
  );
}

export function Frame({
  id,
  title,
  label,
  index,
  total,
  line,
  status,
  replay,
  pio,
  won,
  celebration,
  onExit,
  onHint,
  kind,
  stage,
  mood,
  children,
}: {
  id: string;
  title: string;
  label: string;
  index: number;
  total: number;
  line: PioConsigneKey;
  status: ReturnType<typeof useLine>["status"];
  replay: () => void;
  pio: PioState;
  won: boolean;
  celebration: number | null;
  onExit: () => void;
  onHint: () => void;
  kind: string;
  stage: BitouStage;
  mood: BitouPose;
  children: ReactNode;
}) {
  const steps = Math.max(1, total - 1);
  return (
    <CodeStage
      data-challenge={id}
      data-game={kind}
      data-phase={won ? "won" : "play"}
      title={title}
      subtitle={`${label} · Défi ${index}/${steps}`}
      index={index - 1}
      total={steps}
      line={line}
      voice={{ status, onReplay: replay }}
      pio={pio}
      onQuit={onExit}
      onHint={onHint}
      cardKey={id}
      celebrate={won}
      roomy
      companion={<Companion stage={stage} mood={mood} />}
    >
      <div className="relative">
        {children}
        <Reward fire={celebration} className="z-20" />
      </div>
    </CodeStage>
  );
}

// ---------------------------------------------------------------------------
// Ranger le matin de Bitou
// ---------------------------------------------------------------------------

/** Une carte écrite à ranger (un paquet de message, CE2) : son numéro en gros, puis son mot. */
function OrderLabel({ text }: { text: string }) {
  const [number, ...rest] = text.split(" · ");
  return (
    <span className="flex size-full flex-col items-center justify-center gap-0.5 p-1 text-center font-display font-extrabold leading-tight text-amber-950">
      {rest.length > 0 && <span className="flex size-7 items-center justify-center rounded-full bg-sky-500 text-sm text-white">{number}</span>}
      <span className="break-words text-[13px]">{rest.length > 0 ? rest.join(" · ") : text}</span>
    </span>
  );
}

/**
 * Le nom écrit sous une image (règle permanente des tuiles de CI : une chose
 * nommée montre son image ET garde son nom écrit).
 */
export function PictureName({ text }: { text?: string }) {
  if (!text) return null;
  return <span className="mt-0.5 block truncate text-center font-display text-[12px] font-extrabold leading-tight text-amber-950">{text}</span>;
}

export function OrderGame({
  challenge,
  stage,
  index,
  total,
  title = "Code avec Pio",
  label = "Leçon",
  onDone,
  onExit,
}: GameProps<OrderChallenge>) {
  const correct = useMemo(() => challenge.items.map((item) => item.id), [challenge.items]);
  const pool = useMemo(() => shuffled(challenge.items, seedOf(challenge.id)), [challenge.id, challenge.items]);
  const byId = useMemo(() => new Map(challenge.items.map((item) => [item.id, item])), [challenge.items]);

  const { line, say, status, replay } = useLine(challenge.consigne);
  const [placed, setPlaced] = useState<readonly string[]>([]);
  const [phase, setPhase] = useState<"play" | "check" | "won">("play");
  const [wrong, setWrong] = useState<ReadonlySet<string>>(new Set());
  const [glow, setGlow] = useState<string | null>(null);
  const [hints, setHints] = useState(0);
  const [celebration, setCelebration] = useState<number | null>(null);
  const attempts = useRef(0);
  const timers = useRef<ReturnType<typeof setTimeout>[]>([]);
  useEffect(() => () => timers.current.forEach(clearTimeout), []);
  const later = (fn: () => void, ms: number) => timers.current.push(setTimeout(fn, ms));

  /** Le bon ordre le plus proche de ce qui est posé (un groupe libre suit l'enfant). */
  const targetFor = (list: readonly string[]) => orderTarget(list, correct, challenge.swappable);

  /** Les premières images bien rangées : celles qu'on garde après un essai. */
  const goodPrefix = (list: readonly string[]) => {
    const target = targetFor(list);
    let rank = 0;
    while (rank < list.length && list[rank] === target[rank]) rank++;
    return list.slice(0, rank);
  };

  const check = (list: readonly string[]) => {
    attempts.current++;
    const target = targetFor(list);
    if (isOrdered(list, target)) {
      setPhase("won");
      setCelebration((count) => (count ?? 0) + 1);
      playSfx("reussite");
      buzz([12, 40, 12]);
      say(challenge.bravo ?? "retour.bravo.ordre", { then: ["bouton.vert"] });
      return;
    }
    setPhase("check");
    setWrong(new Set(list.filter((id, rank) => id !== target[rank])));
    buzz(40);
    say("retour.ordre");
    later(() => {
      setPlaced(goodPrefix(list));
      setWrong(new Set());
      setPhase("play");
    }, 1400);
  };

  const press = (id: string) => {
    if (phase !== "play" || placed.includes(id)) return;
    const item = byId.get(id);
    if (!item) return;
    playSfx("carte");
    buzz(8);
    setGlow(null);
    const next = [...placed, id];
    setPlaced(next);
    if (next.length < correct.length) {
      say(item.voice);
      return;
    }
    // La dernière image posée : on la laisse voir, puis Pio regarde le matin entier.
    setPhase("check");
    say(item.voice);
    later(() => check(next), 900);
  };

  const unplace = (rank: number) => {
    if (phase !== "play") return;
    playSfx("carte");
    setPlaced(placed.filter((_, at) => at !== rank));
  };

  const hint = () => {
    if (phase !== "play") return;
    setHints((count) => count + 1);
    const kept = goodPrefix(placed);
    setPlaced(kept);
    setGlow(targetFor(kept)[kept.length] ?? null);
    say("aide.ordre");
  };

  const won = phase === "won";
  return (
    <Frame
      id={challenge.id}
      kind="order"
      title={title}
      label={label}
      index={index}
      total={total}
      line={line.shown}
      status={status}
      replay={replay}
      pio={won ? "cheer" : wrong.size > 0 ? "encourage" : "ask"}
      stage={stage}
      mood={won ? "joie" : wrong.size > 0 ? "curieux" : "idle"}
      won={won}
      celebration={celebration}
      onExit={onExit}
      onHint={hint}
    >
      {/* Le matin de Bitou : une case par moment, numérotée. */}
      <ol
        aria-label="Le matin de Bitou"
        className="grid gap-2 rounded-3xl border-2 border-white bg-savanna-sand-deep p-2 shadow-[0_5px_0_#b8862f,0_10px_16px_-10px_rgba(60,30,0,0.5)]"
        style={{ gridTemplateColumns: `repeat(${correct.length}, minmax(0, 1fr))` }}
      >
        {correct.map((_, rank) => {
          const id = placed[rank];
          const item = id ? byId.get(id) : undefined;
          return (
            <li key={rank} className="relative aspect-square">
              <span
                aria-hidden
                className="absolute -left-1 -top-1 z-10 flex size-6 items-center justify-center rounded-full border-2 border-white bg-teal-600 font-display text-xs font-extrabold text-white shadow"
              >
                {rank + 1}
              </span>
              {item ? (
                <button
                  type="button"
                  onClick={() => unplace(rank)}
                  disabled={phase !== "play"}
                  aria-label={`${rank + 1} : ${consigneText(item.voice)} Toucher pour l'enlever`}
                  data-slot={rank}
                  data-item={item.id}
                  data-wrong={wrong.has(item.id) || undefined}
                  className={`size-full overflow-hidden rounded-2xl border-[3px] bg-white shadow-[0_3px_0_#b8862f] gk-focus ${
                    wrong.has(item.id)
                      ? "gk-motion animate-[gk-shake-soft_0.45s_ease-in-out] border-orange-400"
                      : won
                        ? "border-emerald-500"
                        : "border-white"
                  }`}
                >
                  {item.image ? (
                    item.label ? (
                      <span className="flex size-full flex-col items-center justify-center p-0.5">
                        {/* eslint-disable-next-line @next/next/no-img-element */}
                        <img src={item.image} alt="" className="min-h-0 w-full flex-1 rounded-xl object-cover" draggable={false} />
                        <PictureName text={item.label} />
                      </span>
                    ) : (
                      // eslint-disable-next-line @next/next/no-img-element
                      <img src={item.image} alt="" className="size-full object-cover" draggable={false} />
                    )
                  ) : (
                    <OrderLabel text={item.label ?? ""} />
                  )}
                </button>
              ) : (
                <div
                  data-slot={rank}
                  className={`size-full rounded-2xl border-2 border-dashed ${
                    rank === placed.length ? "border-savanna-sun bg-savanna-sun/20" : "border-[#e9c58f]"
                  } bg-[#fde9a8]/70`}
                />
              )}
            </li>
          );
        })}
      </ol>

      {won ? (
        <ContinueButton onPress={() => onDone({ attempts: attempts.current, hints })} />
      ) : (
        <CodeDock>
          <div
            role="group"
            aria-label="Les images à ranger"
            className="grid gap-2"
            style={{ gridTemplateColumns: `repeat(${pool.length}, minmax(0, 1fr))` }}
          >
            {pool.map((item, rank) => {
              const used = placed.includes(item.id);
              return (
                <Tile3D
                  key={item.id}
                  tone={rank}
                  align="center"
                  size="lg"
                  disabled={used || phase !== "play"}
                  onPress={() => press(item.id)}
                  aria-label={consigneText(item.voice)}
                  data-item={item.id}
                  data-used={used || undefined}
                  className={`${DOCK_TILE} ${used ? "opacity-35" : ""} ${glow === item.id ? "gk-motion animate-[gk-pop_0.9s_ease-in-out_infinite]" : ""}`}
                >
                  {item.image ? (
                    <>
                      {/* eslint-disable-next-line @next/next/no-img-element */}
                      <img
                        src={item.image}
                        alt=""
                        draggable={false}
                        className="mx-auto aspect-square w-full max-w-[104px] rounded-xl object-cover [@media(max-height:700px)]:max-w-[64px]"
                      />
                      <PictureName text={item.label} />
                    </>
                  ) : (
                    <OrderLabel text={item.label ?? ""} />
                  )}
                </Tile3D>
              );
            })}
          </div>
        </CodeDock>
      )}
    </Frame>
  );
}

// ---------------------------------------------------------------------------
// Continuer la musique de Bitou
// ---------------------------------------------------------------------------

const noteOf = (bead: Bead) => `note-${bead}` as SfxName;

/** Une perle : une couleur, une note. Ronde, en relief, comme les boutons du jeu. */
function BeadDot({ bead, lit, className = "" }: { bead: Bead; lit?: boolean; className?: string }) {
  const color = BEAD_COLORS[bead];
  return (
    <span
      aria-hidden
      data-bead={bead}
      className={`block aspect-square rounded-full border-[3px] border-white transition-transform duration-150 ${lit ? "scale-125" : ""} ${className}`}
      style={{
        background: `radial-gradient(circle at 35% 30%, rgba(255,255,255,0.75) 0 14%, ${color.face} 15% 70%, ${color.flank} 100%)`,
        boxShadow: lit
          ? `0 0 0 4px rgba(255,255,255,0.8), 0 0 18px 6px ${color.face}`
          : `0 3px 0 ${color.flank}`,
      }}
    />
  );
}

export function PatternGame({
  challenge,
  stage,
  index,
  total,
  title = "Code avec Pio",
  label = "Leçon",
  onDone,
  onExit,
  beatMs = 430,
}: GameProps<PatternChallenge>) {
  const holes = useMemo(
    () => challenge.sequence.flatMap((bead, rank) => (bead === null ? [rank] : [])),
    [challenge.sequence],
  );
  const { line, say, status, replay } = useLine(challenge.consigne);
  const [filled, setFilled] = useState<readonly Bead[]>([]);
  const [phase, setPhase] = useState<"play" | "listen" | "check" | "won">("play");
  const [lit, setLit] = useState<number | null>(null);
  const [wrong, setWrong] = useState(false);
  const [glow, setGlow] = useState<Bead | null>(null);
  const [hints, setHints] = useState(0);
  const [celebration, setCelebration] = useState<number | null>(null);
  const attempts = useRef(0);
  const timers = useRef<ReturnType<typeof setTimeout>[]>([]);
  const clearTimers = () => {
    timers.current.forEach(clearTimeout);
    timers.current = [];
  };
  useEffect(() => () => timers.current.forEach(clearTimeout), []);
  const later = (fn: () => void, ms: number) => timers.current.push(setTimeout(fn, ms));

  /** La frise affichée : les trous remplis par ce que l'enfant a posé. */
  const shown = (beads: readonly Bead[]) =>
    challenge.sequence.map((bead, rank) => {
      if (bead !== null) return bead;
      return beads[holes.indexOf(rank)] ?? null;
    });

  /** Joue la frise, une perle par temps ; `then` vient après la dernière note. */
  const play = (beads: readonly (Bead | null)[], then?: () => void) => {
    clearTimers();
    beads.forEach((bead, rank) => {
      later(() => {
        setLit(rank);
        if (bead) playNote(noteOf(bead));
      }, rank * beatMs);
    });
    later(() => {
      setLit(null);
      then?.();
    }, beads.length * beatMs);
  };

  // À l'arrivée, la musique joue une fois que Pio a fini de dire l'énoncé.
  const introPlayed = useRef(false);
  const heard = useRef(false);
  useEffect(() => {
    if (status === "playing") heard.current = true;
    if (introPlayed.current || status === "playing") return;
    if (!heard.current && status !== "unavailable") return;
    introPlayed.current = true;
    setPhase("listen");
    play(challenge.sequence, () => setPhase((current) => (current === "listen" ? "play" : current)));
    // `play` change à chaque rendu ; seul l'état de la voix déclenche la musique.
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [status]);

  const listen = () => {
    if (phase !== "play") return;
    setPhase("listen");
    play(shown(filled), () => setPhase("play"));
  };

  const press = (bead: Bead) => {
    if (phase !== "play") return;
    buzz(8);
    playNote(noteOf(bead));
    setGlow(null);
    const next = [...filled, bead];
    setFilled(next);
    if (next.length < holes.length) return;
    // Toutes les perles sont posées : la frise entière joue, puis Pio dit.
    attempts.current++;
    setPhase("check");
    later(() => {
      play(shown(next), () => {
        if (patternAnswerOk(next, challenge.answer)) {
          setPhase("won");
          setCelebration((count) => (count ?? 0) + 1);
          playSfx("reussite");
          buzz([12, 40, 12]);
          say("retour.bravo.motif", { then: ["bouton.vert"] });
          return;
        }
        setWrong(true);
        buzz(40);
        say("retour.motif");
        later(() => {
          setWrong(false);
          setFilled([]);
          setPhase("play");
        }, 1400);
      });
    }, 350);
  };

  const unfill = (rank: number) => {
    if (phase !== "play") return;
    playSfx("carte");
    setFilled(filled.slice(0, rank));
  };

  const hint = () => {
    if (phase !== "play") return;
    setHints((count) => count + 1);
    setFilled([]);
    setGlow(challenge.answer[0]);
    say("aide.motif");
  };

  const won = phase === "won";
  const beads = shown(filled);
  return (
    <Frame
      id={challenge.id}
      kind="pattern"
      title={title}
      label={label}
      index={index}
      total={total}
      line={line.shown}
      status={status}
      replay={replay}
      pio={won ? "cheer" : wrong ? "encourage" : "ask"}
      stage={stage}
      // Bitou danse sur sa musique, quand elle joue.
      mood={won ? "joie" : wrong ? "curieux" : lit !== null ? "danse" : "idle"}
      won={won}
      celebration={celebration}
      onExit={onExit}
      onHint={hint}
    >
      <div className="flex flex-col items-center gap-3 rounded-3xl border-2 border-white bg-savanna-sand-deep p-3 shadow-[0_5px_0_#b8862f,0_10px_16px_-10px_rgba(60,30,0,0.5)]">
        <ol aria-label="La musique de Bitou" className="flex w-full flex-wrap items-center justify-center gap-1.5">
          {beads.map((bead, rank) => {
            const hole = holes.indexOf(rank);
            const size = "w-[clamp(28px,9vw,52px)]";
            if (hole < 0) {
              return (
                <li key={rank} className={size} aria-label={`Perle ${BEAD_COLORS[bead as Bead].name}`}>
                  <BeadDot bead={bead as Bead} lit={lit === rank} />
                </li>
              );
            }
            return (
              <li key={rank} className={size}>
                {bead ? (
                  <button
                    type="button"
                    onClick={() => unfill(hole)}
                    disabled={phase !== "play"}
                    aria-label={`Perle ${BEAD_COLORS[bead].name}, posée. Toucher pour l'enlever`}
                    data-hole={hole}
                    className={`block w-full rounded-full gk-focus ${wrong ? "gk-motion animate-[gk-shake-soft_0.45s_ease-in-out]" : ""}`}
                  >
                    <BeadDot bead={bead} lit={lit === rank} />
                  </button>
                ) : (
                  <span
                    data-hole={hole}
                    aria-label="Une perle à trouver"
                    className={`flex aspect-square w-full items-center justify-center rounded-full border-[3px] border-dashed font-display text-lg font-extrabold text-amber-800 ${
                      hole === filled.length ? "border-savanna-sun bg-savanna-sun/25 gk-motion animate-[gk-pop_0.9s_ease-in-out_infinite]" : "border-[#e9c58f] bg-[#fde9a8]/70"
                    } ${lit === rank ? "scale-110" : ""}`}
                  >
                    ?
                  </span>
                )}
              </li>
            );
          })}
        </ol>
        <button
          type="button"
          onClick={listen}
          disabled={phase !== "play"}
          aria-label="Écouter la musique de Bitou"
          className="gk-face-light inline-flex h-12 items-center gap-2 rounded-full border-2 border-white bg-gradient-to-b from-white to-[#fff1cc] px-5 font-display text-sm font-extrabold text-amber-900 shadow-[0_3px_0_#b8862f] transition-transform duration-[90ms] active:translate-y-[2px] disabled:opacity-60 gk-focus"
        >
          <Music className="size-5" strokeWidth={2.6} aria-hidden />
          <span aria-hidden>♪ ♪ ♪</span>
        </button>
      </div>

      {won ? (
        <ContinueButton onPress={() => onDone({ attempts: attempts.current, hints })} />
      ) : (
        <CodeDock>
          <div
            role="group"
            aria-label="Les perles"
            className="grid gap-2"
            style={{ gridTemplateColumns: `repeat(${challenge.options.length}, minmax(0, 1fr))` }}
          >
            {challenge.options.map((bead) => (
              <Tile3D
                key={bead}
                tone="neutre"
                align="center"
                size="lg"
                disabled={phase !== "play"}
                onPress={() => press(bead)}
                aria-label={`Perle ${BEAD_COLORS[bead].name}`}
                data-option={bead}
                className={`${DOCK_TILE} ${glow === bead ? "gk-motion animate-[gk-pop_0.9s_ease-in-out_infinite]" : ""}`}
              >
                <BeadDot bead={bead} className="mx-auto w-[clamp(36px,11vw,56px)]" />
              </Tile3D>
            ))}
          </div>
        </CodeDock>
      )}
    </Frame>
  );
}

// ---------------------------------------------------------------------------
// Choisir la bonne image (« Citoyen du numérique »)
// ---------------------------------------------------------------------------

export function QuizGame({
  challenge,
  stage,
  index,
  total,
  title = "Code avec Pio",
  label = "Citoyen du numérique",
  onDone,
  onExit,
}: GameProps<QuizChallenge>) {
  const { line, say, status, replay } = useLine(challenge.consigne);
  const isRight = (id: string) => (typeof challenge.answer === "string" ? challenge.answer === id : challenge.answer.includes(id));
  const [chosen, setChosen] = useState<string | null>(null);
  const [won, setWon] = useState(false);
  const [hints, setHints] = useState(0);
  const [celebration, setCelebration] = useState<number | null>(null);
  const attempts = useRef(0);

  const press = (id: string) => {
    if (won) return;
    const choice = challenge.choices.find((item) => item.id === id);
    if (!choice) return;
    attempts.current++;
    setChosen(id);
    buzz(8);
    if (isRight(id)) {
      setWon(true);
      setCelebration((count) => (count ?? 0) + 1);
      playSfx("reussite");
      // Pio dit d'abord ce que montre l'image, puis pourquoi c'est la bonne.
      say(challenge.right, { first: choice.voice, then: [challenge.right, "bouton.vert"] });
      return;
    }
    buzz(40);
    say(challenge.wrong, { first: choice.voice, then: [challenge.wrong] });
  };

  const hint = () => {
    if (won) return;
    setHints((count) => count + 1);
    say("aide.choix", { then: challenge.choices.map((choice) => choice.voice) });
  };

  return (
    <Frame
      id={challenge.id}
      kind="quiz"
      title={title}
      label={label}
      index={index}
      total={total}
      line={line.shown}
      status={status}
      replay={replay}
      pio={won ? "cheer" : chosen ? "encourage" : "ask"}
      stage={stage}
      mood={won ? "joie" : chosen ? "curieux" : "idle"}
      won={won}
      celebration={celebration}
      onExit={onExit}
      onHint={hint}
    >
      {challenge.program && (
        <ol
          aria-label="Le programme"
          className="mb-3 flex flex-wrap items-center justify-center gap-1.5 rounded-2xl border border-[#c98240]/70 bg-[#5b3516]/45 p-2 shadow-[inset_0_2px_4px_rgba(0,0,0,0.35)]"
        >
          {challenge.program.map((block, rank) => {
            const tool = toolOf(block);
            return (
              <li
                key={rank}
                aria-label={toolLabel(tool)}
                className="flex size-11 items-center justify-center rounded-xl border-2 border-white bg-gradient-to-b from-white to-[#fff1cc] text-amber-900 shadow-[0_3px_0_#b8862f]"
              >
                <ToolGlyph tool={tool} className="size-6" />
              </li>
            );
          })}
        </ol>
      )}
      {challenge.table && (
        <table aria-label="Le tableau" className="mb-3 w-full table-fixed border-separate border-spacing-1 text-center font-display text-amber-950">
          <thead>
            <tr>
              <th aria-hidden className="w-[34%]" />
              {challenge.table.columns.map((column) => (
                <th key={column} className="rounded-lg bg-sky-100 px-1 py-1 text-[13px] font-extrabold">
                  {column}
                </th>
              ))}
            </tr>
          </thead>
          <tbody>
            {challenge.table.rows.map((row) => (
              <tr key={row.thing.id}>
                <th scope="row" className="rounded-lg bg-white/80 p-1">
                  <span className="flex items-center gap-1">
                    {row.thing.image ? (
                      // eslint-disable-next-line @next/next/no-img-element
                      <img src={row.thing.image} alt="" className="size-8 shrink-0 rounded-md object-contain" draggable={false} />
                    ) : (
                      <span aria-hidden className="text-xl">{row.thing.emoji}</span>
                    )}
                    <span className="text-left text-[11px] font-extrabold leading-tight">{row.thing.name}</span>
                  </span>
                </th>
                {row.cells.map((cell, rank) => (
                  <td key={rank} className="rounded-lg bg-white/90 py-1.5 text-xl font-extrabold">
                    {cell}
                  </td>
                ))}
              </tr>
            ))}
          </tbody>
        </table>
      )}
      <div
        role="group"
        aria-label={challenge.choices.some((choice) => choice.image) ? "Les images" : "Les réponses"}
        className="grid gap-3"
        style={{ gridTemplateColumns: `repeat(${challenge.choices.length}, minmax(0, 1fr))` }}
      >
        {challenge.choices.map((choice, rank) => {
          const picked = chosen === choice.id;
          return (
            <Tile3D
              key={choice.id}
              tone={rank}
              align="center"
              size="lg"
              state={picked ? (isRight(choice.id) ? "juste" : "fausse") : "repos"}
              disabled={won}
              onPress={() => press(choice.id)}
              aria-label={consigneText(choice.voice)}
              data-choice={choice.id}
              className="[&_.gk-face-light]:!p-1.5"
            >
              {choice.image ? (
                <>
                  {/* eslint-disable-next-line @next/next/no-img-element */}
                  <img
                    src={choice.image}
                    alt=""
                    draggable={false}
                    className="mx-auto aspect-square w-full max-w-[220px] rounded-xl object-cover [@media(max-height:700px)]:max-w-[140px]"
                  />
                  <PictureName text={choice.label} />
                </>
              ) : (
                <span
                  className={`block text-center font-display font-extrabold ${
                    (choice.label?.length ?? 0) > 4 ? "px-1 py-3 text-lg leading-snug" : "py-2 text-4xl"
                  }`}
                >
                  {choice.label}
                </span>
              )}
            </Tile3D>
          );
        })}
      </div>
      {won && <ContinueButton onPress={() => onDone({ attempts: attempts.current, hints })} />}
    </Frame>
  );
}

// ---------------------------------------------------------------------------
// Les dessins secrets
// ---------------------------------------------------------------------------

/** Le code d'une ligne : « 2 » et un rond plein (colorier), « 1 » et un rond vide (laisser). */
function RowCode({ line }: { line: string }) {
  const runs = runsOf(line);
  const words = runs.map((run) => `${run.count} ${run.on ? "à colorier" : "à laisser"}`).join(", ");
  return (
    <span aria-label={`Code : ${words}`} className="flex shrink-0 items-center gap-1 font-display text-sm font-extrabold text-amber-950">
      {runs.map((run, rank) => (
        <span key={rank} aria-hidden className="flex items-center gap-0.5 rounded-lg bg-white/80 px-1 py-0.5 shadow-sm">
          {run.count}
          <span className={`inline-block size-3 rounded-full border-2 border-teal-700 ${run.on ? "bg-teal-600" : "bg-white"}`} />
        </span>
      ))}
    </span>
  );
}

export function PixelGame({
  challenge,
  stage,
  index,
  total,
  title = "Code avec Pio",
  label = "Leçon",
  onDone,
  onExit,
}: GameProps<PixelChallenge>) {
  const target = useMemo(() => pixelTarget(challenge.target), [challenge.target]);
  const size = challenge.target.length;
  const cols = challenge.target[0]?.length ?? 0;
  const { line, say, status, replay } = useLine(challenge.consigne);
  const [painted, setPainted] = useState<ReadonlySet<string>>(new Set());
  const [won, setWon] = useState(false);
  const [oops, setOops] = useState<string | null>(null);
  const [glow, setGlow] = useState<string | null>(null);
  const [hints, setHints] = useState(0);
  const [celebration, setCelebration] = useState<number | null>(null);
  const mistakes = useRef(0);

  const toggle = (row: number, col: number) => {
    if (won) return;
    const id = pixelKey(row, col);
    const next = new Set(painted);
    buzz(8);
    playSfx("carte");
    setGlow(null);
    if (next.has(id)) {
      next.delete(id);
      setOops(null);
    } else {
      next.add(id);
      if (!target.has(id)) {
        // Une case de trop : Pio le dit, sans gronder ; la toucher l'efface.
        mistakes.current++;
        setOops(id);
        say("retour.pixel.trop");
      }
    }
    setPainted(next);
    if (pixelDone(next, target)) {
      setWon(true);
      setOops(null);
      setCelebration((count) => (count ?? 0) + 1);
      playSfx("reussite");
      buzz([12, 40, 12]);
      say("retour.bravo.pixel", { then: ["bouton.vert"] });
    }
  };

  const hint = () => {
    if (won) return;
    setHints((count) => count + 1);
    // D'abord une case de trop à effacer, sinon une case qui manque.
    const extra = [...painted].find((id) => !target.has(id));
    const missing = [...target].find((id) => !painted.has(id));
    setGlow(extra ?? missing ?? null);
    say("aide.pixel");
  };

  const cells = Array.from({ length: size }, (_, row) => Array.from({ length: cols }, (_, col) => ({ row, col })));
  const grid = (
    <div
      role="group"
      aria-label={`Grille à colorier de ${size} sur ${cols} cases`}
      className="grid flex-1 gap-1 rounded-2xl border-2 border-white bg-savanna-sand-deep p-1.5 shadow-[0_4px_0_#b8862f]"
      style={{ gridTemplateColumns: `repeat(${cols}, minmax(0, 1fr))` }}
    >
      {cells.flat().map(({ row, col }) => {
        const id = pixelKey(row, col);
        const on = painted.has(id);
        const mark = challenge.mode === "symbols" && target.has(id) && !on;
        return (
          <button
            key={id}
            type="button"
            data-pixel={id}
            data-on={on || undefined}
            aria-label={`Case ${row + 1}, ${col + 1}${mark ? ", avec un point" : ""}${on ? ", coloriée" : ""}`}
            aria-pressed={on}
            onClick={() => toggle(row, col)}
            className={`relative flex aspect-square items-center justify-center rounded-lg transition-transform duration-100 active:scale-95 gk-focus ${
              on ? "bg-teal-600 shadow-[inset_0_-3px_0_rgba(0,0,0,0.25)]" : "bg-[#fde9a8] shadow-[inset_0_-3px_0_rgba(184,134,47,0.35)]"
            } ${oops === id ? "gk-motion animate-[gk-shake-soft_0.45s_ease-in-out] ring-4 ring-orange-400" : ""} ${glow === id ? "gk-motion animate-[gk-pop_0.9s_ease-in-out_infinite] ring-4 ring-savanna-sun" : ""}`}
          >
            {mark && <span aria-hidden className="size-[34%] rounded-full bg-amber-900/80" />}
          </button>
        );
      })}
    </div>
  );

  return (
    <Frame
      id={challenge.id}
      kind="pixel"
      title={title}
      label={label}
      index={index}
      total={total}
      line={line.shown}
      status={status}
      replay={replay}
      pio={won ? "cheer" : oops ? "encourage" : "ask"}
      stage={stage}
      mood={won ? "joie" : oops ? "curieux" : "idle"}
      won={won}
      celebration={celebration}
      onExit={onExit}
      onHint={hint}
    >
      <div className="mx-auto flex w-full max-w-[420px] items-start gap-2">
        {challenge.mode === "binary" && (
          <div aria-label="Le code en 0 et en 1 de chaque ligne" className="grid shrink-0 gap-1 py-1.5" style={{ gridTemplateRows: `repeat(${size}, minmax(0, 1fr))` }}>
            {challenge.target.map((code, row) => (
              <span
                key={row}
                aria-label={`Ligne ${row + 1} : ${[...code].map((mark) => (mark === "#" ? "1" : "0")).join(" ")}`}
                className="flex items-center rounded-lg bg-white/80 px-1.5 font-mono text-base font-extrabold tracking-[0.2em] text-amber-950"
              >
                {[...code].map((mark) => (mark === "#" ? "1" : "0")).join("")}
              </span>
            ))}
          </div>
        )}
        {challenge.mode === "rows" && (
          <div aria-label="Le code de chaque ligne" className="grid shrink-0 gap-1 py-1.5" style={{ gridTemplateRows: `repeat(${size}, minmax(0, 1fr))` }}>
            {challenge.target.map((code, row) => (
              <div key={row} className="flex items-center">
                <RowCode line={code} />
              </div>
            ))}
          </div>
        )}
        {challenge.mode === "copy" && (
          <div className="flex w-[28%] shrink-0 flex-col items-center gap-1">
            <span className="font-display text-xs font-extrabold text-amber-900">Le dessin de Pio</span>
            <div
              role="img"
              aria-label="Le dessin de Pio, à refaire"
              className="grid w-full gap-0.5 rounded-xl border-2 border-white bg-white p-1 shadow"
              style={{ gridTemplateColumns: `repeat(${cols}, minmax(0, 1fr))` }}
            >
              {challenge.target.flatMap((code, row) =>
                [...code].map((mark, col) => (
                  <span key={pixelKey(row, col)} className={`aspect-square rounded-sm ${mark === "#" ? "bg-teal-600" : "bg-[#fde9a8]"}`} />
                )),
              )}
            </div>
          </div>
        )}
        {grid}
      </div>
      {won && <ContinueButton onPress={() => onDone({ attempts: 1 + mistakes.current, hints })} />}
    </Frame>
  );
}
