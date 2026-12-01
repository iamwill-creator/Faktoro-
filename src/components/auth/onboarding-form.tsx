"use client";

import { useState, useTransition } from "react";
import { useRouter } from "next/navigation";
import { Building2, Loader2 } from "lucide-react";
import { toast } from "sonner";
import { ResponsiveSelect } from "@/components/shared/responsive-select";
import { COUNTRIES, type CountryCode } from "@/config/countries";
import { createOrganizationAction } from "@/server/actions/auth";

export function OnboardingForm({
  defaultEmail,
  defaultOwnerName,
}: {
  defaultEmail: string;
  defaultOwnerName: string;
}) {
  const router = useRouter();
  const [isPending, startTransition] = useTransition();
  const [name, setName] = useState("");
  const [countryCode, setCountryCode] = useState<CountryCode>("BJ");
  const [email, setEmail] = useState(defaultEmail);
  const [phone, setPhone] = useState("");
  const [city, setCity] = useState("Cotonou");
  const [address, setAddress] = useState("");
  const [signatureName, setSignatureName] = useState(defaultOwnerName);

  const selectedCountry = COUNTRIES[countryCode];

  function handleSubmit(e: React.FormEvent) {
    e.preventDefault();
    startTransition(async () => {
      const res = await createOrganizationAction({
        name,
        countryCode,
        email,
        phone,
        city,
        address,
        signatureName,
      });
      if (!res.ok) {
        toast.error(res.error);
        return;
      }
      toast.success("Entreprise configurée ! Bienvenue sur votre tableau de bord.");
      router.push("/tableau-de-bord");
      router.refresh();
    });
  }

  return (
    <form onSubmit={handleSubmit} className="space-y-4">
      <div>
        <label className="mb-1.5 block text-xs font-medium text-foreground">
          Nom de votre entreprise / activité *
        </label>
        <input
          type="text"
          required
          value={name}
          onChange={(e) => setName(e.target.value)}
          placeholder="Ex : Atelier Bénin Digital"
          className="w-full rounded-xl border border-border bg-surface px-3.5 py-2.5 text-sm text-foreground focus:border-primary focus:outline-none"
        />
      </div>

      <div>
        <label className="mb-1.5 block text-xs font-medium text-foreground">
          Pays *
        </label>
        <ResponsiveSelect
          value={countryCode}
          onChange={(v) => setCountryCode(v as CountryCode)}
          title="Sélectionner votre pays"
          options={Object.values(COUNTRIES).map((c) => ({
            value: c.code,
            label: `${c.name} (${c.currency})`,
            description: `TVA par défaut ${c.defaultTaxRate} % · ${c.taxIdLabel}`,
          }))}
        />
        <p className="mt-1 text-[11px] text-muted">
          Devise : <strong>{selectedCountry.currency}</strong> · TVA par défaut :{" "}
          <strong>{selectedCountry.defaultTaxRate} %</strong> · Identifiant :{" "}
          <strong>{selectedCountry.taxIdLabel}</strong>
        </p>
      </div>

      <div className="grid grid-cols-1 gap-3 sm:grid-cols-2">
        <div>
          <label className="mb-1.5 block text-xs font-medium text-foreground">
            Ville
          </label>
          <input
            type="text"
            value={city}
            onChange={(e) => setCity(e.target.value)}
            placeholder="Cotonou, Dakar, Abidjan..."
            className="w-full rounded-xl border border-border bg-surface px-3.5 py-2.5 text-sm text-foreground focus:border-primary focus:outline-none"
          />
        </div>
        <div>
          <label className="mb-1.5 block text-xs font-medium text-foreground">
            Téléphone
          </label>
          <input
            type="text"
            value={phone}
            onChange={(e) => setPhone(e.target.value)}
            placeholder="+229 01 97 00 00 00"
            className="w-full rounded-xl border border-border bg-surface px-3.5 py-2.5 text-sm text-foreground focus:border-primary focus:outline-none"
          />
        </div>
      </div>

      <div>
        <label className="mb-1.5 block text-xs font-medium text-foreground">
          Adresse (optionnel)
        </label>
        <input
          type="text"
          value={address}
          onChange={(e) => setAddress(e.target.value)}
          placeholder="Quartier, rue..."
          className="w-full rounded-xl border border-border bg-surface px-3.5 py-2.5 text-sm text-foreground focus:border-primary focus:outline-none"
        />
      </div>

      <div className="grid grid-cols-1 gap-3 sm:grid-cols-2">
        <div>
          <label className="mb-1.5 block text-xs font-medium text-foreground">
            E-mail de facturation
          </label>
          <input
            type="email"
            value={email}
            onChange={(e) => setEmail(e.target.value)}
            className="w-full rounded-xl border border-border bg-surface px-3.5 py-2.5 text-sm text-foreground focus:border-primary focus:outline-none"
          />
        </div>
        <div>
          <label className="mb-1.5 block text-xs font-medium text-foreground">
            Nom du signataire
          </label>
          <input
            type="text"
            value={signatureName}
            onChange={(e) => setSignatureName(e.target.value)}
            placeholder="Ex : Koffi Mensah"
            className="w-full rounded-xl border border-border bg-surface px-3.5 py-2.5 text-sm text-foreground focus:border-primary focus:outline-none"
          />
        </div>
      </div>

      <button
        type="submit"
        disabled={isPending}
        className="inline-flex w-full cursor-pointer items-center justify-center gap-2 rounded-xl bg-primary px-4 py-2.5 text-sm font-semibold text-white transition-all hover:bg-primary-hover disabled:opacity-60"
      >
        {isPending ? (
          <Loader2 className="h-4 w-4 animate-spin" />
        ) : (
          <Building2 className="h-4 w-4" />
        )}
        <span>
          {isPending ? "Configuration..." : "Créer mon espace Faktoro"}
        </span>
      </button>
    </form>
  );
}
