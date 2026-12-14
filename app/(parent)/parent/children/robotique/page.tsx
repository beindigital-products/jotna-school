"use client";

/**
 * LE NIVEAU DE ROBOTIQUE D'UN ENFANT, VU PAR SA FAMILLE.
 *
 * Le parent lit le programme des six niveaux et choisit celui où son enfant
 * commence (`components/robotics/level-programme.tsx`). Si l'enfant est inscrit
 * dans une école, c'est l'école qui choisit : le parent voit le niveau et le
 * programme, sans bouton (`convex/robotics/placement.ts`).
 */

import { Suspense, useState } from "react";
import { useMutation, useQuery } from "convex/react";
import { api } from "@/convex/_generated/api";
import type { Id } from "@/convex/_generated/dataModel";
import { Card, LoadingBlock, Notice, PageHeader, useAsyncAction } from "@/components/dashboard/ui";
import { useIdParam } from "@/components/dashboard/use-id-param";
import { LevelProgramme, ROBOTICS_LEVEL_NOTICE } from "@/components/robotics/level-programme";
import { advisedLevelForClass, levelByNumber } from "@/lib/robotics/levels";

function RobotiquePage() {
  const studentId = useIdParam("id") as Id<"profiles"> | null;
  const info = useQuery(api.robotics.placement.forStudent, studentId ? { studentId } : "skip");
  const setLevel = useMutation(api.robotics.placement.setLevel);
  const { busy, error, run } = useAsyncAction("Le niveau n'a pas pu être enregistré.");
  const [saved, setSaved] = useState<number | null>(null);

  if (info === undefined) return <LoadingBlock />;
  const back = { href: "/parent/children", label: "Mes enfants" };
  if (info === null || !studentId) {
    return (
      <div className="mx-auto max-w-2xl space-y-6">
        <PageHeader back={back} title="Robotique" />
        <Notice tone="error">Cet enfant n&apos;est pas rattaché à votre compte.</Notice>
      </div>
    );
  }

  const current = levelByNumber(info.level);
  async function choose(level: number) {
    if (!studentId) return;
    const done = await run(() => setLevel({ studentId, level }));
    if (done !== undefined) setSaved(level);
  }

  return (
    <div className="mx-auto max-w-2xl space-y-6">
      <PageHeader
        back={back}
        title={`La robotique de ${info.name}`}
        description="Choisissez le niveau où votre enfant commence. Chaque niveau dit ce qu'il apprend."
      />

      <Card className="space-y-2 p-5">
        <p className="text-sm text-stone-600">Niveau actuel</p>
        <p className="text-lg font-semibold text-stone-900">
          Niveau {info.level} · {current?.title}
          {!info.chosen && <span className="ml-2 text-sm font-normal text-stone-500">(par défaut)</span>}
        </p>
        <p className="text-sm text-stone-600">{ROBOTICS_LEVEL_NOTICE}</p>
        {!info.canChoose && info.manager === "ecole" && (
          <Notice>Votre enfant est inscrit dans une école : c&apos;est l&apos;école qui choisit son niveau de robotique.</Notice>
        )}
        {saved !== null && <Notice tone="success">Niveau {saved} enregistré.</Notice>}
        {error && <Notice tone="error">{error}</Notice>}
      </Card>

      <LevelProgramme
        current={info.level}
        advised={advisedLevelForClass(info.class)}
        onChoose={info.canChoose ? choose : undefined}
        busy={busy}
      />
    </div>
  );
}

export default function Page() {
  return (
    <Suspense fallback={<LoadingBlock />}>
      <RobotiquePage />
    </Suspense>
  );
}
