"use client";
/* eslint-disable @next/next/no-img-element -- export statique : les images ne passent pas par next/image. */

/**
 * « LES ROBOTS DE BITOU » : L'ATELIER (LE CHEMIN DES MISSIONS) ET L'ÉCRAN
 * D'UNE MISSION.
 *
 * Une mission suit les six temps de l'ingénieur (`docs/module-robotique.md`,
 * §3) : le besoin, je construis, je programme, je teste, j'améliore, en vrai.
 * Le moteur (`lib/robotics/engine.ts`) calcule tout ; cet écran pose les
 * cartes, anime les pas dans le monde 3D et compte les étoiles.
 *
 * La 3D est chargée à part (`next/dynamic`) : la page de l'atelier s'ouvre
 * sans elle, et un appareil sans WebGL reçoit un message clair.
 */

import { useConfetti } from "@/components/student/game-kit/use-confetti";
import dynamic from "next/dynamic";
import {
  ArrowLeft,
  Camera,
  Check,
  Eye,
  Footprints,
  Lightbulb,
  Lock,
  Play,
  RotateCcw,
  Star,
  Trash2,
  Volume2,
  Wrench,
} from "lucide-react";
import { createContext, useCallback, useContext, useEffect, useMemo, useRef, useState } from "react";
import { CARDS, CODE_LABEL, countCards, depths, flatten, isRuleCard, looseCards, openBlocks, parse, type CardId } from "@/lib/robotics/cards";
import { pathOf, run, type Cell, type Part, type RunResult } from "@/lib/robotics/engine";
import { CHANTIERS, PREVIEWS, pathOfChantier, roundsOf, type Mission, type Slot } from "@/lib/robotics/missions";
import { beebotKeys } from "@/lib/robotics/beebot";
import { stateAt } from "@/lib/robotics/playback";
import { loadProgress, mergeProgress, saveProgress, withStars, type RoboticsProgress } from "@/lib/robotics/progress";
import { levelDone, missionStars, starsForRound, unlockedIds } from "@/lib/robotics/score";
import { LEVELS, levelByNumber, levelOfChantier } from "@/lib/robotics/levels";
import { COMMON_LINES, lineSrc, type CommonLine } from "@/lib/robotics/voice";
import { newVoiceOwner, onNextGesture, playUrl, stopPlaying } from "@/lib/voice-player";
import { CardGlyph, PART_LABEL, PartIcon } from "./part-icons";
import type { CameraMode, SceneProps } from "./scene3d";
import { Scene2D } from "./scene2d";
import { webglAvailable } from "./webgl";
import { GarageScreen } from "./garage-screen";
import { useDeviceTier } from "@/hooks/use-device-tier";
import {
  PANNE_ID,
  dayKey,
  earnedStickers,
  garageRobots,
  loadGarage,
  panneDuJour,
  panneOrigin,
  saveGarage,
  withRepair,
  type GarageState,
  type Panne,
} from "@/lib/robotics/garage";
import { GameButton } from "@/components/student/game/game-button";
import { Pio } from "@/components/student/pio";
import { StageBackdrop, Tile3D, useGameFeel } from "@/components/student/game-kit";

const RoboticsScene = dynamic<SceneProps>(() => import("./scene3d").then((m) => m.RoboticsScene), {
  ssr: false,
  loading: () => (
    <div className="flex h-full items-center justify-center text-amber-900/80">Bitou allume l&apos;atelier…</div>
  ),
});

const BITOU_SRC = "/images/code/bitou-joie.webp";
const STEP_MS = 430;

// ── La voix ──────────────────────────────────────────────────────────────────

function useVoice() {
  const [owner] = useState(() => newVoiceOwner());
  const cancel = useRef<(() => void) | null>(null);
  const say = useCallback(
    (key: string) => {
      cancel.current?.();
      cancel.current = null;
      void playUrl(lineSrc(key), owner, 1, undefined, () => {
        cancel.current = onNextGesture(() => void playUrl(lineSrc(key), owner, 1));
      });
    },
    [owner],
  );
  useEffect(
    () => () => {
      cancel.current?.();
      stopPlaying(owner);
    },
    [owner],
  );
  return say;
}

// ── Petits éléments ─────────────────────────────────────────────────────────

function Stars({ count, size = "size-5" }: { count: number; size?: string }) {
  return (
    <span className="inline-flex gap-0.5" aria-label={`${count} étoile${count > 1 ? "s" : ""} sur 3`}>
      {[0, 1, 2].map((i) => (
        <Star
          key={i}
          className={`${size} ${i < count ? "fill-savanna-sun text-savanna-sun" : "text-black/20"}`}
          strokeWidth={2.4}
        />
      ))}
    </span>
  );
}

/** Le bouton de jeu de l'appli (`GameButton`) : l'orange pour l'action principale. */
function ChunkyButton({
  onClick,
  children,
  tone = "orange",
  disabled,
  className = "",
  label,
}: {
  onClick: () => void;
  children: React.ReactNode;
  tone?: "green" | "white" | "orange" | "sky";
  disabled?: boolean;
  className?: string;
  label?: string;
}) {
  return (
    <GameButton onClick={onClick} tone={tone} disabled={disabled} ariaLabel={label} className={className}>
      <span className="inline-flex items-center gap-2">{children}</span>
    </GameButton>
  );
}

/** Une couleur d'option de l'appli (`Tile3D`) par famille de cartes. */
/** Le mot du titre pour les mondes d'une mission, selon le décor. */
const ROUND_WORD: Record<Mission["theme"], string> = { jardin: "jardin", marche: "allée", fleuve: "sortie", champs: "champ", ville: "quartier", tri: "tapis" };

const FAMILY_TONE: Record<string, number | "neutre"> = {
  move: 0,
  act: 2,
  loop: 4,
  cond: 1,
  event: 3,
  end: "neutre",
};

/** CM2, « du bloc au texte » : les cartes s'écrivent comme une ligne de code. */
const CodeMode = createContext(false);

function CardTile({
  id,
  onClick,
  glowing,
  selected,
  small,
}: {
  id: CardId;
  onClick?: () => void;
  glowing?: boolean;
  selected?: boolean;
  small?: boolean;
}) {
  const card = CARDS[id];
  const code = useContext(CodeMode) && CODE_LABEL[id];
  return (
    <Tile3D
      tone={FAMILY_TONE[card.family]}
      state={glowing || selected ? "choisie" : "repos"}
      align="center"
      disabled={!onClick}
      onPress={onClick}
      aria-label={card.label}
      className={`shrink-0 font-display font-extrabold leading-tight [&_.gk-face-light]:!px-1 [&_.gk-face-light]:!py-1 ${
        small
          ? "!w-16 text-[10px] [&_.gk-face-light]:!min-h-[52px]"
          : "!w-[72px] text-xs min-[400px]:!w-[84px] [&_.gk-face-light]:!min-h-[66px]"
      }`}
    >
      <span className="flex flex-col items-center">
        {code ? (
          <span className="text-center font-mono text-[11px] font-bold leading-tight [overflow-wrap:anywhere]">{code}</span>
        ) : (
          <>
            <CardGlyph id={id} className={small ? "size-6" : "size-7"} />
            <span className="mt-0.5 text-center text-[11px] leading-tight [overflow-wrap:normal] [word-break:normal]">
              {card.label}
            </span>
          </>
        )}
      </span>
    </Tile3D>
  );
}

