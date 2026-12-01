"use server";

import { revalidatePath } from "next/cache";
import { updateOrganizationDb } from "@/lib/data/supabase/repository";
import {
  billingSettingsSchema,
  organizationSettingsSchema,
} from "@/lib/validations/schemas";
import type { ActionResult } from "@/server/actions/invoices";

export async function saveOrganizationSettingsAction(
  rawInput: unknown
): Promise<ActionResult> {
  const parsed = organizationSettingsSchema.safeParse(rawInput);
  if (!parsed.success) {
    return {
      ok: false,
      error:
        parsed.error.issues[0]?.message ??
        "Paramètres de l'entreprise invalides.",
    };
  }
  try {
    await updateOrganizationDb({
      name: parsed.data.name,
      legalName: parsed.data.legalName,
      email: parsed.data.email,
      phone: parsed.data.phone,
      address: parsed.data.address,
      city: parsed.data.city,
      countryCode: parsed.data.countryCode,
      taxId: parsed.data.taxId,
      rccm: parsed.data.rccm,
      logoDataUrl:
        parsed.data.logoDataUrl === undefined
          ? undefined
          : parsed.data.logoDataUrl,
    });
    revalidatePath("/parametres/entreprise");
    revalidatePath("/tableau-de-bord");
    revalidatePath("/factures/nouvelle");
    return { ok: true, data: undefined };
  } catch (err) {
    return {
      ok: false,
      error: err instanceof Error ? err.message : "Enregistrement impossible.",
    };
  }
}

export async function saveBillingSettingsAction(
  rawInput: unknown
): Promise<ActionResult> {
  const parsed = billingSettingsSchema.safeParse(rawInput);
  if (!parsed.success) {
    return {
      ok: false,
      error:
        parsed.error.issues[0]?.message ??
        "Paramètres de facturation invalides.",
    };
  }
  try {
    await updateOrganizationDb({
      invoicePrefix: parsed.data.invoicePrefix,
      defaultTaxRate: parsed.data.defaultTaxRate,
      defaultPaymentTermsDays: parsed.data.defaultPaymentTermsDays,
      defaultNotes: parsed.data.defaultNotes,
      defaultTerms: parsed.data.defaultTerms,
      signatureName: parsed.data.signatureName,
      paymentDetails: {
        bankName: parsed.data.bankName,
        accountNumber: parsed.data.accountNumber,
        wavePhone: parsed.data.wavePhone,
        orangeMoneyPhone: parsed.data.orangeMoneyPhone,
        mtnMomoPhone: parsed.data.mtnMomoPhone,
        moovMoneyPhone: parsed.data.moovMoneyPhone,
      },
    });
    revalidatePath("/parametres/facturation");
    revalidatePath("/factures/nouvelle");
    return { ok: true, data: undefined };
  } catch (err) {
    return {
      ok: false,
      error: err instanceof Error ? err.message : "Enregistrement impossible.",
    };
  }
}
