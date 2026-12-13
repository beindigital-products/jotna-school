"use client";

/**
 * « LES ROBOTS DE BITOU » DANS L'ESPACE ÉLÈVE.
 *
 * Premier chantier (CI) : la progression est gardée sur l'appareil
 * (`lib/robotics/progress.ts`). La brancher sur le serveur et l'allumer par
 * école, comme « Code avec Pio », est l'étape suivante
 * (`docs/module-robotique.md`, §8). La page n'est encore liée nulle part :
 * on l'ouvre par son adresse.
 */

import dynamic from "next/dynamic";
import { useRouter } from "next/navigation";

const RoboticsModule = dynamic(
  () => import("@/components/robotics/robotics-module").then((module) => module.RoboticsModule),
  { ssr: false },
);

export default function StudentRobotiquePage() {
  const router = useRouter();
  return (
    <div className="-mx-4 -mt-[env(safe-area-inset-top)] -mb-[calc(env(safe-area-inset-bottom)+1.5rem)]" data-robotique-page>
      <RoboticsModule onBack={() => router.push("/student/home")} />
    </div>
  );
}