// ── L'atelier : le chemin des missions ──────────────────────────────────────

function Workshop({
  progress,
  unlockAll,
  level,
  onOpen,
  onBack,
  garageCount,
  panne,
  repairedToday,
  onGarage,
}: {
  progress: RoboticsProgress;
  unlockAll: boolean;
  /** Le niveau choisi par l'adulte (1 à 6) : les niveaux d'avant sont ouverts en entier. */
  level: number;
  onOpen: (mission: Mission) => void;
  onBack?: () => void;
  /** Les robots garés (`lib/robotics/garage.ts`). */
  garageCount: number;
  /** La panne du jour, s'il y a un robot au garage. */
  panne: Panne | null;
  repairedToday: boolean;
  onGarage: () => void;
}) {
  const say = useVoice();
  const playable = LEVELS.filter((l) => l.available);
  const [viewed, setViewed] = useState(() => (levelByNumber(level)?.available ? level : 1));
  const viewedLevel = levelByNumber(viewed) ?? LEVELS[0];
  const path = useMemo(() => pathOfChantier(viewedLevel.chantier), [viewedLevel]);
  // Un niveau en dessous de celui de l'enfant est ouvert en entier ; le sien suit le chemin (défi d'abord).
  const open = useMemo(
    () => (viewed < level ? new Set(path.map((m) => m.id)) : unlockedIds(path, progress.stars)),
    [progress, level, viewed, path],
  );
  const viewedDone = levelDone(path, progress.stars);
  const nextAvailable = levelByNumber(viewed + 1)?.available ?? false;
  const firstDone = levelDone(pathOfChantier("ci"), progress.stars);
  const total = path.reduce((sum, m) => sum + (progress.stars[m.id] ?? 0), 0);

  return (
    <div className="min-h-dvh bg-[linear-gradient(180deg,#bfe6fb_0%,#f9efd2_45%,#f6dfa4_100%)] pb-16">
      <header className="flex items-center gap-3 px-4 pt-4">
        {onBack && (
          <button
            type="button"
            onClick={onBack}
            className="rounded-full bg-[#fff8e6] p-2 text-amber-900 shadow"
            aria-label="Retour"
          >
            <ArrowLeft className="size-6" />
          </button>
        )}
        <h1 className="font-display text-2xl font-extrabold text-amber-950">L&apos;atelier des robots</h1>
        <span className="ml-auto flex items-center gap-1 rounded-full border-2 border-amber-200 bg-[#fff8e6] px-3 py-1 text-amber-950 font-display font-extrabold shadow">
          <Star className="size-5 fill-savanna-sun text-savanna-sun" /> {total}
        </span>
      </header>

      <section className="mx-4 mt-4 flex items-center gap-3 rounded-3xl border-2 border-amber-200 bg-[#fff8e6] p-3 shadow-lg">
        <img src={BITOU_SRC} alt="Bitou" className="h-28 w-auto shrink-0" />
        <div className="flex-1">
          <p className="font-display text-lg font-extrabold text-amber-950">
            Niveau {viewedLevel.number} : {viewedLevel.title}
          </p>
          <p className="mt-1 text-sm text-[#3d4a63]">{COMMON_LINES.bienvenue}</p>
          <button
            type="button"
            onClick={() => say("bienvenue")}
            className="mt-2 inline-flex items-center gap-1 rounded-full bg-savanna-sky-deep px-3 py-1 text-sm font-bold text-white"
          >
            <Volume2 className="size-4" /> Écouter
          </button>
        </div>
      </section>

      {/* Le garage et la panne du jour : ce qui fait revenir, sans série à perdre. */}
      <section className="mx-4 mt-4 grid grid-cols-2 gap-3">
        <button
          type="button"
          onClick={onGarage}
          className="flex min-h-24 flex-col items-start rounded-2xl border-b-4 border-amber-300 bg-[#fff8e6] p-3 text-left shadow-md active:translate-y-0.5"
        >
          <span className="font-display text-xs font-extrabold uppercase tracking-wide text-sky-600">Mon garage</span>
          <span className="mt-1 font-display text-base font-extrabold leading-tight text-amber-950">
            {garageCount === 0 ? "Encore vide" : `${garageCount} robot${garageCount > 1 ? "s" : ""}`}
          </span>
          <span className="mt-auto pt-1 text-xs font-bold text-amber-800">Peindre, décorer</span>
        </button>
        <button
          type="button"
          disabled={!panne}
          onClick={() => {
            if (!panne) return;
            if (repairedToday) say("panne.faite");
            else onOpen(panne.mission);
          }}
          className={`flex min-h-24 flex-col items-start rounded-2xl border-b-4 p-3 text-left shadow-md active:translate-y-0.5 ${
            panne && !repairedToday ? "border-[#c62828] bg-[#ffe0d6]" : "border-amber-200 bg-[#fff8e6]"
          } ${panne ? "" : "opacity-50"}`}
        >
          <span className="flex items-center gap-1 font-display text-xs font-extrabold uppercase tracking-wide text-[#c62828]">
            <Wrench className="size-4" /> Panne du jour
          </span>
          <span className="mt-1 font-display text-base font-extrabold leading-tight text-amber-950">
            {!panne ? "Pas encore de robot" : repairedToday ? "Réparée, bravo !" : panne.robot.name}
          </span>
          {panne && !repairedToday && <span className="mt-auto pt-1 text-xs font-bold text-amber-800">{panneOrigin(panne)}</span>}
          {repairedToday && <Check className="mt-auto size-5 text-[#2e7d32]" />}
        </button>
      </section>

      {playable.length > 1 && (
        <nav className="mx-4 mt-4 flex flex-wrap gap-2" aria-label="Les niveaux">
          {playable.map((l) => {
            const reachable = unlockAll || l.number <= level;
            return (
              <button
                key={l.number}
                type="button"
                disabled={!reachable}
                onClick={() => setViewed(l.number)}
                className={`flex min-h-11 items-center gap-1 rounded-full border-2 px-4 font-display font-extrabold shadow ${
                  viewed === l.number ? "border-amber-500 bg-savanna-sun text-amber-950" : "border-amber-200 bg-[#fff8e6] text-amber-950"
                } ${reachable ? "" : "opacity-50"}`}
              >
                {reachable ? null : <Lock className="size-4" />} Niveau {l.number}
              </button>
            );
          })}
        </nav>
      )}

      {viewedDone && (
        <section className="mx-4 mt-4 flex items-center gap-3 rounded-3xl border-2 border-[#2e7d32] bg-[#e8f5e9] p-3 shadow-lg">
          <Pio state="cheer" size={64} />
          <p className="flex-1 font-display font-extrabold text-amber-950">
            {COMMON_LINES[nextAvailable ? "level.suivant" : "level.fini"]}
          </p>
          <button
            type="button"
            onClick={() => say(nextAvailable ? "level.suivant" : "level.fini")}
            className="flex size-11 items-center justify-center rounded-full bg-white"
            aria-label="Écouter"
          >
            <Volume2 className="size-5" />
          </button>
        </section>
      )}

      {CHANTIERS[viewedLevel.chantier].etapes.map((etape, i) => {
        const missions = path.filter((m) => m.etape === i + 1);
        return (
          <section key={etape} className="mx-4 mt-6">
            <h2 className="font-display text-lg font-extrabold text-amber-950">
              Étape {i + 1} · {etape}
            </h2>
            <div className="mt-2 grid grid-cols-2 gap-3 sm:grid-cols-4">
              {missions.map((m) => {
                const unlocked = unlockAll || open.has(m.id);
                const stars = progress.stars[m.id] ?? 0;
                return (
                  <button
                    key={m.id}
                    type="button"
                    disabled={!unlocked}
                    onClick={() => onOpen(m)}
                    className={`relative flex min-h-28 flex-col items-start rounded-2xl border-b-4 p-3 text-left shadow-md transition active:translate-y-0.5 ${
                      m.defi ? "border-amber-500 bg-[#ffe7a8]" : "border-amber-200 bg-[#fff8e6]"
                    } ${unlocked ? "" : "opacity-50"}`}
                  >
                    <span className="font-display text-xs font-extrabold uppercase tracking-wide text-sky-600">
                      {m.defi ? "Défi" : `Mission ${m.number}`}
                      {m.optional ? " · en jouant" : ""}
                    </span>
                    <span className="mt-1 font-display text-base font-extrabold leading-tight text-amber-950">
                      {m.title}
                    </span>
                    {m.defi && stars === 0 && unlocked && (
                      <span className="text-xs font-bold text-amber-800">Tu sais déjà ? Tente-le d&apos;abord !</span>
                    )}
                    <span className="mt-auto pt-2">
                      {unlocked ? <Stars count={stars} size="size-4" /> : <Lock className="size-4" />}
                    </span>
                  </button>
                );
              })}
            </div>
          </section>
        );
      })}

      {/* Les avant-goûts des niveaux pas encore construits (aucun quand tout est construit). */}
      {PREVIEWS.length > 0 && (
      <section className="mx-4 mt-8">
        <h2 className="font-display text-lg font-extrabold text-amber-950">Les prochains niveaux</h2>
        <p className="text-sm text-[#3d4a63]">
          {firstDone || unlockAll || level > 1
            ? "Un avant-goût de ce qui t'attend !"
            : "Réussis les trois défis du niveau 1 pour essayer un avant-goût."}
        </p>
        <div className="mt-2 grid grid-cols-1 gap-3 sm:grid-cols-3">
          {PREVIEWS.map((m) => {
            const unlocked = unlockAll || firstDone || level > 1;
            const chantier = CHANTIERS[m.chantier];
            return (
              <button
                key={m.id}
                type="button"
                disabled={!unlocked}
                onClick={() => onOpen(m)}
                className={`flex flex-col items-start rounded-2xl border-2 border-b-4 border-amber-300 bg-[#fff7e0] p-3 text-left shadow-md ${unlocked ? "" : "opacity-50"}`}
              >
                <span className="font-display text-xs font-extrabold uppercase text-amber-700">
                  Niveau {levelOfChantier(m.chantier).number} · {chantier.title}
                </span>
                <span className="mt-1 font-display text-base font-extrabold text-amber-950">{m.title}</span>
                <span className="mt-2">
                  {unlocked ? <Stars count={progress.stars[m.id] ?? 0} size="size-4" /> : <Lock className="size-4" />}
                </span>
              </button>
            );
          })}
        </div>
      </section>
      )}
    </div>
  );
}

