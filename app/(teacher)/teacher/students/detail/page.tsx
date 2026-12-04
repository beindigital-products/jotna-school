"use client";

import { Suspense } from "react";
import { LoadingBlock } from "@/components/dashboard/ui";
import { StudentOverview } from "@/components/dashboard/student-overview";
import { useIdParam } from "@/components/dashboard/use-id-param";
import { EnglishLevelPicker } from "@/components/english/level-picker";
import type { Id } from "@/convex/_generated/dataModel";

// `?id=` et non `[id]` : le site s'exporte aussi en statique pour
// l'application, qui n'a pas de routes dynamiques.
function StudentPage() {
  const studentId = useIdParam("id");
  return (
    <div className="space-y-6">
      <StudentOverview
        studentId={studentId}
        back={{ href: "/teacher/students", label: "Mes élèves" }}
        reportHref={(report) =>
          `/teacher/reports/detail?studentId=${report.studentId}&topicId=${report.topicId}`
        }
      />
      {/* Le niveau d'anglais : le maître peut placer l'élève plus haut ou plus bas que sa classe. */}
      {studentId && <EnglishLevelPicker studentId={studentId as Id<"profiles">} />}
    </div>
  );
}

export default function Page() {
  return (
    <Suspense fallback={<LoadingBlock />}>
      <StudentPage />
    </Suspense>
  );
}
