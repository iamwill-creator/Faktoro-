import { COUNTRIES } from "@/config/countries";
import { fiscalConfig } from "@/config/fiscal";
import type {
  ClientSnapshot,
  OrganizationSnapshot,
} from "@/lib/data/types";
import {
  calculateInvoiceTotals,
  type DiscountType,
  type InvoiceLineInput,
} from "@/lib/invoice/calculations";
import {
  amountToFrenchWordsFCFA,
  formatDateFR,
  formatFCFA,
} from "@/lib/money";

export interface InvoicePreviewProps {
  number: string | null;
  statusLabel?: string;
  isCancelled?: boolean;
  cancellationReason?: string | null;
  replacesInvoiceNumber?: string | null;
  replacedByInvoiceNumber?: string | null;
  issueDate: string;
  dueDate: string;
  org: OrganizationSnapshot;
  client: ClientSnapshot;
  items: Array<InvoiceLineInput & { description: string }>;
  discountType: DiscountType;
  discountValue: number;
  amountPaid: number;
  notes: string;
  terms: string;
}

/**
 * Aperçu papier de la facture — source visuelle unique partagée entre :
 * - l'aperçu en direct de /factures/nouvelle et /factures/[id]/modifier
 * - la vue de consultation /factures/[id]
 * - le lien client public /facture/[token]
 */