// ── L'écran d'une mission ───────────────────────────────────────────────────

type Phase = "brief" | "build" | "play" | "result" | "activity";

interface Playback {
  result: RunResult;
  shown: number;
  auto: boolean;
  /** Le nombre de pas déjà montrés avant ce lancement (mode direct). */
  from: number;
  /** « Bitou te montre » : à la fin, le plateau se vide et l'enfant refait. */
  demo?: boolean;
  /** « Regarde » (prédire) : on montre où le robot va vraiment, sans compter. */
  watch?: boolean;
}

const FACING = {
  up: "en haut",
  down: "en bas",
  left: "à gauche",
  right: "à droite",
} as const;

function slotLabel(slot: Slot): string {
  return {
    dessous: "En dessous",
    ventre: "Dans le ventre",
    avant: "À l'avant",
    dessus: "Sur le dessus",
  }[slot];
}

function MissionScreen({
  mission,
  onDone,
  onExit,
  onNext,
  flat = false,
  noWebgl = false,
}: {
  mission: Mission;
  onDone: (stars: number) => void;
  onExit: () => void;
  onNext: (() => void) | null;
  /** Pas de WebGL : le monde est montré à plat. */
  flat?: boolean;
  /** L'appareil ne sait pas dessiner en 3D (Pio le dit) ; `flat` seul : un téléphone modeste, à qui on montre le plateau 2D sans rien dire. */
  noWebgl?: boolean;
}) {
  // Le mouvement réduit de l'appareil vaut aussi dans la scène 3D.
  const feel = useGameFeel();
  const say = useVoice();
  const rounds = useMemo(() => roundsOf(mission), [mission]);
  const [roundIdx, setRoundIdx] = useState(0);
  const round = rounds[roundIdx];
  const roundStars = useRef<number[]>([]);
  const maxBlocks = round.maxBlocks ?? mission.maxBlocks;
  const slots = mission.robot.slots ?? [];
  const [chosen, setChosen] = useState<Partial<Record<Slot, Part>>>({});
  const parts = useMemo<Part[]>(
    () => [...mission.robot.fixed, ...(Object.values(chosen).filter(Boolean) as Part[])],
    [mission, chosen],
  );
  const initialCards = useMemo(() => (round.start ? flatten(round.start) : []), [round]);
  const [cards, setCards] = useState<CardId[]>(initialCards);
  const [selected, setSelected] = useState<number | null>(null);
  const [phase, setPhase] = useState<Phase>(mission.kind === "debranche" ? "activity" : "brief");
  const [camera, setCamera] = useState<CameraMode>("dessus");
  const [playback, setPlayback] = useState<Playback | null>(null);
  const [failures, setFailures] = useState(0);
  const [feedback, setFeedback] = useState<CommonLine | null>(null);
  const [stars, setStars] = useState(0);
  const [guess, setGuess] = useState<Cell | null>(null);
  const [helped, setHelped] = useState(false);
  const [launches, setLaunches] = useState(0);
  const [live, setLive] = useState(true);

  const locked = mission.kind === "build" || mission.kind === "predict";
  const needsBuild = slots.length > 0;
  const allSlotsFilled = slots.every((s) => chosen[s.slot]);

  useEffect(() => {
    say(noWebgl ? "webgl.non" : `${mission.id}.consigne`);
  }, [mission.id, say, noWebgl]);

  // La 3D ne tourne que quand quelque chose bouge : le reste du temps, elle dort (batterie des tablettes).
  useEffect(() => {
    const wake = setTimeout(() => setLive(true), 0);
    const sleep = setTimeout(() => setLive(false), 2500);
    return () => {
      clearTimeout(wake);
      clearTimeout(sleep);
    };
  }, [playback, camera, chosen, phase, guess, cards, roundIdx]);

  // Pio propose de l'aide à voix haute après deux essais ratés.
  useEffect(() => {
    if (failures === 2 && mission.kind !== "atelier") say("aide.offre");
  }, [failures, mission.kind, say]);

  // L'établi se dit à voix haute.
  useEffect(() => {
    if (phase === "build") say("build.choisis");
  }, [phase, say]);

  // L'état du monde à montrer.
  const steps = useMemo(() => playback?.result.steps ?? [], [playback]);
  const shown = playback?.shown ?? 0;
  const world = useMemo(() => stateAt(round.world, steps, shown), [round.world, steps, shown]);

  // Le chemin prévu, en fantôme, avant de lancer.
  const ghost = useMemo(() => {
    if (playback || mission.kind === "predict" || mission.kind === "direct" || cards.length === 0) return null;
    // Réparer : on ne montre pas le résultat avant d'avoir lancé une fois. Les cartes qui lisent le monde
    // (« jusqu'à », « si ») ne se devinent pas : pas de fantôme.
    if (mission.kind === "debug" && launches === 0) return null;
    if (cards.some((id) => CARDS[id].family === "cond" || CARDS[id].family === "event")) return null;
    const preview = run(round.world, parts, parse(cards));
    return pathOf(round.world, preview);
  }, [playback, mission, round, parts, cards, launches]);

  const startRound = useCallback(
    (index: number) => {
      const next = rounds[index];
      setRoundIdx(index);
      // « Un robot, trois champs » : le même programme passe d'un monde à l'autre.
      setCards((current) => (next.start ? flatten(next.start) : mission.keepProgram ? current : []));
      setPlayback(null);
      setFeedback(null);
      setGuess(null);
      setSelected(null);
      setFailures(0);
      setHelped(false);
      setLaunches(0);
    },
    [rounds, mission.keepProgram],
  );

  // Les confettis de toute l'appli : plafonnés par le budget du jeu.
  const confetti = useConfetti();
  const finish = useCallback(
    (result: RunResult) => {
      if (result.outcome === "success") {
        const earned =
          mission.kind === "atelier"
            ? countCards(cards) >= 3
              ? 3
              : 0
            : starsForRound(mission, round, result, {
                firstTry: failures === 0,
                helped,
              });
        if (earned === 0) {
          setFeedback("oups.unfinished");
          say("oups.unfinished");
          return;
        }
        roundStars.current[roundIdx] = earned;
        if (roundIdx + 1 < rounds.length) {
          // Un autre monde : on enchaîne, pour que la notion ne tienne pas à un seul dessin.
          say("round.suite");
          confetti({ particleCount: 40, spread: 55, origin: { y: 0.6 } });
          setTimeout(() => startRound(roundIdx + 1), 1400);
          return;
        }
        const total = mission.kind === "atelier" ? earned : missionStars(roundStars.current);
        setStars(total);
        onDone(total);
        setPhase("result");
        say(`${mission.id}.bravo`);
        confetti({ particleCount: 90, spread: 70, origin: { y: 0.6 } });
      } else if (mission.kind === "direct" && result.outcome === "bump") {
        // Une pierre en mode direct : le rover rebondit, la carte part, ce n'est pas une faute.
        const kept = cards.slice(0, -1);
        const before = run(round.world, parts, parse(kept));
        setCards(kept);
        setPlayback({
          result: before,
          shown: before.steps.length,
          auto: false,
          from: before.steps.length,
        });
        setFeedback("direct.bump");
        say("direct.bump");
      } else {
        // En contrôle direct, un chemin pas encore fini n'est pas une erreur.
        if (mission.kind === "direct" && result.outcome === "unfinished") return;
        // La lance qui arrose dans le vide n'est pas la pince qui se ferme sur rien.
        const lastKind = result.steps.at(-1)?.kind;
        const line = (
          result.outcome === "miss" && lastKind === "water-miss"
            ? "oups.citerne"
            : result.outcome === "miss" && lastKind === "operate-miss"
              ? "oups.machine"
              : `oups.${result.outcome}`
        ) as CommonLine;
        setFeedback(line);
        setFailures((n) => n + 1);
        say(line);
      }
    },
    [confetti, mission, round, rounds.length, roundIdx, cards, parts, failures, helped, onDone, say, startRound],
  );

  // L'animation : un pas toutes les STEP_MS millisecondes.
  useEffect(() => {
    if (!playback || !playback.auto) return;
    const ended = playback.shown >= playback.result.steps.length;
    const timer = setTimeout(
      () => {
        if (ended) {
          setPlayback((p) => (p ? { ...p, auto: false } : p));
          if (playback.demo) {
            // Après la démonstration, le plateau se vide : c'est à l'enfant.
            setTimeout(() => {
              setPlayback(null);
              setCards(round.start ? flatten(round.start) : []);
              setHelped(true);
              say("aide.atoi");
            }, 600);
          } else if (!playback.watch) finish(playback.result);
        } else {
          setPlayback((p) => (p ? { ...p, shown: p.shown + 1 } : p));
        }
      },
      ended ? 250 : playback.result.steps[playback.shown]?.kind === "sense" ? 180 : STEP_MS,
    );
    return () => clearTimeout(timer);
  }, [playback, finish, round, say]);

  const launch = (program: CardId[], stepMode = false) => {
    setFeedback(null);
    setSelected(null);
    if (looseCards(program) > 0) {
      // Une carte posée avant toute règle ne ferait rien : on le dit au lieu de lancer.
      setFeedback("oups.loose");
      say("oups.loose");
      return;
    }
    const result = run(round.world, parts, parse(program));
    setLaunches((n) => n + 1);
    setPlayback({ result, shown: stepMode ? 1 : 0, auto: !stepMode, from: 0 });
    if (stepMode && result.steps.length <= 1) finish(result);
  };

  const stepOnce = () => {
    if (!playback || playback.auto) {
      launch(cards, true);
      return;
    }
    const next = playback.shown + 1;
    setPlayback({ ...playback, shown: next });
    if (next >= playback.result.steps.length) finish(playback.result);
  };

  const reset = () => {
    setPlayback(null);
    setFeedback(null);
    setGuess(null);
  };

  const tapCard = (id: CardId) => {
    if (playback?.auto) return;
    if (mission.kind === "direct") {
      const next = [...cards, id];
      setCards(next);
      const result = run(round.world, parts, parse(next));
      const from = playback?.result.steps.length ?? 0;
      setFeedback(null);
      setPlayback({
        result,
        shown: Math.min(from, result.steps.length),
        auto: true,
        from,
      });
      return;
    }
    setPlayback(null);
    setFeedback(null);
    if (id === "end" && selected === null && openBlocks(cards) === 0) {
      // Une carte « fin » qui ne ferme rien : on le dit, au lieu de l'ignorer en silence.
      setFeedback("oups.orphan");
      say("oups.orphan");
      return;
    }
    if (selected !== null) {
      setCards((c) => c.map((card, i) => (i === selected ? id : card)));
      setSelected(null);
      return;
    }
    if (countCards([...cards, id]) > maxBlocks && id !== "end") {
      setFeedback("oups.full");
      say("oups.full");
      return;
    }
    setCards((c) => [...c, id]);
  };

  const removeSelected = () => {
    if (selected === null) {
      setCards((c) => c.slice(0, -1));
    } else {
      setCards((c) => c.filter((_, i) => i !== selected));
      setSelected(null);
    }
    setPlayback(null);
  };

  const showMe = () => {
    say("aide.montre");
    const solution = flatten(round.solution);
    const solutionChoice: Partial<Record<Slot, Part>> = {};
    for (const s of slots) {
      const part = s.options.find((p) => mission.solutionParts.includes(p));
      if (part) solutionChoice[s.slot] = part;
    }
    setChosen(solutionChoice);
    setCards(solution);
    setTimeout(() => {
      const result = run(round.world, mission.solutionParts, round.solution);
      setFeedback(null);
      setPlayback({ result, shown: 0, auto: true, from: 0, demo: true });
    }, 50);
  };

  /** Prédire : on montre où le rover va vraiment, puis l'enfant retouche la bonne case. */
  const watchIt = () => {
    say("predict.regarde");
    const result = run(round.world, parts, parse(cards));
    setGuess(null);
    setFeedback(null);
    setPlayback({ result, shown: 0, auto: true, from: 0, watch: true });
  };

  const tapCell = (cell: Cell) => {
    if (mission.kind !== "predict" || (playback && !playback.watch)) return;
    setGuess(cell);
    const result = run(round.world, parts, parse(cards));
    const end = result.steps.at(-1)?.at;
    if (end && end.row === cell.row && end.col === cell.col) {
      setPlayback({
        result: { ...result, outcome: "success" },
        shown: 0,
        auto: true,
        from: 0,
      });
    } else {
      setFeedback("predict.faux");
      setFailures((n) => n + 1);
      say("predict.faux");
    }
  };

  // Quelle carte s'allume pendant l'animation : la carte de premier rang du pas.
  const lastStep = shown > 0 ? steps[shown - 1] : null;
  const level = depths(cards);
  const topPositions = level.map((d, i) => (d === 0 && cards[i] !== "end" ? i : -1)).filter((i) => i >= 0);
  const glowingCard = lastStep && playback ? (topPositions[lastStep.index] ?? -1) : -1;

  // Le mode règles : une ligne par règle (une carte « quand » ouvre une ligne).
  const rulesMission = mission.palette.some(isRuleCard) || (round.start ?? []).some((b) => b.kind === "when");
  const rulesView = cards.some(isRuleCard);
  const ruleRows: number[][] = [];
  cards.forEach((id, i) => {
    if (i === 0 || isRuleCard(id)) ruleRows.push([i]);
    else ruleRows[ruleRows.length - 1].push(i);
  });
  const renderCard = (i: number) => (
    <CardTile
      id={cards[i]}
      small
      glowing={glowingCard === i}
      selected={selected === i}
      onClick={locked || mission.kind === "direct" ? undefined : () => setSelected(selected === i ? null : i)}
    />
  );

  const emptySlots = slots.filter((s) => !chosen[s.slot]).map((s) => s.slot);
  const inWorkbench = phase === "build";

  // ── Les rendus ──

  if (phase === "activity") {
    return (
      <div className="min-h-dvh bg-[linear-gradient(180deg,#bfe6fb_0%,#f9efd2_45%,#f6dfa4_100%)] p-4">
        <TopBar mission={mission} onExit={onExit} onSay={() => say(`${mission.id}.consigne`)} />
        <div className="mx-auto mt-4 max-w-xl rounded-3xl border-2 border-amber-200 bg-[#fff8e6] p-5 shadow-lg">
          <img src={BITOU_SRC} alt="Bitou" className="mx-auto h-32 w-auto" />
          <p className="mt-3 text-center font-display text-lg font-extrabold text-amber-950">{mission.consigne}</p>
          <ol className="mt-4 space-y-3">
            {(mission.activity ?? []).map((line, i) => (
              <li key={i} className="flex gap-3 rounded-2xl border-2 border-amber-200 bg-white/70 p-3">
                <span className="flex size-8 shrink-0 items-center justify-center rounded-full bg-savanna-sky-deep font-display font-extrabold text-white">
                  {i + 1}
                </span>
                <span className="flex-1 text-amber-950">{line}</span>
                <button
                  type="button"
                  onClick={() => say(`${mission.id}.etape.${i + 1}`)}
                  className="flex size-11 shrink-0 items-center justify-center rounded-full bg-amber-100 text-amber-900"
                  aria-label={`Écouter l'étape ${i + 1}`}
                >
                  <Volume2 className="size-5" />
                </button>
              </li>
            ))}
          </ol>
          <ChunkyButton
            tone="green"
            className="mt-5 w-full"
            onClick={() => {
              setStars(3);
              onDone(3);
              setPhase("result");
              say(`${mission.id}.bravo`);
            }}
          >
            <Check className="size-6" /> On l&apos;a fait !
          </ChunkyButton>
        </div>
      </div>
    );
  }

  return (
    <CodeMode.Provider value={!!mission.text}>
    <div className="flex h-dvh flex-col bg-[linear-gradient(180deg,#5db9f2_0%,#9ddcfb_55%,#f7e2a6_100%)]">
      <TopBar
        mission={mission}
        onExit={onExit}
        onSay={() => say(`${mission.id}.consigne`)}
        round={rounds.length > 1 ? `${roundIdx + 1}/${rounds.length}` : undefined}
      />

      <div className="relative min-h-[220px] flex-1">
        {/* Le décor du camp derrière la scène : le ciel, le soleil, les
            collines et les acacias de toute l'appli (`StageBackdrop`). Le sol
            de la scène 3D s'efface dedans : le terrain est posé dans la
            savane de Pio, pas sur un fond uni. La nuit garde son ciel sombre. */}
        {(inWorkbench || !(mission.night || round.world.night)) && (
          <div aria-hidden className="pointer-events-none absolute inset-0">
            <StageBackdrop className="h-full" horizon={34} />
          </div>
        )}
        {(() => {
          const Scene = flat ? Scene2D : RoboticsScene;
          return (
            <Scene
              rows={round.world.rows}
              theme={mission.theme}
              night={mission.night || round.world.night}
              model={mission.robot.model}
              parts={parts}
              state={world}
              stepKey={shown}
              camera={camera}
              workbench={inWorkbench}
              emptySlots={emptySlots}
              ghost={ghost}
              onCellTap={mission.kind === "predict" && phase === "play" ? tapCell : undefined}
              chosenCell={guess}
              live={live || inWorkbench || Boolean(playback?.auto)}
              still={feel.reducedMotion}
            />
          );
        })()}

        {!inWorkbench && phase !== "brief" && (
          <div className="absolute right-2 top-2 flex flex-col gap-2">
            {(
              [
                ["dessus", Camera, "Vue du dessus"],
                ["derriere", Footprints, "Derrière le robot"],
                ["yeux", Eye, "Avec ses yeux"],
              ] as const
            ).map(([mode, Icon, label]) => (
              <button
                key={mode}
                type="button"
                onClick={() => setCamera(mode)}
                aria-label={label}
                className={`rounded-xl p-2.5 shadow ${camera === mode ? "bg-savanna-sun text-amber-950" : "bg-[#fff8e6] text-amber-950"}`}
              >
                <Icon className="size-6" />
              </button>
            ))}
          </div>
        )}

        {/* La batterie (CE2) : ce qu'il reste, case par case */}
        {!inWorkbench && phase === "play" && round.world.energy !== undefined && (
          <div
            className="absolute bottom-2 left-2 flex items-center gap-1 rounded-xl bg-[#fff8e6]/90 px-2 py-1 shadow"
            aria-label={`Batterie : ${world.last?.energy ?? round.world.energy} sur ${round.world.energy}`}
          >
            <PartIcon part="batterie" className="size-6" />
            {Array.from({ length: round.world.energy }, (_, i) => (
              <span
                key={i}
                className={`h-4 w-2.5 rounded-sm ${i < (world.last?.energy ?? round.world.energy!) ? "bg-[#5fd38a]" : "bg-[#d9dde3]"}`}
              />
            ))}
          </div>
        )}

        {/* CM1 : le feu tricolore (le temps qui reste), la vitesse passée, le compteur */}
        {!inWorkbench && phase === "play" && (round.world.timeLimit !== undefined || round.world.gears || world.last?.counter !== undefined) && (
          <div className="absolute bottom-2 left-2 flex items-center gap-2 rounded-xl bg-[#fff8e6]/90 px-2 py-1 text-sm font-extrabold text-amber-950 shadow">
            {round.world.timeLimit !== undefined && (
              <span className="flex items-center gap-1" aria-label={`Temps : ${world.last?.time ?? 0} sur ${round.world.timeLimit}`}>
                <span className={`size-3 rounded-full ${(world.last?.time ?? 0) > round.world.timeLimit ? "bg-[#e74c3c]" : "bg-[#4caf50]"}`} />
                {Array.from({ length: round.world.timeLimit }, (_, i) => (
                  <span key={i} className={`h-4 w-2 rounded-sm ${i < (world.last?.time ?? 0) ? "bg-[#f6c452]" : "bg-[#d9dde3]"}`} />
                ))}
              </span>
            )}
            {round.world.gears && (
              <span className="flex items-center gap-1">
                <PartIcon part={world.last?.fast ?? parts.includes("engrenage-rapide") ? "engrenage-rapide" : "engrenage-fort"} className="size-6" />
                {world.last?.fast ?? parts.includes("engrenage-rapide") ? "rapide" : "lente"}
              </span>
            )}
            {world.last?.counter !== undefined && (
              <span className="flex items-center gap-1" aria-label={`Compteur : ${world.last.counter}`}>
                <CardGlyph id="count" className="size-6" />
                {world.last.counter}
              </span>
            )}
          </div>
        )}

        {feedback && phase === "play" && (
          <div className="absolute inset-x-2 top-2 mr-14 flex items-start gap-2 rounded-2xl border-2 border-amber-200 bg-[#fff8e6] p-3 shadow-lg">
            <Pio state="encourage" size={52} />
            <p className="flex-1 text-sm font-semibold text-amber-950">{COMMON_LINES[feedback]}</p>
          </div>
        )}

        {phase === "brief" && (
          <div className="absolute inset-x-3 bottom-3 rounded-3xl border-2 border-amber-200 bg-[#fff8e6] p-4 shadow-xl">
            <div className="flex gap-3">
              <Pio state="hello" size={84} />
              <p className="font-display text-base font-extrabold leading-snug text-amber-950">{mission.consigne}</p>
            </div>
            <ChunkyButton className="mt-3 w-full" onClick={() => setPhase(needsBuild ? "build" : "play")}>
              {needsBuild ? <Wrench className="size-6" /> : <Play className="size-6" />} C&apos;est parti !
            </ChunkyButton>
          </div>
        )}

        {phase === "result" && (
          <ResultPanel
            mission={mission}
            stars={stars}
            onExit={onExit}
            onNext={onNext}
            onSay={() => say("en-vrai")}
            onReplay={() => {
              roundStars.current = [];
              startRound(0);
              setPhase("play");
            }}
          />
        )}
      </div>

      {phase === "build" && (
        <div className="space-y-3 bg-[linear-gradient(180deg,#bfe6fb_0%,#f9efd2_45%,#f6dfa4_100%)] p-3">
          <p className="text-center font-display font-extrabold text-amber-950">{COMMON_LINES["build.choisis"]}</p>
          {slots.map((s) => (
            <div key={s.slot} className="flex items-center gap-2">
              <button
                type="button"
                onClick={() => say(`slot.${s.slot}`)}
                className="flex min-h-11 w-24 shrink-0 items-center gap-1 text-left font-display text-sm font-extrabold text-amber-950"
              >
                <Volume2 className="size-4 shrink-0" /> {slotLabel(s.slot)}
              </button>
              <div className="flex flex-wrap gap-2">
                {s.options.map((part) => (
                  <button
                    key={part}
                    type="button"
                    onClick={() => setChosen((c) => ({ ...c, [s.slot]: part }))}
                    className={`flex w-24 flex-col items-center rounded-2xl border-2 border-b-4 border-amber-200 bg-[#fff8e6] p-2 shadow transition active:translate-y-0.5 ${
                      chosen[s.slot] === part ? "border-[#2e7d32] ring-4 ring-[#4caf50]" : "border-[#c9ced6]"
                    }`}
                  >
                    <PartIcon part={part} className="size-12" />
                    <span className="mt-1 text-center text-xs font-bold text-amber-950">{PART_LABEL[part]}</span>
                  </button>
                ))}
              </div>
            </div>
          ))}
          <ChunkyButton tone="green" className="w-full" disabled={!allSlotsFilled} onClick={() => setPhase("play")}>
            <Check className="size-6" /> Le robot est prêt
          </ChunkyButton>
        </div>
      )}

      {phase === "play" && (
        <div className="space-y-2 bg-[linear-gradient(180deg,#bfe6fb_0%,#f9efd2_45%,#f6dfa4_100%)] p-2 pb-[max(0.5rem,env(safe-area-inset-bottom))]">
          {/* Le programme */}
          <div
            className={`flex min-h-[80px] gap-1.5 rounded-2xl border-2 border-amber-200 bg-[#fff7e0] p-2 shadow-inner ${
              rulesView ? "flex-col" : "items-center overflow-x-auto"
            }`}
          >
            {cards.length === 0 && (
              <span className="px-2 text-sm font-semibold text-amber-800/70">
                {mission.kind === "direct"
                  ? "Touche une flèche !"
                  : rulesMission
                    ? "Touche une carte « quand » pour commencer une règle."
                    : "Touche les cartes pour écrire le programme."}
              </span>
            )}
            {rulesView
              ? // Les règles, une par ligne : la carte « quand », une flèche, puis ce qu'elle fait.
                ruleRows.map((row, r) => (
                  <div key={r} className="flex flex-wrap items-center gap-1.5">
                    {row.map((i, k) => (
                      <div key={i} className="flex items-center gap-1.5">
                        {k === 1 && isRuleCard(cards[row[0]]) && <span className="font-display text-lg font-extrabold text-amber-700">→</span>}
                        {renderCard(i)}
                      </div>
                    ))}
                  </div>
                ))
              : cards.map((_, i) => (
                  <div key={i} className="flex items-center" style={{ marginLeft: level[i] * 10 }}>
                    {renderCard(i)}
                  </div>
                ))}
            {!locked && mission.kind !== "direct" && (
              <span className={`shrink-0 pl-2 font-display text-sm font-extrabold text-amber-800/70 ${rulesView ? "self-end" : "ml-auto"}`}>
                {countCards(cards)}/{maxBlocks}
              </span>
            )}
          </div>

          {/* La boîte de cartes */}
          {!locked && (
            <div className="flex flex-wrap justify-center gap-2 pb-1">
              {mission.palette.map((id) => (
                <CardTile key={id} id={id} onClick={() => tapCard(id)} />
              ))}
            </div>
          )}

          {mission.kind === "predict" && (!playback || playback.watch) && (
            <button
              type="button"
              onClick={() => say("predict.question")}
              className="flex w-full items-center justify-center gap-2 text-center font-display font-extrabold text-amber-950"
            >
              <Volume2 className="size-5 shrink-0" /> Touche la case où le rover s&apos;arrêtera.
            </button>
          )}

          {/* Les commandes */}
          <div className="flex gap-2">
            {mission.kind !== "direct" && mission.kind !== "predict" && (
              <>
                <ChunkyButton
                  tone="green"
                  className="flex-1"
                  onClick={() => launch(cards)}
                  disabled={cards.length === 0 || playback?.auto}
                  label="Lancer"
                >
                  <Play className="size-6" /> Lancer
                </ChunkyButton>
                <ChunkyButton tone="sky" onClick={stepOnce} disabled={cards.length === 0} label="Pas à pas">
                  <Footprints className="size-6" />
                </ChunkyButton>
              </>
            )}
            {!locked && mission.kind !== "direct" && (
              <ChunkyButton
                tone="white"
                onClick={removeSelected}
                disabled={cards.length === 0}
                label="Enlever une carte"
              >
                <Trash2 className="size-6" />
              </ChunkyButton>
            )}
            <ChunkyButton
              tone="white"
              onClick={() => {
                reset();
                if (mission.kind === "direct") setCards([]);
              }}
              label="Recommencer"
            >
              <RotateCcw className="size-6" />
            </ChunkyButton>
            {needsBuild && (
              <ChunkyButton tone="white" onClick={() => setPhase("build")} label="L'établi">
                <Wrench className="size-6" />
              </ChunkyButton>
            )}
            {failures >= 2 && mission.kind !== "atelier" && mission.kind !== "predict" && mission.kind !== "direct" && (
              <ChunkyButton tone="green" onClick={showMe} label="Bitou te montre">
                <Lightbulb className="size-6" />
              </ChunkyButton>
            )}
            {mission.kind === "predict" && failures >= 1 && (
              <ChunkyButton tone="green" onClick={watchIt} label="Regarde où il va">
                <Eye className="size-6" /> Regarde
              </ChunkyButton>
            )}
          </div>
        </div>
      )}
    </div>
    </CodeMode.Provider>
  );
}

