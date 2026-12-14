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
  "capteur-lumiere": "le capteur de lumière",
  levier: "le levier",
  "fil-cuivre": "le fil de cuivre",
  ficelle: "la ficelle",
  interrupteur: "l'interrupteur",
  batterie: "la batterie",
  "panneau-solaire": "le panneau solaire",
  moteur: "le moteur",
  courroie: "la courroie",
  elastique: "l'élastique",
  "cadre-triangle": "le cadre en triangle",
  "cadre-carre": "le cadre carré",
  "capteur-distance": "le capteur de distance",
  lance: "la lance à incendie",
  "engrenage-fort": "l'engrenage fort",
  "engrenage-rapide": "l'engrenage rapide",
  "boite-vitesses": "la boîte de vitesses",
  "capteur-ligne": "le capteur de ligne",
  bielle: "la bielle",
  came: "la came",
  cremaillere: "la crémaillère",
  renfort: "le renfort en métal",
  ruban: "le ruban adhésif",
  camera: "la caméra",
};

/** Une roue dentée, pour les engrenages. */
function Gear({ cx, cy, r, teeth, fill }: { cx: number; cy: number; r: number; teeth: number; fill: string }) {
  return (
    <g>
      {Array.from({ length: teeth }, (_, i) => {
        const a = (i / teeth) * Math.PI * 2;
        return (
          <rect
            key={i}
            x={cx - 3}
            y={cy - r - 5}
            width="6"
            height="8"
            fill={fill}
            transform={`rotate(${(a * 180) / Math.PI} ${cx} ${cy})`}
          />
        );
      })}
      <circle cx={cx} cy={cy} r={r} fill={fill} />
      <circle cx={cx} cy={cy} r={r / 3} fill="#fff8e6" />
    </g>
  );
}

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
      {part === "levier" && (
        <g>
          <path d="M6 52 L58 20" stroke="#a5602c" strokeWidth="7" strokeLinecap="round" />
          <path d="M30 40 L22 56 H40 Z" fill="#7d8590" />
          <rect x="48" y="8" width="14" height="12" rx="2" fill="#5d6f50" />
          <path d="M6 52 v-10" stroke="#f0a030" strokeWidth="4" strokeLinecap="round" />
        </g>
      )}
      {part === "fil-cuivre" && (
        <g fill="none" strokeLinecap="round">
          <path d="M8 44 C 18 10, 30 58, 40 24 S 56 30, 58 14" stroke="#c8773a" strokeWidth="6" />
          <circle cx="8" cy="44" r="5" fill="#3a3f47" />
          <circle cx="58" cy="14" r="5" fill="#3a3f47" />
        </g>
      )}
      {part === "ficelle" && (
        <g fill="none" strokeLinecap="round">
          <path d="M8 44 C 18 10, 30 58, 40 24 S 56 30, 58 14" stroke="#e8dcc0" strokeWidth="6" />
          <path d="M8 44 C 18 10, 30 58, 40 24 S 56 30, 58 14" stroke="#b9a47a" strokeWidth="2" strokeDasharray="3 4" />
        </g>
      )}
      {part === "interrupteur" && (
        <g>
          <rect x="10" y="16" width="44" height="32" rx="6" fill="#f4f1ea" stroke="#9aa3ad" strokeWidth="3" />
          <rect x="30" y="22" width="16" height="20" rx="4" fill="#5fd38a" />
          <circle cx="20" cy="32" r="4" fill="#9aa3ad" />
        </g>
      )}
      {part === "batterie" && (
        <g>
          <rect x="10" y="16" width="44" height="36" rx="6" fill="#3a3f47" />
          <rect x="54" y="28" width="5" height="12" rx="2" fill="#c9ced6" />
          <rect x="15" y="21" width="9" height="26" rx="2" fill="#5fd38a" />
          <rect x="27" y="21" width="9" height="26" rx="2" fill="#5fd38a" />
          <rect x="39" y="21" width="9" height="26" rx="2" fill="#5fd38a" opacity="0.35" />
        </g>
      )}
      {part === "panneau-solaire" && (
        <g>
          <circle cx="52" cy="12" r="8" fill="#ffd34d" />
          <path d="M8 50 L20 22 H56 L44 50 Z" fill="#2f5fa8" stroke="#c9ced6" strokeWidth="3" />
          <path d="M14 36 H50 M26 22 L20 50 M38 22 L32 50" stroke="#8fb8f0" strokeWidth="2" />
          <rect x="28" y="50" width="6" height="10" fill="#7d8590" />
        </g>
      )}
      {part === "moteur" && (
        <g>
          <rect x="10" y="18" width="36" height="30" rx="8" fill="#7d8590" />
          <rect x="14" y="22" width="28" height="4" rx="2" fill="#5a6270" />
          <rect x="14" y="30" width="28" height="4" rx="2" fill="#5a6270" />
          <rect x="14" y="38" width="28" height="4" rx="2" fill="#5a6270" />
          <rect x="46" y="30" width="12" height="6" rx="2" fill="#f0a030" />
        </g>
      )}
      {(part === "courroie" || part === "elastique") && (
        <g fill="none">
          <circle cx="18" cy="32" r="10" fill="#7d8590" />
          <circle cx="48" cy="32" r="6" fill="#7d8590" />
          <path
            d="M18 21 L48 25 M18 43 L48 39"
            stroke={part === "courroie" ? "#2b2f36" : "#e8b0c8"}
            strokeWidth={part === "courroie" ? 6 : 3}
            strokeLinecap="round"
          />
        </g>
      )}
      {part === "cadre-triangle" && (
        <path d="M32 8 L58 54 H6 Z" fill="none" stroke="#a5602c" strokeWidth="7" strokeLinejoin="round" />
      )}
      {part === "cadre-carre" && (
        <rect x="10" y="10" width="44" height="44" fill="none" stroke="#a5602c" strokeWidth="7" strokeLinejoin="round" />
      )}
      {part === "capteur-distance" && (
        <g>
          <rect x="4" y="22" width="22" height="20" rx="5" fill="#2f5fa8" />
          <circle cx="15" cy="32" r="6" fill="#1d2430" />
          <path d="M32 22 a14 14 0 0 1 0 20 M40 16 a22 22 0 0 1 0 32 M48 10 a30 30 0 0 1 0 44" fill="none" stroke="#7ec8f5" strokeWidth="4" strokeLinecap="round" />
        </g>
      )}
      {part === "lance" && (
        <g>
          <path d="M6 40 C 18 40, 22 30, 34 30" stroke="#c0392b" strokeWidth="8" fill="none" strokeLinecap="round" />
          <rect x="32" y="25" width="16" height="10" rx="2" fill="#9aa3ad" />
          <path d="M50 30 l10 -8 M50 30 l12 0 M50 30 l10 8" stroke="#7ec8f5" strokeWidth="3" strokeLinecap="round" />
        </g>
      )}
      {part === "engrenage-fort" && (
        <g>
          <Gear cx={40} cy={36} r={18} teeth={12} fill="#7d8590" />
          <Gear cx={12} cy={18} r={7} teeth={6} fill="#f0a030" />
        </g>
      )}
      {part === "engrenage-rapide" && (
        <g>
          <Gear cx={22} cy={36} r={18} teeth={12} fill="#f0a030" />
          <Gear cx={52} cy={18} r={7} teeth={6} fill="#7d8590" />
        </g>
      )}
      {part === "boite-vitesses" && (
        <g>
          <rect x="8" y="14" width="48" height="40" rx="8" fill="#5a6270" />
          <path d="M20 24 v20 M32 24 v20 M44 24 v20 M20 34 h24" stroke="#fff8e6" strokeWidth="4" strokeLinecap="round" />
          <circle cx="44" cy="24" r="5" fill="#f0a030" />
        </g>
      )}
      {part === "capteur-ligne" && (
        <g>
          <rect x="6" y="40" width="52" height="10" rx="2" fill="#1d2430" />
          <rect x="12" y="14" width="40" height="18" rx="6" fill="#3fa7a3" />
          <circle cx="22" cy="32" r="5" fill="#ff5a4e" />
          <circle cx="42" cy="32" r="5" fill="#ff5a4e" />
        </g>
      )}
      {part === "bielle" && (
        <g>
          <circle cx="18" cy="44" r="12" fill="#5a6270" />
          <circle cx="22" cy="38" r="3" fill="#f0a030" />
          <path d="M22 38 L48 16" stroke="#f0a030" strokeWidth="6" strokeLinecap="round" />
          <rect x="42" y="8" width="14" height="16" rx="3" fill="#3d8fd6" />
        </g>
      )}
      {part === "came" && (
        <g>
          <path d="M14 40 a16 16 0 1 0 22 -16 q12 -8 16 6 q4 12 -10 14 z" fill="#5a6270" />
          <circle cx="28" cy="40" r="4" fill="#fff8e6" />
          <rect x="40" y="6" width="8" height="18" rx="2" fill="#f0a030" />
        </g>
      )}
      {part === "cremaillere" && (
        <g>
          <rect x="8" y="46" width="48" height="8" fill="#f0a030" />
          {[12, 20, 28, 36, 44, 52].map((x) => (
            <rect key={x} x={x - 3} y="40" width="6" height="7" fill="#f0a030" />
          ))}
          <Gear cx={32} cy={24} r={10} teeth={8} fill="#5a6270" />
        </g>
      )}
      {part === "renfort" && (
        <g>
          <path d="M8 50 L32 12 L56 50 Z" fill="none" stroke="#7d8590" strokeWidth="7" strokeLinejoin="round" />
          <path d="M20 50 L32 30 L44 50" fill="none" stroke="#9aa3ad" strokeWidth="5" />
        </g>
      )}
      {part === "ruban" && (
        <g>
          <circle cx="32" cy="32" r="20" fill="#e9d79a" />
          <circle cx="32" cy="32" r="9" fill="#fff8e6" />
          <path d="M44 46 L58 54" stroke="#e9d79a" strokeWidth="8" />
        </g>
      )}
      {part === "camera" && (
        <g>
          <rect x="8" y="18" width="48" height="32" rx="8" fill="#2f5fa8" />
          <circle cx="32" cy="34" r="11" fill="#1d2430" />
          <circle cx="32" cy="34" r="5" fill="#8fd0ff" />
          <rect x="14" y="12" width="12" height="8" rx="2" fill="#2f5fa8" />
        </g>
      )}
      {part === "capteur-lumiere" && (
        <g>
          <rect x="14" y="30" width="36" height="24" rx="6" fill="#3fa7a3" />
          <circle cx="32" cy="42" r="7" fill="#1d2430" />
          <circle cx="32" cy="42" r="3" fill="#ffd34d" />
          <path d="M40 6 a13 13 0 1 0 12 18 a10 10 0 1 1 -12 -18 z" fill="#ffd34d" />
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
const WASTE_EMOJI: Record<string, string> = { bouteille: "🧴", canette: "🥤", conserve: "🥫", journal: "📰", bocal: "🫙", sac: "🛍️" };
const BIN_DOT: Record<string, string> = { plastique: "#f6c452", metal: "#9aa3ad", papier: "#3d8fd6", verre: "#4caf50" };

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
        <svg viewBox="0 0 64 64" className={className} aria-hidden>
          <text x="32" y="47" textAnchor="middle" fontSize="44" fontWeight="800" fill="currentColor" fontFamily="inherit">
            ×{id.slice(-1)}
          </text>
        </svg>
      );
    case "until-obstacle":
    case "if-obstacle":
      return <PartIcon part="capteur-obstacle" className={className} />;
    case "until-green":
      return <span className={`${className} inline-block rounded-md border-2 border-white bg-[#6ab04c] shadow`} />;
    case "if-red":
      return <span className={`${className} inline-block rounded-md border-2 border-white bg-[#e74c3c] shadow`} />;
    case "recharge":
      return <PartIcon part="panneau-solaire" className={className} />;
    case "until-near-1":
    case "until-near-2":
    case "until-near-3":
    case "if-near-2":
      return <PartIcon part="capteur-distance" className={className} />;
    case "else":
      return (
        <svg viewBox="0 0 24 24" className={className} aria-hidden>
          <path d="M4 6 h10 M4 18 h10 M14 6 l6 6 -6 6" fill="none" stroke="currentColor" strokeWidth="2.6" strokeLinecap="round" strokeLinejoin="round" />
        </svg>
      );
    case "count":
      return (
        <svg viewBox="0 0 64 64" className={className} aria-hidden>
          <rect x="6" y="14" width="52" height="36" rx="8" fill="#2f5fa8" />
          <text x="32" y="43" textAnchor="middle" fontSize="26" fontWeight="800" fill="#fff8e6" fontFamily="inherit">
            +1
          </text>
        </svg>
      );
    case "repeat-count":
      return (
        <svg viewBox="0 0 64 64" className={className} aria-hidden>
          <text x="32" y="45" textAnchor="middle" fontSize="40" fontWeight="800" fill="currentColor" fontFamily="inherit">
            ×n
          </text>
        </svg>
      );
    case "define":
    case "call":
      return (
        <svg viewBox="0 0 64 64" className={className} aria-hidden>
          <rect x="8" y="10" width="40" height="12" rx="4" fill="#8e5bd0" />
          <rect x="16" y="26" width="40" height="12" rx="4" fill="#b48be8" />
          <rect x="8" y="42" width="40" height="12" rx="4" fill="#8e5bd0" />
          {id === "define" && <path d="M54 8 l6 6 -16 16 h-6 v-6 z" fill="#f0a030" />}
        </svg>
      );
    case "gear-slow":
      return <PartIcon part="engrenage-fort" className={className} />;
    case "gear-fast":
      return <PartIcon part="engrenage-rapide" className={className} />;
    case "when-button":
      return (
        <svg viewBox="0 0 64 64" className={className} aria-hidden>
          <circle cx="32" cy="34" r="24" fill="#5a6270" />
          <circle cx="32" cy="32" r="16" fill="#e74c3c" />
          <circle cx="27" cy="27" r="5" fill="#ff8a7a" />
        </svg>
      );
    case "when-obstacle":
      return <PartIcon part="capteur-obstacle" className={className} />;
    case "when-dark":
      return (
        <svg viewBox="0 0 64 64" className={className} aria-hidden>
          <rect x="2" y="2" width="60" height="60" rx="12" fill="#1e2a4a" />
          <path d="M36 12 a20 20 0 1 0 16 30 a16 16 0 1 1 -16 -30 z" fill="#ffd34d" />
          <circle cx="16" cy="16" r="2.5" fill="#fff" />
          <circle cx="50" cy="20" r="2" fill="#fff" />
        </svg>
      );
    case "when-green":
      return <span className={`${className} inline-block rounded-md border-2 border-white bg-[#6ab04c] shadow`} />;
    case "go":
      return (
        <svg viewBox="0 0 24 24" className={className} aria-hidden>
          <path d="M6 3 L21 12 L6 21 Z" fill="currentColor" />
        </svg>
      );
    case "stop":
      return (
        <svg viewBox="0 0 64 64" className={className} aria-hidden>
          <path d="M22 4 h20 l18 18 v20 l-18 18 h-20 l-18 -18 v-20 z" fill="#e74c3c" />
          <rect x="18" y="27" width="28" height="10" rx="3" fill="#fff" />
        </svg>
      );
    case "end":
      return (
        <svg viewBox="0 0 24 24" className={className} aria-hidden>
          <path d="M5 4 v16 M5 4 h12 l-3 4 3 4 H5" fill="none" stroke="currentColor" strokeWidth="2.6" strokeLinejoin="round" />
        </svg>
      );
    case "forward-2":
    case "forward-3":
      return (
        <svg viewBox="0 0 24 24" className={className} aria-hidden>
          <path d="M9 2 L16 10 H12 V22 H6 V10 H2 Z" fill="currentColor" />
          <text x="19" y="21" textAnchor="middle" fontSize="11" fontWeight="800" fill="currentColor" fontFamily="inherit">
            {id === "forward-2" ? "2" : "3"}
          </text>
        </svg>
      );
    case "until-near-2-twice":
      return <PartIcon part="capteur-distance" className={className} />;
    case "if-line-ahead":
    case "if-line-left":
    case "if-line-right":
      return <PartIcon part="capteur-ligne" className={className} />;
    case "operate":
      return <PartIcon part="cremaillere" className={className} />;
    default:
      if (id.startsWith("ex-")) {
        // Un exemple pour le trieur : le déchet, et la couleur de son bac.
        const [, item, bin] = id.split("-");
        return (
          <span className={`${className} relative inline-flex items-center justify-center text-2xl leading-none`} aria-hidden>
            {WASTE_EMOJI[item] ?? "♻️"}
            <span className="absolute -bottom-0.5 -right-0.5 size-3 rounded-full border border-white" style={{ background: BIN_DOT[bin] }} />
          </span>
        );
      }
      return null;
  }
}
