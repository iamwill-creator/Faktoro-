import { redirect } from "next/navigation";
import { FaktoroLogo } from "@/components/layout/faktoro-logo";
import { OnboardingForm } from "@/components/auth/onboarding-form";
import { createClient } from "@/lib/supabase/server";

export const dynamic = "force-dynamic";

export default async function BienvenuePage() {
  const supabase = await createClient();
  const {
    data: { user },
  } = await supabase.auth.getUser();

  if (!user) {
    redirect("/connexion");
  }

  const { data: membership } = await supabase
    .from("memberships")
    .select("org_id")
    .eq("user_id", user.id)
    .limit(1)
    .maybeSingle();

  if (membership?.org_id) {
    redirect("/tableau-de-bord");
  }

  const { data: profile } = await supabase
    .from("profiles")
    .select("full_name, email")
    .eq("id", user.id)
    .maybeSingle();

  return (
    <div className="flex min-h-screen flex-col items-center justify-center bg-background px-4 py-10">
      <div className="mb-6">
        <FaktoroLogo href="/bienvenue" />
      </div>
      <div className="w-full max-w-lg rounded-2xl border border-border bg-surface p-6 shadow-sm sm:p-8">
        <div className="mb-6">
          <h1 className="text-xl font-bold tracking-tight text-foreground">
            Configurez votre entreprise
          </h1>
          <p className="mt-1 text-xs text-muted">
            Ces informations apparaîtront automatiquement sur vos factures et
            pourront être modifiées à tout moment dans les paramètres.
          </p>
        </div>

        <OnboardingForm
          defaultEmail={profile?.email || user.email || ""}
          defaultOwnerName={profile?.full_name || ""}
        />
      </div>
    </div>
  );
}