function TopBar({
  mission,
  onExit,
  onSay,
  round,
}: {
  mission: Mission;
  onExit: () => void;
  onSay: () => void;
  round?: string;
}) {
  return (
    <header className="flex items-center gap-2 border-b-2 border-amber-200 bg-[#fff8e6] px-3 py-2 text-amber-950">
      <button
        type="button"
        onClick={onExit}
        className="rounded-full bg-amber-100 p-2.5 text-amber-900"
        aria-label="Retour à l'atelier"
      >
        <ArrowLeft className="size-6" />
      </button>
      <div className="min-w-0 flex-1">
        <p className="truncate text-xs font-bold uppercase tracking-wide text-amber-700">
          {CHANTIERS[mission.chantier].title} · {mission.defi ? "Défi" : `Mission ${mission.number}`}
          {round ? ` · ${ROUND_WORD[mission.theme]} ${round}` : ""}
        </p>
        <h1 className="truncate font-display text-lg font-extrabold">{mission.title}</h1>
      </div>
      <button
        type="button"
        onClick={onSay}
        className="rounded-full bg-amber-100 p-2.5 text-amber-900"
        aria-label="Réécouter la consigne"
      >
        <Volume2 className="size-6" />
      </button>
    </header>
  );
}

function ResultPanel({
  mission,
  stars,
  onExit,
  onNext,
  onReplay,
  onSay,
}: {
  mission: Mission;
  stars: number;
  onExit: () => void;
  onNext: (() => void) | null;
  onReplay: () => void;
  onSay: () => void;
}) {
  const first = roundsOf(mission)[0];
  const bee = mission.beebot ? beebotKeys(first.solution, first.world.heading ?? "up") : null;
  return (
    <div className="absolute inset-0 overflow-y-auto bg-black/35 p-3">
      <div className="mx-auto max-w-lg rounded-3xl border-2 border-amber-200 bg-[#fff8e6] p-4 shadow-2xl">
        <div className="flex items-center gap-3">
          <div className="flex shrink-0 items-end">
            <Pio state="cheer" size={88} />
            <img src="/images/code/bitou-danse.webp" alt="Bitou danse" className="-ml-3 h-20 w-auto" />
          </div>
          <div>
            <Stars count={stars} size="size-9" />
            <p className="mt-1 font-display text-lg font-extrabold leading-snug text-amber-950">{mission.bravo}</p>
          </div>
        </div>
        <div className="mt-4 rounded-2xl border-2 border-amber-200 bg-[#fff7e0] p-3">
          <p className="flex items-center gap-2 font-display font-extrabold text-amber-800">
            Refais-le en vrai
            <button
              type="button"
              onClick={onSay}
              className="flex size-11 items-center justify-center rounded-full bg-amber-100"
              aria-label="Écouter"
            >
              <Volume2 className="size-5" />
            </button>
          </p>
          <p className="mt-1 text-sm text-amber-950">
            <span className="font-bold">Avec un robot : </span>
            {mission.enVrai.robot}
          </p>
          {bee && (
            <p className="mt-2 rounded-xl bg-white/80 p-2 text-sm text-amber-950">
              <span className="font-bold">Touches du Bee-Bot ou Blue-Bot (posé face {FACING[bee.startFacing]}) : </span>
              <span className="font-display text-lg font-extrabold tracking-wider">{bee.keys.join(" ")}</span>
            </p>
          )}
          <p className="mt-1 text-sm text-amber-950">
            <span className="font-bold">Sans robot : </span>
            {mission.enVrai.sansRobot}
          </p>
        </div>
        <div className="mt-4 flex gap-2">
          <ChunkyButton tone="white" onClick={onReplay} label="Rejouer">
            <RotateCcw className="size-6" />
          </ChunkyButton>
          <ChunkyButton tone="white" onClick={onExit} className="flex-1">
            L&apos;atelier
          </ChunkyButton>
          {onNext && (
            <ChunkyButton onClick={onNext} className="flex-1">
              Suivante <Play className="size-5" />
            </ChunkyButton>
          )}
        </div>
      </div>
    </div>
  );
}

