"use client";

import { useMemo, useSyncExternalStore } from "react";
import {
  classModeSnapshot,
  parseClassMode,
  subscribeClassMode,
  type ClassModeState,
} from "@/lib/class-mode";

/**
 * L'état du mode classe de cet appareil (`lib/class-mode.ts`), suivi sans
 * état posé dans un effet. `undefined` au rendu serveur : la page attend le
 * navigateur avant de décider.
 */
export function useClassMode(): ClassModeState | null | undefined {
  const raw = useSyncExternalStore(
    subscribeClassMode,
    classModeSnapshot,
    () => undefined as unknown as string | null,
  );
  return useMemo(() => (raw === undefined ? undefined : parseClassMode(raw)), [raw]);
}
