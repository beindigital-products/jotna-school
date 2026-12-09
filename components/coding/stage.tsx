"use client";

/**
 * LA SCÈNE D'UN DÉFI DE CODE : LA MÊME COQUE QUE LA SÉANCE D'EXERCICES.
 *
 * Demande du propriétaire (4 décembre 2026) : en entrant dans le module, on
 * ne doit pas avoir l'impression de changer d'application. La scène reprend
 * donc pièce pour pièce la direction artistique de la séance
 * (`components/student/game/session-stage.tsx`) :
 *   - le monde peint derrière tout (`StageBackdrop`) ;
 *   - la planche de bois de l'en-tête, avec ses boutons ronds crème et le
 *     sentier de progression (`ProgressTrack`) ;
 *   - le GRAND Pio à gauche, sa bulle à droite, la carte crème qui glisse
 *     devant ses pattes (`ExerciseStageCard`) ;
 *   - le socle en bois collé en bas (`SceneDockProvider`), où les boutons 3D
 *     du défi se posent (`CodeDock`).
 *
 * Elle ne réutilise pas `SessionStage` lui-même : celui-ci porte les cœurs,
 * le palier et la phrase de Pio d'un exercice, qui n'ont pas de sens ici (un
 * défi de code ne retire pas de cœur, et Pio y dit l'énoncé). Elle assemble
 * les mêmes briques du kit, avec les mêmes classes.
 */

import { Lightbulb, X } from "lucide-react";
import { useEffect, useLayoutEffect, useState, type CSSProperties, type ReactNode, type RefObject } from "react";
import { createPortal } from "react-dom";
import { SpeechBubble } from "@/components/student/game/speech-bubble";
import {
  ExerciseStageCard,
  FrostBar,
  useBareStatusBar,
} from "@/components/student/game/session-stage";
import {
  ProgressTrack,
  SceneDockProvider,
  StageBackdrop,
  useSceneDock,
} from "@/components/student/game-kit";
import { Pio, type PioState } from "@/components/student/pio";
import { consigneText, type ConsigneKey } from "@/lib/coding/consignes";
import { typeset } from "@/components/landing/typeset";
import type { VoiceStatus } from "./audio";
import { SpeakerButton } from "./parts";

/** La planche de bois de l'en-tête : les classes de `SessionHud`. */
const HUD_BOARD =
  "sticky top-[calc(env(safe-area-inset-top,0px)+var(--vv-top,0px))] z-20 border-b-2 border-[#5b3516] bg-[linear-gradient(180deg,#9a5827_0%,#7f4720_100%)] px-4 pb-[8px] pt-[8px] shadow-[inset_0_2px_0_rgb(255_255_255_/_0.2),0_8px_16px_-12px_rgba(60,30,0,0.5)] [@media(max-height:960px)_and_(min-height:668px)]:pb-[6px] [@media(max-height:960px)_and_(min-height:668px)]:pt-[6px] [@media(max-height:667px)]:pb-[4px] [@media(max-height:667px)]:pt-[4px]";

/** Un bouton rond de l'en-tête : les classes de `HudButton`. */
const HUD_BUTTON =
  "gk-face-light relative inline-flex h-[48px] w-[48px] shrink-0 items-center justify-center rounded-full border-2 border-white bg-gradient-to-b from-white to-[#fff1cc] text-amber-900 shadow-[0_3px_0_#5b3516,0_8px_14px_-10px_rgba(60,30,0,0.5)] transition-transform duration-[90ms] ease-out after:absolute after:-inset-1 after:content-[''] active:translate-y-[2px] gk-focus";

/**
 * La taille du grand Pio : 28 % de la hauteur utile de l'écran, entre 120 et
 * 280 px, comme dans la séance (`--stage-pio`), et plus petit sur un écran
 * court pour que la grille reste sur le premier écran.
 */
const SCENE_BASE =
  "relative mt-2 [--stage-pio:clamp(120px,calc((100vh_-_env(safe-area-inset-top,0px))*0.28),280px)] [--stage-pio-bust:0.57] supports-[height:1svh]:[--stage-pio:clamp(120px,calc((100svh_-_env(safe-area-inset-top,0px))*0.28),280px)]";
const SCENE_SHORT =
  "[@media(max-height:667px)]:mt-1 [@media(max-height:667px)]:[--bubble-k:0.03] [@media(max-height:667px)]:[--stage-pio:clamp(96px,calc((100vh_-_env(safe-area-inset-top,0px))*0.18),124px)]";

