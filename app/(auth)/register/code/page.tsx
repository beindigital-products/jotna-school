"use client";

import { useAuthActions } from "@convex-dev/auth/react";
import { useAction } from "convex/react";
import { api } from "@/convex/_generated/api";
import { Suspense, useState } from "react";
import { useRouter, useSearchParams } from "next/navigation";
import Link from "next/link";
import { Eye, EyeOff, Ticket } from "lucide-react";
import { refusalMessage } from "@/lib/refusalMessage";

/**
 * UN PARENT QUI A REÇU UN CODE DE L'ÉCOLE (`PIO-…`).
 *
 * Un parent crée d'ordinaire son compte sur `/register` (avant le lancement,
 * avec un code d'invitation `JOTNA-…`). Cet écran reste pour les familles
 * d'une école qui a importé ses élèves (`studentImport`) : le billet porte un
 * code qui crée le compte ET rattache l'enfant déjà inscrit
 * (`parentLink.signUpWithCode`).
 *
 * AVANT LE LANCEMENT, IL FAUT AUSSI UN CODE D'INVITATION (`JOTNA-…`), comme
 * sur `/register` : règle du propriétaire, appliquée à ce chemin le 24
 * novembre 2026 (le billet seul ouvrait un compte, et se devinait). Le lien
 * d'invitation `/register/code/?code=…` le remplit d'avance.
 *
 * LA CONNEXION SUIT LA CRÉATION, dans la foulée. L'action serveur crée le
 * compte mais n'ouvre pas de session : sans ce second appel, la famille
 * devrait retaper les mêmes identifiants sur l'écran d'à côté.
 */
export default function ParentActivationPage() {
  // `useSearchParams` exige une frontière Suspense en export statique.
  return (
    <Suspense fallback={null}>
      <ParentActivationForm />
    </Suspense>
  );
}

