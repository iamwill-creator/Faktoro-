"use server";

import { revalidatePath } from "next/cache";
import {
  cancelInvoiceDb,
  changeInvoiceStatusDb,
  deleteDraftInvoiceDb,
  deletePaymentDb,
  duplicateInvoiceDb,
  issueInvoiceDb,
  recordPaymentDb,
  rotatePublicTokenDb,
  saveDraftInvoiceDb,
  setPublicLinkDb,
} from "@/lib/data/supabase/repository";
import {
  invoiceFormSchema,
  paymentFormSchema,
} from "@/lib/validations/schemas";

export type ActionResult<T = void> =
  | { ok: true; data: T }
  | { ok: false; error: string };

function revalidateAll() {
  revalidatePath("/tableau-de-bord");
  revalidatePath("/factures");
  revalidatePath("/paiements");
  revalidatePath("/rapports");
  revalidatePath("/clients");
}

export async function saveInvoiceAction(
  rawInput: unknown,
  issueImmediately = false
): Promise<ActionResult<{ id: string; number: string | null }>> {
  const parsed = invoiceFormSchema.safeParse(rawInput);
  if (!parsed.success) {
    return {
      ok: false,
      error: parsed.error.issues[0]?.message ?? "Données de facture invalides.",
    };
  }

  try {
    let invoice = await saveDraftInvoiceDb({
      invoiceId: parsed.data.invoiceId,
      replacesInvoiceId: parsed.data.replacesInvoiceId ?? null,
      clientId: parsed.data.clientId,
      issueDate: parsed.data.issueDate,
      dueDate: parsed.data.dueDate,
      discountType: parsed.data.discountType,
      discountValue: parsed.data.discountValue,
      notes: parsed.data.notes,
      terms: parsed.data.terms,
      items: parsed.data.items.map((item) => ({
        productId: item.productId ?? null,
        description: item.description,
        quantity: item.quantity,
        unitPrice: item.unitPrice,
        taxRate: item.taxRate,
      })),
    });

    if (issueImmediately) {
      invoice = await issueInvoiceDb(invoice.id);
    }

    revalidateAll();
    revalidatePath(`/factures/${invoice.id}`);
    return { ok: true, data: { id: invoice.id, number: invoice.number } };
  } catch (err) {
    return {
      ok: false,
      error:
        err instanceof Error
          ? err.message
          : "Impossible d'enregistrer la facture.",
    };
  }
}

export async function issueDraftAction(
  invoiceId: string
): Promise<ActionResult<{ id: string; number: string | null }>> {
  try {
    const invoice = await issueInvoiceDb(invoiceId);
    revalidateAll();
    revalidatePath(`/factures/${invoiceId}`);
    return { ok: true, data: { id: invoice.id, number: invoice.number } };
  } catch (err) {
    return {
      ok: false,
      error: err instanceof Error ? err.message : "Émission impossible.",
    };
  }
}

export async function deleteDraftAction(
  invoiceId: string
): Promise<ActionResult> {
  try {
    await deleteDraftInvoiceDb(invoiceId);
    revalidateAll();
    return { ok: true, data: undefined };
  } catch (err) {
    return {
      ok: false,
      error: err instanceof Error ? err.message : "Suppression impossible.",
    };
  }
}

export async function cancelInvoiceAction(
  invoiceId: string,
  reason: string
): Promise<ActionResult> {
  try {
    await cancelInvoiceDb(invoiceId, reason);
    revalidateAll();
    revalidatePath(`/factures/${invoiceId}`);
    return { ok: true, data: undefined };
  } catch (err) {
    return {
      ok: false,
      error: err instanceof Error ? err.message : "Annulation impossible.",
    };
  }
}

export async function duplicateInvoiceAction(
  invoiceId: string,
  asReplacement = false
): Promise<ActionResult<{ id: string }>> {
  try {
    const created = await duplicateInvoiceDb(invoiceId, asReplacement);
    revalidateAll();
    return { ok: true, data: { id: created.id } };
  } catch (err) {
    return {
      ok: false,
      error: err instanceof Error ? err.message : "Duplication impossible.",
    };
  }
}

export async function recordPaymentAction(
  rawInput: unknown
): Promise<ActionResult<{ id: string }>> {
  const parsed = paymentFormSchema.safeParse(rawInput);
  if (!parsed.success) {
    return {
      ok: false,
      error: parsed.error.issues[0]?.message ?? "Données de paiement invalides.",
    };
  }
  try {
    const payment = await recordPaymentDb(parsed.data);
    revalidateAll();
    revalidatePath(`/factures/${parsed.data.invoiceId}`);
    return { ok: true, data: { id: payment.id } };
  } catch (err) {
    return {
      ok: false,
      error:
        err instanceof Error
          ? err.message
          : "Enregistrement du paiement impossible.",
    };
  }
}

export async function deletePaymentAction(
  paymentId: string,
  invoiceId: string
): Promise<ActionResult> {
  try {
    await deletePaymentDb(paymentId);
    revalidateAll();
    revalidatePath(`/factures/${invoiceId}`);
    return { ok: true, data: undefined };
  } catch (err) {
    return {
      ok: false,
      error: err instanceof Error ? err.message : "Suppression impossible.",
    };
  }
}

export async function changeInvoiceStatusAction(
  invoiceId: string,
  targetStatus: "sent" | "paid"
): Promise<ActionResult<{ id: string; number: string | null; status: string }>> {
  try {
    const res = await changeInvoiceStatusDb(invoiceId, targetStatus);
    revalidateAll();
    revalidatePath(`/factures/${invoiceId}`);
    return { ok: true, data: res };
  } catch (err) {
    return {
      ok: false,
      error:
        err instanceof Error
          ? err.message
          : "Impossible de modifier le statut de la facture.",
    };
  }
}

export async function togglePublicLinkAction(
  invoiceId: string,
  enabled: boolean
): Promise<ActionResult> {
  try {
    await setPublicLinkDb(invoiceId, enabled);
    revalidatePath(`/factures/${invoiceId}`);
    return { ok: true, data: undefined };
  } catch (err) {
    return {
      ok: false,
      error: err instanceof Error ? err.message : "Action impossible.",
    };
  }
}

export async function rotatePublicTokenAction(
  invoiceId: string
): Promise<ActionResult<{ token: string | null }>> {
  try {
    const token = await rotatePublicTokenDb(invoiceId);
    revalidatePath(`/factures/${invoiceId}`);
    return { ok: true, data: { token } };
  } catch (err) {
    return {
      ok: false,
      error: err instanceof Error ? err.message : "Action impossible.",
    };
  }
}
