import Link from "next/link";
import { ArrowLeft } from "lucide-react";
import { FaktoroLogo } from "@/components/layout/faktoro-logo";

export default function AuthLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  return (
    <div className="flex min-h-screen flex-col items-center justify-center bg-background px-4 py-10">
      <div className="mb-6 flex w-full max-w-md items-center justify-between">
        <FaktoroLogo href="/" size="md" />
        <Link
          href="/"
          className="inline-flex items-center gap-1.5 rounded-full border border-border bg-surface px-3.5 py-1.5 text-xs font-semibold text-muted transition-colors hover:border-primary/30 hover:text-primary"
        >
          <ArrowLeft className="h-3.5 w-3.5" aria-hidden="true" />
          <span>Accueil</span>
        </Link>
      </div>
      <div className="w-full max-w-md rounded-2xl border border-border bg-surface p-6 shadow-sm sm:p-8">
        {children}
      </div>
      <p className="mt-6 text-center text-xs text-muted">
        Faktoro · Facturation simple et sécurisée en FCFA
      </p>
    </div>
  );
}
