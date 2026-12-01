import Link from "next/link";
import { ArrowLeft, FileQuestion } from "lucide-react";

export default function NotFound() {
  return (
    <div className="flex min-h-screen flex-col items-center justify-center bg-background px-4 text-center">
      <div className="flex h-14 w-14 items-center justify-center rounded-2xl bg-primary-soft text-primary">
        <FileQuestion className="h-7 w-7" />
      </div>
      <h1 className="mt-4 text-xl font-bold text-foreground">
        Page en cours de construction ou introuvable
      </h1>
      <p className="mt-2 max-w-md text-sm text-muted">
        Cette section sera construite après la validation du tableau de bord et
        de la navigation.
      </p>
      <Link
        href="/tableau-de-bord"
        className="mt-6 inline-flex items-center gap-2 rounded-xl bg-primary px-4 py-2.5 text-sm font-semibold text-white transition-colors hover:bg-primary-hover"
      >
        <ArrowLeft className="h-4 w-4" />
        Retour au tableau de bord
      </Link>
    </div>
  );
}