function ParentActivationForm() {
  const { signIn } = useAuthActions();
  const searchParams = useSearchParams();
  const signUpWithCode = useAction(api.parentLink.signUpWithCode);
  const router = useRouter();

  const [code, setCode] = useState("");
  const [invitationCode, setInvitationCode] = useState(
    () => searchParams.get("code") ?? "",
  );
  const [name, setName] = useState("");
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [confirmPassword, setConfirmPassword] = useState("");
  const [showPassword, setShowPassword] = useState(false);
  const [showConfirmPassword, setShowConfirmPassword] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [loading, setLoading] = useState(false);

  async function handleSubmit(e: React.FormEvent) {
    e.preventDefault();
    setError(null);

    if (password !== confirmPassword) {
      setError("Les mots de passe ne correspondent pas.");
      return;
    }

    setLoading(true);
    try {
      await signUpWithCode({ code, invitationCode, name, email, password });
    } catch (err) {
      // Le serveur distingue code inconnu, code déjà utilisé et code expiré :
      // trois gestes différents pour la famille. On affiche sa phrase.
      setError(
        refusalMessage(err, "Ce code n'a pas pu être utilisé."),
      );
      setLoading(false);
      return;
    }

    try {
      await signIn("password", { email, password, flow: "signIn" });
  // `router.replace` ET NON `window.location.href` : dans l'application
  // Capacitor, une navigation de DOCUMENT recharge toujours la racine
  // `index.html`, quel que soit le chemin demandé
  // (`CapacitorRouter.route(for:)` renvoie `/index.html` pour tout chemin
  // sans extension). La redirection se perdait donc sur mobile, et l'écran
  // revenait à la connexion après une authentification pourtant réussie.
  // Une navigation interne de Next ne traverse pas ce routeur.
      router.replace("/post-auth");
    } catch {
      // Le compte EXISTE : seule la session a échoué. On envoie vers la
      // connexion plutôt que de laisser croire que rien n'a été créé.
      setError(
        "Votre compte est créé, mais la connexion a échoué. " +
          "Connectez-vous avec l'adresse et le mot de passe que vous venez " +
          "de choisir.",
      );
      setLoading(false);
    }
  }

  return (
    <form onSubmit={handleSubmit} className="flex flex-col gap-4">
      <h1 className="text-2xl font-bold text-center mb-1">
        J&apos;ai un code de l&apos;école
      </h1>
      <p className="text-center text-sm text-gray-600 mb-2">
        Saisissez le code inscrit sur le billet remis par l&apos;école : votre
        enfant apparaîtra directement dans votre espace.
      </p>

      {error && (
        <div className="bg-red-50 border border-red-200 text-red-700 px-4 py-2 rounded-lg text-sm">
          {error}
        </div>
      )}

      <div>
        <label className="block text-sm font-medium mb-1">
          Code de l&apos;école
        </label>
        <div className="relative">
          <Ticket className="absolute left-3 top-1/2 -translate-y-1/2 h-4 w-4 text-gray-400" />
          <input
            type="text"
            required
            autoCapitalize="characters"
            spellCheck={false}
            value={code}
            onChange={(e) => setCode(e.target.value)}
            placeholder="PIO-XXXXXX"
            className="w-full pl-9 pr-3 py-2 border border-gray-300 rounded-lg font-mono tracking-wide focus:outline-none focus:ring-2 focus:ring-amber-500"
          />
        </div>
        <p className="mt-1 text-xs text-gray-500">
          Le code ne contient ni O, ni I, ni zéro.
        </p>
      </div>

      <div>
        <label htmlFor="invitation-code" className="block text-sm font-medium mb-1">
          Code d&apos;invitation
        </label>
        <input
          id="invitation-code"
          type="text"
          required
          autoCapitalize="characters"
          spellCheck={false}
          value={invitationCode}
          onChange={(e) => setInvitationCode(e.target.value)}
          placeholder="JOTNA-XXXX-XXXX"
          className="w-full px-3 py-2 border border-gray-300 rounded-lg font-mono tracking-wide focus:outline-none focus:ring-2 focus:ring-amber-500"
        />
        <p className="mt-1 text-xs text-gray-500">
          Jotna School n&apos;est pas encore lancé : il faut aussi le code
          d&apos;invitation reçu de l&apos;équipe ou de l&apos;école.
        </p>
      </div>

      <div>
        <label className="block text-sm font-medium mb-1">Votre nom</label>
        <input
          type="text"
          required
          value={name}
          onChange={(e) => setName(e.target.value)}
          className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-amber-500"
        />
      </div>

      <div>
        <label className="block text-sm font-medium mb-1">Email</label>
        <input
          type="email"
          required
          value={email}
          onChange={(e) => setEmail(e.target.value)}
          className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-amber-500"
        />
      </div>

      <div>
        <label className="block text-sm font-medium mb-1">Mot de passe</label>
        <div className="relative">
          <input
            type={showPassword ? "text" : "password"}
            required
            minLength={6}
            value={password}
            onChange={(e) => setPassword(e.target.value)}
            className="w-full px-3 py-2 pr-10 border border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-amber-500"
          />
          <button
            type="button"
            tabIndex={-1}
            onClick={() => setShowPassword(!showPassword)}
            className="absolute right-3 top-1/2 -translate-y-1/2 text-gray-400 hover:text-gray-600"
          >
            {showPassword ? <EyeOff size={18} /> : <Eye size={18} />}
          </button>
        </div>
      </div>

      <div>
        <label className="block text-sm font-medium mb-1">
          Confirmer le mot de passe
        </label>
        <div className="relative">
          <input
            type={showConfirmPassword ? "text" : "password"}
            required
            minLength={6}
            value={confirmPassword}
            onChange={(e) => setConfirmPassword(e.target.value)}
            className="w-full px-3 py-2 pr-10 border border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-amber-500"
          />
          <button
            type="button"
            tabIndex={-1}
            onClick={() => setShowConfirmPassword(!showConfirmPassword)}
            className="absolute right-3 top-1/2 -translate-y-1/2 text-gray-400 hover:text-gray-600"
          >
            {showConfirmPassword ? <EyeOff size={18} /> : <Eye size={18} />}
          </button>
        </div>
      </div>

      <button
        type="submit"
        disabled={loading}
        className="w-full bg-gray-900 text-white py-2.5 rounded-lg font-semibold hover:bg-gray-800 disabled:opacity-50 transition-colors"
      >
        {loading ? "Activation..." : "Activer mon espace"}
      </button>

      <p className="text-center text-sm text-gray-600">
        Déjà un compte ?{" "}
        <Link
          href="/login"
          className="font-medium text-amber-700 hover:underline"
        >
          Se connecter
        </Link>
      </p>
      {/* Avant le lancement, `/register` demande un code d'invitation : ne
          plus promettre ici un compte « sans code ». */}
      <p className="text-center text-xs text-gray-500">
        Pas de billet de l&apos;école ?{" "}
        <Link href="/register" className="font-medium text-amber-700 hover:underline">
          Créez votre compte avec un code d&apos;invitation
        </Link>
        , puis ajoutez vos enfants vous-même.
      </p>
    </form>
  );
}
