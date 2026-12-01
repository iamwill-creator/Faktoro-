"use client";

import { useRef, useState, useTransition } from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import {
  Ban,
  Check,
  Copy,
  Edit3,
  ExternalLink,
  MessageCircle,
  RefreshCw,
  Send,
  ShieldAlert,
  Trash2,
  Wallet,
} from "lucide-react";
import { toast } from "sonner";
import { Breadcrumbs } from "@/components/shared/breadcrumbs";
import { NumberInput } from "@/components/shared/number-input";
import { InvoicePreview } from "@/components/invoices/invoice-preview";
import { InvoiceDownloadMenu } from "@/components/invoices/invoice-download-menu";
import {
  InvoiceStatusMenu,
  type SelectableInvoiceStatus,
} from "@/components/invoices/invoice-status-menu";
import {
  PAYMENT_METHOD_LABELS,
  type Invoice,
  type Payment,
  type PaymentMethod,
} from "@/lib/data/types";
import {
  getInvoiceDisplayStatus,
  INVOICE_STATUS_META,
} from "@/lib/invoice/status";
import { formatDateFR, formatFCFA } from "@/lib/money";
import {
  cancelInvoiceAction,
  changeInvoiceStatusAction,
  deleteDraftAction,
  deletePaymentAction,
  duplicateInvoiceAction,
  issueDraftAction,
  recordPaymentAction,
  rotatePublicTokenAction,
  togglePublicLinkAction,
} from "@/server/actions/invoices";

interface InvoiceDetailViewProps {
  invoice: Invoice;
  payments: Payment[];
  timezone: string;
  todayIso: string;
}

