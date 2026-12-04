"use client";

import { useEffect, useState, useTransition } from "react";
import Link from "next/link";
import { ArrowLeft, CheckCircle2, Clock, Loader2, Mail } from "lucide-react";
import { toast } from "sonner";
import { requestPasswordResetAction } from "@/server/actions/auth";

export default function MotDePasseOubliePage() {
  const [isPending, startTransition] = useTransition();
  const [email, setEmail] = useState("");
  const [sent, setSent] = useState(false);
  const [errorMsg, setErrorMsg] = useState<string | null>(null);
  const [cooldown, setCooldown] = useState(0);

  useEffect(() => {
    if (cooldown <= 0) return;
    const timer = window.setInterval(() => {
      setCooldown((prev) => (prev <= 1 ? 0 : prev - 1));
    }, 1000);
    return () => window.clearInterval(timer);
  }, [cooldown]);

  function handleSubmit(e: React.FormEvent) {
    e.preventDefault();
    if (cooldown > 0) return;
    setErrorMsg(null);

    startTransition(async () => {
      const res = await requestPasswordResetAction({ email });
      if (!res.ok) {
        setErrorMsg(res.error);
        if (res.retryAfterSeconds) {
          setCooldown(res.retryAfterSeconds);
        }
        toast.error(res.error);
        return;
      }
      setSent(true);
      setCooldown(res.data.retryAfterSeconds);
      toast.success("Lien de réinitialisation envoyé !");
    });
  }

  return (
    <div className="space-y-6">
      <div>
        <h1 className="text-xl font-bold tracking-tight text-foreground">
          Mot de passe oublié
        </h1>
        <p className="mt-1 text-xs text-muted">
          Entrez votre adresse e-mail pour recevoir un lien sécurisé de
          réinitialisation.
        </p>
      </div>

      {sent && (
        <div className="flex items-start gap-2.5 rounded-xl border border-emerald-200 bg-emerald-50 px-3.5 py-3 text-xs text-emerald-800 dark:border-emerald-900/60 dark:bg-emerald-950/40 dark:text-emerald-300">
          <CheckCircle2 className="mt-0.5 h-4 w-4 shrink-0" />
          <div>
            <p className="font-semibold">E-mail envoyé</p>
            <p className="mt-0.5 leading-relaxed">
              Si un compte existe pour <strong>{email}</strong>, vous recevrez
              un lien pour définir un nouveau mot de passe. Pensez à vérifier
              vos spams.
            </p>
          </div>
        </div>
      )}

      {errorMsg && (
        <div className="rounded-xl border border-red-200 bg-red-50 px-3.5 py-2.5 text-xs text-red-700 dark:border-red-900/60 dark:bg-red-950/40 dark:text-red-300">
          {errorMsg}
        </div>
      )}

      <form onSubmit={handleSubmit} className="space-y-4">
        <div>
          <label
            htmlFor="reset-email"
            className="mb-1.5 block text-xs font-medium text-foreground"
          >
            Adresse e-mail
          </label>
          <input
            id="reset-email"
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

        <button
          type="submit"
          disabled={isPending || cooldown > 0}
          className="inline-flex w-full cursor-pointer items-center justify-center gap-2 rounded-xl bg-primary px-4 py-2.5 text-sm font-semibold text-white transition-all hover:bg-primary-hover disabled:cursor-not-allowed disabled:opacity-60"
        >
          {isPending ? (
            <Loader2 className="h-4 w-4 animate-spin" />
          ) : cooldown > 0 ? (
            <Clock className="h-4 w-4" />
          ) : (
            <Mail className="h-4 w-4" />
          )}
          <span>
            {isPending
              ? "Envoi en cours..."
              : cooldown > 0
                ? `Patienter ${cooldown} s avant un nouvel envoi`
                : sent
                  ? "Renvoyer le lien"
                  : "Envoyer le lien de réinitialisation"}
          </span>
        </button>
      </form>

      <p className="text-center text-xs text-muted">
        <Link
          href="/connexion"
          className="inline-flex items-center gap-1.5 font-semibold text-primary hover:underline"
        >
          <ArrowLeft className="h-3.5 w-3.5" />
          <span>Retour à la connexion</span>
        </Link>
      </p>
    </div>
  );
}
