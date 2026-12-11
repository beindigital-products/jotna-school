"use client";

import { useEffect, useState } from "react";
import { Users } from "lucide-react";
import { useLogout } from "@/hooks/use-logout";
import { useClassMode } from "@/hooks/use-class-mode";
import { setTurn, turnMinutes } from "@/lib/class-mode";

/**
 * LE BANDEAU DU MODE CLASSE (`lib/class-mode.ts`), sous l'en-tête de l'espace
 * élève : le prénom de l'enfant dont c'est le tour, depuis combien de minutes,
 * et « J'ai fini » qui le déconnecte et rend la tablette au suivant.
 * Invisible hors du mode classe.
 */
export function ClassModeBanner() {
  const state = useClassMode();
  const [now, setNow] = useState(() => Date.now());
  const logout = useLogout("/classe");

  useEffect(() => {
    const id = setInterval(() => setNow(Date.now()), 30_000);
    return () => clearInterval(id);
  }, []);

  if (!state?.turn) return null;
  const first = state.turn.name.trim().split(/\s+/)[0];
  const minutes = turnMinutes(state, now) ?? 0;

  return (
    <div className="border-b border-amber-200/60 bg-amber-100/90">
      <div className="mx-auto flex max-w-5xl items-center justify-between gap-3 px-4 py-2">
        <p className="flex items-center gap-2 text-sm font-semibold text-amber-950">
          <Users className="h-4 w-4" aria-hidden />
          Mode classe · {first}
          {minutes > 0 && <span className="font-normal text-amber-800">· {minutes} min</span>}
        </p>
        <button
          type="button"
          onClick={() => {
            setTurn(null);
            void logout();
          }}
          className="inline-flex min-h-11 items-center rounded-full bg-orange-500 px-4 text-sm font-bold text-white shadow"
        >
          J&apos;ai fini, au suivant
        </button>
      </div>
    </div>
  );
}
