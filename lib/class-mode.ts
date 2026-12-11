/**
 * LE MODE CLASSE — une tablette, toute une classe.
 *
 * Beaucoup d'écoles n'ont qu'un appareil par classe. Le professeur le prépare
 * depuis la page de sa classe : l'appareil garde la liste des élèves avec leur
 * code de connexion (celui que le professeur imprime déjà et distribue), puis
 * s'ouvre sur `/classe`, une grille de prénoms. L'enfant touche son prénom,
 * joue, puis touche « J'ai fini » : l'appareil le déconnecte et revient à la
 * grille pour le suivant.
 *
 * CE QUI EST GARDÉ, ET OÙ : dans le `localStorage` de cet appareil seulement,
 * jamais envoyé ailleurs. Ce sont les codes que la classe a déjà sur papier ;
 * un appareil de classe les connaît comme le tableau où ils sont affichés.
 * « Quitter le mode classe » les efface.
 */

export const CLASS_MODE_KEY = "jotna.classMode.v1";

export type ClassModeStudent = { studentId: string; name: string; code: string };

export type ClassModeState = {
  classId: string;
  title: string;
  students: ClassModeStudent[];
  setAt: number;
  /** L'élève dont c'est le tour, s'il y en a un. */
  turn?: { studentId: string; name: string; startedAt: number } | null;
};

function storage(): Storage | null {
  try {
    return typeof window === "undefined" ? null : window.localStorage;
  } catch {
    return null;
  }
}

const listeners = new Set<() => void>();

/** Pour `useSyncExternalStore` : prévenu à chaque écriture de cet onglet. */
export function subscribeClassMode(listener: () => void): () => void {
  listeners.add(listener);
  const onStorage = (e: StorageEvent) => {
    if (e.key === CLASS_MODE_KEY) listener();
  };
  if (typeof window !== "undefined") window.addEventListener("storage", onStorage);
  return () => {
    listeners.delete(listener);
    if (typeof window !== "undefined") window.removeEventListener("storage", onStorage);
  };
}

/** La valeur brute, stable tant qu'elle ne change pas (une chaîne). */
export function classModeSnapshot(): string | null {
  return storage()?.getItem(CLASS_MODE_KEY) ?? null;
}

function notify() {
  for (const l of listeners) l();
}

export function parseClassMode(raw: string | null): ClassModeState | null {
  if (!raw) return null;
  try {
    const parsed = JSON.parse(raw) as ClassModeState;
    if (!parsed || !Array.isArray(parsed.students) || typeof parsed.classId !== "string") {
      return null;
    }
    return parsed;
  } catch {
    return null;
  }
}

export function readClassMode(): ClassModeState | null {
  return parseClassMode(classModeSnapshot());
}

export function writeClassMode(state: ClassModeState): void {
  storage()?.setItem(CLASS_MODE_KEY, JSON.stringify(state));
  notify();
}

export function startClassMode(
  classId: string,
  title: string,
  students: ClassModeStudent[],
  now = Date.now(),
): ClassModeState {
  const state: ClassModeState = {
    classId,
    title,
    students: students
      .filter((s) => s.code.trim().length > 0)
      .sort((a, b) => a.name.localeCompare(b.name, "fr")),
    setAt: now,
    turn: null,
  };
  writeClassMode(state);
  return state;
}

export function setTurn(student: ClassModeStudent | null, now = Date.now()): void {
  const state = readClassMode();
  if (!state) return;
  writeClassMode({
    ...state,
    turn: student ? { studentId: student.studentId, name: student.name, startedAt: now } : null,
  });
}

export function stopClassMode(): void {
  storage()?.removeItem(CLASS_MODE_KEY);
  notify();
}

/** Les minutes jouées pendant ce tour, pour le bandeau. */
export function turnMinutes(state: ClassModeState | null, now = Date.now()): number | null {
  if (!state?.turn) return null;
  return Math.max(0, Math.floor((now - state.turn.startedAt) / 60000));
}
