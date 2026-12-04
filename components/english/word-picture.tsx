"use client";

/**
 * CE QU'UN MOT MONTRE : son image du catalogue des tuiles (`public/objets/`),
 * sa couleur, son nombre, sa lettre, ou un pictogramme pour ce qui n'est pas
 * une chose (un geste, un sentiment, un temps qu'il fait). Règle du projet :
 * une chose nommée en CI a son image, et garde son nom écrit (`showLabel`).
 */

import { itemImageSrc } from "@/lib/item-images";
import type { Choice } from "@/lib/english/session";

export function WordPicture({ choice, size = 72 }: { choice: Choice; size?: number }) {
  const word = choice.word;
  if (choice.letter) {
    return (
      <span className="flex items-center justify-center font-display font-black text-sky-800" style={{ width: size, height: size, fontSize: size * 0.62 }}>
        {choice.letter}
      </span>
    );
  }
  if (choice.digit !== null) {
    return (
      <span className="flex items-center justify-center font-display font-black text-amber-800" style={{ width: size, height: size, fontSize: size * (choice.digit >= 100 ? 0.4 : 0.55) }}>
        {choice.digit}
      </span>
    );
  }
  if (word?.pic) {
    // eslint-disable-next-line @next/next/no-img-element -- petite image du catalogue, export statique
    return <img src={itemImageSrc(word.pic)} alt="" draggable={false} style={{ width: size, height: size }} className="rounded-2xl object-contain" />;
  }
  if (word?.color) {
    return (
      <span
        aria-hidden
        className="block rounded-full border-4 border-amber-900/20 shadow-inner"
        style={{ width: size * 0.8, height: size * 0.8, backgroundColor: word.color }}
      />
    );
  }
  return (
    <span aria-hidden className="flex items-center justify-center" style={{ width: size, height: size, fontSize: size * 0.6 }}>
      {word?.symbol ?? "⭐"}
    </span>
  );
}
