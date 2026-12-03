"use client";

import { useState } from "react";
import { useMutation } from "convex/react";
import type { FunctionReturnType } from "convex/server";
import { useRouter } from "next/navigation";
import { CheckCircle } from "lucide-react";
import { api } from "@/convex/_generated/api";
import {
  Avatar,
  Button,
  Card,
  Field,
  Notice,
  PageHeader,
  Input,
  useAsyncAction,
} from "@/components/dashboard/ui";

/**
 * Le parent saisit le code imprimé sur le billet remis par l'école.
 *
 * DEUX TEMPS. On montre d'abord le prénom de l'enfant que le code désigne
 * (`parentLink.checkCode`, qui ne rattache rien mais compte un billet refusé
 * contre le compte), et on attend une confirmation. C'est ce qui
 * rattrape la faute de frappe qui tomberait par malchance sur un code valide
 * d'un autre élève — et rien dans le dépôt ne défait un `studentGuardians`,
 * donc le rattachement est difficilement réversible.
 */
type Checked =
  | { code: string; result: FunctionReturnType<typeof api.parentLink.checkCode> }
  | null;

export default function ChildCodePage() {
  const router = useRouter();
  const check = useMutation(api.parentLink.checkCode);
  const redeem = useMutation(api.parentLink.redeemCode);

  const [code, setCode] = useState("");
  const [checked, setChecked] = useState<Checked>(null);
  const [refused, setRefused] = useState<FunctionReturnType<
    typeof api.parentLink.redeemCode
  > | null>(null);
  const checking = useAsyncAction("Ce code n'a pas pu être vérifié.");
  const { busy, error, run, clearError } = useAsyncAction(
    "Ce code n'a pas pu être utilisé.",
  );

  async function handleCheck(event: React.FormEvent) {
    event.preventDefault();
    // Chaque vérification compte : un second envoi pendant le premier
    // consommerait un essai de plus.
    if (checking.busy) return;
    clearError();
    setRefused(null);
    const typed = code.trim();
    const result = await checking.run(() => check({ code: typed }));
    if (result) setChecked({ code: typed, result });
  }

  async function handleConfirm() {
    if (!checked || busy) return;
    const result = await run(() => redeem({ code: checked.code }));
    if (!result) return;
    if (result.ok) router.push("/parent/children");
    else setRefused(result);
  }

  const shown = refused ?? checked?.result ?? null;

  return (
    <div className="mx-auto max-w-xl space-y-6">
      <PageHeader
        back={{ href: "/parent/children", label: "Mes enfants" }}
        title="Code du billet de l'école"
        description="L'école vous a remis un billet portant un code. Saisissez-le pour retrouver votre enfant dans votre espace."
      />

      <Card as="form" onSubmit={handleCheck} className="space-y-4 p-5 sm:p-6">
        <Field
          label="Code du billet"
          htmlFor="parent-code"
          hint="Le code ne contient ni O, ni I, ni zéro : seulement des caractères qui ne se confondent pas."
        >
          <Input
            id="parent-code"
            required
            value={code}
            onChange={(e) => {
              setCode(e.target.value);
              // Un code modifié n'est plus celui qu'on a vérifié.
              setChecked(null);
              setRefused(null);
            }}
            placeholder="PIO-7C4K2M"
            autoCapitalize="characters"
            autoCorrect="off"
            autoComplete="off"
            spellCheck={false}
            className="font-mono text-lg uppercase tracking-wider sm:text-lg"
          />
        </Field>
        <Button type="submit" busy={checking.busy} className="w-full">
          Vérifier le code
        </Button>
      </Card>

      <div aria-live="polite" className="space-y-4">
        {checking.error && <Notice tone="error">{checking.error}</Notice>}

        {shown && !shown.ok && <Notice tone={shown.tone}>{shown.message}</Notice>}

        {!refused && checked?.result.ok && (
          <Card className="space-y-4 p-5 sm:p-6">
            <div className="flex items-center gap-3">
              <Avatar name={checked.result.studentName} />
              <div className="min-w-0">
                <p className="text-sm text-stone-600">Ce code désigne</p>
                <p className="break-words text-lg font-semibold text-stone-900">
                  {checked.result.studentName}
                </p>
              </div>
            </div>
            <p className="text-sm text-stone-700">
              Confirmez seulement s&apos;il s&apos;agit bien de votre enfant :
              ce rattachement vous donne accès à sa progression.
            </p>
            <Button onClick={handleConfirm} busy={busy} className="w-full">
              {!busy && <CheckCircle className="h-4 w-4" aria-hidden />}
              Oui, c&apos;est mon enfant
            </Button>
          </Card>
        )}

        {error && <Notice tone="error">{error}</Notice>}
      </div>
    </div>
  );
}