export function InvoicePreview({
  number,
  statusLabel,
  isCancelled,
  cancellationReason,
  replacesInvoiceNumber,
  replacedByInvoiceNumber,
  issueDate,
  dueDate,
  org,
  client,
  items,
  discountType,
  discountValue,
  amountPaid,
  notes,
  terms,
}: InvoicePreviewProps) {
  const calc = calculateInvoiceTotals({
    items,
    discountType,
    discountValue,
    amountPaid,
  });
  const country = COUNTRIES[org.countryCode];
  const taxLabel = country?.taxIdLabel ?? "IFU";

  const paymentMethods = [
    org.paymentDetails.bankName && org.paymentDetails.accountNumber
      ? `${org.paymentDetails.bankName} : ${org.paymentDetails.accountNumber}`
      : null,
    org.paymentDetails.wavePhone
      ? `Wave : ${org.paymentDetails.wavePhone}`
      : null,
    org.paymentDetails.orangeMoneyPhone
      ? `Orange Money : ${org.paymentDetails.orangeMoneyPhone}`
      : null,
    org.paymentDetails.mtnMomoPhone
      ? `MTN MoMo : ${org.paymentDetails.mtnMomoPhone}`
      : null,
    org.paymentDetails.moovMoneyPhone
      ? `Moov Money : ${org.paymentDetails.moovMoneyPhone}`
      : null,
  ].filter(Boolean) as string[];

  return (
    <div className="relative">
      {/* Feuille décalée décorative façon capture */}
      <div
        aria-hidden="true"
        className="pointer-events-none absolute inset-x-3 -top-2 bottom-2 hidden rounded-2xl border border-slate-200/80 bg-white/70 sm:block"
      />

      <div className="relative overflow-hidden rounded-2xl border border-slate-200 bg-white p-6 text-slate-900 shadow-[0_8px_30px_rgba(15,23,42,0.06)] sm:p-8">
        {isCancelled && (
          <div className="mb-5 rounded-xl border border-red-200 bg-red-50 px-4 py-2.5 text-xs font-medium text-red-700">
            <span className="font-bold uppercase">Facture annulée</span>
            {cancellationReason ? ` — ${cancellationReason}` : ""}
            {replacedByInvoiceNumber
              ? ` · Remplacée par ${replacedByInvoiceNumber}`
              : ""}
          </div>
        )}

        {replacesInvoiceNumber && (
          <div className="mb-4 rounded-xl border border-blue-200 bg-blue-50 px-3.5 py-2 text-xs font-medium text-blue-800">
            Annule et remplace la facture{" "}
            <span className="font-bold">{replacesInvoiceNumber}</span>
          </div>
        )}

        {/* En-tête : titre + n° à gauche, logo à droite */}
        <div className="flex items-start justify-between gap-4">
          <div>
            <h2 className="text-xl font-extrabold tracking-tight text-slate-950">
              FACTURE
            </h2>
            <p className="mt-1 text-xs text-slate-500">
              N° de facture :{" "}
              <span className="font-semibold text-slate-800">
                {number ? `#${number}` : "Provisoire (attribué à l'émission)"}
              </span>
            </p>
            {statusLabel && (
              <p className="mt-0.5 text-[11px] font-medium text-slate-500">
                Statut : {statusLabel}
              </p>
            )}
          </div>

          {org.logoDataUrl && (
            <div className="shrink-0">
              {/* eslint-disable-next-line @next/next/no-img-element */}
              <img
                src={org.logoDataUrl}
                alt={`Logo ${org.name}`}
                className="h-12 w-12 rounded-xl border border-slate-200 object-contain p-1"
              />
            </div>
          )}
        </div>

        {/* Émetteur & Destinataire */}
        <div className="mt-6 grid grid-cols-1 gap-4 border-t border-slate-100 pt-5 text-xs sm:grid-cols-2">
          <div className="space-y-0.5">
            <p className="text-[11px] font-medium text-slate-400">Émis par :</p>
            <p className="font-semibold text-slate-900">
              {org.legalName || org.name}
            </p>
            {org.email && <p className="text-slate-500">{org.email}</p>}
            {(org.address || org.city) && (
              <p className="text-slate-500">
                {[org.address, org.city].filter(Boolean).join(", ")}
              </p>
            )}
            {(org.taxId || org.rccm) && (
              <p className="pt-1 text-[11px] text-slate-500">
                {org.taxId ? `${taxLabel} : ${org.taxId}` : ""}
                {org.taxId && org.rccm ? " · " : ""}
                {org.rccm ? `RCCM : ${org.rccm}` : ""}
              </p>
            )}
          </div>

          <div className="space-y-0.5">
            <p className="text-[11px] font-medium text-slate-400">
              Facturé à :
            </p>
            <p className="font-semibold text-slate-900">
              {client.name || "Sélectionnez un client"}
            </p>
            {client.contactName && (
              <p className="text-slate-600">À l&apos;att. de {client.contactName}</p>
            )}
            {client.email && <p className="text-slate-500">{client.email}</p>}
            {client.phone && <p className="text-slate-500">{client.phone}</p>}
            {(client.address || client.city) && (
              <p className="text-slate-500">
                {[client.address, client.city].filter(Boolean).join(", ")}
              </p>
            )}
            {client.taxId && (
              <p className="pt-1 text-[11px] text-slate-500">
                ID fiscal : {client.taxId}
              </p>
            )}
          </div>
        </div>

        {/* Dates */}
        <div className="mt-4 grid grid-cols-2 gap-4 text-xs">
          <div>
            <p className="text-[11px] font-medium text-slate-400">
              Date d&apos;émission :
            </p>
            <p className="font-semibold text-slate-800 tabular-nums">
              {issueDate ? formatDateFR(issueDate) : "—"}
            </p>
          </div>
          <div>
            <p className="text-[11px] font-medium text-slate-400">
              Date d&apos;échéance :
            </p>
            <p className="font-semibold text-slate-800 tabular-nums">
              {dueDate ? formatDateFR(dueDate) : "—"}
            </p>
          </div>
        </div>

        {/* Lignes de facturation */}
        <div className="mt-5">
          <p className="mb-2 text-[11px] font-semibold uppercase tracking-wider text-slate-400">
            Prestations / Articles
          </p>
          <div className="overflow-x-auto rounded-xl border border-slate-100">
            <table className="w-full border-collapse text-left text-xs">
              <thead>
                <tr className="border-b border-slate-100 bg-slate-50/80 text-[11px] font-semibold text-slate-500">
                  <th className="py-2.5 pr-2 pl-3">Désignation</th>
                  <th className="px-2 py-2.5 text-center">Qté</th>
                  <th className="px-2 py-2.5 text-center">TVA</th>
                  <th className="py-2.5 pr-3 pl-2 text-right">Montant HT</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-100">
                {items.length === 0 ? (
                  <tr>
                    <td
                      colSpan={4}
                      className="px-3 py-4 text-center text-slate-400"
                    >
                      Aucune ligne ajoutée
                    </td>
                  </tr>
                ) : (
                  items.map((item, idx) => (
                    <tr key={idx}>
                      <td className="py-2.5 pr-2 pl-3 font-medium text-slate-800">
                        {item.description || (
                          <span className="text-slate-400 italic">
                            Article sans libellé
                          </span>
                        )}
                      </td>
                      <td className="px-2 py-2.5 text-center text-slate-600 tabular-nums">
                        {item.quantity}
                      </td>
                      <td className="px-2 py-2.5 text-center text-slate-600 tabular-nums">
                        {item.taxRate} %
                      </td>
                      <td className="py-2.5 pr-3 pl-2 text-right font-semibold text-slate-900 tabular-nums">
                        {formatFCFA(calc.lines[idx]?.lineSubtotal ?? 0)}
                      </td>
                    </tr>
                  ))
                )}
              </tbody>
            </table>
          </div>
        </div>

        {/* Totaux */}
        <div className="mt-5 flex justify-end">
          <div className="w-full max-w-xs space-y-1.5 text-xs">
            <div className="flex justify-between text-slate-500">
              <span>Sous-total HT</span>
              <span className="font-medium text-slate-800 tabular-nums">
                {formatFCFA(calc.subtotal)}
              </span>
            </div>

            {calc.discountAmount > 0 && (
              <div className="flex justify-between text-slate-500">
                <span>
                  Remise
                  {discountType === "percent" ? ` (${discountValue} %)` : ""}
                </span>
                <span className="font-medium text-emerald-700 tabular-nums">
                  -{formatFCFA(calc.discountAmount)}
                </span>
              </div>
            )}

            {calc.taxBreakdown.map((t) => (
              <div key={t.rate} className="flex justify-between text-slate-500">
                <span>TVA ({t.rate} %)</span>
                <span className="font-medium text-slate-800 tabular-nums">
                  {formatFCFA(t.taxAmount)}
                </span>
              </div>
            ))}

            <div className="flex justify-between border-t border-slate-200 pt-2 text-sm font-bold text-slate-950">
              <span>Total TTC</span>
              <span className="tabular-nums">{formatFCFA(calc.total)}</span>
            </div>

            {calc.amountPaid > 0 && (
              <>
                <div className="flex justify-between text-emerald-700">
                  <span>Montant payé</span>
                  <span className="font-semibold tabular-nums">
                    -{formatFCFA(calc.amountPaid)}
                  </span>
                </div>
                <div className="flex justify-between font-semibold text-slate-900">
                  <span>Reste à payer</span>
                  <span className="tabular-nums">
                    {formatFCFA(calc.balanceDue)}
                  </span>
                </div>
              </>
            )}
          </div>
        </div>

        {/* Montant en lettres (usage OHADA) */}
        <p className="mt-4 text-[11px] text-slate-500 italic">
          Arrêtée la présente facture à la somme de :{" "}
          <span className="font-semibold not-italic text-slate-700">
            {amountToFrenchWordsFCFA(calc.total)}
          </span>
          .
        </p>

        {/* Note */}
        {(notes || terms) && (
          <div className="mt-4 space-y-1.5 rounded-xl border border-slate-200/80 bg-slate-50/70 px-3.5 py-2.5 text-[11px] text-slate-600">
            {notes && (
              <p>
                <span className="font-semibold text-slate-700">Note :</span>{" "}
                {notes}
              </p>
            )}
            {terms && <p className="text-slate-500">{terms}</p>}
          </div>
        )}

        {/* Paiement + signature + zone réservée e-MECeF */}
        <div className="mt-6 flex flex-col justify-between gap-4 border-t border-slate-100 pt-4 text-[11px] sm:flex-row sm:items-end">
          <div className="space-y-1">
            <p className="font-semibold text-slate-700">Moyens de paiement</p>
            {paymentMethods.length === 0 ? (
              <p className="text-slate-400">
                À configurer dans Paramètres → Facturation
              </p>
            ) : (
              <ul className="space-y-0.5 text-slate-500">
                {paymentMethods.map((line) => (
                  <li key={line}>{line}</li>
                ))}
              </ul>
            )}
          </div>

          <div className="flex items-end gap-4">
            {/* Zone réservée pour futur QR code e-MECeF */}
            <div
              className="hidden h-14 w-14 flex-col items-center justify-center rounded-lg border border-dashed border-slate-200 text-center text-[9px] text-slate-400 sm:flex"
              title="Emplacement réservé à la future certification fiscale"
            >
              <span>Zone</span>
              <span>QR DGI</span>
            </div>

            <div className="text-right">
              <div className="mb-1 font-serif text-sm italic text-slate-700">
                {org.signatureName || org.name}
              </div>
              <p className="text-[10.5px] font-medium text-slate-500">
                Signature autorisée
              </p>
            </div>
          </div>
        </div>

        {/* Mention légale fiscale obligatoire (§11 du plan) */}
        <div className="mt-5 border-t border-slate-100 pt-3 text-center text-[10.5px] font-medium tracking-wide text-slate-400">
          {fiscalConfig.uncertifiedNotice}
        </div>
      </div>
    </div>
  );
}
