"use client";

/**
 * « LES ROBOTS DE BITOU » DANS L'ESPACE ÉLÈVE.
 *
 * Le niveau vient de l'adulte qui gère le compte (`convex/robotics/placement.ts`,
 * niveau 1 sans choix). Premier chantier (CI) : la progression est gardée sur l'appareil
 * (`lib/robotics/progress.ts`). La brancher sur le serveur et l'allumer par
 * école, comme « Code avec Pio », est l'étape suivante
 * (`docs/module-robotique.md`, §8). La page n'est encore liée nulle part :
 * on l'ouvre par son adresse.
 */

import dynamic from "next/dynamic";
import { useRouter } from "next/navigation";
import { useQuery } from "convex/react";
import { api } from "@/convex/_generated/api";

const RoboticsModule = dynamic(
  () => import("@/components/robotics/robotics-module").then((module) => module.RoboticsModule),
  { ssr: false },
);

export default function StudentRobotiquePage() {
  const router = useRouter();
  // Sans réseau ou avant la réponse : le niveau 1, celui de tout débutant.
  const placement = useQuery(api.robotics.placement.myLevel);
  return (
    <div className="-mx-4 -mt-[env(safe-area-inset-top)] -mb-[calc(env(safe-area-inset-bottom)+1.5rem)]" data-robotique-page>
      <RoboticsModule level={placement?.level ?? 1} onBack={() => router.push("/student/home")} />
    </div>
  );
}
