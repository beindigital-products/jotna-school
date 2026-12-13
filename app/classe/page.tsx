"use client";

import { useEffect, useRef, useState } from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { useAuthActions } from "@convex-dev/auth/react";
import { useConvexAuth } from "convex/react";
import { LogOut, Users } from "lucide-react";
import { Brand } from "@/components/landing/brand";
import { useLogout } from "@/hooks/use-logout";
import { useClassMode } from "@/hooks/use-class-mode";
import {
  setTurn,
  stopClassMode,
  type ClassModeStudent,
} from "@/lib/class-mode";

/** Des couleurs vives pour les pastilles, choisies par la première lettre. */
const TILE_COLORS = [
  "bg-orange-500",
  "bg-sky-500",
  "bg-emerald-500",
  "bg-fuchsia-500",
  "bg-amber-500",
  "bg-teal-500",
  "bg-rose-500",
  "bg-indigo-500",
];

function colorFor(name: string): string {
  const code = name.trim().toUpperCase().charCodeAt(0) || 0;
  return TILE_COLORS[code % TILE_COLORS.length];
}

/**
 * LA GRILLE DU MODE CLASSE (`lib/class-mode.ts`) : chaque élève touche son
 * prénom pour entrer, et revient ici quand il a fini.
 *
 * Quitter demande d'appuyer longtemps (trois secondes) : un enfant qui touche
 * tout ne sort pas du mode classe par accident, un adulte y arrive sans code.
 */
export default function ClassModePage() {
  const router = useRouter();
  const { signIn } = useAuthActions();
  const { isAuthenticated, isLoading } = useConvexAuth();
  const logoutHere = useLogout("/classe");
  const state = useClassMode();
  const [busy, setBusy] = useState<string | null>(null);
  const [error, setError] = useState<string | null>(null);

  async function enter(student: ClassModeStudent) {
    setError(null);
    setBusy(student.studentId);
    try {
      await signIn("password", {
        email: student.code,
        password: student.code.toUpperCase(),
        flow: "signIn",
      });
      setTurn(student);
      router.replace("/post-auth");
    } catch {
      setError(
        `Le code de ${student.name} ne marche plus. Le professeur doit préparer à nouveau la tablette.`,
      );
      setBusy(null);
    }
  }

  if (state === undefined || isLoading) {
    return <main className="min-h-screen bg-[#fff7e0]" aria-busy="true" />;
  }

  if (!state) {
    return (
      <main className="flex min-h-screen flex-col items-center justify-center gap-4 bg-[#fff7e0] p-6 text-center">
        <Brand href="/" size="md" />
        <h1 className="font-display text-2xl font-bold text-amber-950">Mode classe</h1>
        <p className="max-w-md text-amber-900">
          Cette tablette n&apos;est pas encore préparée. Le professeur ouvre la
          page de sa classe et touche « Mode classe ».
        </p>
        <Link
          href="/login"
          className="inline-flex min-h-11 items-center rounded-full bg-orange-500 px-5 font-bold text-white"
        >
          Se connecter
        </Link>
      </main>
    );
  }

  // Quelqu'un est encore connecté (retour arrière, tour pas fini).
  if (isAuthenticated) {
    return (
      <main className="flex min-h-screen flex-col items-center justify-center gap-4 bg-[#fff7e0] p-6 text-center">
        <h1 className="font-display text-2xl font-bold text-amber-950">
          {state.turn ? `C'est le tour de ${state.turn.name.split(/\s+/)[0]}` : "Quelqu'un est connecté"}
        </h1>
        <div className="flex flex-wrap justify-center gap-3">
          <Link
            href="/student/home"
            className="inline-flex min-h-12 items-center rounded-full bg-orange-500 px-6 font-bold text-white"
          >
            Continuer à jouer
          </Link>
          <button
            type="button"
            onClick={() => {
              setTurn(null);
              void logoutHere();
            }}
            className="inline-flex min-h-12 items-center rounded-full border-2 border-amber-700 px-6 font-bold text-amber-900"
          >
            J&apos;ai fini, au suivant
          </button>
        </div>
      </main>
    );
  }

  return (
    <main className="min-h-screen bg-[linear-gradient(180deg,#bfe6fb_0%,#f9efd2_45%,#f6dfa4_100%)] px-4 pb-10 pt-[max(1rem,env(safe-area-inset-top))]">
      <header className="mx-auto flex max-w-5xl items-center justify-between gap-3 py-3">
        <Brand href="/classe" size="md" />
        <p className="flex items-center gap-2 font-display text-lg font-bold text-amber-950">
          <Users className="h-5 w-5" aria-hidden />
          {state.title}
        </p>
      </header>

      <h1 className="mx-auto max-w-5xl py-4 text-center font-display text-3xl font-bold text-amber-950">
        Touche ton prénom
      </h1>

      {error && (
        <p role="alert" className="mx-auto mb-4 max-w-xl rounded-xl bg-red-50 p-3 text-center text-red-800">
          {error}
        </p>
      )}

      <ul className="mx-auto grid max-w-5xl grid-cols-2 gap-3 sm:grid-cols-3 lg:grid-cols-4">
        {state.students.map((student) => {
          const first = student.name.trim().split(/\s+/)[0] ?? student.name;
          return (
            <li key={student.studentId}>
              <button
                type="button"
                disabled={busy !== null}
                onClick={() => enter(student)}
                className="flex w-full flex-col items-center gap-2 rounded-3xl bg-white/90 p-4 shadow-md outline-none transition active:scale-95 focus-visible:ring-4 focus-visible:ring-orange-400 disabled:opacity-60"
              >
                <span
                  aria-hidden
                  className={`flex h-16 w-16 items-center justify-center rounded-full font-display text-3xl font-bold text-white ${colorFor(first)}`}
                >
                  {first.charAt(0).toUpperCase()}
                </span>
                <span className="break-words text-center font-display text-xl font-bold text-amber-950">
                  {first}
                </span>
                <span className="sr-only">{student.name}</span>
                {busy === student.studentId && (
                  <span className="text-sm text-amber-800">On y va…</span>
                )}
              </button>
            </li>
          );
        })}
      </ul>

      <div className="mx-auto mt-10 flex max-w-5xl justify-center">
        <HoldToExit
          onExit={() => {
            stopClassMode();
          }}
        />
      </div>
    </main>
  );
}