export function CodeStage({
  title,
  subtitle,
  index,
  total,
  line,
  voice,
  pio = "ask",
  onQuit,
  onHint,
  cardKey,
  celebrate = false,
  roomy = false,
  companion,
  children,
  ...rest
}: {
  /** Le nom de la leçon, sur la planche. */
  title: string;
  /** « Leçon 3 · Défi 2/5 ». */
  subtitle: string;
  /** Le défi affiché, base 0. */
  index: number;
  total: number;
  /** La phrase que Pio est en train de dire : elle est dans sa bulle. */
  line: ConsigneKey;
  voice: { status: VoiceStatus; onReplay: () => void };
  pio?: PioState;
  onQuit: () => void;
  onHint: () => void;
  /** Change avec le défi : la carte sort et la suivante arrive. */
  cardKey: string;
  /** Le défi est gagné : le sentier avance, les pièces de la carte sautent. */
  celebrate?: boolean;
  /**
   * Le défi tient sans peine dans l'écran (un mini-jeu sans grille) : Pio
   * garde sa grande taille même sur un écran court.
   */
  roomy?: boolean;
  /** Bitou, debout dans la savane au-dessus du socle, qui réagit au défi. */
  companion?: ReactNode;
  /** La grille et le programme, dans la carte crème. */
  children: ReactNode;
} & Record<`data-${string}`, string | undefined>) {
  useBareStatusBar();

  return (
    <SceneDockProvider {...rest} data-code-stage className="relative isolate min-h-[100dvh]">
      <div aria-hidden className="pointer-events-none absolute inset-0 z-0">
        <StageBackdrop
          className="h-full"
          horizon={72}
          horizonFrom="screen"
          painted
          skyTop="calc(env(safe-area-inset-top, 0px) + 9rem)"
        />
      </div>
      <FrostBar tone="wood" />

      <div
        className="relative z-10 pt-[env(safe-area-inset-top)]"
        style={{ paddingBottom: "calc(max(var(--dock-h, 0px), env(safe-area-inset-bottom, 0px)) + 1.5rem)" }}
      >
        <header data-code-hud className={HUD_BOARD}>
          <div
            aria-hidden
            className="pointer-events-none absolute inset-0 opacity-25"
            style={{ backgroundImage: "repeating-linear-gradient(0deg, transparent 0 9px, rgba(0,0,0,0.18) 9px 10px)" }}
          />
          <div className="relative mx-auto max-w-2xl">
            <div className="flex items-center gap-2">
              <div className="min-w-0 flex-1">
                <p className="text-outline truncate font-display text-base font-extrabold leading-tight text-white">{title}</p>
                <p className="mt-0.5 font-display text-xs font-bold text-amber-100">{subtitle}</p>
              </div>
              <button type="button" onClick={onHint} aria-label="Demander de l'aide à Pio" className={HUD_BUTTON}>
                <Lightbulb className="h-[24px] w-[24px]" strokeWidth={2.6} aria-hidden />
              </button>
              <button type="button" onClick={onQuit} aria-label="Quitter la leçon" className={HUD_BUTTON}>
                <X className="h-[24px] w-[24px]" strokeWidth={3} aria-hidden />
              </button>
            </div>
            <ProgressTrack
              className="mt-1.5"
              total={total}
              current={Math.min(total, index + (celebrate ? 1 : 0))}
              surface="wood"
            />
          </div>
        </header>

        <div className="mx-auto max-w-2xl px-4">
          <div data-question-scene className={roomy ? SCENE_BASE : `${SCENE_BASE} ${SCENE_SHORT}`}>
            {/* La rangée de Pio : son buste ; ses pattes passent derrière la carte. */}
            <div
              className="relative z-0 flex items-end gap-2 pl-1"
              style={{ minHeight: "calc(var(--stage-pio) * var(--stage-pio-bust))" }}
              data-coach-line={line}
            >
              <div
                className="relative h-full w-[var(--coach-w)] shrink-0"
                style={{ "--coach-w": "calc(var(--stage-pio) * 0.715)" } as CSSProperties}
              >
                <div
                  className="absolute left-0"
                  style={{ bottom: "calc(var(--stage-pio) * (var(--stage-pio-bust) - 1))" }}
                >
                  <Pio state={pio} size="var(--stage-pio)" animated={false} lite priority />
                </div>
              </div>
              {/* La bulle prend toute la place ; le haut-parleur s'accroche à son coin. */}
              <div
                className="relative mb-[var(--bubble-mb)] min-w-0 flex-1"
                style={{ "--bubble-mb": "calc(var(--stage-pio) * var(--bubble-k, 0.12))" } as CSSProperties}
              >
                <SpeechBubble bubbleKey={line} tail="left" align="start">
                  <span data-testid="coach-line">{typeset(consigneText(line))}</span>
                </SpeechBubble>
                <SpeakerButton
                  status={voice.status}
                  onPress={voice.onReplay}
                  label="Réécouter la consigne"
                  className="absolute -bottom-4 -right-1 z-10 !size-11"
                />
              </div>
            </div>

            <ExerciseStageCard cardKey={cardKey} celebrate={celebrate} className="z-10">
              {children}
            </ExerciseStageCard>
          </div>
        </div>
      </div>
      {companion && (
        <div
          data-companion-slot
          className="pointer-events-none absolute right-3 z-[5] [@media(max-height:600px)]:hidden"
          style={{ bottom: "calc(max(var(--dock-h, 0px), env(safe-area-inset-bottom, 0px)) + 0.25rem)" }}
        >
          {companion}
        </div>
      )}
    </SceneDockProvider>
  );
}

