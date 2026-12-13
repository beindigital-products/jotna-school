"use client";

/**
 * « LES ROBOTS DE BITOU » DANS L'ESPACE ÉLÈVE.
 *
 * Le niveau vient de l'adulte qui gère le compte (`convex/robotics/placement.ts`,
 * niveau 1 sans choix, qui monte quand l'enfant réussit les défis). La progression
 * est gardée sur l'appareil, par élève (`lib/robotics/progress.ts`), et sur le serveur
 * (`convex/robotics/progress.ts`). L'allumer par école est l'étape suivante
 * (`docs/module-robotique.md`, §8). La page n'est encore liée nulle part : on l'ouvre
 * par son adresse.
 */

import dynamic from "next/dynamic";
import { useRouter } from "next/navigation";
import { useMutation, useQuery } from "convex/react";
import { useCallback } from "react";
import { api } from "@/convex/_generated/api";

const RoboticsModule = dynamic(
  () => import("@/components/robotics/robotics-module").then((module) => module.RoboticsModule),
  { ssr: false },
);

export default function StudentRobotiquePage() {
  const router = useRouter();
  // Sans réseau ou avant la réponse : le niveau 1, celui de tout débutant.
  const placement = useQuery(api.robotics.placement.myLevel);
  const remote = useQuery(api.robotics.progress.mine);
  const recordRemote = useMutation(api.robotics.progress.record);
  const onRecord = useCallback(
    (missionId: string, stars: number) => {
      // Hors ligne ou en erreur : l'étoile reste sur l'appareil, et repartira avec la prochaine réussite.
      void recordRemote({ missionId, stars }).catch(() => undefined);
    },
    [recordRemote],
  );
  return (
    <div className="-mx-4 -mt-[env(safe-area-inset-top)] -mb-[calc(env(safe-area-inset-bottom)+1.5rem)]" data-robotique-page>
      <RoboticsModule
        key={placement?.studentId ?? "attente"}
        level={placement?.level ?? 1}
        owner={placement?.studentId}
        remoteStars={remote?.stars ?? null}
        onRecord={onRecord}
        onBack={() => router.push("/student/home")}
      />
    </div>
  );
}
