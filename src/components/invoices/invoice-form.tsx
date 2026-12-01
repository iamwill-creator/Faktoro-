"use client";

import { useMemo, useState, useTransition } from "react";
import { useRouter } from "next/navigation";
import Link from "next/link";
import {
  Building2,
  Calendar,
  ChevronDown,
  ChevronUp,
  Eye,
  Hash,
  Layers,
  Percent,
  Plus,
  Puzzle,
  Save,
  Send,
  Trash2,
  User,
} from "lucide-react";
import { toast } from "sonner";
import { Breadcrumbs } from "@/components/shared/breadcrumbs";
import { FloatingField } from "@/components/shared/floating-field";
import { NumberInput } from "@/components/shared/number-input";
import { ResponsiveDatePicker } from "@/components/shared/responsive-date-picker";
import { ResponsiveSelect } from "@/components/shared/responsive-select";
import { InvoicePreview } from "@/components/invoices/invoice-preview";
import type { Client, Invoice, Organization, Product } from "@/lib/data/types";
import {
  calculateInvoiceTotals,
  type DiscountType,
} from "@/lib/invoice/calculations";
import { formatFCFA } from "@/lib/money";
import { saveInvoiceAction } from "@/server/actions/invoices";
import { cn } from "@/lib/utils";

interface FormLine {
  productId: string | null;
  description: string;
  quantity: number;
  unitPrice: number;
  taxRate: number;
  collapsed?: boolean;
}

interface InvoiceFormProps {
  organization: Organization;
  clients: Client[];
  products: Product[];
  nextNumberPreview: string;
  todayIso: string;
  defaultDueIso: string;
  initialInvoice?: Invoice;
  preselectedClientId?: string;
}

