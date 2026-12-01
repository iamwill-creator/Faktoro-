"use client";

import { useState, useTransition } from "react";
import { useRouter } from "next/navigation";
import {
  Building2,
  Mail,
  MapPin,
  Phone,
  Save,
  Trash2,
  Upload,
} from "lucide-react";
import { toast } from "sonner";
import { FloatingField } from "@/components/shared/floating-field";
import { ResponsiveSelect } from "@/components/shared/responsive-select";
import { COUNTRIES, type CountryCode } from "@/config/countries";
import type { Organization } from "@/lib/data/types";
import { saveOrganizationSettingsAction } from "@/server/actions/settings";

export function OrganizationSettingsForm({
  organization,
}: {
  organization: Organization;
}) {
  const router = useRouter();
  const [isPending, startTransition] = useTransition();

  const [name, setName] = useState(organization.name);
  const [legalName, setLegalName] = useState(organization.legalName);
  const [email, setEmail] = useState(organization.email);
  const [phone, setPhone] = useState(organization.phone);
  const [address, setAddress] = useState(organization.address);
  const [city, setCity] = useState(organization.city);
  const [countryCode, setCountryCode] = useState<CountryCode>(
    organization.countryCode
  );
  const [taxId, setTaxId] = useState(organization.taxId);
  const [rccm, setRccm] = useState(organization.rccm);
  const [logoDataUrl, setLogoDataUrl] = useState<string | null>(
    organization.logoDataUrl
  );

  function handleLogoChange(e: React.ChangeEvent<HTMLInputElement>) {
    const file = e.target.files?.[0];
    if (!file) return;
    if (!["image/png", "image/jpeg"].includes(file.type)) {
      toast.error("Format accepté : PNG ou JPEG uniquement.");
      return;
    }
    if (file.size > 2 * 1024 * 1024) {
      toast.error("Le logo ne doit pas dépasser 2 Mo.");
      return;
    }
    const reader = new FileReader();
    reader.onload = () => {
      if (typeof reader.result === "string") {
        setLogoDataUrl(reader.result);
      }
    };
    reader.readAsDataURL(file);
  }

  function handleSubmit(e: React.FormEvent) {
    e.preventDefault();
    startTransition(async () => {
      const res = await saveOrganizationSettingsAction({
        name,
        legalName,
        email,
        phone,
        address,
        city,
        countryCode,
        taxId,
        rccm,
        logoDataUrl,
      });
      if (!res.ok) {
        toast.error(res.error);
        return;
      }
      toast.success("Informations de l'entreprise enregistrées.");
      router.refresh();
    });
  }

  const country = COUNTRIES[countryCode];

  return (
    <form
      onSubmit={handleSubmit}
      className="max-w-3xl space-y-6 rounded-2xl border border-border bg-surface p-6 shadow-[0_1px_2px_rgba(16,24,40,0.03)]"
    >
      {/* Logo */}
      <div className="flex flex-col gap-4 border-b border-border pb-6 sm:flex-row sm:items-center">
        <div className="flex h-20 w-20 shrink-0 items-center justify-center overflow-hidden rounded-2xl border border-border bg-surface-subtle">
          {logoDataUrl ? (
            // eslint-disable-next-line @next/next/no-img-element
            <img
              src={logoDataUrl}
              alt="Logo entreprise"
              className="h-full w-full object-contain p-1.5"
            />
          ) : (
            <Building2 className="h-8 w-8 text-muted-light" />
          )}
        </div>

        <div className="space-y-2">
          <h2 className="text-sm font-semibold text-foreground">
            Logo de l&apos;entreprise
          </h2>
          <p className="text-xs text-muted">
            Affiché en haut à droite de vos factures et du lien client. PNG ou
            JPEG, 2 Mo maximum.
          </p>
          <div className="flex flex-wrap items-center gap-2">
            <label className="inline-flex cursor-pointer items-center gap-1.5 rounded-xl border border-border bg-surface px-3 py-1.5 text-xs font-semibold text-foreground hover:bg-surface-subtle">
              <Upload className="h-3.5 w-3.5" />
              <span>Choisir un fichier</span>
              <input
                type="file"
                accept="image/png,image/jpeg"
                onChange={handleLogoChange}
                className="sr-only"
              />
            </label>
            {logoDataUrl && (
              <button
                type="button"
                onClick={() => setLogoDataUrl(null)}
                className="inline-flex items-center gap-1 rounded-xl px-3 py-1.5 text-xs font-medium text-danger hover:bg-red-50 dark:hover:bg-red-950/30"
              >
                <Trash2 className="h-3.5 w-3.5" />
                <span>Retirer</span>
              </button>
            )}
          </div>
        </div>
      </div>

      {/* Coordonnées */}
      <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
        <FloatingField
          label="Nom commercial"
          required
          icon={<Building2 className="h-4 w-4" />}
        >
          <input
            type="text"
            required
            value={name}
            onChange={(e) => setName(e.target.value)}
            className="w-full bg-transparent text-sm text-foreground focus:outline-none"
          />
        </FloatingField>

        <FloatingField label="Raison sociale">
          <input
            type="text"
            value={legalName}
            onChange={(e) => setLegalName(e.target.value)}
            className="w-full bg-transparent text-sm text-foreground focus:outline-none"
          />
        </FloatingField>

        <FloatingField
          label="E-mail de facturation"
          required
          icon={<Mail className="h-4 w-4" />}
        >
          <input
            type="email"
            required
            value={email}
            onChange={(e) => setEmail(e.target.value)}
            className="w-full bg-transparent text-sm text-foreground focus:outline-none"
          />
        </FloatingField>

        <FloatingField
          label="Téléphone"
          icon={<Phone className="h-4 w-4" />}
        >
          <input
            type="tel"
            value={phone}
            onChange={(e) => setPhone(e.target.value)}
            className="w-full bg-transparent text-sm text-foreground focus:outline-none"
          />
        </FloatingField>

        <FloatingField label="Adresse" icon={<MapPin className="h-4 w-4" />}>
          <input
            type="text"
            value={address}
            onChange={(e) => setAddress(e.target.value)}
            className="w-full bg-transparent text-sm text-foreground focus:outline-none"
          />
        </FloatingField>

        <FloatingField label="Ville">
          <input
            type="text"
            value={city}
            onChange={(e) => setCity(e.target.value)}
            className="w-full bg-transparent text-sm text-foreground focus:outline-none"
          />
        </FloatingField>

        <FloatingField label="Pays">
          <ResponsiveSelect
            title="Pays de l'entreprise"
            ariaLabel="Pays de l'entreprise"
            value={countryCode}
            onChange={(val) => setCountryCode(val as CountryCode)}
            options={Object.values(COUNTRIES).map((c) => ({
              value: c.code,
              label: c.name,
              sublabel: `${c.currency} · TVA par défaut ${c.defaultTaxRate} %`,
            }))}
          />
        </FloatingField>

        <FloatingField label={`Numéro ${country.taxIdLabel}`}>
          <input
            type="text"
            value={taxId}
            onChange={(e) => setTaxId(e.target.value)}
            className="w-full bg-transparent text-sm text-foreground focus:outline-none"
          />
        </FloatingField>

        <FloatingField label="RCCM">
          <input
            type="text"
            value={rccm}
            onChange={(e) => setRccm(e.target.value)}
            className="w-full bg-transparent text-sm text-foreground focus:outline-none"
          />
        </FloatingField>
      </div>

      <div className="flex justify-end border-t border-border pt-4">
        <button
          type="submit"
          disabled={isPending}
          className="inline-flex w-full items-center justify-center gap-2 rounded-xl bg-primary px-5 py-2.5 text-xs font-semibold text-white shadow-xs transition-all duration-200 hover:-translate-y-0.5 hover:bg-primary-hover hover:shadow-md active:scale-95 disabled:opacity-60 sm:w-auto"
        >
          <Save className="h-4 w-4" />
          <span>Enregistrer les modifications</span>
        </button>
      </div>
    </form>
  );
}
