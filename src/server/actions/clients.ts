"use server";

import { revalidatePath } from "next/cache";
import {
  archiveClientDb,
  upsertClientDb,
} from "@/lib/data/supabase/repository";
import type { Client } from "@/lib/data/types";
import { clientFormSchema } from "@/lib/validations/schemas";
import type { ActionResult } from "@/server/actions/invoices";

export async function saveClientAction(
  rawInput: unknown
): Promise<ActionResult<Client>> {
  const parsed = clientFormSchema.safeParse(rawInput);
  if (!parsed.success) {
    return {
      ok: false,
      error: parsed.error.issues[0]?.message ?? "Données client invalides.",
    };
  }
  try {
    const client = await upsertClientDb(parsed.data);
    revalidatePath("/clients");
    revalidatePath(`/clients/${client.id}`);
    revalidatePath("/factures/nouvelle");
    return { ok: true, data: client };
  } catch (err) {
    return {
      ok: false,
      error:
        err instanceof Error
          ? err.message
          : "Impossible d'enregistrer le client.",
    };
  }
}

export async function deleteOrArchiveClientAction(
  clientId: string
): Promise<ActionResult<{ archived: boolean }>> {
  try {
    const res = await archiveClientDb(clientId);
    revalidatePath("/clients");
    revalidatePath("/factures/nouvelle");
    return { ok: true, data: res };
  } catch (err) {
    return {
      ok: false,
      error: err instanceof Error ? err.message : "Action impossible.",
    };
  }
}
