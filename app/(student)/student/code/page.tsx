"use client";

/**
 * « CODE AVEC PIO » DANS L'ESPACE ÉLÈVE.
 *
 * Le même jeu que la page de démonstration (`components/coding/code-module.tsx`),
 * branché sur la progression de l'élève : sur le web, le serveur la garde et
 * rejoue chaque leçon (`convex/coding/progress.ts`) ; dans l'application, le
 * moteur hors ligne la garde et la synchronise (`hooks/use-student-data.ts`).
 *
 * Le module est éteint par défaut : une école l'allume depuis sa fiche
 * (`docs/module-code.md`). Éteint, l'élève voit un écran qui le dit et le
 * renvoie à l'accueil.
 */

import { useMemo } from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { CodeModule, type CodingStore } from "@/components/coding/code-module";
import { Pio } from "@/components/student/pio";
import type { CodingTrophy } from "@/components/coding/screens";
import { useCodingState, useDailyQuests, useStudentActions, useStudentStats, useWallet } from "@/hooks/use-student-data";

export default function StudentCodePage() {
  const state = useCodingState();
  const actions = useStudentActions();
  const router = useRouter();
  // Ce que la récolte fête aussi : la mission avec Bitou, un trophée tout neuf.
  const daily = useDailyQuests();
  const stats = useStudentStats();
  const missionDoneAt = daily?.quests.find((quest) => quest.type === "code_lesson")?.completedAt ?? null;
  const firstUnseen = (stats?.unseenBadges?.[0] ?? null) as { badgeId: string; badge: Omit<CodingTrophy, "badgeId"> } | null;
  const trophy = useMemo<CodingTrophy | null>(
    () => (firstUnseen ? { badgeId: firstUnseen.badgeId, ...firstUnseen.badge } : null),
    [firstUnseen],
  );
  const { markBadgesSeen } = actions;
  // Les objets du marché : ceux de Bitou se posent autour de lui, au camp.
  const wallet = useWallet();
  const ownedItemIds = wallet?.ownedItemIds;
  // Le même solde que l'en-tête de l'application, pas le compteur propre au module.
  const walletCauris = wallet?.cauris ?? null;

  const store = useMemo<CodingStore | null>(() => {
    if (!state?.enabled) return null;
    const { progress } = state;
    return {
      progress,
      studentName: state.name,
      completeLesson: (lessonId, stars, runs) => actions.completeCodingLesson(progress, lessonId, stars, runs),
      markSeen: actions.markCodingSeen,
      givePile: actions.giveCodingPile,
      celebrations: { missionDoneAt, trophy },
      markTrophySeen: (badgeId) => markBadgesSeen([badgeId]),
      ownedItemIds,
      walletCauris,
    };
  }, [state, actions, missionDoneAt, trophy, markBadgesSeen, ownedItemIds, walletCauris]);

  if (state === undefined) {
    return (
      <div className="flex min-h-dvh items-center justify-center" data-screen="code-loading" aria-busy="true">
        <Pio state="think" size={140} />
      </div>
    );
  }

  if (!store) {
    return (
      <div className="mx-4 mt-10 max-w-md rounded-3xl border-2 border-amber-200 bg-white p-8 text-center shadow-sm sm:mx-auto" data-screen="code-off">
        <Pio state="idle" size={120} className="mx-auto" />
        <h1 className="font-display mt-4 text-xl font-extrabold text-gray-900">Code avec Pio n&apos;est pas encore ouvert</h1>
        <p className="mt-2 text-base text-gray-600">Ton école ne l&apos;a pas encore allumé. Demande à ton maître ou à ta maîtresse.</p>
        <Link href="/student/home" className="mt-5 inline-block rounded-2xl bg-orange-500 px-5 py-2.5 text-base font-bold text-white">
          Retour à l&apos;accueil
        </Link>
      </div>
    );
  }

  // Plein écran, comme la séance d'un palier (`session-stage.tsx`) : le mode
  // focus de la mise en page élève écarte l'encoche et les bords, et le module
  // le fait déjà lui-même. Sans annuler ces marges, sur iPhone, le jeu
  // descendait d'une encoche de trop et son bouton passait sous l'écran.
  return (
    <div className="-mx-4 -mt-[env(safe-area-inset-top)] -mb-[calc(env(safe-area-inset-bottom)+1.5rem)]" data-code-page>
      <CodeModule store={store} onLeave={() => router.push("/student/home")} />
    </div>
  );
}