/** Un bouton qu'il faut tenir trois secondes. */
function HoldToExit({ onExit }: { onExit: () => void }) {
  const [progress, setProgress] = useState(0);
  const timer = useRef<ReturnType<typeof setInterval> | null>(null);

  function start() {
    if (timer.current) return;
    const begun = Date.now();
    timer.current = setInterval(() => {
      const p = Math.min(1, (Date.now() - begun) / 3000);
      setProgress(p);
      if (p >= 1) {
        stop();
        onExit();
      }
    }, 50);
  }
  function stop() {
    if (timer.current) clearInterval(timer.current);
    timer.current = null;
    setProgress(0);
  }
  useEffect(() => stop, []);

  return (
    <button
      type="button"
      onPointerDown={start}
      onPointerUp={stop}
      onPointerLeave={stop}
      onKeyDown={(e) => {
        if (e.key === "Enter" || e.key === " ") start();
      }}
      onKeyUp={stop}
      className="relative inline-flex min-h-11 items-center gap-2 overflow-hidden rounded-full border border-amber-700/40 bg-white/70 px-4 text-sm text-amber-900"
    >
      <span
        aria-hidden
        className="absolute inset-y-0 left-0 bg-amber-200"
        style={{ width: `${progress * 100}%` }}
      />
      <LogOut className="relative h-4 w-4" aria-hidden />
      <span className="relative">Professeur : tenir 3 secondes pour quitter le mode classe</span>
    </button>
  );
}
