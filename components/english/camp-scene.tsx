"use client";

/**
 * LE DÉCOR DU CAMP D'ANGLAIS ET SES LIEUX À TOUCHER.
 *
 * Le camp est une scène peinte (studio, décembre 2026) qui mélange l'Afrique
 * anglophone et une touche de Londres : un baobab, une cabine rouge, un bus à
 * impériale peint en kente et devenu bibliothèque, des fanions kente, une
 * pirogue sur le fleuve. Debout sur un téléphone (`CAMP_PORTRAIT`), couché dès
 * que l'écran est plus large que haut (`CAMP_WIDE`) : un `<picture>` ne charge
 * que la bonne.
 *
 * LES LIEUX SONT ACCROCHÉS À LA PEINTURE, pas à l'écran. L'image couvre le
 * cadre (`object-cover`) : selon la forme de l'écran, elle est rognée à gauche
 * et à droite, ou en haut et en bas. `coverPoint` refait ce calcul pour poser
 * chaque bouton sur sa chose peinte (le panneau, la porte du bus, la cabine),
 * puis le garde dans l'écran quand la chose est rognée.
 *
 * Sur un appareil « lite », pas de peinture : un ciel et un sol en dégradé, et
 * les mêmes boutons, aux mêmes places.
 */

import type { ReactNode } from "react";
import Link from "next/link";
import { motion } from "framer-motion";
import { useDeviceTier } from "@/hooks/use-device-tier";
import { CAMP_PORTRAIT, CAMP_WIDE } from "@/lib/english/world";

type Size = { w: number; h: number };
type Point = { x: number; y: number };

const IMAGES = {
  portrait: { w: 941, h: 1672 },
  wide: { w: 1536, h: 1024 },
} as const;

/** Où sont les lieux sur chaque peinture, en fraction de l'image. */
export const CAMP_SPOTS = {
  journey: { portrait: { x: 0.11, y: 0.57 }, wide: { x: 0.075, y: 0.64 } },
  passport: { portrait: { x: 0.21, y: 0.44 }, wide: { x: 0.18, y: 0.5 } },
  // L'étage du bus, plein de livres : la porte, plus bas, passerait sous la bulle de Pio.
  wordBook: { portrait: { x: 0.8, y: 0.34 }, wide: { x: 0.84, y: 0.33 } },
} as const satisfies Record<string, { portrait: Point; wide: Point }>;

export type CampSpotKey = keyof typeof CAMP_SPOTS;

/** Le même choix que la `<source>` du `<picture>` : couché dès que l'écran est plus large que haut. */
export function campShape(frame: Size): "portrait" | "wide" {
  return frame.w >= frame.h ? "wide" : "portrait";
}

/** La position à l'écran d'un point de la peinture, sous `object-cover` centré. */
export function coverPoint(frame: Size, image: Size, point: Point): { left: number; top: number } {
  const scale = Math.max(frame.w / image.w, frame.h / image.h);
  const drawnW = image.w * scale;
  const drawnH = image.h * scale;
  return {
    left: (frame.w - drawnW) / 2 + point.x * drawnW,
    top: (frame.h - drawnH) / 2 + point.y * drawnH,
  };
}

/** La place d'un lieu dans ce cadre, gardée à `margin` pixels des bords. */
export function spotPosition(frame: Size, key: CampSpotKey, margin = 52): { left: number; top: number } {
  const shape = campShape(frame);
  const p = coverPoint(frame, IMAGES[shape], CAMP_SPOTS[key][shape]);
  return {
    left: Math.min(Math.max(p.left, margin), frame.w - margin),
    top: Math.min(Math.max(p.top, margin + 60), frame.h - margin),
  };
}

export function CampBackdrop() {
  const tier = useDeviceTier();
  if (tier !== "full") {
    return (
      <div aria-hidden className="absolute inset-0 bg-[linear-gradient(180deg,#5cb8f0_0%,#a9dcf7_38%,#f2c14e_52%,#e3a52f_100%)]" />
    );
  }
  return (
    <picture>
      <source media="(min-aspect-ratio: 1/1)" srcSet={CAMP_WIDE} />
      <img
        src={CAMP_PORTRAIT}
        alt=""
        aria-hidden
        draggable={false}
        className="absolute inset-0 h-full w-full select-none object-cover"
      />
    </picture>
  );
}

/**
 * Un lieu du camp : un halo doré qui respire sur la chose peinte, et une
 * pancarte en bois avec son icône et son nom anglais. Le nom français est
 * pour l'adulte et le lecteur d'écran (`aria-label`).
 */
export function CampSpot({
  position,
  href,
  icon,
  label,
  ariaLabel,
  badge,
  delay = 0,
}: {
  position: { left: number; top: number };
  href: string;
  icon: ReactNode;
  label: string;
  ariaLabel: string;
  badge?: number;
  delay?: number;
}) {
  return (
    <motion.div
      className="absolute z-20 -translate-x-1/2 -translate-y-1/2"
      style={position}
      initial={{ scale: 0.4, opacity: 0 }}
      animate={{ scale: 1, opacity: 1 }}
      transition={{ delay, type: "spring", stiffness: 260, damping: 16 }}
    >
      <Link
        href={href}
        aria-label={ariaLabel}
        className="group relative flex flex-col items-center rounded-3xl outline-none focus-visible:ring-4 focus-visible:ring-white/80"
      >
        <motion.span
          aria-hidden
          className="absolute -inset-5 rounded-full bg-[radial-gradient(circle,rgba(253,224,71,0.75)_0%,rgba(253,224,71,0.3)_45%,rgba(253,224,71,0)_70%)]"
          animate={{ opacity: [0.5, 1, 0.5], scale: [0.92, 1.08, 0.92] }}
          transition={{ duration: 2.6, repeat: Infinity, ease: "easeInOut", delay }}
        />
        <motion.span
          className="relative flex flex-col items-center"
          animate={{ y: [0, -4, 0] }}
          transition={{ duration: 3, repeat: Infinity, ease: "easeInOut", delay: delay + 0.4 }}
        >
          <span
            className="btn-chunky relative flex h-14 w-14 items-center justify-center rounded-full border-[3px] border-white bg-gradient-to-b from-amber-300 to-orange-500 text-white shadow-lg transition-transform group-active:scale-95 sm:h-16 sm:w-16"
            style={{ "--btn-depth": "#9a3412" } as React.CSSProperties}
          >
            {icon}
            {badge !== undefined && badge > 0 && (
              <span className="absolute -right-1.5 -top-1.5 flex h-6 min-w-6 items-center justify-center rounded-full border-2 border-white bg-red-600 px-1 font-display text-xs font-black text-white">
                {badge}
              </span>
            )}
          </span>
          <span
            lang="en"
            className="mt-1 whitespace-nowrap rounded-lg border-2 border-amber-900/60 bg-gradient-to-b from-amber-200 to-amber-400 px-2.5 py-0.5 font-display text-[13px] font-black text-amber-950 shadow-md sm:text-sm"
          >
            {label}
          </span>
        </motion.span>
      </Link>
    </motion.div>
  );
}
