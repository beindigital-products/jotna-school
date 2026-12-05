"use client";

import { useEffect, useState } from "react";
import { CodeModule, resetCodingProgress } from "@/components/coding/code-module";
import { SHOP_ITEMS } from "@/convex/gameCatalog";

/** Les objets de Bitou, pour les voir au camp sans compte ni cauris. */
const BITOU_ITEMS = SHOP_ITEMS.filter((item) => item.owner === "bitou").map((item) => item.id);
import { preloadAll, setSoundEnabledLocal } from "@/lib/sounds";

/**
 * La page de démonstration : le module, plus une petite barre d'outils.
 *
 * Dans l'application, les bruitages suivent le réglage des sons de l'élève,
 * coupé par défaut. Ici ils sont allumés d'office, avec un bouton pour les
 * couper : une démonstration muette ne montre pas le jeu. La voix des
 * énoncés, elle, joue toujours.
 */
export function CodeDemo() {
  const [sounds, setSounds] = useState(true);
  const [run, setRun] = useState(0);
  const [tools, setTools] = useState(false);
  const [items, setItems] = useState(false);

  useEffect(() => {
    setSoundEnabledLocal(sounds);
    if (sounds) void preloadAll();
  }, [sounds]);

  return (
    <main className="min-h-dvh bg-savanna-night">
      <CodeModule key={run} ownedItemIds={items ? BITOU_ITEMS : undefined} />
      {/* Les outils de la démo, repliés derrière un petit bouton : ouverts, ils
          couvriraient la colonne de droite des cartes de jeu. */}
      <div className="fixed bottom-[calc(env(safe-area-inset-bottom,0px)+6.5rem)] left-1 z-[60] flex flex-col items-start gap-1.5 text-[11px] font-semibold text-white">
        {tools && (
          <>
            <button
              type="button"
              onClick={() => {
                resetCodingProgress();
                setRun((value) => value + 1);
                setTools(false);
              }}
              className="rounded-full bg-black/70 px-3 py-1.5"
            >
              Recommencer
            </button>
            <button
              type="button"
              onClick={() => setSounds((value) => !value)}
              aria-pressed={sounds}
              className="rounded-full bg-black/70 px-3 py-1.5"
            >
              Bruitages : {sounds ? "oui" : "non"}
            </button>
            <button
              type="button"
              onClick={() => setItems((value) => !value)}
              aria-pressed={items}
              className="rounded-full bg-black/70 px-3 py-1.5"
            >
              Objets de Bitou : {items ? "oui" : "non"}
            </button>
          </>
        )}
        <button
          type="button"
          onClick={() => setTools((value) => !value)}
          aria-expanded={tools}
          aria-label="Outils de la démo"
          className="flex size-7 items-center justify-center rounded-full bg-black/40 opacity-60 hover:opacity-100"
        >
          ⋯
        </button>
      </div>
    </main>
  );
}
