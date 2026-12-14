"use client";

/**
 * ÉCLATER LE BON BALLON — un seul jeu de ballons pour toute l'appli.
 *
 * Né dans le module d'arabe (lettres et syllabes), repris tel quel par
 * l'anglais (mots, épellation, défi du jour) : même enveloppe, même ficelle,
 * même éclatement en confettis (`balloon-fx.tsx`), même ballon faux qui dit
 * non et se dégonfle. Un enfant qui passe d'un module à l'autre retrouve le
 * même jeu (docs/direction-jeu-exercices.md, « Une seule DA »).
 *
 * Le module ne fournit que ce qui lui est propre : ce qu'il y a dans le
 * ballon (`renderLabel`), sa voix de fête (`onCheer`) et sa voix quand un
 * ballon est faux (`onMiss`). La note se prend au premier geste
 * (`onFirstAnswer`) ; l'enfant finit toujours par trouver.
 */

import { useEffect, useState, type ReactNode } from "react";
import { motion } from "framer-motion";
import { getSoundEnabledLocal, playCorrect, preloadAll } from "@/lib/sounds";
import { AirPuffs, BURST_DELAY, BalloonPop, seedOf } from "./balloon-fx";

/** Le temps de la petite fête avant l'étape suivante (après la voix). */
export const CELEBRATE_MS = 1400;

type BalloonSize = "md" | "lg";

/** Les tailles d'un ballon : `md` pour une lettre, `lg` pour une image et son mot. */
const BALLOON_BOX: Record<BalloonSize, { balloon: string; gap: string; shine: string }> = {
  md: { balloon: "h-32 w-28", gap: "gap-4 sm:gap-6", shine: "left-5 top-4 h-6 w-3" },
  lg: { balloon: "h-40 w-[6.5rem] sm:h-44 sm:w-36", gap: "gap-2 sm:gap-5", shine: "left-4 top-5 h-8 w-3.5" },
};

/** Chaque ballon : son dégradé, la teinte de son caoutchouc et celle de son onde de choc. */
const BALLOONS = [
  { gradient: "from-rose-400 to-rose-600", rubber: "#e11d48", light: "#fda4af" },
  { gradient: "from-sky-400 to-sky-600", rubber: "#0284c7", light: "#7dd3fc" },
  { gradient: "from-violet-400 to-violet-600", rubber: "#7c3aed", light: "#c4b5fd" },
  { gradient: "from-amber-400 to-orange-500", rubber: "#ea580c", light: "#fcd34d" },
];

/**
 * Le « MashaAllah » et le son, quand les confettis retombent (voir
 * `BalloonPick.tap`). Lancer l'audio coûte un moment au fil principal
 * (mesuré : environ 300 ms dans le simulateur iOS) ; pendant l'envol des
 * éclats, il le figeait.
 */
const CHEER_DELAY_MS = 600;

/**
 * La fête d'un ballon éclaté : les confettis retombent, et Pio garde après sa
 * phrase le même temps qu'avant (`CELEBRATE_MS`) avant l'étape suivante.
 */
const POP_CELEBRATE_MS = CHEER_DELAY_MS + CELEBRATE_MS;

/** Un ballon au repos. */
const BALLOON_REST = { x: 0, rotate: 0, scaleX: 1, scaleY: 1, opacity: 1 };

/**
 * Un ballon faux : il dit non en tremblant, puis l'air s'en va et il
 * s'affaisse vers son nœud, penché. Il ne descend pas : son nœud reste au
 * bout de la ficelle, qui sinon le traverserait. Il grise sous un voile
 * (`BalloonPick`), pas sous un filtre.
 *
 * RIEN QUE DES TRANSFORMATIONS ET DES OPACITÉS, dans tout le jeu : un filtre
 * (`grayscale`, `drop-shadow` flou) ou une couleur animés redessinent
 * l'élément à chaque image. Mesuré dans le simulateur iOS, l'éclatement
 * tombait alors à une dizaine d'images par seconde.
 */
const BALLOON_DEFLATE = {
  x: [0, -9, 9, -7, 7, -3, 0],
  rotate: [0, -8, 8, -6, 6, 10, 12],
  scaleX: [1, 1.04, 0.96, 1.02, 0.94, 0.86, 0.84],
  scaleY: [1, 0.96, 1.02, 0.92, 0.86, 0.76, 0.72],
  opacity: [1, 1, 1, 0.95, 0.85, 0.7, 0.6],
};