export function InvoiceDetailView({
  invoice,
  payments,
  timezone,
  todayIso,
}: InvoiceDetailViewProps) {
  const router = useRouter();
  const [isPending, startTransition] = useTransition();
  const previewRef = useRef<HTMLDivElement>(null);

  const displayStatus = getInvoiceDisplayStatus({
    status: invoice.status,
    dueDate: invoice.dueDate,
    timezone,
    todayIso,
  });
  const balanceDue =
    invoice.status === "cancelled"
      ? 0
      : Math.max(0, invoice.total - invoice.amountPaid);

  const [paymentModalOpen, setPaymentModalOpen] = useState(false);
  const [payAmount, setPayAmount] = useState(balanceDue);
  const [payDate, setPayDate] = useState(todayIso);
  const [payMethod, setPayMethod] = useState<PaymentMethod>("wave");
  const [payRef, setPayRef] = useState("");
  const [payNote, setPayNote] = useState("");

  const [cancelOpen, setCancelOpen] = useState(false);
  const [cancelReason, setCancelReason] = useState("");

  function handleIssue() {
    startTransition(async () => {
      const res = await issueDraftAction(invoice.id);
      if (!res.ok) {
        toast.error(res.error);
        return;
      }
      toast.success(`Facture émise sous le n° ${res.data.number}.`);
      router.refresh();
    });
  }

  function handleDeleteDraft() {
    startTransition(async () => {
      const res = await deleteDraftAction(invoice.id);
      if (!res.ok) {
        toast.error(res.error);
        return;
      }
      toast.success("Brouillon supprimé.");
      router.push("/factures");
      router.refresh();
    });
  }

  function handleDuplicate(asReplacement: boolean) {
    startTransition(async () => {
      const res = await duplicateInvoiceAction(invoice.id, asReplacement);
      if (!res.ok) {
        toast.error(res.error);
        return;
      }
      toast.success(
        asReplacement
          ? "Brouillon de remplacement créé."
          : "Facture dupliquée en brouillon."
      );
      router.push(`/factures/${res.data.id}/modifier`);
      router.refresh();
    });
  }

  function handleCancelSubmit(e: React.FormEvent) {
    e.preventDefault();
    startTransition(async () => {
      const res = await cancelInvoiceAction(invoice.id, cancelReason);
      if (!res.ok) {
        toast.error(res.error);
        return;
      }
      setCancelOpen(false);
      toast.success("Facture annulée.");
      router.refresh();
    });
  }

  function handlePaymentSubmit(e: React.FormEvent) {
    e.preventDefault();
    startTransition(async () => {
      const res = await recordPaymentAction({
        invoiceId: invoice.id,
        amount: payAmount,
        paidOn: payDate,
        method: payMethod,
        reference: payRef,
        note: payNote,
      });
      if (!res.ok) {
        toast.error(res.error);
        return;
      }
      setPaymentModalOpen(false);
      setPayRef("");
      setPayNote("");
      toast.success("Paiement enregistré.");
      router.refresh();
    });
  }

  function handleDeletePayment(paymentId: string) {
    startTransition(async () => {
      const res = await deletePaymentAction(paymentId, invoice.id);
      if (!res.ok) {
        toast.error(res.error);
        return;
      }
      toast.success("Paiement supprimé.");
      router.refresh();
    });
  }

  async function copyPublicUrl() {
    if (!invoice.publicToken) return;
    const url = `${window.location.origin}/facture/${invoice.publicToken}`;
    await navigator.clipboard.writeText(url);
    toast.success("Lien public copié dans le presse-papiers.");
  }

  function shareWhatsApp() {
    if (!invoice.publicToken) return;
    const publicUrl = `${window.location.origin}/facture/${invoice.publicToken}`;
    const msg = `Bonjour ${invoice.clientSnapshot.name}, veuillez trouver votre facture ${invoice.number} d'un montant de ${formatFCFA(invoice.total)} (échéance le ${formatDateFR(invoice.dueDate)}) : ${publicUrl}`;
    const phoneDigits = invoice.clientSnapshot.phone.replace(/[^\d]/g, "");
    const base = phoneDigits
      ? `https://wa.me/${phoneDigits}`
      : "https://wa.me/";
    window.open(`${base}?text=${encodeURIComponent(msg)}`, "_blank", "noopener");
  }

  function handleStatusSelect(target: SelectableInvoiceStatus) {
    if (target === "partial") {
      if (invoice.status === "paid") {
        toast.info(
          "Cette facture est déjà payée. Passez-la d'abord à « Envoyée » ou supprimez un paiement pour enregistrer un règlement partiel."
        );
        return;
      }
      if (invoice.status === "draft") {
        startTransition(async () => {
          const issued = await issueDraftAction(invoice.id);
          if (!issued.ok) {
            toast.error(issued.error);
            return;
          }
          toast.success(`Facture émise sous le n° ${issued.data.number}.`);
          router.refresh();
          setPayAmount(
            invoice.total > 1 ? Math.floor(invoice.total / 2) : invoice.total
          );
          setPaymentModalOpen(true);
        });
        return;
      }
      setPayAmount(balanceDue > 1 ? Math.floor(balanceDue / 2) : balanceDue);
      setPaymentModalOpen(true);
      return;
    }

    if (target === "cancelled") {
      if (invoice.status === "draft") {
        toast.info("Un brouillon peut être supprimé directement.");
        return;
      }
      if (invoice.amountPaid > 0) {
        toast.info(
          "Un paiement existe déjà sur cette facture. Utilisez « Annuler et remplacer » ou repassez-la à « Envoyée » d'abord."
        );
        return;
      }
      setCancelOpen(true);
      return;
    }

    startTransition(async () => {
      const res = await changeInvoiceStatusAction(invoice.id, target);
      if (!res.ok) {
        toast.error(res.error);
        return;
      }
      toast.success(
        target === "paid"
          ? "Statut mis à jour : Payée (tableau de bord synchronisé)."
          : "Statut mis à jour : Envoyée (tableau de bord synchronisé)."
      );
      router.refresh();
    });
  }

  const isDraft = invoice.status === "draft";
  const isIssued = invoice.status !== "draft";
  const isCancelled = invoice.status === "cancelled";

  const downloadFileBaseName = invoice.number
    ? `Facture-${invoice.number}`
    : `Facture-Brouillon-${invoice.clientSnapshot.name}`;

  return (
    <div className="space-y-6">
      {/* En-tête + barre d'actions */}
      <div className="flex flex-col gap-4 lg:flex-row lg:items-end lg:justify-between">
        <div>
          <Breadcrumbs
            items={[
              { label: "Factures", href: "/factures" },
              { label: invoice.number ?? "Brouillon" },
            ]}
          />
          <div className="flex flex-wrap items-center gap-3">
            <h1 className="text-2xl font-bold tracking-tight text-foreground">
              {invoice.number ?? "Brouillon de facture"}
            </h1>
            <InvoiceStatusMenu
              currentDisplayStatus={displayStatus}
              disabled={isCancelled}
              isPending={isPending}
              onSelectStatus={handleStatusSelect}
            />
          </div>
          <p className="mt-1 text-[13px] text-muted">
            Client :{" "}
            <Link
              href={`/clients/${invoice.clientId}`}
              className="font-semibold text-foreground hover:text-primary"
            >
              {invoice.clientSnapshot.name}
            </Link>{" "}
            · Échéance le {formatDateFR(invoice.dueDate)}
          </p>
        </div>

        <div className="flex flex-wrap items-center gap-2">
          {isDraft && (
            <>
              <Link
                href={`/factures/${invoice.id}/modifier`}
                className="inline-flex items-center gap-1.5 rounded-xl border border-border bg-surface px-3.5 py-2 text-xs font-semibold text-foreground hover:bg-surface-subtle"
              >
                <Edit3 className="h-3.5 w-3.5" />
                <span>Modifier</span>
              </Link>
              <button
                type="button"
                disabled={isPending}
                onClick={handleDeleteDraft}
                className="inline-flex items-center gap-1.5 rounded-xl border border-border bg-surface px-3.5 py-2 text-xs font-semibold text-danger hover:bg-red-50 dark:hover:bg-red-950/30"
              >
                <Trash2 className="h-3.5 w-3.5" />
                <span>Supprimer</span>
              </button>
              <button
                type="button"
                disabled={isPending}
                onClick={handleIssue}
                className="inline-flex items-center gap-1.5 rounded-xl bg-primary px-4 py-2 text-xs font-semibold text-white hover:bg-primary-hover"
              >
                <Send className="h-3.5 w-3.5" />
                <span>Émettre la facture</span>
              </button>
            </>
          )}

          {isIssued && !isCancelled && balanceDue > 0 && (
            <button
              type="button"
              onClick={() => {
                setPayAmount(balanceDue);
                setPaymentModalOpen(true);
              }}
              className="inline-flex items-center gap-1.5 rounded-xl bg-primary px-4 py-2 text-xs font-semibold text-white hover:bg-primary-hover"
            >
              <Wallet className="h-3.5 w-3.5" />
              <span>Enregistrer un paiement</span>
            </button>
          )}

          <InvoiceDownloadMenu
            targetRef={previewRef}
            fileBaseName={downloadFileBaseName}
          />

          {isIssued && !isCancelled && (
            <button
              type="button"
              disabled={isPending}
              onClick={() => handleDuplicate(true)}
              className="inline-flex items-center gap-1.5 rounded-xl border border-border bg-surface px-3.5 py-2 text-xs font-semibold text-foreground hover:bg-surface-subtle"
            >
              <RefreshCw className="h-3.5 w-3.5" />
              <span>Annuler et remplacer</span>
            </button>
          )}

          {isIssued && !isCancelled && invoice.amountPaid === 0 && (
            <button
              type="button"
              onClick={() => setCancelOpen(true)}
              className="inline-flex items-center gap-1.5 rounded-xl border border-border bg-surface px-3.5 py-2 text-xs font-semibold text-danger hover:bg-red-50 dark:hover:bg-red-950/30"
            >
              <Ban className="h-3.5 w-3.5" />
              <span>Annuler</span>
            </button>
          )}

          <button
            type="button"
            disabled={isPending}
            onClick={() => handleDuplicate(false)}
            className="inline-flex items-center gap-1.5 rounded-xl border border-border bg-surface px-3.5 py-2 text-xs font-semibold text-foreground hover:bg-surface-subtle"
          >
            <Copy className="h-3.5 w-3.5" />
            <span>Dupliquer</span>
          </button>
        </div>
      </div>

      {/* Corps en 2 colonnes : Document à gauche, Suivi à droite */}
      <div className="grid grid-cols-1 gap-6 lg:grid-cols-12">
        <div className="lg:col-span-8">
          <div ref={previewRef} className="rounded-2xl bg-white">
            <InvoicePreview
              number={invoice.number}
              statusLabel={INVOICE_STATUS_META[displayStatus].label}
              isCancelled={isCancelled}
              cancellationReason={invoice.cancellationReason}
              replacesInvoiceNumber={invoice.replacesInvoiceNumber}
              replacedByInvoiceNumber={invoice.replacedByInvoiceNumber}
              issueDate={invoice.issueDate}
              dueDate={invoice.dueDate}
              org={invoice.orgSnapshot}
              client={invoice.clientSnapshot}
              items={invoice.items}
              discountType={invoice.discountType}
              discountValue={invoice.discountValue}
              amountPaid={invoice.amountPaid}
              notes={invoice.notes}
              terms={invoice.terms}
            />
          </div>
        </div>

        <div className="space-y-5 lg:col-span-4">
          {/* Immuabilité rappel */}
          {isIssued && (
            <div className="rounded-2xl border border-border bg-surface p-4 text-xs text-muted">
              <p className="flex items-center gap-2 font-semibold text-foreground">
                <ShieldAlert className="h-4 w-4 text-primary" />
                Document légal verrouillé
              </p>
              <p className="mt-1">
                Une facture émise ne peut plus être modifiée. Pour corriger une
                erreur, utilisez « Annuler et remplacer ».
              </p>
            </div>
          )}

          {/* Partage & Lien public */}
          {isIssued && (
            <div className="space-y-3 rounded-2xl border border-border bg-surface p-5">
              <div className="flex items-center justify-between">
                <h2 className="text-sm font-semibold text-foreground">
                  Lien public client
                </h2>
                <button
                  type="button"
                  role="switch"
                  aria-checked={invoice.publicLinkEnabled}
                  onClick={() =>
                    startTransition(async () => {
                      const res = await togglePublicLinkAction(
                        invoice.id,
                        !invoice.publicLinkEnabled
                      );
                      if (res.ok) {
                        toast.success(
                          invoice.publicLinkEnabled
                            ? "Lien public désactivé."
                            : "Lien public activé."
                        );
                        router.refresh();
                      }
                    })
                  }
                  className={`relative inline-flex h-5 w-9 cursor-pointer items-center rounded-full transition-colors ${
                    invoice.publicLinkEnabled ? "bg-primary" : "bg-border-strong"
                  }`}
                >
                  <span
                    className={`inline-block h-3.5 w-3.5 rounded-full bg-white transition-transform ${
                      invoice.publicLinkEnabled
                        ? "translate-x-4.5"
                        : "translate-x-0.5"
                    }`}
                  />
                </button>
              </div>

              {invoice.publicLinkEnabled && invoice.publicToken ? (
                <>
                  <div className="flex items-center gap-2">
                    <button
                      type="button"
                      onClick={copyPublicUrl}
                      className="inline-flex flex-1 items-center justify-center gap-1.5 rounded-xl border border-border bg-surface-subtle px-3 py-2 text-xs font-semibold text-foreground hover:bg-surface"
                    >
                      <Copy className="h-3.5 w-3.5" />
                      <span>Copier le lien</span>
                    </button>
                    <Link
                      href={`/facture/${invoice.publicToken}`}
                      target="_blank"
                      className="inline-flex items-center justify-center rounded-xl border border-border bg-surface-subtle p-2 text-foreground hover:bg-surface"
                      title="Ouvrir la vue publique"
                    >
                      <ExternalLink className="h-4 w-4" />
                    </Link>
                  </div>

                  <button
                    type="button"
                    onClick={shareWhatsApp}
                    className="flex w-full items-center justify-center gap-2 rounded-xl bg-emerald-600 px-3 py-2 text-xs font-semibold text-white transition-colors hover:bg-emerald-700"
                  >
                    <MessageCircle className="h-4 w-4" />
                    <span>Envoyer par WhatsApp</span>
                  </button>

                  <button
                    type="button"
                    onClick={() =>
                      startTransition(async () => {
                        const res = await rotatePublicTokenAction(invoice.id);
                        if (res.ok) {
                          toast.success(
                            "Nouveau lien généré. L'ancien lien ne fonctionne plus."
                          );
                          router.refresh();
                        }
                      })
                    }
                    className="w-full text-center text-[11.5px] font-medium text-muted hover:text-foreground"
                  >
                    Régénérer le lien (révoque l&apos;ancien)
                  </button>
                </>
              ) : (
                <p className="text-xs text-muted">
                  Le lien public est actuellement désactivé.
                </p>
              )}
            </div>
          )}

          {/* Paiements */}
          <div className="space-y-3 rounded-2xl border border-border bg-surface p-5">
            <div className="flex items-center justify-between">
              <h2 className="text-sm font-semibold text-foreground">
                Paiements ({payments.length})
              </h2>
              <span className="text-xs font-semibold tabular-nums text-foreground">
                {formatFCFA(invoice.amountPaid)} / {formatFCFA(invoice.total)}
              </span>
            </div>

            {payments.length === 0 ? (
              <p className="text-xs text-muted">
                Aucun paiement enregistré pour le moment.
              </p>
            ) : (
              <div className="space-y-2">
                {payments.map((p) => (
                  <div
                    key={p.id}
                    className="flex items-start justify-between gap-2 rounded-xl border border-border/70 bg-surface-subtle/50 p-3 text-xs"
                  >
                    <div>
                      <p className="font-semibold tabular-nums text-foreground">
                        {formatFCFA(p.amount)}
                      </p>
                      <p className="text-muted">
                        {PAYMENT_METHOD_LABELS[p.method]} ·{" "}
                        {formatDateFR(p.paidOn)}
                      </p>
                      {p.reference && (
                        <p className="text-[11px] text-muted">
                          Réf : {p.reference}
                        </p>
                      )}
                    </div>
                    <button
                      type="button"
                      onClick={() => handleDeletePayment(p.id)}
                      aria-label="Supprimer le paiement"
                      className="rounded-lg p-1 text-muted hover:text-danger"
                    >
                      <Trash2 className="h-3.5 w-3.5" />
                    </button>
                  </div>
                ))}
              </div>
            )}
          </div>

          {/* Chronologie */}
          <div className="space-y-3 rounded-2xl border border-border bg-surface p-5">
            <h2 className="text-sm font-semibold text-foreground">
              Historique
            </h2>
            <ul className="space-y-2.5 text-xs">
              {[...invoice.events].reverse().map((ev) => (
                <li key={ev.id} className="flex items-start gap-2.5">
                  <span className="mt-1 flex h-4 w-4 shrink-0 items-center justify-center rounded-full bg-primary-soft text-primary">
                    <Check className="h-2.5 w-2.5" />
                  </span>
                  <div>
                    <p className="font-medium text-foreground">{ev.label}</p>
                    <p className="text-[11px] text-muted">
                      {formatDateFR(ev.createdAt)}
                    </p>
                  </div>
                </li>
              ))}
            </ul>
          </div>
        </div>
      </div>

      {/* Modale paiement */}
      {paymentModalOpen && (
        <div
          className="fixed inset-0 z-50 flex items-center justify-center bg-black/45 p-4 backdrop-blur-[2px]"
          onClick={() => setPaymentModalOpen(false)}
        >
          <form
            onSubmit={handlePaymentSubmit}
            onClick={(e) => e.stopPropagation()}
            className="w-full max-w-md space-y-4 rounded-2xl border border-border bg-surface p-6 shadow-xl"
          >
            <h3 className="text-base font-bold text-foreground">
              Enregistrer un paiement
            </h3>
            <p className="text-xs text-muted">
              Reste à payer sur {invoice.number} :{" "}
              <strong className="text-foreground">
                {formatFCFA(balanceDue)}
              </strong>
            </p>

            <div className="space-y-3">
              <div>
                <label className="mb-1 block text-xs font-medium text-foreground">
                  Montant reçu (FCFA)
                </label>
                <NumberInput
                  required
                  min={1}
                  max={balanceDue}
                  value={payAmount}
                  onChange={setPayAmount}
                  ariaLabel="Montant reçu en FCFA"
                  className="rounded-xl border border-border bg-surface px-3 py-2 text-sm font-semibold text-foreground focus:border-primary"
                />
              </div>

              <div className="grid grid-cols-2 gap-3">
                <div>
                  <label className="mb-1 block text-xs font-medium text-foreground">
                    Moyen de paiement
                  </label>
                  <select
                    value={payMethod}
                    onChange={(e) =>
                      setPayMethod(e.target.value as PaymentMethod)
                    }
                    className="w-full rounded-xl border border-border bg-surface px-3 py-2 text-xs font-medium text-foreground focus:border-primary focus:outline-none"
                  >
                    {Object.entries(PAYMENT_METHOD_LABELS).map(([k, label]) => (
                      <option key={k} value={k}>
                        {label}
                      </option>
                    ))}
                  </select>
                </div>

                <div>
                  <label className="mb-1 block text-xs font-medium text-foreground">
                    Date d&apos;encaissement
                  </label>
                  <input
                    type="date"
                    required
                    value={payDate}
                    onChange={(e) => setPayDate(e.target.value)}
                    className="w-full rounded-xl border border-border bg-surface px-3 py-2 text-xs font-medium text-foreground focus:border-primary focus:outline-none"
                  />
                </div>
              </div>

              <div>
                <label className="mb-1 block text-xs font-medium text-foreground">
                  Référence transaction (optionnel)
                </label>
                <input
                  type="text"
                  value={payRef}
                  onChange={(e) => setPayRef(e.target.value)}
                  placeholder="Ex : WV-88392019 ou n° bordereau"
                  className="w-full rounded-xl border border-border bg-surface px-3 py-2 text-xs text-foreground focus:border-primary focus:outline-none"
                />
              </div>

              <div>
                <label className="mb-1 block text-xs font-medium text-foreground">
                  Note interne (optionnel)
                </label>
                <input
                  type="text"
                  value={payNote}
                  onChange={(e) => setPayNote(e.target.value)}
                  className="w-full rounded-xl border border-border bg-surface px-3 py-2 text-xs text-foreground focus:border-primary focus:outline-none"
                />
              </div>
            </div>

            <div className="flex justify-end gap-2 pt-2">
              <button
                type="button"
                onClick={() => setPaymentModalOpen(false)}
                className="rounded-xl border border-border px-4 py-2 text-xs font-semibold text-foreground hover:bg-surface-subtle"
              >
                Fermer
              </button>
              <button
                type="submit"
                disabled={isPending}
                className="rounded-xl bg-primary px-4 py-2 text-xs font-semibold text-white hover:bg-primary-hover disabled:opacity-60"
              >
                Valider le paiement
              </button>
            </div>
          </form>
        </div>
      )}

      {/* Modale annulation */}
      {cancelOpen && (
        <div
          className="fixed inset-0 z-50 flex items-center justify-center bg-black/45 p-4 backdrop-blur-[2px]"
          onClick={() => setCancelOpen(false)}
        >
          <form
            onSubmit={handleCancelSubmit}
            onClick={(e) => e.stopPropagation()}
            className="w-full max-w-md space-y-4 rounded-2xl border border-border bg-surface p-6 shadow-xl"
          >
            <h3 className="text-base font-bold text-foreground">
              Annuler la facture {invoice.number}
            </h3>
            <p className="text-xs text-muted">
              La facture restera archivée avec son numéro mais ne sera plus due.
              Un motif est obligatoire.
            </p>
            <textarea
              required
              rows={3}
              value={cancelReason}
              onChange={(e) => setCancelReason(e.target.value)}
              placeholder="Ex : Erreur de destinataire ou prestation annulée par le client"
              className="w-full rounded-xl border border-border bg-surface p-3 text-xs text-foreground focus:border-primary focus:outline-none"
            />
            <div className="flex justify-end gap-2">
              <button
                type="button"
                onClick={() => setCancelOpen(false)}
                className="rounded-xl border border-border px-4 py-2 text-xs font-semibold text-foreground"
              >
                Retour
              </button>
              <button
                type="submit"
                disabled={isPending}
                className="rounded-xl bg-danger px-4 py-2 text-xs font-semibold text-white"
              >
                Confirmer l&apos;annulation
              </button>
            </div>
          </form>
        </div>
      )}
    </div>
  );
}