export function InvoiceForm({
  organization,
  clients,
  products,
  nextNumberPreview,
  todayIso,
  defaultDueIso,
  initialInvoice,
  preselectedClientId,
}: InvoiceFormProps) {
  const router = useRouter();
  const [isPending, startTransition] = useTransition();

  const [showPreview, setShowPreview] = useState(true);
  const [mobileTab, setMobileTab] = useState<"form" | "preview">("form");

  const defaultClientId =
    initialInvoice?.clientId ?? preselectedClientId ?? clients[0]?.id ?? "";

  const [clientId, setClientId] = useState(defaultClientId);
  const [issueDate, setIssueDate] = useState(
    initialInvoice?.issueDate ?? todayIso
  );
  const [dueDate, setDueDate] = useState(
    initialInvoice?.dueDate ?? defaultDueIso
  );
  const [hasDiscount, setHasDiscount] = useState(
    initialInvoice ? initialInvoice.discountType !== "none" : false
  );
  const [discountType, setDiscountType] = useState<DiscountType>(
    initialInvoice?.discountType ?? "percent"
  );
  const [discountValue, setDiscountValue] = useState<number>(
    initialInvoice?.discountValue ?? 0
  );
  const [notes, setNotes] = useState(
    initialInvoice?.notes ?? organization.defaultNotes
  );
  const [terms, setTerms] = useState(
    initialInvoice?.terms ?? organization.defaultTerms
  );

  const [items, setItems] = useState<FormLine[]>(() => {
    if (initialInvoice && initialInvoice.items.length > 0) {
      return initialInvoice.items.map((item) => ({
        productId: item.productId,
        description: item.description,
        quantity: item.quantity,
        unitPrice: item.unitPrice,
        taxRate: item.taxRate,
        collapsed: false,
      }));
    }
    return [
      {
        productId: null,
        description: "",
        quantity: 1,
        unitPrice: 0,
        taxRate: organization.defaultTaxRate,
        collapsed: false,
      },
    ];
  });

  const selectedClient = useMemo(() => {
    return (
      clients.find((c) => c.id === clientId) ?? {
        id: "",
        name: "Sélectionnez un client",
        contactName: "",
        email: "",
        phone: "",
        address: "",
        city: "",
        taxId: "",
      }
    );
  }, [clients, clientId]);

  const effectiveDiscountType: DiscountType = hasDiscount
    ? discountType
    : "none";

  const totals = useMemo(() => {
    return calculateInvoiceTotals({
      items: items.map((i) => ({
        quantity: Number(i.quantity) || 0,
        unitPrice: Number(i.unitPrice) || 0,
        taxRate: Number(i.taxRate) || 0,
      })),
      discountType: effectiveDiscountType,
      discountValue: Number(discountValue) || 0,
    });
  }, [items, effectiveDiscountType, discountValue]);

  function addItem() {
    setItems((prev) => [
      ...prev,
      {
        productId: null,
        description: "",
        quantity: 1,
        unitPrice: 0,
        taxRate: organization.defaultTaxRate,
        collapsed: false,
      },
    ]);
  }

  function removeItem(idx: number) {
    setItems((prev) => (prev.length <= 1 ? prev : prev.filter((_, i) => i !== idx)));
  }

  function updateItem(idx: number, patch: Partial<FormLine>) {
    setItems((prev) =>
      prev.map((item, i) => (i === idx ? { ...item, ...patch } : item))
    );
  }

  function applyProduct(idx: number, productId: string) {
    const prod = products.find((p) => p.id === productId);
    if (!prod) return;
    updateItem(idx, {
      productId: prod.id,
      description: prod.name,
      unitPrice: prod.unitPrice,
      taxRate: prod.taxRate,
    });
  }

  function handleIssueDateChange(nextDate: string) {
    setIssueDate(nextDate);
    if (nextDate && /^\d{4}-\d{2}-\d{2}$/.test(nextDate)) {
      const d = new Date(`${nextDate}T00:00:00Z`);
      d.setUTCDate(d.getUTCDate() + organization.defaultPaymentTermsDays);
      setDueDate(d.toISOString().slice(0, 10));
    }
  }

  function submit(issueImmediately: boolean) {
    startTransition(async () => {
      const payload = {
        invoiceId: initialInvoice?.id,
        replacesInvoiceId: initialInvoice?.replacesInvoiceId ?? null,
        clientId,
        issueDate,
        dueDate,
        discountType: effectiveDiscountType,
        discountValue: hasDiscount ? Number(discountValue) || 0 : 0,
        notes,
        terms,
        items: items.map((item) => ({
          productId: item.productId,
          description: item.description,
          quantity: Number(item.quantity) || 0,
          unitPrice: Math.round(Number(item.unitPrice) || 0),
          taxRate: Number(item.taxRate) || 0,
        })),
      };

      const res = await saveInvoiceAction(payload, issueImmediately);
      if (!res.ok) {
        toast.error(res.error);
        return;
      }

      toast.success(
        issueImmediately
          ? `Facture ${res.data.number} émise avec succès.`
          : "Brouillon enregistré."
      );
      router.push(`/factures/${res.data.id}`);
      router.refresh();
    });
  }

  const isReplacement = Boolean(initialInvoice?.replacesInvoiceNumber);

  return (
    <div className="space-y-5">
      {/* Barre supérieure fidèle à la capture */}
      <div className="flex flex-col gap-4 border-b border-border pb-4 lg:flex-row lg:items-center lg:justify-between">
        <div>
          <Breadcrumbs
            items={[
              { label: "Factures", href: "/factures" },
              {
                label: initialInvoice
                  ? isReplacement
                    ? `Remplacer ${initialInvoice.replacesInvoiceNumber}`
                    : "Modifier le brouillon"
                  : "Créer une facture",
              },
            ]}
          />
          <h1 className="text-2xl font-bold tracking-tight text-foreground">
            {initialInvoice
              ? isReplacement
                ? `Facture de remplacement`
                : "Modifier le brouillon"
              : "Créer une facture"}
          </h1>
          <p className="mt-0.5 text-[13px] text-muted">
            {isReplacement
              ? `L'émission annulera ${initialInvoice?.replacesInvoiceNumber} et transférera ses paiements.`
              : "Créez une facture conforme en FCFA et visualisez le rendu en direct."}
          </p>
        </div>

        <div className="flex flex-wrap items-center gap-2.5">
          {/* Interrupteur Afficher l'aperçu (desktop) */}
          <div className="hidden items-center gap-2 rounded-xl border border-border bg-surface px-3 py-2 text-xs font-medium text-foreground xl:flex">
            <Eye className="h-3.5 w-3.5 text-muted" />
            <span>Afficher l&apos;aperçu</span>
            <button
              type="button"
              role="switch"
              aria-checked={showPreview}
              aria-label="Afficher l'aperçu"
              onClick={() => setShowPreview((v) => !v)}
              className={cn(
                "relative inline-flex h-5 w-9 cursor-pointer items-center rounded-full transition-colors",
                showPreview ? "bg-primary" : "bg-border-strong"
              )}
            >
              <span
                className={cn(
                  "inline-block h-3.5 w-3.5 rounded-full bg-white shadow-xs transition-transform",
                  showPreview ? "translate-x-4.5" : "translate-x-0.5"
                )}
              />
            </button>
          </div>

          <button
            type="button"
            disabled={isPending}
            onClick={() => submit(false)}
            className="inline-flex items-center gap-2 rounded-xl border border-border bg-surface px-4 py-2.5 text-[13px] font-semibold text-foreground shadow-2xs transition-colors hover:bg-surface-subtle disabled:opacity-60"
          >
            <Save className="h-4 w-4 text-muted" />
            <span>Enregistrer brouillon</span>
          </button>

          <button
            type="button"
            disabled={isPending}
            onClick={() => submit(true)}
            className="inline-flex items-center gap-2 rounded-xl bg-primary px-4 py-2.5 text-[13px] font-semibold text-white shadow-xs transition-colors hover:bg-primary-hover disabled:opacity-60"
          >
            <Send className="h-4 w-4" />
            <span>Émettre la facture</span>
          </button>
        </div>
      </div>

      {/* Sélecteur mobile Formulaire / Aperçu */}
      <div className="grid grid-cols-2 rounded-xl border border-border bg-surface p-1 xl:hidden">
        <button
          type="button"
          onClick={() => setMobileTab("form")}
          className={cn(
            "rounded-lg py-2 text-xs font-semibold transition-colors",
            mobileTab === "form"
              ? "bg-primary text-white"
              : "text-muted hover:text-foreground"
          )}
        >
          Formulaire
        </button>
        <button
          type="button"
          onClick={() => setMobileTab("preview")}
          className={cn(
            "rounded-lg py-2 text-xs font-semibold transition-colors",
            mobileTab === "preview"
              ? "bg-primary text-white"
              : "text-muted hover:text-foreground"
          )}
        >
          Aperçu ({formatFCFA(totals.total)})
        </button>
      </div>

      {/* Grille Formulaire + Aperçu en direct */}
      <div
        className={cn(
          "grid grid-cols-1 gap-6 items-start",
          showPreview ? "xl:grid-cols-12" : "xl:grid-cols-1"
        )}
      >
        {/* Colonne Formulaire */}
        <div
          className={cn(
            "space-y-6 rounded-2xl border border-border bg-surface p-5 shadow-[0_1px_2px_rgba(16,24,40,0.03)] sm:p-6",
            showPreview ? "xl:col-span-7" : "mx-auto w-full max-w-3xl",
            mobileTab === "preview" ? "hidden xl:block" : "block"
          )}
        >
          {/* Section 1 : Informations de la facture */}
          <div className="space-y-4">
            <h2 className="text-[15px] font-semibold text-foreground">
              Informations de la facture
            </h2>

            <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
              <FloatingField
                label="Émetteur"
                icon={<Building2 className="h-4 w-4" />}
              >
                <div className="truncate text-sm font-medium text-foreground">
                  {organization.name}
                </div>
              </FloatingField>

              <FloatingField
                label="Facturé à"
                required
                icon={<User className="h-4 w-4" />}
              >
                <ResponsiveSelect
                  title="Facturé à"
                  ariaLabel="Sélectionner le client facturé"
                  placeholder="Sélectionner un client..."
                  value={clientId}
                  onChange={setClientId}
                  options={clients.map((c) => ({
                    value: c.id,
                    label: c.name,
                    sublabel: [c.city, c.email].filter(Boolean).join(" · "),
                  }))}
                />
              </FloatingField>
            </div>

            {clients.length === 0 && (
              <p className="text-xs text-muted">
                Aucun client enregistré.{" "}
                <Link
                  href="/clients"
                  className="font-semibold text-primary underline"
                >
                  Créer un client d&apos;abord
                </Link>
              </p>
            )}

            <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
              <FloatingField
                label="Date d'émission"
                required
                icon={<Calendar className="h-4 w-4" />}
              >
                <ResponsiveDatePicker
                  title="Date d'émission"
                  ariaLabel="Date d'émission"
                  value={issueDate}
                  onChange={handleIssueDateChange}
                />
              </FloatingField>

              <FloatingField
                label="Date d'échéance"
                required
                icon={<Calendar className="h-4 w-4" />}
              >
                <ResponsiveDatePicker
                  title="Date d'échéance"
                  ariaLabel="Date d'échéance"
                  value={dueDate}
                  onChange={setDueDate}
                />
              </FloatingField>
            </div>

            <FloatingField
              label="Numéro de facture (attribué à l'émission)"
              icon={<Hash className="h-4 w-4" />}
            >
              <input
                type="text"
                readOnly
                value={`#${nextNumberPreview} (provisoire)`}
                className="w-full cursor-not-allowed bg-transparent text-sm font-medium text-muted focus:outline-none"
              />
            </FloatingField>
          </div>

          {/* Section 2 : Lignes de facturation */}
          <div className="space-y-4 border-t border-border pt-5">
            <div className="flex flex-wrap items-center justify-between gap-2">
              <h2 className="text-[15px] font-semibold text-foreground">
                Prestations &amp; articles
              </h2>
              <span className="inline-flex items-center gap-1.5 rounded-lg border border-border bg-surface-subtle px-2.5 py-1 text-xs font-medium text-muted">
                Devise :{" "}
                <strong className="text-foreground">
                  FCFA ({organization.currency})
                </strong>
              </span>
            </div>

            <div className="space-y-3">
              {items.map((item, idx) => {
                const lineTotal = totals.lines[idx]?.lineSubtotal ?? 0;
                return (
                  <div
                    key={idx}
                    className="rounded-xl border border-border bg-surface-subtle/40 p-4 transition-colors"
                  >
                    <div className="flex items-center justify-between gap-2">
                      <div className="flex items-center gap-2">
                        <span className="text-xs font-semibold text-foreground">
                          Ligne {idx + 1}
                        </span>
                        {item.collapsed && (
                          <span className="text-xs text-muted">
                            — {item.description || "Sans libellé"} (
                            {formatFCFA(lineTotal)})
                          </span>
                        )}
                      </div>

                      <div className="flex flex-wrap items-center gap-1.5">
                        {products.length > 0 && !item.collapsed && (
                          <div className="w-[140px] sm:w-[175px] rounded-lg border border-border bg-surface px-2.5 py-1">
                            <ResponsiveSelect
                              title="Importer du catalogue"
                              ariaLabel={`Importer un produit pour la ligne ${idx + 1}`}
                              placeholder="Catalogue..."
                              value={item.productId ?? ""}
                              onChange={(val) => applyProduct(idx, val)}
                              triggerClassName="text-[11.5px] font-medium text-muted"
                              options={products.map((p) => ({
                                value: p.id,
                                label: p.name,
                                sublabel: `${formatFCFA(p.unitPrice)} · TVA ${p.taxRate} %`,
                              }))}
                            />
                          </div>
                        )}
                        <button
                          type="button"
                          onClick={() => removeItem(idx)}
                          disabled={items.length <= 1}
                          aria-label={`Supprimer la ligne ${idx + 1}`}
                          className="rounded-lg p-1 text-muted hover:bg-surface hover:text-danger disabled:opacity-30"
                        >
                          <Trash2 className="h-4 w-4" />
                        </button>
                        <button
                          type="button"
                          onClick={() =>
                            updateItem(idx, { collapsed: !item.collapsed })
                          }
                          aria-label={`Replier la ligne ${idx + 1}`}
                          className="rounded-lg p-1 text-muted hover:bg-surface hover:text-foreground"
                        >
                          {item.collapsed ? (
                            <ChevronDown className="h-4 w-4" />
                          ) : (
                            <ChevronUp className="h-4 w-4" />
                          )}
                        </button>
                      </div>
                    </div>

                    {!item.collapsed && (
                      <div className="mt-4 space-y-3.5">
                        <FloatingField
                          label="Désignation"
                          required
                          icon={<Puzzle className="h-4 w-4" />}
                        >
                          <input
                            type="text"
                            value={item.description}
                            onChange={(e) =>
                              updateItem(idx, { description: e.target.value })
                            }
                            placeholder="Ex : Création identité visuelle ou prestation de conseil"
                            className="w-full bg-transparent text-sm text-foreground placeholder:text-muted-light focus:outline-none"
                          />
                        </FloatingField>

                        <div className="grid grid-cols-1 gap-3 sm:grid-cols-3">
                          <FloatingField
                            label="Quantité"
                            icon={<Layers className="h-4 w-4" />}
                          >
                            <NumberInput
                              allowDecimal
                              min={0.01}
                              value={item.quantity}
                              onChange={(val) =>
                                updateItem(idx, { quantity: val })
                              }
                              ariaLabel={`Quantité ligne ${idx + 1}`}
                              className="text-sm font-medium text-foreground"
                            />
                          </FloatingField>

                          <FloatingField
                            label="TVA (%)"
                            icon={<Percent className="h-4 w-4" />}
                          >
                            <NumberInput
                              allowDecimal
                              min={0}
                              max={100}
                              value={item.taxRate}
                              onChange={(val) =>
                                updateItem(idx, { taxRate: val })
                              }
                              ariaLabel={`TVA ligne ${idx + 1}`}
                              className="text-sm font-medium text-foreground"
                            />
                          </FloatingField>

                          <FloatingField label="Prix unitaire HT (FCFA)">
                            <NumberInput
                              min={0}
                              value={item.unitPrice}
                              onChange={(val) =>
                                updateItem(idx, { unitPrice: val })
                              }
                              ariaLabel={`Prix unitaire HT ligne ${idx + 1}`}
                              className="text-sm font-semibold text-foreground"
                            />
                          </FloatingField>
                        </div>

                        <div className="flex justify-end text-xs text-muted">
                          Total ligne HT :{" "}
                          <strong className="ml-1.5 font-semibold tabular-nums text-foreground">
                            {formatFCFA(lineTotal)}
                          </strong>
                        </div>
                      </div>
                    )}
                  </div>
                );
              })}
            </div>

            <button
              type="button"
              onClick={addItem}
              className="flex w-full items-center justify-center gap-2 rounded-xl border border-dashed border-border-strong bg-surface py-2.5 text-xs font-semibold text-foreground transition-colors hover:border-primary hover:bg-primary-soft/40 hover:text-primary"
            >
              <Plus className="h-4 w-4" />
              <span>Ajouter une ligne</span>
            </button>
          </div>

          {/* Section 3 : Remise & Notes */}
          <div className="space-y-4 border-t border-border pt-5">
            <div className="flex flex-wrap items-center justify-between gap-3">
              <label className="inline-flex cursor-pointer items-center gap-2.5 text-sm font-medium text-foreground">
                <input
                  type="checkbox"
                  checked={hasDiscount}
                  onChange={(e) => setHasDiscount(e.target.checked)}
                  className="h-4 w-4 rounded border-border-strong accent-primary"
                />
                <span>Appliquer une remise</span>
              </label>

              {hasDiscount && (
                <div className="flex w-full flex-wrap items-center gap-2 sm:w-auto">
                  <div className="w-44 rounded-xl border border-border bg-surface px-3 py-1.5">
                    <ResponsiveSelect
                      title="Type de remise"
                      ariaLabel="Type de remise"
                      value={discountType}
                      onChange={(val) => setDiscountType(val as DiscountType)}
                      triggerClassName="text-xs font-medium"
                      options={[
                        { value: "percent", label: "Pourcentage (%)" },
                        { value: "fixed", label: "Montant fixe (FCFA)" },
                      ]}
                    />
                  </div>
                  <NumberInput
                    min={0}
                    max={discountType === "percent" ? 100 : undefined}
                    allowDecimal={discountType === "percent"}
                    value={discountValue}
                    onChange={setDiscountValue}
                    ariaLabel="Valeur de la remise"
                    className="w-28 rounded-xl border border-border bg-surface px-3 py-1.5 text-right text-xs font-semibold text-foreground focus:border-primary"
                  />
                </div>
              )}
            </div>

            <div className="grid grid-cols-1 gap-4 pt-2 sm:grid-cols-2">
              <FloatingField label="Note sur la facture">
                <textarea
                  rows={2}
                  value={notes}
                  onChange={(e) => setNotes(e.target.value)}
                  className="w-full resize-none bg-transparent text-xs text-foreground focus:outline-none"
                />
              </FloatingField>

              <FloatingField label="Conditions de règlement">
                <textarea
                  rows={2}
                  value={terms}
                  onChange={(e) => setTerms(e.target.value)}
                  className="w-full resize-none bg-transparent text-xs text-foreground focus:outline-none"
                />
              </FloatingField>
            </div>
          </div>
        </div>

        {/* Colonne Aperçu en direct */}
        {(showPreview || mobileTab === "preview") && (
          <div
            className={cn(
              "space-y-3",
              showPreview ? "xl:col-span-5 xl:sticky xl:top-6" : "hidden",
              mobileTab === "preview" ? "block xl:block" : "hidden xl:block"
            )}
          >
            <div className="flex items-center justify-between px-1">
              <h2 className="text-sm font-semibold text-foreground">
                Aperçu en direct
              </h2>
              <span className="text-xs font-medium text-muted">
                Total TTC :{" "}
                <strong className="text-foreground tabular-nums">
                  {formatFCFA(totals.total)}
                </strong>
              </span>
            </div>

            <InvoicePreview
              number={initialInvoice?.number ?? null}
              replacesInvoiceNumber={initialInvoice?.replacesInvoiceNumber}
              issueDate={issueDate}
              dueDate={dueDate}
              org={{
                name: organization.name,
                legalName: organization.legalName,
                email: organization.email,
                phone: organization.phone,
                address: organization.address,
                city: organization.city,
                countryCode: organization.countryCode,
                taxId: organization.taxId,
                rccm: organization.rccm,
                logoDataUrl: organization.logoDataUrl,
                paymentDetails: organization.paymentDetails,
                signatureName: organization.signatureName,
              }}
              client={{
                id: selectedClient.id,
                name: selectedClient.name,
                contactName: selectedClient.contactName,
                email: selectedClient.email,
                phone: selectedClient.phone,
                address: selectedClient.address,
                city: selectedClient.city,
                taxId: selectedClient.taxId,
              }}
              items={items.map((i) => ({
                description: i.description,
                quantity: Number(i.quantity) || 0,
                unitPrice: Math.round(Number(i.unitPrice) || 0),
                taxRate: Number(i.taxRate) || 0,
              }))}
              discountType={effectiveDiscountType}
              discountValue={hasDiscount ? Number(discountValue) || 0 : 0}
              amountPaid={0}
              notes={notes}
              terms={terms}
            />
          </div>
        )}
      </div>
    </div>
  );
}
