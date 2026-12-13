"use client";

/**
 * UN DÉFI : LA GRILLE, LES CARTES, ET PIO QUI PARLE.
 *
 * DEUX FAÇONS DE JOUER (`Challenge.mode`) :
 * - `direct` : chaque flèche touchée fait avancer Bitou tout de suite. C'est la
 *   toute première rencontre avec le robot (leçons 1 et 2).
 * - `program` : l'enfant pose ses cartes, PUIS lance. Bitou les exécute une à
 *   une, la carte en cours s'allume. C'est l'idée centrale du niveau 1.
 *
 * LE VERDICT VIENT DU MOTEUR (`lib/coding/engine.ts`), jamais de l'écran :
 * l'écran ne fait qu'animer les pas que le moteur a calculés.
 *
 * TOUT CE QUE PIO DIT EST DIT À VOIX HAUTE (`useSpoken`) : l'énoncé à
 * l'arrivée, puis chaque retour. Aucune phrase ne dit « faux » : Bitou se
 * cogne, et on change une flèche.
 *
 * L'AIDE MONTE D'UN CRAN à chaque demande : Pio montre la pile, puis pose la
 * première carte, puis joue toute la solution avant de rendre la main.
 */

import { motion } from "framer-motion";
import { ArrowRight, Check, Delete, Play, StepForward } from "lucide-react";
import { ActionButton3D, Reward, Tile3D } from "@/components/student/game-kit";
import { useCallback, useEffect, useMemo, useRef, useState } from "react";
import {
  BOLT_SRC,
  PILE_SRC,
  COUNTRY_OBSTACLE,
  type BitouPose,
  type BitouStage,
  type SfxName,
} from "@/lib/coding/assets";
import { bravoKey, type PioConsigneKey } from "@/lib/coding/consignes";
import type { GridChallenge } from "@/lib/coding/curriculum";
import { enter, insertAt, insertBlock, isValidCursor, listAt, removeAt, ROOT, setRepeatTimes, type Cursor } from "@/lib/coding/editor";
import { isContainerTool, toBlock, toolLabel, toolOf, type Tool } from "@/lib/coding/tools";
import {
  boltsOf,
  colorAt,
  goalOf,
  runProgram,
  startOf,
  stonesOf,
  countBlocks,
  type Block,
  type Cell,
  type Dir,
  type MatColor,
  type RunResult,
} from "@/lib/coding/engine";
import type { CodeLine } from "@/lib/coding/station";
import { cycleCell, workshopLevel } from "@/lib/coding/workshop";
import { buzz, playNote, playSfx, useSpoken } from "./audio";
import { Bitou } from "./parts";
import { needsTree, ObstacleContext, ProgramTree, ToolGlyph, ToolKey, toolTone } from "./program-editor";
import { CodeDock, CodeStage, useBoardFit } from "./stage";

export interface ChallengeRun {
  /** Les cartes du programme gagnant, et le plus court possible (du CP au CM2). */
  blocks?: number;
  par?: number;
  /** Le nombre de lancers (ou de chocs, en contrôle direct). */
  attempts: number;
  /** Le nombre d'aides demandées. */
  hints: number;
  /** Le programme gagnant, que le serveur rejoue (`convex/coding/rules.ts`). */
  program?: readonly Block[];
  /** Les lignes écrites gagnantes (« Des blocs au texte »), rejouées de même. */
  lines?: readonly CodeLine[];
  /** La preuve d'un jeu de logique (le programme de la grue, les coups des tours), rejouée de même. */
  proof?: unknown;
}

/**
 * LES TAILLES DU SOCLE. `Tile3D` pose sa hauteur sur sa FACE (`gk-face-light`),
 * pas sur sa racine : c'est elle qu'on règle. Sur un écran court (700 px de
 * haut ou moins : 360 × 640, 375 × 667), tout se resserre, pour que la grille
 * entière reste au-dessus du socle sans faire défiler (le budget du premier
 * écran, comme dans la séance).
 */
const KEY_FACE =
  "[&_.gk-face-light]:!px-0 [@media(max-height:700px)]:[&_.gk-face-light]:!min-h-[44px] [@media(max-height:700px)]:[&_.gk-face-light]:!py-1";
const CARD_FACE =
  "[&_.gk-face-light]:!min-h-[42px] [&_.gk-face-light]:!px-0 [&_.gk-face-light]:!py-1 [@media(max-height:700px)]:[&_.gk-face-light]:!min-h-[34px]";
