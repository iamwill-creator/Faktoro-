import { FaktoroLogo } from "@/components/layout/faktoro-logo";

export default function AuthLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  return (
    <div className="flex min-h-screen flex-col items-center justify-center bg-background px-4 py-10">
      <div className="mb-6">
        <FaktoroLogo href="/connexion" />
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
