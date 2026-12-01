"use server";

import { revalidatePath } from "next/cache";
import {
  archiveProductDb,
  upsertProductDb,
} from "@/lib/data/supabase/repository";
import type { Product } from "@/lib/data/types";
import { productFormSchema } from "@/lib/validations/schemas";
import type { ActionResult } from "@/server/actions/invoices";

export async function saveProductAction(
  rawInput: unknown
): Promise<ActionResult<Product>> {
  const parsed = productFormSchema.safeParse(rawInput);
  if (!parsed.success) {
    return {
      ok: false,
      error: parsed.error.issues[0]?.message ?? "Données produit invalides.",
    };
  }
  try {
    const product = await upsertProductDb(parsed.data);
    revalidatePath("/produits");
    revalidatePath("/factures/nouvelle");
    return { ok: true, data: product };
  } catch (err) {
    return {
      ok: false,
      error:
        err instanceof Error
          ? err.message
          : "Impossible d'enregistrer le produit.",
    };
  }
}

export async function archiveProductAction(
  productId: string
): Promise<ActionResult> {
  try {
    await archiveProductDb(productId);
    revalidatePath("/produits");
    revalidatePath("/factures/nouvelle");
    return { ok: true, data: undefined };
  } catch (err) {
    return {
      ok: false,
      error: err instanceof Error ? err.message : "Suppression impossible.",
    };
  }
}
