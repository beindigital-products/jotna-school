"use client";

import { useState } from "react";
import { LevelProgramme, ROBOTICS_LEVEL_NOTICE } from "@/components/robotics/level-programme";

export function LevelsDemoClient() {
  const [level, setLevel] = useState(1);
  return (
    <main className="mx-auto max-w-2xl space-y-4 bg-stone-50 p-4">
      <h1 className="text-2xl font-semibold text-stone-900">La robotique d&apos;Awa (CM2)</h1>
      <p className="text-sm text-stone-600">{ROBOTICS_LEVEL_NOTICE}</p>
      <LevelProgramme current={level} advised={6} onChoose={setLevel} />
    </main>
  );
}
