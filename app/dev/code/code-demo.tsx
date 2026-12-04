"use client";

import { useEffect, useState } from "react";
import { CodeModule, resetCodingProgress } from "@/components/coding/code-module";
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

  useEffect(() => {
    setSoundEnabledLocal(sounds);
    if (sounds) void preloadAll();
  }, [sounds]);

  return (
    <main className="min-h-dvh bg-savanna-night">
      <CodeModule key={run} />
      <div className="fixed right-1 top-1/2 z-[60] flex -translate-y-1/2 flex-col items-end gap-1.5 text-[11px] font-semibold text-white opacity-70 hover:opacity-100">
        <button
          type="button"
          onClick={() => {
            resetCodingProgress();
            setRun((value) => value + 1);
          }}
          className="rounded-full bg-black/60 px-3 py-1.5"
        >
          Recommencer
        </button>
        <button
          type="button"
          onClick={() => setSounds((value) => !value)}
          aria-pressed={sounds}
          className="rounded-full bg-black/60 px-3 py-1.5"
        >
          Bruitages : {sounds ? "oui" : "non"}
        </button>
      </div>
    </main>
  );
}
