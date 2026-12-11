"use client";

import { MonitorSmartphone } from "lucide-react";
import { Button } from "@/components/dashboard/ui";
import { useLogout } from "@/hooks/use-logout";
import { startClassMode } from "@/lib/class-mode";

/**
 * « Mode classe » : prépare CET appareil pour toute la classe
 * (`lib/class-mode.ts`), puis déconnecte le professeur et ouvre la grille des
 * prénoms. Seuls les élèves qui se connectent par code y figurent.
 */
export function ClassModeSetup({
  classId,
  title,
  students,
  close,
}: {
  classId: string;
  title: string;
  students: { studentId: string; name: string; loginCode: string | null }[];
  close: () => void;
}) {
  const logout = useLogout("/classe");
  const withCode = students.filter((s) => s.loginCode);

  return (
    <div className="space-y-4 text-sm text-stone-700">
      <p>
        Une seule tablette pour toute la classe : chaque élève touche son
        prénom pour jouer, puis « J&apos;ai fini » pour laisser la place au
        suivant. Ses progrès vont dans son propre compte.
      </p>
      <ul className="list-disc space-y-1 pl-5">
        <li>Vous serez déconnecté de cet appareil.</li>
        <li>
          Les codes de connexion de vos {withCode.length} élèves restent
          enregistrés sur cet appareil seulement, jusqu&apos;à ce que vous
          quittiez le mode classe.
        </li>
        <li>Pour quitter : en bas de la grille, tenez le bouton trois secondes.</li>
      </ul>
      {withCode.length < students.length && (
        <p className="text-stone-600">
          {students.length - withCode.length} élève(s) se connectent par e-mail
          et n&apos;apparaîtront pas dans la grille.
        </p>
      )}
      <div className="flex flex-wrap justify-end gap-2">
        <Button variant="secondary" onClick={close}>
          Annuler
        </Button>
        <Button
          disabled={withCode.length === 0}
          onClick={() => {
            startClassMode(
              classId,
              title,
              withCode.map((s) => ({
                studentId: s.studentId,
                name: s.name,
                code: s.loginCode as string,
              })),
            );
            void logout();
          }}
        >
          <MonitorSmartphone className="h-4 w-4" aria-hidden />
          Préparer cet appareil
        </Button>
      </div>
    </div>
  );
}
