import { describe, expect, it } from "vitest";
import {
  cancelInvoiceInStore,
  changeInvoiceStatusInStore,
  duplicateInvoiceInStore,
  getPaymentsForInvoice,
  issueInvoiceInStore,
  recordPaymentInStore,
  saveDraftInvoice,
} from "@/lib/data/mock/store";

describe("Cycle de vie des factures dans le store local", () => {
  it("crée un brouillon, émet avec numérotation séquentielle, verrouille la modification et gère les paiements", () => {
    const draft = saveDraftInvoice({
      clientId: "cli-1",
      issueDate: "2026-11-27",
      dueDate: "2026-12-27",
      discountType: "none",
      discountValue: 0,
      notes: "",
      terms: "",
      items: [
        {
          description: "Prestation test",
          quantity: 2,
          unitPrice: 250_000,
          taxRate: 18,
        },
      ],
    });

    expect(draft.status).toBe("draft");
    expect(draft.number).toBeNull();
    expect(draft.total).toBe(590_000);

    const issued = issueInvoiceInStore(draft.id);
    expect(issued.status).toBe("sent");
    expect(issued.number).toMatch(/^FAC-2026-\d{4}$/);
    expect(issued.publicToken).toBeTruthy();

    // Immuabilité après émission
    expect(() =>
      saveDraftInvoice({
        invoiceId: issued.id,
        clientId: "cli-1",
        issueDate: "2026-11-27",
        dueDate: "2026-12-27",
        discountType: "none",
        discountValue: 0,
        notes: "",
        terms: "",
        items: [
          {
            description: "Tentative modification",
            quantity: 1,
            unitPrice: 100_000,
            taxRate: 18,
          },
        ],
      })
    ).toThrow();

    // Paiement partiel puis solde
    recordPaymentInStore({
      invoiceId: issued.id,
      amount: 200_000,
      paidOn: "2026-11-27",
      method: "wave",
      reference: "WV-1",
      note: "",
    });
    expect(issued.status).toBe("partial");
    expect(issued.amountPaid).toBe(200_000);

    // Trop-perçu refusé
    expect(() =>
      recordPaymentInStore({
        invoiceId: issued.id,
        amount: 400_000,
        paidOn: "2026-11-27",
        method: "wave",
        reference: "",
        note: "",
      })
    ).toThrow();

    recordPaymentInStore({
      invoiceId: issued.id,
      amount: 390_000,
      paidOn: "2026-11-27",
      method: "orange_money",
      reference: "OM-2",
      note: "",
    });
    expect(issued.status).toBe("paid");
    expect(issued.amountPaid).toBe(590_000);

    // Annulation directe impossible si paiement enregistré
    expect(() => cancelInvoiceInStore(issued.id, "Erreur")).toThrow();

    // Annuler et remplacer avec nouveau total égal au déjà payé -> nouvelle facture directement "paid"
    const replacementDraft = duplicateInvoiceInStore(issued.id, true);
    const replacementIssued = issueInvoiceInStore(replacementDraft.id);
    expect(issued.status).toBe("cancelled");
    expect(replacementIssued.status).toBe("paid");
    expect(replacementIssued.amountPaid).toBe(590_000);
  });

  it("synchronise les paiements et le statut lors d'un changement direct de statut (draft -> paid -> sent)", () => {
    const draft = saveDraftInvoice({
      clientId: "cli-1",
      issueDate: "2026-11-28",
      dueDate: "2026-12-28",
      discountType: "none",
      discountValue: 0,
      notes: "",
      terms: "",
      items: [
        {
          description: "Maintenance mensuelle",
          quantity: 1,
          unitPrice: 100_000,
          taxRate: 18,
        },
      ],
    });

    const paid = changeInvoiceStatusInStore(draft.id, "paid");
    expect(paid.status).toBe("paid");
    expect(paid.number).toMatch(/^FAC-2026-\d{4}$/);
    expect(paid.amountPaid).toBe(118_000);
    expect(
      getPaymentsForInvoice(paid.id).some((p) => p.amount === 118_000)
    ).toBe(true);

    const reverted = changeInvoiceStatusInStore(draft.id, "sent");
    expect(reverted.status).toBe("sent");
    expect(reverted.amountPaid).toBe(0);
    expect(reverted.paidAt).toBeNull();
    expect(getPaymentsForInvoice(paid.id)).toHaveLength(0);
  });
});