/**
 * Ce qui se pose sur le socle en bois du bas : les cartes à poser, « Lancer »,
 * « Continuer ». Comme la barre d'action d'un exercice, il se téléporte dans
 * le dock de la coque ; hors d'une coque (un test qui monte la pièce seule),
 * il reste en ligne.
 */
export function CodeDock({ children }: { children: ReactNode }) {
  const dock = useSceneDock();
  const occupy = dock?.occupy;
  useLayoutEffect(() => {
    if (!occupy) return;
    return occupy();
  }, [occupy]);
  const bar = (
    <div data-code-dock className="flex flex-col gap-2.5 [@media(max-height:700px)]:gap-1.5">
      {children}
    </div>
  );
  if (!dock) return bar;
  return dock.slot ? createPortal(bar, dock.slot) : null;
}

/**
 * LA GRILLE TIENT AU-DESSUS DU SOCLE. Sa taille de base suit la hauteur de
 * l'écran ; une bulle longue ou un socle haut (programme à deux rangées) la
 * pousseraient dessous sur certains téléphones. On mesure donc la place libre
 * entre son haut et le socle, et on rend la largeur qui tient (jamais sous
 * 150 px), à poser en `maxWidth`. Mesuré à l'arrivée (`key` change avec le
 * défi), quand l'écran change, et quand le socle change de taille ; pas à
 * chaque phrase de Pio.
 */
export function useBoardFit(ref: RefObject<HTMLElement | null>, key: string): number | null {
  const [fit, setFit] = useState<number | null>(null);
  useEffect(() => {
    let frame = 0;
    const measure = () => {
      const grid = ref.current;
      const dock = document.querySelector("[data-code-dock]");
      if (!grid || !dock) return;
      const dockTop = dock.getBoundingClientRect().top;
      const gridRect = grid.getBoundingClientRect();
      if (dockTop <= 0 || gridRect.width === 0) return;
      // Le haut de la grille page en haut, la carte crème et son ombre en dessous.
      const room = Math.floor(dockTop - (gridRect.top + window.scrollY) - 22);
      // Plancher bas : sur un petit téléphone, un long programme (Jusqu'à + Si)
      // laisse à peine 100 px ; mieux vaut une grille petite qu'une grille coupée.
      setFit(room > 0 ? Math.max(104, room) : null);
    };
    const later = () => {
      cancelAnimationFrame(frame);
      frame = requestAnimationFrame(() => requestAnimationFrame(measure));
    };
    later();
    // La carte entre en glissant : on remesure une fois posée.
    const settled = setTimeout(later, 600);
    window.addEventListener("resize", later);
    // Le socle grandit quand le programme s'allonge (une boucle, une deuxième
    // rangée de cartes) : la grille se resserre d'autant, pour rester visible.
    let observer: ResizeObserver | null = null;
    const watch = setTimeout(() => {
      const dock = document.querySelector("[data-code-dock]");
      if (dock && typeof ResizeObserver !== "undefined") {
        observer = new ResizeObserver(later);
        observer.observe(dock);
      }
    }, 0);
    return () => {
      cancelAnimationFrame(frame);
      clearTimeout(settled);
      clearTimeout(watch);
      observer?.disconnect();
      window.removeEventListener("resize", later);
    };
  }, [ref, key]);
  return fit;
}
