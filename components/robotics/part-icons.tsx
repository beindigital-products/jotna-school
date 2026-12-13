/* eslint-disable @next/next/no-img-element -- export statique : les images ne passent pas par next/image. */
/**
 * LES DESSINS DES PIÈCES ET DES CARTES DU MODULE ROBOTIQUE.
 *
 * Règle CI (`AGENTS.md`) : une tuile qui nomme une chose montre son image et
 * garde son nom écrit. Les pièces du robot sont dessinées ici, en SVG (rien à
 * télécharger, net à toute taille). L'arrosoir, la mangue, le seau et la
 * graine viennent du catalogue `lib/item-images.ts`, comme partout ailleurs.
 */

import { itemImageSrc } from "@/lib/item-images";
import type { CardId } from "@/lib/robotics/cards";
import type { Part } from "@/lib/robotics/engine";

export const PART_LABEL: Record<Part, string> = {
  roues: "les roues",
  pile: "la pile",
  pince: "la pince",
  arrosoir: "l'arrosoir",
  lampe: "la lampe",
  "capteur-obstacle": "le capteur d'obstacle",
  "capteur-couleur": "le capteur de couleur",
};

export function PartIcon({ part, className = "size-12" }: { part: Part; className?: string }) {
  if (part === "arrosoir") {
    return <img src={itemImageSrc("arrosoir")} alt="" className={`${className} object-contain`} draggable={false} />;
  }
  if (part === "lampe") {
    return <img src={itemImageSrc("lampe")} alt="" className={`${className} object-contain`} draggable={false} />;
  }
  return (
    <svg viewBox="0 0 64 64" className={className} aria-hidden>
      {part === "roues" && (
        <g>
          <circle cx="20" cy="38" r="15" fill="#2b2f36" />
          <circle cx="20" cy="38" r="6" fill="#f0a030" />
          <circle cx="46" cy="38" r="15" fill="#2b2f36" />
          <circle cx="46" cy="38" r="6" fill="#f0a030" />
          <rect x="18" y="35" width="30" height="6" rx="3" fill="#7d8590" />
        </g>
      )}
      {part === "pile" && (
        <g>
          <rect x="16" y="14" width="32" height="44" rx="6" fill="#3a3f47" />
          <rect x="26" y="7" width="12" height="8" rx="2" fill="#c9ced6" />
          <rect x="16" y="14" width="32" height="18" rx="6" fill="#f2c230" />
          <rect x="19" y="40" width="26" height="4" rx="2" fill="#5fd38a" />
          <rect x="19" y="47" width="18" height="4" rx="2" fill="#5fd38a" />
          <path d="M33 18 l-6 9 h5 l-3 8 9-11 h-5 l3-6z" fill="#3a3f47" />
        </g>
      )}
      {part === "pince" && (
        <g fill="none" strokeLinecap="round" strokeLinejoin="round">
          <rect x="8" y="26" width="16" height="12" rx="3" fill="#3fa7a3" />
          <path d="M24 30 L42 18 L54 22" stroke="#f0a030" strokeWidth="6" />
          <path d="M24 34 L42 46 L54 42" stroke="#f0a030" strokeWidth="6" />
        </g>
      )}
      {part === "capteur-obstacle" && (
        <g>
          <path d="M30 32 L62 14 L62 50 Z" fill="#7ec8f5" opacity="0.55" />
          <rect x="4" y="20" width="26" height="24" rx="6" fill="#3fa7a3" />
          <circle cx="13" cy="32" r="6" fill="#1d2430" />
          <circle cx="25" cy="32" r="6" fill="#1d2430" />
          <circle cx="13" cy="32" r="2.5" fill="#7ef0e8" />
          <circle cx="25" cy="32" r="2.5" fill="#7ef0e8" />
        </g>
      )}
      {part === "capteur-couleur" && (
        <g>
          <rect x="16" y="8" width="32" height="22" rx="6" fill="#3fa7a3" />
          <circle cx="32" cy="22" r="6" fill="#1d2430" />
          <path d="M26 30 L16 52 H48 L38 30 Z" fill="#ff6b5a" opacity="0.5" />
          <rect x="8" y="52" width="16" height="8" rx="2" fill="#e74c3c" />
          <rect x="24" y="52" width="16" height="8" rx="2" fill="#f6c452" />
          <rect x="40" y="52" width="16" height="8" rx="2" fill="#6ab04c" />
        </g>
      )}
    </svg>
  );
}