// ── Le module entier ────────────────────────────────────────────────────────

export function RoboticsModule({
  unlockAll = false,
  level = 1,
  onBack,
  owner,
  remoteStars,
  onRecord,
}: {
  unlockAll?: boolean;
  level?: number;
  onBack?: () => void;
  /** L'élève dont on garde la progression sur l'appareil (sans lui, une clé « invité »). */
  owner?: string;
  /** Les étoiles déjà gardées sur le serveur. */
  remoteStars?: Record<string, number> | null;
  /** Appelé à chaque mission réussie, pour la garder sur le serveur. */
  onRecord?: (missionId: string, stars: number) => void;
}) {
  // Le module est rendu côté client seulement (`ssr: false`) : l'appareil se lit dès le premier rendu.
  const [local, setLocal] = useState<RoboticsProgress>(() => loadProgress(owner));
  const progress = useMemo(() => mergeProgress(local, remoteStars), [local, remoteStars]);
  const [current, setCurrent] = useState<Mission | null>(null);
  const [webgl] = useState(() => webglAvailable());
  // Un téléphone modeste (peu de mémoire, peu de cœurs, économie de données)
  // joue sur le plateau 2D, dans la même DA : la 3D y chaufferait et viderait
  // la batterie (`hooks/use-device-tier.ts`).
  const tier = useDeviceTier();
  const say = useVoice();
  const [garage, setGarage] = useState<GarageState>(() => loadGarage(owner));
  const [inGarage, setInGarage] = useState(false);
  // La date est lue une fois à l'ouverture : la panne ne change pas sous les doigts à minuit.
  const [today] = useState(() => dayKey(new Date()));
  const panne = useMemo(() => panneDuJour(progress.stars, today), [progress, today]);
  const robots = useMemo(() => garageRobots(progress.stars), [progress]);
  const stickers = useMemo(() => earnedStickers(progress.stars, garage.repaired), [progress, garage.repaired]);

  const updateGarage = useCallback(
    (next: GarageState) => {
      setGarage(next);
      saveGarage(next, owner);
    },
    [owner],
  );

  const record = useCallback(
    (id: string, stars: number) => {
      setLocal((p) => {
        const next = withStars(p, id, stars);
        saveProgress(next, owner);
        return next;
      });
      onRecord?.(id, stars);
    },
    [owner, onRecord],
  );

  if (current) {
    const path = PREVIEWS.some((m) => m.id === current.id) ? PREVIEWS : pathOfChantier(current.chantier);
    const index = path.findIndex((m) => m.id === current.id);
    const nextMission = index >= 0 && index + 1 < path.length ? path[index + 1] : null;
    return (
      <MissionScreen
        key={current.id}
        mission={current}
        flat={webgl === false || tier === "lite"}
        noWebgl={webgl === false}
        onDone={(stars) => (current.id === PANNE_ID ? updateGarage(withRepair(garage, today)) : record(current.id, stars))}
        onExit={() => setCurrent(null)}
        onNext={nextMission ? () => setCurrent(nextMission) : null}
      />
    );
  }

  if (inGarage) {
    return (
      <GarageScreen
        robots={robots}
        stickers={stickers}
        state={garage}
        flat={webgl === false || tier === "lite"}
        onChange={updateGarage}
        onBack={() => setInGarage(false)}
        say={say}
      />
    );
  }

  return (
    <Workshop
      progress={progress}
      unlockAll={unlockAll}
      level={level}
      onOpen={setCurrent}
      onBack={onBack}
      garageCount={robots.length}
      panne={panne}
      repairedToday={garage.lastRepair === today}
      onGarage={() => setInGarage(true)}
    />
  );
}