const SLOT_HEIGHT = "h-[47px] [@media(max-height:700px)]:h-[39px]";
const ACTION_SHORT = "[@media(max-height:700px)]:!min-h-[50px]";

const cellKey = (cell: Cell) => `${cell.row},${cell.col}`;

/** Les tapis de couleur que Bitou sait lire (niveau 4). */
const MAT_BG: Record<MatColor | "none", string> = {
  none: "bg-[#fde9a8]",
  r: "bg-rose-400",
  g: "bg-emerald-400",
  y: "bg-yellow-300",
};
const MAT_WORDS: Record<MatColor, string> = { r: "tapis rouge", g: "tapis vert", y: "tapis jaune" };

/** L'atelier musique : la note de chaque direction (do, mi, sol, la). */
const NOTE_OF: Record<Dir, SfxName> = { up: "note-y", right: "note-b", down: "note-r", left: "note-g" };

/** Ce qu'il y a sur une case de l'atelier, dit au lecteur d'écran. */
const cellWord = (mark: string | undefined) =>
  mark === "o" ? "un boulon" : mark === "S" ? "une pierre" : mark === "P" ? "la pile" : "vide";

const HEADING_WORDS: Record<Dir, string> = { up: "en haut", down: "en bas", left: "à gauche", right: "à droite" };

/** En contrôle direct, Bitou peut se promener : on ne compte pas ses pas. */
const DIRECT_MOVES_MAX = 60;

type Phase = "edit" | "running" | "stepping" | "won";

interface View {
  pos: Cell;
  heading: Dir;
  picked: readonly string[];
}