const ROTATE: Partial<Record<CardId, number>> = { up: 0, right: 90, down: 180, left: 270 };

/** Le dessin d'une carte du programme. */
export function CardGlyph({ id, className = "size-8" }: { id: CardId; className?: string }) {
  if (id in ROTATE) {
    return (
      <svg viewBox="0 0 24 24" className={className} aria-hidden style={{ transform: `rotate(${ROTATE[id]}deg)` }}>
        <path d="M12 3 L21 13 H15 V21 H9 V13 H3 Z" fill="currentColor" />
      </svg>
    );
  }
  switch (id) {
    case "forward":
      return (
        <svg viewBox="0 0 24 24" className={className} aria-hidden>
          <path d="M12 2 L20 11 H15 V22 H9 V11 H4 Z" fill="currentColor" />
        </svg>
      );
    case "turn-left":
    case "turn-right":
      return (
        <svg
          viewBox="0 0 24 24"
          className={className}
          aria-hidden
          style={{ transform: id === "turn-right" ? "scaleX(-1)" : undefined }}
        >
          <path d="M18 21 V12 a4 4 0 0 0 -4 -4 H9" fill="none" stroke="currentColor" strokeWidth="3.4" strokeLinecap="round" />
          <path d="M10 3 L4 8 L10 13 Z" fill="currentColor" />
        </svg>
      );
    case "pick":
      return <PartIcon part="pince" className={className} />;
    case "drop":
      return (
        <svg viewBox="0 0 64 64" className={className} aria-hidden>
          <path d="M14 30 h36 l-5 24 h-26 z" fill="#c98b4a" />
          <path d="M32 6 v18 M24 16 l8 8 8-8" stroke="currentColor" strokeWidth="6" fill="none" strokeLinecap="round" strokeLinejoin="round" />
        </svg>
      );
    case "water":
      return <img src={itemImageSrc("arrosoir")} alt="" className={`${className} object-contain`} draggable={false} />;
    case "light-on":
    case "light-off":
      return (
        <svg viewBox="0 0 64 64" className={className} aria-hidden>
          {id === "light-on" && (
            <g stroke="#ffd34d" strokeWidth="5" strokeLinecap="round">
              <path d="M32 2 v6 M8 14 l5 4 M56 14 l-5 4 M4 34 h6 M54 34 h6" />
            </g>
          )}
          <circle cx="32" cy="30" r="15" fill={id === "light-on" ? "#ffd34d" : "#9aa3ad"} />
          <rect x="25" y="44" width="14" height="12" rx="3" fill="#5a6270" />
        </svg>
      );
    case "repeat-2":
    case "repeat-3":
    case "repeat-4":
      return (
        <span className={`${className} inline-flex items-center justify-center font-display text-2xl font-extrabold`}>
          ×{id.slice(-1)}
        </span>
      );
    case "until-obstacle":
    case "if-obstacle":
      return <PartIcon part="capteur-obstacle" className={className} />;
    case "until-green":
      return <span className={`${className} inline-block rounded-md border-2 border-white bg-[#6ab04c] shadow`} />;
    case "if-red":
      return <span className={`${className} inline-block rounded-md border-2 border-white bg-[#e74c3c] shadow`} />;
    case "end":
      return (
        <svg viewBox="0 0 24 24" className={className} aria-hidden>
          <path d="M5 4 v16 M5 4 h12 l-3 4 3 4 H5" fill="none" stroke="currentColor" strokeWidth="2.6" strokeLinejoin="round" />
        </svg>
      );
    default:
      return null;
  }
}

export const FAMILY_STYLE: Record<string, string> = {
  move: "bg-[#3aa0e8] border-[#1f6fb0] text-white",
  act: "bg-[#ffb020] border-[#c77d00] text-[#3a2400]",
  loop: "bg-[#8e5bd6] border-[#5d2fa3] text-white",
  cond: "bg-[#e0567a] border-[#a42a4e] text-white",
  end: "bg-[#6b7280] border-[#3f4652] text-white",
};
