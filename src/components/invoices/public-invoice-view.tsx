"use client";

import { useRef } from "react";
import { Copy } from "lucide-react";
import { toast } from "sonner";
import { FaktoroLogo } from "@/components/layout/faktoro-logo";
import { InvoicePreview } from "@/components/invoices/invoice-preview";
import { InvoiceDownloadMenu } from "@/components/invoices/invoice-download-menu";
import { InvoiceStatusBadge } from "@/components/invoices/invoice-status-badge";
import type { Invoice } from "@/lib/data/types";
import type { InvoiceDisplayStatus } from "@/lib/invoice/status";
import { INVOICE_STATUS_META } from "@/lib/invoice/status";
import { formatFCFA } from "@/lib/money";

export function PublicInvoiceView({
  invoice,
  displayStatus,
}: {
  invoice: Invoice;
  displayStatus: InvoiceDisplayStatus;
}) {
  const previewRef = useRef<HTMLDivElement>(null);
  const balanceDue =
    invoice.status === "cancelled"
      ? 0
      : Math.max(0, invoice.total - invoice.amountPaid);

  const pm = invoice.orgSnapshot.paymentDetails;
  const mobileMethods = [
    { label: "Wave", value: pm.wavePhone },
    { label: "Orange Money", value: pm.orangeMoneyPhone },
    { label: "MTN MoMo", value: pm.mtnMomoPhone },
    { label: "Moov Money", value: pm.moovMoneyPhone },
  ].filter((m) => Boolean(m.value));

  async function copyText(label: string, value: string) {
    await navigator.clipboard.writeText(value);
    toast.success(`${label} copié.`);
  }

  const downloadFileBaseName = invoice.number
    ? `Facture-${invoice.number}`
    : `Facture-${invoice.clientSnapshot.name}`;

  return (
    <div className="min-h-screen bg-background px-4 py-8">
      <div className="mx-auto max-w-4xl space-y-5">
        <header className="flex flex-wrap items-center justify-between gap-3 rounded-2xl border border-border bg-surface px-5 py-3.5">
          <div className="flex items-center gap-3">
            <FaktoroLogo href="#" />
            <InvoiceStatusBadge status={displayStatus} />
          </div>

          <InvoiceDownloadMenu
            targetRef={previewRef}
            fileBaseName={downloadFileBaseName}
            variant="primary"
          />
        </header>

        {balanceDue > 0 && invoice.status !== "cancelled" && (
          <div className="rounded-2xl border border-border bg-surface p-5">
            <div className="flex flex-wrap items-center justify-between gap-2">
              <div>
                <p className="text-xs text-muted">Montant à régler</p>
                <p className="text-xl font-bold tabular-nums text-foreground">
                  {formatFCFA(balanceDue)}
                </p>
              </div>
              <button
                type="button"
                onClick={() => copyText("Montant", String(balanceDue))}
                className="inline-flex items-center gap-1.5 rounded-xl border border-border px-3 py-1.5 text-xs font-semibold text-foreground hover:bg-surface-subtle"
              >
                <Copy className="h-3.5 w-3.5" />
                <span>Copier le montant</span>
              </button>
            </div>

            {mobileMethods.length > 0 && (
              <div className="mt-4 grid grid-cols-1 gap-2.5 sm:grid-cols-2">
                {mobileMethods.map((m) => (
                  <div
                    key={m.label}
                    className="flex items-center justify-between rounded-xl border border-border/80 bg-surface-subtle/60 px-3.5 py-2.5 text-xs"
                  >
                    <div>
                      <p className="font-semibold text-foreground">{m.label}</p>
                      <p className="text-muted tabular-nums">{m.value}</p>
                    </div>
                    <button
                      type="button"
                      onClick={() => copyText(m.label, m.value)}
                      className="rounded-lg border border-border bg-surface px-2.5 py-1 text-[11px] font-semibold text-foreground hover:bg-surface-subtle"
                    >
                      Copier
                    </button>
                  </div>
                ))}
              </div>
            )}
          </div>
        )}

        <div ref={previewRef} className="rounded-2xl bg-white">
          <InvoicePreview
            number={invoice.number}
            statusLabel={INVOICE_STATUS_META[displayStatus].label}
            isCancelled={invoice.status === "cancelled"}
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
    </div>
  );
}