export function ChallengePlayer({
  challenge,
  stage,
  index,
  total,
  onDone,
  onExit,
  stepMs = 480,
  country = 1,
  title = "Code avec Pio",
  label = "Leçon",
  showcase = false,
}: {
  /** Le nom de la leçon, sur la planche de l'en-tête. */
  title?: string;
  /** « Leçon 3 » ou « Le Gardien », devant le numéro du défi. */
  label?: string;
  challenge: GridChallenge;
  stage: BitouStage;
  index: number;
  total: number;
  onDone: (run: ChallengeRun) => void;
  onExit: () => void;
  stepMs?: number;
  /** Le pays (1 à 6) : il choisit l'objet qui ferme une case. */
  country?: number;
  /**
   * « JE MONTRE » : Pio joue lui-même la solution de cette grille pendant que
   * l'enfant regarde, puis lui rend la main sur la vraie grille de la leçon.
   * Rien ne se note : l'enfant touche « À toi ! » pour continuer.
   */
  showcase?: boolean;
}) {
  const { mode } = challenge;
  const obstacle = COUNTRY_OBSTACLE[country] ?? COUNTRY_OBSTACLE[1];
  const workshop = challenge.workshop === true;
  // L'atelier : l'enfant remplit la grille lui-même (`lib/coding/workshop.ts`).
  const [rows, setRows] = useState(challenge.level.rows);
  const baseLevel = useMemo(
    () => (workshop ? workshopLevel(challenge.level, rows) : challenge.level),
    [challenge.level, rows, workshop],
  );
  // LES FORÊTS (niveau 4, généraliser) : le même programme doit réussir sur la
  // grille du défi ET sur chacune de ses variantes. Elles se jouent l'une après
  // l'autre ; la grille montrée est celle qui joue.
  const forests = useMemo(
    () => [baseLevel, ...(challenge.variants ?? []).map((variant) => ({ ...baseLevel, rows: variant }))],
    [baseLevel, challenge.variants],
  );
  const [forest, setForest] = useState(0);
  const level = forests[forest] ?? baseLevel;
  // Dans l'atelier, une danse au moins a eu lieu : le bouton bleu « J'ai fini » apparaît.
  const [danced, setDanced] = useState(false);
  const start = useMemo(() => startOf(level), [level]);
  const goal = useMemo(() => goalOf(level), [level]);
  const stones = useMemo(() => new Set(stonesOf(level).map(cellKey)), [level]);
  const bolts = useMemo(() => boltsOf(level).map(cellKey), [level]);
  const maxCards = mode === "direct" ? DIRECT_MOVES_MAX : level.maxBlocks;

  const [program, setProgram] = useState<readonly Block[]>(showcase ? challenge.solution : (challenge.prefill ?? []));
  const startHeading: Dir = level.heading ?? "right";
  const [view, setView] = useState<View>({ pos: start, heading: startHeading, picked: [] });
  // Où ira la prochaine carte (dans une boucle, une branche) : la racine au départ.
  const [cursor, setCursor] = useState<Cursor>(ROOT);
  const tree = useMemo(() => needsTree(challenge.tools, challenge.prefill), [challenge.tools, challenge.prefill]);
  // Bitou a un avant dès que le défi propose « avance » ou « tourne » : on montre où il regarde.
  const facing = challenge.tools.some((tool) => tool === "forward" || tool === "turnLeft" || tool === "turnRight" || tool === "jump");
  const run = useCallback(
    (cards: readonly Block[]) => runProgram(level, cards, { functions: challenge.functions }),
    [challenge.functions, level],
  );
  const [phase, setPhase] = useState<Phase>(showcase ? "running" : "edit");
  const [active, setActive] = useState<number | null>(null);
  const [line, setLine] = useState<{ key: PioConsigneKey; nonce: number }>({
    // « Regarde, je te montre le chemin. Ensuite, c'est à toi. »
    key: showcase ? "aide.3" : challenge.consigne,
    nonce: 0,
  });
  const [pose, setPose] = useState<BitouPose>("idle");
  const [bumping, setBumping] = useState(false);
  const [hints, setHints] = useState(0);
  const [hintTool, setHintTool] = useState<Tool | null>(null);
  // Une carte enlevée au milieu laisse un trou : la prochaine carte posée le
  // comble. C'est ce qui permet de CHANGER une carte fausse sans tout refaire.
  const [gap, setGap] = useState<number | null>(null);
  // Chaque réussite fait jaillir l'éclat du jeu (anneau, étoiles, pièces,
  // confettis), le même que pour une bonne réponse dans les exercices.
  const [celebration, setCelebration] = useState<number | null>(null);

  const attempts = useRef(0);
  const stepper = useRef<{ result: RunResult; next: number } | null>(null);
  const timers = useRef<ReturnType<typeof setTimeout>[]>([]);

  // La grille tient au-dessus du socle (`useBoardFit`, `stage.tsx`).
  const board = useRef<HTMLDivElement>(null);
  const fit = useBoardFit(board, level.id);

  const spoken = useSpoken(line.key, line.nonce, phase === "won" ? "bouton.vert" : null);
  const [celebrateDance, setCelebrateDance] = useState(false);

  const later = useCallback((fn: () => void, ms: number) => {
    timers.current.push(setTimeout(fn, ms));
  }, []);

  useEffect(
    () => () => {
      timers.current.forEach(clearTimeout);
    },
    [],
  );

  const speak = useCallback((key: PioConsigneKey) => {
    setLine((current) => ({ key, nonce: current.nonce + 1 }));
  }, []);

  const resetView = useCallback(() => {
    setForest(0);
    setView({ pos: startOf(forests[0]), heading: forests[0].heading ?? "right", picked: [] });
    setActive(null);
    setBumping(false);
    stepper.current = null;
  }, [forests]);

  const win = useCallback(() => {
    setPhase("won");
    setCelebration((count) => (count ?? 0) + 1);
    setActive(null);
    setPose("joie");
    playSfx("reussite");
    buzz([12, 40, 12]);
    speak(bravoKey(index));
  }, [index, speak]);

  /** Montre un pas du moteur : où est Bitou, ce qu'il a ramassé, le bruit. */
  const showStep = useCallback(
    (result: RunResult, rank: number) => {
      const step = result.steps[rank];
      const picked = result.steps
        .slice(0, rank + 1)
        .filter((done) => done.kind === "pick")
        .map((done) => cellKey(done.pos));
      setActive(step.index);
      setView({ pos: step.pos, heading: step.heading, picked });
      if (step.kind === "bump") {
        setBumping(true);
        setPose("curieux");
        buzz(40);
      } else {
        if (challenge.music && (step.kind === "move" || step.kind === "jump")) {
          // L'atelier musique : chaque direction a sa note.
          playNote(NOTE_OF[step.heading]);
        } else {
          playSfx(step.kind === "pick" ? "ramasse" : step.kind === "turn" ? "carte" : "pas");
        }
      }
    },
    [challenge.music],
  );

  /** La fin d'un programme : gagné, ou on rend la main avec le bon mot. */
  const finish = useCallback(
    (result: RunResult, demo: boolean, rank = 0) => {
      stepper.current = null;
      if (workshop && result.outcome !== "bump" && result.outcome !== "limit") {
        // L'atelier ne note pas : chaque programme est une danse. Tous les
        // objets pris (ou la pile atteinte) : la fête du jeu en plus.
        setDanced(true);
        setPose("danse");
        if (result.outcome === "success") {
          setCelebration((count) => (count ?? 0) + 1);
          setCelebrateDance(true);
          playSfx("reussite");
          buzz([12, 40, 12]);
        }
        speak("atelier.fini");
        later(() => {
          resetView();
          setPose("idle");
          setCelebrateDance(false);
          setPhase("edit");
        }, 1800);
        return;
      }
      if (result.outcome === "success" && !demo) {
        win();
        return;
      }
      if (showcase) {
        // Pio a montré : Bitou reste sur la pile, et l'enfant prend la main.
        setPhase("won");
        setActive(null);
        setPose("joie");
        playSfx("reussite");
        // « Bravo ! Bitou a sa pile. », puis Pio dit le bouton vert.
        speak("retour.bravo.1");
        return;
      }
      if (!demo) {
        speak(
          rank > 0
            ? // Réussi dans la première forêt, pas dans celle-ci : le programme n'est pas général.
              "retour.variante"
            : result.outcome === "limit"
              ? "retour.boucle"
              : result.outcome === "bump"
              ? "retour.choc"
              : result.bolts < result.boltsTotal
                ? "retour.boulons"
                : "retour.court",
        );
      }
      later(() => {
        resetView();
        setPose("idle");
        setPhase("edit");
        if (demo) setProgram(challenge.prefill ?? []);
      }, demo ? stepMs * 2 : Math.max(900, stepMs * 2));
    },
    [challenge.prefill, later, resetView, showcase, speak, stepMs, win, workshop],
  );

  const launch = useCallback(
    (cards: readonly Block[], demo = false) => {
      if (cards.length === 0) {
        speak(challenge.consigne);
        return;
      }
      // Le verdict de chaque forêt est calculé d'avance ; l'écran les joue l'une après l'autre.
      const results = forests.map((place) => runProgram(place, cards, { functions: challenge.functions }));
      if (!demo) {
        attempts.current++;
        speak("retour.lance");
      }
      setPhase("running");
      setPose("idle");
      setHintTool(null);
      setGap(null);
      resetView();
      playSfx("lancer");
      const play = (rank: number, delay: number) => {
        const result = results[rank];
        later(() => {
          setForest(rank);
          setView({ pos: startOf(forests[rank]), heading: forests[rank].heading ?? "right", picked: [] });
          setActive(null);
          setBumping(false);
        }, delay);
        result.steps.forEach((_, step) => {
          later(() => showStep(result, step), delay + stepMs * (step + 1));
        });
        const end = delay + stepMs * (result.steps.length + 1);
        if (result.outcome === "success" && rank + 1 < results.length) {
          // Cette forêt est réussie : on passe à la suivante, avec le même programme.
          later(() => {
            playSfx("reussite");
            if (!demo) speak("retour.variante.suivante");
          }, end);
          play(rank + 1, end + 900);
          return;
        }
        later(() => finish(result, demo, rank), end);
      };
      play(0, 0);
    },
    [challenge.consigne, challenge.functions, finish, forests, later, resetView, showStep, speak, stepMs],
  );

  // « Je montre » : Pio annonce, puis joue sa solution une fois. Le minuteur
  // est le sien : en mode strict, React démonte et remonte, et le nettoyage
  // général des minuteurs l'aurait effacé sans le relancer.
  const showcaseStarted = useRef(false);
  const launchRef = useRef(launch);
  useEffect(() => {
    launchRef.current = launch;
  }, [launch]);
  useEffect(() => {
    if (!showcase || showcaseStarted.current) return;
    const timer = setTimeout(() => {
      showcaseStarted.current = true;
      launchRef.current(challenge.solution, true);
    }, 2600);
    return () => clearTimeout(timer);
  }, [challenge.solution, showcase]);

  /** « Pas à pas » : un appui, une carte. Pour chercher l'erreur d'un programme. */
  const stepOnce = useCallback(() => {
    if (program.length === 0) return;
    // Le dernier pas est joué : on attend le verdict, sans le doubler.
    if (stepper.current && stepper.current.next >= stepper.current.result.steps.length) return;
    if (!stepper.current) {
      attempts.current++;
      resetView();
      setGap(null);
      stepper.current = { result: run(program), next: 0 };
      setPhase("stepping");
      setPose("idle");
    }
    const current = stepper.current;
    if (!current) return;
    if (current.next < current.result.steps.length) {
      showStep(current.result, current.next);
      current.next++;
    }
    if (current.next >= current.result.steps.length) {
      const result = current.result;
      later(() => finish(result, false), stepMs);
    }
  }, [finish, later, program, resetView, run, showStep, stepMs]);

  const press = useCallback(
    (tool: Tool) => {
      if (phase !== "edit") return;
      setHintTool(null);
      buzz(8);
      if (mode === "program") {
        if (countBlocks(program) >= maxCards) {
          speak("retour.plein");
          return;
        }
        playSfx("carte");
        const block = toBlock(tool);
        if (tree) {
          const target = isValidCursor(program, cursor) ? cursor : ROOT;
          const where = listAt(program, target)?.length ?? 0;
          setProgram(insertBlock(program, target, block));
          // Une boucle ou une condition posée : les cartes suivantes vont dedans.
          if (isContainerTool(tool)) setCursor(enter(target, where, block.kind === "if" ? "then" : "body"));
          else setCursor(target);
          return;
        }
        setProgram(insertAt(program, ROOT, gap ?? program.length, block));
        setGap(null);
        return;
      }
      // Contrôle direct : la flèche part tout de suite dans le moteur.
      if (program.length >= maxCards) {
        // Bitou s'est beaucoup promené : on repart du départ, sans gronder.
        setProgram([]);
        resetView();
        speak(challenge.consigne);
        return;
      }
      const next = [...program, toBlock(tool)];
      const result = run(next);
      const rank = result.steps.length - 1;
      if (result.steps[rank].kind === "bump") {
        attempts.current++;
        showStep(result, rank);
        speak("retour.choc");
        later(() => {
          setBumping(false);
          // Une réussite arrivée entre-temps garde sa pose de joie.
          setPose((current) => (current === "curieux" ? "idle" : current));
          setActive(null);
        }, 500);
        return;
      }
      setProgram(next);
      showStep(result, rank);
      setActive(null);
      if (result.outcome === "success") {
        attempts.current++;
        win();
      }
    },
    [challenge.consigne, cursor, gap, later, maxCards, mode, phase, program, resetView, run, showStep, speak, tree, win],
  );

  const removeCard = useCallback(
    (rank: number) => {
      if (phase !== "edit" || mode !== "program") return;
      playSfx("carte");
      setProgram(program.filter((_, at) => at !== rank));
      setGap(rank < program.length - 1 ? rank : null);
    },
    [mode, phase, program],
  );

  /** Retirer une carte du programme en arbre (et ce qu'elle contient). */
  const removeTree = useCallback(
    (at: Cursor, index: number) => {
      if (phase !== "edit") return;
      playSfx("carte");
      const next = removeAt(program, at, index);
      setProgram(next);
      // Le curseur était dans la carte retirée : il remonte où elle était.
      if (!isValidCursor(next, cursor)) setCursor(at);
    },
    [cursor, phase, program],
  );

  /** La touche « effacer » : la dernière carte de là où est le curseur, ou on remonte. */
  const removeLast = useCallback(() => {
    if (!tree) {
      removeCard(program.length - 1);
      return;
    }
    const list = listAt(program, cursor) ?? [];
    if (list.length > 0) removeTree(cursor, list.length - 1);
    else if (cursor.length > 0) setCursor(cursor.slice(0, -1));
  }, [cursor, program, removeCard, removeTree, tree]);

  const hint = useCallback(() => {
    if (phase !== "edit") return;
    if (workshop) {
      // L'atelier n'a pas de solution : Pio redit comment jouer.
      speak("atelier.boutons");
      return;
    }
    const level2 = hints + 1;
    setHints(level2);
    if (level2 === 1) {
      speak("aide.1");
      return;
    }
    resetView();
    setGap(null);
    setCursor(ROOT);
    if (level2 === 2) {
      speak("aide.2");
      if (mode === "program") setProgram([challenge.solution[0]]);
      else {
        setProgram([]);
        setHintTool(toolOf(challenge.solution[0]));
      }
      return;
    }
    speak("aide.3");
    if (mode === "program") setProgram(challenge.solution);
    else setProgram([]);
    launch(challenge.solution, true);
  }, [challenge.solution, hints, launch, mode, phase, resetView, speak, workshop]);

  /** L'atelier : toucher une case fait tourner son objet. */
  const paint = useCallback(
    (row: number, col: number) => {
      if (!workshop || phase !== "edit") return;
      const next = cycleCell(rows, row, col);
      if (next === rows) return;
      buzz(8);
      playSfx("carte");
      setRows(next);
    },
    [phase, rows, workshop],
  );

  const cols = level.rows[0].length;
  const cells = level.rows.flatMap((_, row) =>
    Array.from({ length: cols }, (_, col) => ({ row, col })),
  );
  const editing = phase === "edit";
  const slotCols = Math.min(maxCards, maxCards > 8 ? 5 : maxCards);
  const slots: { block: Block | null; rank: number | null; hole: boolean }[] = [];
  program.forEach((block, rank) => {
    if (gap === rank) slots.push({ block: null, rank: null, hole: true });
    slots.push({ block, rank, hole: false });
  });
  while (slots.length < maxCards) slots.push({ block: null, rank: null, hole: false });

  const won = phase === "won";

  return (
    <ObstacleContext.Provider value={obstacle}>
    <CodeStage
      data-challenge={level.id}
      data-phase={phase}
      title={title}
      subtitle={workshop ? label : showcase ? `${label} · Pio te montre` : `${label} · Défi ${index}/${Math.max(1, total - 1)}`}
      index={index - 1}
      total={Math.max(1, total - 1)}
      line={line.key}
      voice={{ status: spoken.status, onReplay: spoken.replay }}
      pio={won || celebrateDance ? "cheer" : bumping ? "encourage" : "ask"}
      onQuit={onExit}
      onHint={hint}
      cardKey={level.id}
      celebrate={won}
    >
      {country >= 5 && level.goalCount !== undefined && level.goalCount > 0 && !workshop && (
        // La boîte à nombre (niveau 5) : une variable qui compte les boulons portés.
        <p className="mb-1.5 text-center font-display text-sm font-extrabold text-teal-800" data-box={view.picked.length}>
          Boîte à nombre : <span className="text-xl">{view.picked.length}</span>
        </p>
      )}
      {(challenge.functions || forests.length > 1) && (
        // Les blocs nommés et le compteur de forêts partagent une ligne : la grille garde la place.
        <div className="mb-1.5 flex flex-wrap items-center justify-center gap-x-3 gap-y-1">
          {challenge.functions && (
            // Les blocs nommés (niveau 5) : ce qu'il y a dedans, pour que l'enfant sache ce qu'il appelle.
            <div className="flex flex-col gap-1" data-functions>
              {Object.entries(challenge.functions).map(([name, body]) => (
                <div key={name} className="flex flex-wrap items-center gap-1 rounded-xl bg-violet-100 p-1.5" aria-label={`Le bloc ${name} contient ${body.length} cartes`}>
                  <span className="rounded-lg bg-violet-600 px-2 py-1 font-display text-xs font-extrabold text-white">{name}</span>
                  {body.map((block, rank) => (
                    <span key={rank} className="flex size-7 items-center justify-center rounded-lg bg-white text-violet-900 shadow">
                      <ToolGlyph tool={toolOf(block)} className="size-4" />
                    </span>
                  ))}
                </div>
              ))}
            </div>
          )}
          {forests.length > 1 && (
            <p data-forest={forest + 1} className="text-center font-display text-sm font-extrabold text-teal-800">
              Forêt {forest + 1} sur {forests.length}
            </p>
          )}
        </div>
      )}
      {/* Le plateau : un sol de sable posé dans la carte, comme les pièces d'un exercice. */}
      <div
        role="group"
        aria-label={`Grille de ${level.rows.length} sur ${cols} cases`}
        className={`relative mx-auto grid aspect-square w-[min(420px,100%,36svh)] gap-1.5 ${workshop ? "[@media(max-height:700px)]:w-[min(300px,100%,29svh)]" : "[@media(max-height:700px)]:w-[min(300px,100%,33svh)]"} rounded-3xl border-2 border-white bg-savanna-sand-deep p-2 shadow-[0_5px_0_#b8862f,0_10px_16px_-10px_rgba(60,30,0,0.5)]`}
        ref={board}
        data-fit={fit ?? undefined}
        style={{ gridTemplateColumns: `repeat(${cols}, minmax(0, 1fr))`, maxWidth: fit ? `${fit}px` : undefined }}
      >
        {cells.map((cell) => {
          const id = cellKey(cell);
          const here = view.pos.row === cell.row && view.pos.col === cell.col;
          const isGoal = goal !== null && goal.row === cell.row && goal.col === cell.col;
          const paintable = workshop && editing && !(cell.row === start.row && cell.col === start.col);
          return (
            <div
              key={id}
              data-cell={id}
              role={paintable ? "button" : undefined}
              tabIndex={paintable ? 0 : undefined}
              aria-label={paintable ? `Case ${cell.row + 1}, ${cell.col + 1} : ${cellWord(level.rows[cell.row][cell.col])}. Toucher pour changer` : undefined}
              onClick={paintable ? () => paint(cell.row, cell.col) : undefined}
              onKeyDown={
                paintable
                  ? (event) => {
                      if (event.key === "Enter" || event.key === " ") {
                        event.preventDefault();
                        paint(cell.row, cell.col);
                      }
                    }
                  : undefined
              }
              data-mat={colorAt(level, cell) ?? undefined}
              className={`relative flex aspect-square items-center justify-center rounded-xl ${MAT_BG[colorAt(level, cell) ?? "none"]} shadow-[inset_0_-3px_0_rgba(184,134,47,0.35),inset_0_2px_0_rgba(255,255,255,0.6)] ${paintable ? "cursor-pointer transition-transform duration-100 active:scale-95 gk-focus" : ""}`}
            >
              {colorAt(level, cell) && <span className="sr-only">{MAT_WORDS[colorAt(level, cell) ?? "r"]}</span>}
              {stones.has(id) && (
                // eslint-disable-next-line @next/next/no-img-element
                <img src={obstacle.src} alt={obstacle.alt} className="size-[78%] rounded-lg object-contain mix-blend-multiply" />
              )}
              {bolts.includes(id) && !view.picked.includes(id) && (
                // eslint-disable-next-line @next/next/no-img-element
                <img src={BOLT_SRC} alt="Un boulon" className="size-[70%] rounded-lg" />
              )}
              {isGoal && !(here && won) && (
                // eslint-disable-next-line @next/next/no-img-element
                <img
                  src={PILE_SRC}
                  alt="La pile"
                  className={`size-[74%] rounded-lg ${hints > 0 && editing ? "gk-motion animate-[gk-pop_0.9s_ease-in-out_infinite]" : ""}`}
                />
              )}
              {here && (
                <motion.div
                  layoutId={`bitou-${level.id}`}
                  transition={{ type: "spring", stiffness: 420, damping: 30 }}
                  className={`absolute inset-0 z-10 flex items-end justify-center ${bumping ? "gk-motion animate-[gk-shake-soft_0.45s_ease-in-out]" : ""}`}
                  data-testid="bitou-cell"
                >
                  {/* Regardé de face, Bitou se retourne quand il part vers la gauche. */}
                  <span
                    className={`flex h-[112%] items-end justify-center ${pose === "danse" ? "gk-motion origin-bottom animate-[gk-dance_0.6s_ease-in-out_infinite]" : ""}`}
                    data-dancing={pose === "danse" || undefined}
                  >
                    <Bitou
                      stage={stage}
                      pose={pose}
                      className={`h-full transition-transform duration-200 ${view.heading === "left" ? "-scale-x-100" : ""}`}
                    />
                  </span>
                  {facing && (
                    <span
                      aria-label={`Bitou regarde ${HEADING_WORDS[view.heading]}`}
                      role="img"
                      data-heading={view.heading}
                      // Taille relative à la case : sur une petite grille, une pastille fixe de 24 px
                      // couvrait toute la case et cachait Bitou.
                      className="absolute -bottom-1 left-1/2 flex aspect-square w-[40%] max-w-6 -translate-x-1/2 items-center justify-center rounded-full border-2 border-white bg-teal-600 text-white shadow"
                    >
                      <ToolGlyph tool={view.heading} className="size-[70%]" />
                    </span>
                  )}
                </motion.div>
              )}
            </div>
          );
        })}
        <Reward fire={celebration} className="z-20" />
      </div>

      <CodeDock>
        {won ? (
          <ActionButton3D
            tone="green"
            shine
            onClick={() => onDone({ attempts: attempts.current, hints, blocks: countBlocks(program), par: challenge.par, program })}
            icon={<ArrowRight className="h-6 w-6" strokeWidth={3} aria-hidden />}
          >
            {showcase ? "À toi !" : "Continuer"}
          </ActionButton3D>
        ) : (
          <>
            {workshop && danced && editing && (
              <ActionButton3D
                tone="sky"
                shine
                onClick={() => onDone({ attempts: attempts.current, hints: 0 })}
                icon={<Check className="h-6 w-6" strokeWidth={3} aria-hidden />}
                className={ACTION_SHORT}
              >
                J&apos;ai fini
              </ActionButton3D>
            )}
            {mode === "program" && tree && (
              <ProgramTree
                program={program}
                handlers={{
                  cursor,
                  editing,
                  active,
                  onCursor: (at) => {
                    buzz(8);
                    setCursor(at);
                  },
                  onRemove: removeTree,
                  digits: country >= 3,
                  onTimes: (at, index, times) => {
                    playSfx("carte");
                    setProgram(setRepeatTimes(program, at, index, times));
                  },
                }}
              />
            )}
            {mode === "program" && !tree && (
              <div
                role="group"
                aria-label="Mon programme"
                className="grid gap-1.5 rounded-2xl border border-[#c98240]/70 bg-[#5b3516]/45 p-1.5 shadow-[inset_0_2px_4px_rgba(0,0,0,0.35)]"
                style={{ gridTemplateColumns: `repeat(${slotCols}, minmax(0, 1fr))` }}
              >
                {slots.map(({ block, rank, hole }, at) => {
                  if (!block || rank === null) {
                    return (
                      <div
                        key={`slot-${at}`}
                        data-hole={hole}
                        className={`${SLOT_HEIGHT} rounded-xl border-2 border-dashed ${hole ? "gk-motion animate-[gk-pop_0.9s_ease-in-out_infinite] border-savanna-sun bg-savanna-sun/25" : "border-[#e9c58f]/70"}`}
                      />
                    );
                  }
                  const tool = toolOf(block);
                  return (
                    <Tile3D
                      key={rank}
                      tone={toolTone(tool)}
                      state={active === rank ? "choisie" : "repos"}
                      align="center"
                      disabled={!editing}
                      onPress={() => removeCard(rank)}
                      aria-label={`${toolLabel(tool)}, carte ${rank + 1}. Toucher pour l'enlever`}
                      data-active={active === rank}
                      className={CARD_FACE}
                    >
                      <ToolGlyph tool={tool} className="mx-auto size-6" />
                    </Tile3D>
                  );
                })}
              </div>
            )}
            <div
              className="grid gap-2"
              style={{
                gridTemplateColumns:
                  challenge.tools.length + 1 > 6
                    ? "repeat(auto-fit, minmax(54px, 1fr))"
                    : `repeat(${challenge.tools.length + (mode === "program" ? 1 : 0)}, minmax(0, 1fr))`,
              }}
            >
              {challenge.tools.map((tool) => (
                <ToolKey
                  key={tool}
                  tool={tool}
                  glowing={hintTool === tool}
                  disabled={!editing}
                  onPress={() => press(tool)}
                  className={KEY_FACE}
                />
              ))}
              {mode === "program" && (
                <Tile3D
                  tone="neutre"
                  align="center"
                  size="lg"
                  disabled={!editing || (program.length === 0 && cursor.length === 0)}
                  onPress={removeLast}
                  aria-label="Enlever la dernière carte"
                  className={KEY_FACE}
                >
                  <Delete className="mx-auto h-7 w-7" strokeWidth={2.6} aria-hidden />
                </Tile3D>
              )}
            </div>

            {mode === "program" && (
              <div className="flex gap-2.5">
                {/* Le pas à pas : pour la leçon « Oups ! », puis pour tout défi dès le fleuve (CE1). */}
                {(challenge.prefill || country >= 3) && !showcase && (
                  <div className="min-w-0 flex-1">
                    <ActionButton3D
                      tone="white"
                      disabled={phase === "running" || program.length === 0}
                      onClick={stepOnce}
                      icon={<StepForward className="h-5 w-5" strokeWidth={2.8} aria-hidden />}
                      className={`w-full ${ACTION_SHORT}`}
                    >
                      Pas à pas
                    </ActionButton3D>
                  </div>
                )}
                <div className="min-w-0 flex-[2]">
                  <ActionButton3D
                    tone="green"
                    disabled={!editing}
                    shine={editing && program.length > 0}
                    onClick={() => launch(program)}
                    ariaLabel="Lancer le programme"
                    className={`w-full ${ACTION_SHORT}`}
                  >
                    <Play className="h-8 w-8 fill-current" aria-hidden />
                  </ActionButton3D>
                </div>
              </div>
            )}
          </>
        )}
      </CodeDock>
    </CodeStage>
    </ObstacleContext.Provider>
  );
}