/**
 * Pio dit un son, l'enfant éclate le bon ballon. Le bon éclate en confettis
 * et garde sa lettre, qui grandit et devient dorée ; un faux dit non de la
 * tête, se dégonfle et grise (`balloon-fx.tsx`). Quand le bon a éclaté, ceux
 * qui restent gonflés s'envolent.
 */
export function BalloonPick({
  options,
  target,
  renderLabel,
  ariaLabel,
  onFirstAnswer,
  onSolved,
  onCheer,
  onMiss,
  round = 0,
  size = "md",
}: {
  options: string[];
  target: string;
  renderLabel: (key: string) => ReactNode;
  ariaLabel: (key: string) => string;
  onFirstAnswer: (correct: boolean) => void;
  onSolved: () => void;
  /** La voix de la fête (« MashaAllah ! », « Well done! »), dite quand les confettis retombent. Le son, lui, est joué ici. */
  onCheer: (round: number) => void;
  /** Un ballon faux : la voix d'encouragement du module (« Essaie encore », ou le mot redit). */
  onMiss: (key: string) => void;
  round?: number;
  /** `lg` pour une image ET un mot dans le ballon (anglais) ; `md` pour une lettre (arabe). */
  size?: BalloonSize;
}) {
  const box = BALLOON_BOX[size];
  const [answered, setAnswered] = useState(false);
  const [missed, setMissed] = useState<Set<string>>(new Set());
  const [popped, setPopped] = useState(false);

  // Le son de la bonne réponse est chargé dès l'arrivée des ballons : chargé
  // à l'éclatement, il coûtait au pire moment.
  useEffect(() => {
    if (getSoundEnabledLocal()) void preloadAll();
  }, []);

  function tap(key: string) {
    if (popped || missed.has(key)) return;
    if (!answered) {
      setAnswered(true);
      onFirstAnswer(key === target);
    }
    if (key === target) {
      setPopped(true);
      // La voix et le son attendent que les éclats aient pris leur envol
      // (`CHEER_DELAY_MS`).
      window.setTimeout(() => {
        if (getSoundEnabledLocal()) void playCorrect();
        onCheer(round);
      }, CHEER_DELAY_MS);
      window.setTimeout(onSolved, POP_CELEBRATE_MS);
      return;
    }
    setMissed((previous) => new Set(previous).add(key));
    onMiss(key);
  }

  return (
    <div className={`flex items-end justify-center pt-4 ${box.gap}`}>
      {options.map((key, i) => {
        const balloon = BALLOONS[i % BALLOONS.length];
        const isTarget = key === target;
        const isMissed = missed.has(key);
        const isPopped = popped && isTarget;
        // Le bon ballon a éclaté : ceux qui sont encore gonflés s'envolent.
        const flyAway = popped && !isTarget && !isMissed;
        const idle = !popped && !isMissed;
        return (
          <motion.div
            key={key}
            className="relative flex flex-col items-center"
            // À chaque question, les ballons montent l'un après l'autre.
            initial={{ y: 140, opacity: 0 }}
            animate={flyAway ? { y: -460, x: i % 2 === 0 ? -24 : 24, opacity: 0 } : { y: 0, x: 0, opacity: 1 }}
            transition={
              flyAway
                ? { duration: 1.1, delay: 0.3 + i * 0.08, ease: "easeIn" }
                : { type: "spring", stiffness: 110, damping: 13, delay: i * 0.12 }
            }
          >
            {/* Le ballon flotte et se balance au bout de sa ficelle. */}
            <motion.div
              className="relative flex flex-col items-center"
              style={{ transformOrigin: "50% 100%", willChange: "transform" }}
              animate={idle ? { y: [0, -10, 0], rotate: [-3, 3, -3] } : { y: 0, rotate: 0 }}
              transition={
                idle
                  ? {
                      y: { duration: 2.4 + i * 0.3, repeat: Infinity, ease: "easeInOut" },
                      rotate: { duration: 3.2 + i * 0.4, repeat: Infinity, ease: "easeInOut" },
                    }
                  : { duration: 0.3 }
              }
            >
              <motion.div
                className={`relative ${box.balloon}`}
                style={{ transformOrigin: "50% 100%" }}
                initial={false}
                animate={isMissed ? BALLOON_DEFLATE : BALLOON_REST}
                transition={isMissed ? { duration: 0.95, ease: "easeOut" } : { duration: 0.2 }}
              >
                {/* L'enveloppe : c'est elle qu'on touche, et elle qui éclate. */}
                <motion.button
                  type="button"
                  onClick={() => tap(key)}
                  aria-label={ariaLabel(key)}
                  disabled={isMissed || popped}
                  initial={false}
                  // Un dernier gonflement, puis l'enveloppe crève à `BURST_DELAY`.
                  animate={isPopped ? { scale: [1, 1.18, 1.32], opacity: [1, 1, 0] } : { scale: 1, opacity: 1 }}
                  transition={
                    isPopped
                      ? { duration: BURST_DELAY + 0.06, times: [0, BURST_DELAY / (BURST_DELAY + 0.06), 1], ease: "easeOut" }
                      : { duration: 0.2 }
                  }
                  whileTap={idle ? { scale: 0.92 } : undefined}
                  className={`absolute inset-0 rounded-[50%_50%_46%_46%/55%_55%_45%_45%] border-[3px] border-white/70 bg-gradient-to-b shadow-lg focus-visible:outline-none focus-visible:ring-4 focus-visible:ring-sky-300 ${balloon.gradient}`}
                >
                  {/* Le voile gris d'un ballon faux : une opacité, pas un filtre. */}
                  <motion.span
                    aria-hidden
                    className="absolute inset-0 rounded-[50%_50%_46%_46%/55%_55%_45%_45%] bg-stone-400"
                    initial={false}
                    animate={{ opacity: isMissed ? 0.88 : 0 }}
                    transition={{ duration: 0.7, delay: isMissed ? 0.2 : 0 }}
                  />
                  {/* Le reflet du ballon */}
                  <span aria-hidden className={`absolute rotate-[25deg] rounded-full bg-white/45 ${box.shine}`} />
                  {/* Le nœud */}
                  <span
                    aria-hidden
                    className="absolute -bottom-2 left-1/2 h-3.5 w-3.5 -translate-x-1/2 rotate-45 rounded-[3px] transition-colors duration-700"
                    style={{ background: isMissed ? "#a8a29e" : balloon.rubber }}
                  />
                </motion.button>
                {/* La lettre n'éclate pas : libérée, elle grandit, devient dorée
                    et brille d'un halo posé derrière elle. */}
                <motion.span
                  aria-hidden
                  className="pointer-events-none absolute inset-0 flex items-center justify-center"
                  initial={false}
                  animate={isPopped ? { scale: [1, 1.7, 1.45], y: [0, -22, -14] } : { scale: 1, y: 0 }}
                  transition={isPopped ? { duration: 0.6, delay: BURST_DELAY, ease: "easeOut" } : { duration: 0.2 }}
                  style={{
                    willChange: "transform",
                    filter: isPopped ? "none" : "drop-shadow(0 2px 2px rgba(0,0,0,0.35))",
                  }}
                >
                  <motion.span
                    aria-hidden
                    className="absolute left-1/2 top-1/2 -ml-14 -mt-14 block h-28 w-28 rounded-full"
                    style={{
                      willChange: "transform, opacity",
                      background:
                        "radial-gradient(circle, rgba(255,251,235,0.98) 0%, rgba(253,224,71,0.6) 42%, rgba(253,224,71,0) 70%)",
                    }}
                    initial={false}
                    animate={isPopped ? { opacity: 1, scale: [0.4, 1.2, 1.05] } : { opacity: 0, scale: 0.4 }}
                    transition={isPopped ? { duration: 0.6, delay: BURST_DELAY, ease: "easeOut" } : { duration: 0.2 }}
                  />
                  <span className="relative text-white">{renderLabel(key)}</span>
                  {/* La lettre dorée, en fondu par-dessus la blanche : animer la
                      couleur redessinait la lettre à chaque image. */}
                  <motion.span
                    aria-hidden
                    className="absolute inset-0 flex items-center justify-center text-amber-600"
                    initial={false}
                    animate={{ opacity: isPopped ? 1 : 0 }}
                    transition={{ duration: 0.25, delay: isPopped ? BURST_DELAY : 0 }}
                  >
                    {renderLabel(key)}
                  </motion.span>
                </motion.span>
              </motion.div>
              {/* La ficelle : elle tombe quand le ballon éclate. */}
              <motion.span
                aria-hidden
                className="block h-10 w-0.5 origin-top bg-gray-400/70"
                initial={false}
                animate={isPopped ? { y: 36, rotate: 18, opacity: 0 } : { y: 0, rotate: 0, opacity: 1 }}
                transition={isPopped ? { duration: 0.7, delay: 0.18, ease: "easeIn" } : { duration: 0.2 }}
              />
            </motion.div>
            <BalloonPop show={isPopped} color={balloon.rubber} light={balloon.light} seed={seedOf(`${key}:${round}`)} />
            <AirPuffs show={isMissed} seed={seedOf(key)} />
          </motion.div>
        );
      })}
    </div>
  );
}
