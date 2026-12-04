"use client";

import { useState } from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { CheckCircle2, Loader2, UserPlus } from "lucide-react";
import { toast } from "sonner";
import { signUpAction } from "@/server/actions/auth";

export default function InscriptionPage() {
  const router = useRouter();
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [fullName, setFullName] = useState("");
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [acceptedTerms, setAcceptedTerms] = useState(true);
  const [errorMsg, setErrorMsg] = useState<string | null>(null);
  const [confirmationSent, setConfirmationSent] = useState(false);

  async function handleSubmit(e: React.FormEvent<HTMLFormElement>) {
    e.preventDefault();
    if (isSubmitting) return;

    if (!acceptedTerms) {
      setErrorMsg("Veuillez accepter les conditions d'utilisation.");
      return;
    }

    setErrorMsg(null);
    setIsSubmitting(true);

    try {
      const timeoutPromise = new Promise<never>((_, reject) => {
        window.setTimeout(() => {
          reject(new Error("Délai d'inscription dépassé. Réessayez."));
        }, 20000);
      });

      const res = await Promise.race([
        signUpAction({ fullName, email, password }),
        timeoutPromise,
      ]);

      if (!res.ok) {
        setErrorMsg(res.error);
        toast.error(res.error);
        setIsSubmitting(false);
        return;
      }

      if (res.data.needsEmailConfirmation) {
        setConfirmationSent(true);
        setIsSubmitting(false);
        toast.success("Compte créé ! Vérifiez votre boîte e-mail.");
        return;
      }

      toast.success("Bienvenue sur Faktoro !");
      const onboardingPath = "/bienvenue";
      router.replace(onboardingPath);
      window.setTimeout(() => {
        if (window.location.pathname.startsWith("/inscription")) {
          window.location.replace(onboardingPath);
        }
      }, 2000);
    } catch (err) {
      const message =
        err instanceof Error
          ? err.message
          : "Impossible de créer le compte pour le moment.";
      setErrorMsg(message);
      toast.error(message);
      setIsSubmitting(false);
    }
  }

  if (confirmationSent) {
    return (
      <div className="space-y-4 text-center">
        <div className="mx-auto flex h-12 w-12 items-center justify-center rounded-full bg-emerald-50 text-emerald-600 dark:bg-emerald-950/40 dark:text-emerald-400">
          <CheckCircle2 className="h-6 w-6" aria-hidden="true" />
        </div>
        <h1 className="text-lg font-bold text-foreground">
          Vérifiez votre boîte e-mail
        </h1>
        <p className="text-xs leading-relaxed text-muted">
          Un lien de confirmation vient d&apos;être envoyé à{" "}
          <strong className="text-foreground">{email}</strong>. Cliquez dessus
          pour activer votre compte et configurer votre entreprise.
        </p>
        <Link
          href="/connexion"
          className="inline-flex w-full items-center justify-center rounded-xl bg-primary px-4 py-2.5 text-sm font-semibold text-white hover:bg-primary-hover"
        >
          Retour à la connexion
        </Link>
      </div>
    );
  }

  return (
    <div className="space-y-6">
      <div>
        <h1 className="text-xl font-bold tracking-tight text-foreground">
          Créer votre compte Faktoro
        </h1>
        <p className="mt-1 text-xs text-muted">
          Démarrez votre facturation professionnelle en moins de 2 minutes.
        </p>
      </div>

      {errorMsg && (
        <div
          role="alert"
          className="rounded-xl border border-red-200 bg-red-50 px-3.5 py-2.5 text-xs text-red-700 dark:border-red-900/60 dark:bg-red-950/40 dark:text-red-300"
        >
          {errorMsg}
        </div>
      )}

      <form onSubmit={handleSubmit} className="space-y-4">
        <div>
          <label
            htmlFor="signup-fullname"
            className="mb-1.5 block text-xs font-medium text-foreground"
          >
            Nom complet
          </label>
          <input
            id="signup-fullname"
            name="fullName"
            type="text"
            required
            autoComplete="name"
            value={fullName}
            onChange={(e) => setFullName(e.target.value)}
            placeholder="Ex : Koffi Mensah"
            className="w-full rounded-xl border border-border bg-surface px-3.5 py-2.5 text-sm text-foreground focus:border-primary focus:outline-none"
          />
        </div>

        <div>
          <label
            htmlFor="signup-email"
            className="mb-1.5 block text-xs font-medium text-foreground"
          >
            Adresse e-mail professionnelle
          </label>
          <input
            id="signup-email"
            name="email"
            type="email"
            required
            autoComplete="email"
            value={email}
            onChange={(e) => setEmail(e.target.value)}
            placeholder="vous@entreprise.bj"
            className="w-full rounded-xl border border-border bg-surface px-3.5 py-2.5 text-sm text-foreground focus:border-primary focus:outline-none"
          />
        </div>

        <div>
          <label
            htmlFor="signup-password"
            className="mb-1.5 block text-xs font-medium text-foreground"
          >
            Mot de passe (6 caractères min.)
          </label>
          <input
            id="signup-password"
            name="password"
            type="password"
            required
            minLength={6}
            autoComplete="new-password"
            value={password}
            onChange={(e) => setPassword(e.target.value)}
            placeholder="••••••••"
            className="w-full rounded-xl border border-border bg-surface px-3.5 py-2.5 text-sm text-foreground focus:border-primary focus:outline-none"
          />
        </div>

        <label
          htmlFor="signup-terms"
          className="flex cursor-pointer items-start gap-2.5 text-xs text-muted"
        >
          <input
            id="signup-terms"
            name="acceptedTerms"
            type="checkbox"
            checked={acceptedTerms}
            onChange={(e) => setAcceptedTerms(e.target.checked)}
            className="mt-0.5 h-4 w-4 rounded border-border accent-primary"
          />
          <span>
            J&apos;accepte les conditions d&apos;utilisation et la politique de
            confidentialité de Faktoro.
          </span>
        </label>

        <button
          type="submit"
          disabled={isSubmitting}
          className="inline-flex w-full cursor-pointer items-center justify-center gap-2 rounded-xl bg-primary px-4 py-2.5 text-sm font-semibold text-white transition-all hover:bg-primary-hover disabled:cursor-not-allowed disabled:opacity-60"
        >
          {isSubmitting ? (
            <Loader2 className="h-4 w-4 animate-spin" aria-hidden="true" />
          ) : (
            <UserPlus className="h-4 w-4" aria-hidden="true" />
          )}
          <span>{isSubmitting ? "Création..." : "Créer mon compte"}</span>
        </button>
      </form>

      <p className="text-center text-xs text-muted">
        Déjà inscrit ?{" "}
        <Link
          href="/connexion"
          className="font-semibold text-primary hover:underline"
        >
          Se connecter
        </Link>
      </p>
    </div>
  );
}
