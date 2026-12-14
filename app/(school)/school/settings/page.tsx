"use client";

import { useState } from "react";
import { useMutation, useQuery } from "convex/react";
import { Save, School } from "lucide-react";
import { api } from "@/convex/_generated/api";
import { AccountSettings } from "@/components/dashboard/account-settings";
import {
  Button,
  Card,
  CardTitle,
  Field,
  Input,
  Notice,
  useAsyncAction,
} from "@/components/dashboard/ui";
import { useServerFormSync } from "@/hooks/use-server-form-sync";
import { Switch } from "@/components/ui/switch";
import { CODING_PLACEMENT_NOTICE, CodingPlacementList } from "@/components/coding/placement-list";
import { RoboticsLevelRoster } from "@/components/robotics/level-roster";
import type { Id } from "@/convex/_generated/dataModel";

export default function SchoolSettingsPage() {
  return (
    <AccountSettings
      description="Votre compte et les informations de l'école."
      after={
        <>
          <SchoolIdentityCard />
          <SchoolModulesCard />
        </>
      }
    />
  );
}

/** Le nom et la ville de l'école, tels que les voient professeurs et parents. */
function SchoolIdentityCard() {
  const data = useQuery(api.schoolSpace.mySchool);
  const updateMySchool = useMutation(api.schoolSpace.updateMySchool);
  const [name, setName] = useState("");
  const [city, setCity] = useState("");
  const [saved, setSaved] = useState(false);
  const { busy, error, run } = useAsyncAction("L'école n'a pas pu être modifiée.");

  useServerFormSync(
    data?.school,
    (school) => JSON.stringify([school.name, school.city]),
    (school) => {
      setName(school.name);
      setCity(school.city ?? "");
    },
  );

  if (!data?.school) return null;

  async function submit(e: React.FormEvent) {
    e.preventDefault();
    setSaved(false);
    const done = await run(async () => {
      await updateMySchool({ name, city: city || undefined });
      return true;
    });
    if (done) setSaved(true);
  }

  return (
    <Card as="form" onSubmit={submit} className="space-y-5 p-5 sm:p-6">
      <CardTitle
        icon={School}
        description="Ces informations s'affichent aux professeurs et aux parents."
      >
        Mon école
      </CardTitle>
      <Field label="École" htmlFor="school-identity-name">
        <Input
          id="school-identity-name"
          type="text"
          required
          maxLength={80}
          value={name}
          onChange={(e) => {
            setName(e.target.value);
            setSaved(false);
          }}
        />
      </Field>
      <Field label="Ville (facultatif)" htmlFor="school-identity-city">
        <Input
          id="school-identity-city"
          type="text"
          maxLength={80}
          value={city}
          onChange={(e) => {
            setCity(e.target.value);
            setSaved(false);
          }}
        />
      </Field>
      <div className="flex flex-wrap items-center gap-3 border-t border-stone-100 pt-5">
        <Button type="submit" busy={busy}>
          {!busy && <Save className="h-4 w-4" aria-hidden />}
          Enregistrer
        </Button>
        {saved && <Notice tone="success">École mise à jour.</Notice>}
        {error && <Notice tone="error">{error}</Notice>}
      </div>
    </Card>
  );
}

/**
 * LES MODULES OPTIONNELS, POUR LE DIRECTEUR. Le serveur le laisse allumer un
 * module pour SON école (`modules.setForSchool`, garde `callerAdministersSchool`) ;
 * jusqu'ici, seul l'espace d'administration montrait l'interrupteur. Éteint par
 * défaut, et éteindre n'efface rien.
 */
function SchoolModulesCard() {
  const data = useQuery(api.schoolSpace.mySchool);
  const schoolId = data?.school?._id as Id<"schools"> | undefined;
  const modules = useQuery(api.modules.listForSchool, schoolId ? { schoolId } : "skip");
  const setForSchool = useMutation(api.modules.setForSchool);
  const { busy, error, run } = useAsyncAction("Le module n'a pas pu être changé.");
  if (!schoolId || !modules) return null;
  const codingOn = modules.some((module_) => module_.key === "code_pio" && module_.enabled);

  return (
    <Card className="space-y-4 p-5 sm:p-6" data-school-modules>
      <CardTitle icon={School}>Modules optionnels</CardTitle>
      <p className="text-sm text-stone-600">
        Des enseignements en plus, que votre école prend ou non. Éteints par défaut ; les éteindre n&apos;efface rien.
      </p>
      <ul className="divide-y divide-stone-100">
        {modules.map((module_) => (
          <li key={module_.key} className="flex items-start justify-between gap-4 py-3">
            <div className="min-w-0">
              <p className="font-medium text-stone-900">{module_.title}</p>
              <p className="text-sm text-stone-600">{module_.summary}</p>
            </div>
            <Switch
              checked={module_.enabled}
              disabled={busy}
              aria-label={`${module_.enabled ? "Éteindre" : "Allumer"} ${module_.title}`}
              onCheckedChange={(enabled) =>
                void run(async () => {
                  await setForSchool({ schoolId, moduleKey: module_.key, enabled });
                  return true;
                })
              }
            />
          </li>
        ))}
      </ul>
      {error && <Notice tone="error">{error}</Notice>}
      {codingOn && <SchoolCodingPlacement schoolId={schoolId} />}
      <SchoolRoboticsLevels schoolId={schoolId} />
    </Card>
  );
}

/** « Code avec Pio » : le pays de chaque élève de l'école, et où le placer. */
function SchoolCodingPlacement({ schoolId }: { schoolId: Id<"schools"> }) {
  const roster = useQuery(api.coding.progress.listForSchool, { schoolId });
  return (
    <div className="space-y-3 border-t border-stone-100 pt-4">
      <p className="font-medium text-stone-900">Code avec Pio : le pays de chaque élève</p>
      <p className="text-sm text-stone-600">{CODING_PLACEMENT_NOTICE}</p>
      {roster === undefined ? null : <CodingPlacementList students={roster.students} truncated={roster.truncated} />}
    </div>
  );
}

/** Robotique : le niveau de chaque élève de l'école (1 à 6), qui ne dépend pas de la classe. */
function SchoolRoboticsLevels({ schoolId }: { schoolId: Id<"schools"> }) {
  const roster = useQuery(api.robotics.placement.listForSchool, { schoolId });
  return (
    <div className="space-y-3 border-t border-stone-100 pt-4">
      <p className="font-medium text-stone-900">Robotique : le niveau de chaque élève</p>
      {roster === undefined ? null : <RoboticsLevelRoster students={roster.students} truncated={roster.truncated} />}
    </div>
  );
}
