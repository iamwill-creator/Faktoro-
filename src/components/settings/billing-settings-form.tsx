"use client";

import { useState, useTransition } from "react";
import { useRouter } from "next/navigation";
import { Save } from "lucide-react";
import { toast } from "sonner";
import { FloatingField } from "@/components/shared/floating-field";
import { NumberInput } from "@/components/shared/number-input";
import type { Organization } from "@/lib/data/types";
import { saveBillingSettingsAction } from "@/server/actions/settings";

export function BillingSettingsForm({
  organization,
  nextNumberPreview,
}: {
  organization: Organization;
  nextNumberPreview: string;
}) {
  const router = useRouter();
  const [isPending, startTransition] = useTransition();

  const [invoicePrefix, setInvoicePrefix] = useState(
    organization.invoicePrefix
  );
  const [defaultTaxRate, setDefaultTaxRate] = useState(
    organization.defaultTaxRate
  );
  const [defaultPaymentTermsDays, setDefaultPaymentTermsDays] = useState(
    organization.defaultPaymentTermsDays
  );
  const [defaultNotes, setDefaultNotes] = useState(organization.defaultNotes);
  const [defaultTerms, setDefaultTerms] = useState(organization.defaultTerms);
  const [signatureName, setSignatureName] = useState(
    organization.signatureName
  );
  const [bankName, setBankName] = useState(
    organization.paymentDetails.bankName
  );
  const [accountNumber, setAccountNumber] = useState(
    organization.paymentDetails.accountNumber
  );
  const [wavePhone, setWavePhone] = useState(
    organization.paymentDetails.wavePhone
  );
  const [orangeMoneyPhone, setOrangeMoneyPhone] = useState(
    organization.paymentDetails.orangeMoneyPhone
  );
  const [mtnMomoPhone, setMtnMomoPhone] = useState(
    organization.paymentDetails.mtnMomoPhone
  );
  const [moovMoneyPhone, setMoovMoneyPhone] = useState(
    organization.paymentDetails.moovMoneyPhone
  );

  function handleSubmit(e: React.FormEvent) {
    e.preventDefault();
    startTransition(async () => {
      const res = await saveBillingSettingsAction({
        invoicePrefix,
        defaultTaxRate,
        defaultPaymentTermsDays,
        defaultNotes,
        defaultTerms,
        signatureName,
        bankName,
        accountNumber,
        wavePhone,
        orangeMoneyPhone,
        mtnMomoPhone,
        moovMoneyPhone,
      });
      if (!res.ok) {
        toast.error(res.error);
        return;
      }
      toast.success("Paramètres de facturation enregistrés.");
      router.refresh();
    });
  }

  return (
    <form
      onSubmit={handleSubmit}
      className="max-w-3xl space-y-6 rounded-2xl border border-border bg-surface p-6 shadow-[0_1px_2px_rgba(16,24,40,0.03)]"
    >
      <div>
        <h2 className="text-sm font-semibold text-foreground">
          Numérotation &amp; TVA par défaut
        </h2>
        <div className="mt-4 grid grid-cols-1 gap-4 sm:grid-cols-2">
          <FloatingField label="Préfixe des factures" required>
            <input
              type="text"
              required
              value={invoicePrefix}
              onChange={(e) => setInvoicePrefix(e.target.value.toUpperCase())}
              className="w-full bg-transparent text-sm font-semibold text-foreground focus:outline-none"
            />
          </FloatingField>

          <FloatingField label="Prochain numéro prévu">
            <input
              type="text"
              readOnly
              value={nextNumberPreview}
              className="w-full cursor-not-allowed bg-transparent text-sm text-muted focus:outline-none"
            />
          </FloatingField>

          <FloatingField label="Taux de TVA par défaut (%)">
            <NumberInput
              allowDecimal
              min={0}
              max={100}
              value={defaultTaxRate}
              onChange={setDefaultTaxRate}
              ariaLabel="Taux de TVA par défaut"
              className="text-sm font-medium text-foreground"
            />
          </FloatingField>

          <FloatingField label="Délai de paiement (jours)">
            <NumberInput
              min={0}
              max={365}
              value={defaultPaymentTermsDays}
              onChange={setDefaultPaymentTermsDays}
              ariaLabel="Délai de paiement en jours"
              className="text-sm font-medium text-foreground"
            />
          </FloatingField>
        </div>
      </div>

      <div className="border-t border-border pt-5">
        <h2 className="text-sm font-semibold text-foreground">
          Coordonnées bancaires &amp; Mobile Money
        </h2>
        <p className="mt-0.5 text-xs text-muted">
          Affichées sur vos factures et copiables en un clic par vos clients.
        </p>

        <div className="mt-4 grid grid-cols-1 gap-4 sm:grid-cols-2">
          <FloatingField label="Nom de la banque">
            <input
              type="text"
              value={bankName}
              onChange={(e) => setBankName(e.target.value)}
              className="w-full bg-transparent text-sm text-foreground focus:outline-none"
            />
          </FloatingField>

          <FloatingField label="RIB / IBAN">
            <input
              type="text"
              value={accountNumber}
              onChange={(e) => setAccountNumber(e.target.value)}
              className="w-full bg-transparent text-sm text-foreground focus:outline-none"
            />
          </FloatingField>

          <FloatingField label="Numéro Wave">
            <input
              type="tel"
              value={wavePhone}
              onChange={(e) => setWavePhone(e.target.value)}
              className="w-full bg-transparent text-sm text-foreground focus:outline-none"
            />
          </FloatingField>

          <FloatingField label="Numéro Orange Money">
            <input
              type="tel"
              value={orangeMoneyPhone}
              onChange={(e) => setOrangeMoneyPhone(e.target.value)}
              className="w-full bg-transparent text-sm text-foreground focus:outline-none"
            />
          </FloatingField>

          <FloatingField label="Numéro MTN MoMo">
            <input
              type="tel"
              value={mtnMomoPhone}
              onChange={(e) => setMtnMomoPhone(e.target.value)}
              className="w-full bg-transparent text-sm text-foreground focus:outline-none"
            />
          </FloatingField>

          <FloatingField label="Numéro Moov Money">
            <input
              type="tel"
              value={moovMoneyPhone}
              onChange={(e) => setMoovMoneyPhone(e.target.value)}
              className="w-full bg-transparent text-sm text-foreground focus:outline-none"
            />
          </FloatingField>
        </div>
      </div>

      <div className="border-t border-border pt-5 space-y-4">
        <FloatingField label="Nom du signataire">
          <input
            type="text"
            value={signatureName}
            onChange={(e) => setSignatureName(e.target.value)}
            className="w-full bg-transparent text-sm text-foreground focus:outline-none"
          />
        </FloatingField>

        <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
          <FloatingField label="Note par défaut">
            <textarea
              rows={2}
              value={defaultNotes}
              onChange={(e) => setDefaultNotes(e.target.value)}
              className="w-full resize-none bg-transparent text-xs text-foreground focus:outline-none"
            />
          </FloatingField>

          <FloatingField label="Conditions par défaut">
            <textarea
              rows={2}
              value={defaultTerms}
              onChange={(e) => setDefaultTerms(e.target.value)}
              className="w-full resize-none bg-transparent text-xs text-foreground focus:outline-none"
            />
          </FloatingField>
        </div>
      </div>

      <div className="flex justify-end border-t border-border pt-4">
        <button
          type="submit"
          disabled={isPending}
          className="inline-flex w-full items-center justify-center gap-2 rounded-xl bg-primary px-5 py-2.5 text-xs font-semibold text-white shadow-xs transition-all duration-200 hover:-translate-y-0.5 hover:bg-primary-hover hover:shadow-md active:scale-95 disabled:opacity-60 sm:w-auto"
        >
          <Save className="h-4 w-4" />
          <span>Enregistrer les paramètres</span>
        </button>
      </div>
    </form>
  );
}
