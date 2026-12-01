import { describe, expect, it } from "vitest";
import { calculateInvoiceTotals } from "@/lib/invoice/calculations";
import { getInvoiceDisplayStatus } from "@/lib/invoice/status";

describe("calculateInvoiceTotals", () => {
  it("calcule le cas de référence (2 x 250 000 HT + TVA 18% = 590 000 TTC)", () => {
    const res = calculateInvoiceTotals({
      items: [{ quantity: 2, unitPrice: 250_000, taxRate: 18 }],
    });
    expect(res.subtotal).toBe(500_000);
    expect(res.discountAmount).toBe(0);
    expect(res.taxAmount).toBe(90_000);
    expect(res.total).toBe(590_000);
    expect(res.balanceDue).toBe(590_000);
  });

  it("arrondit la quantité décimale au FCFA le plus proche (demi vers le haut)", () => {
    const res = calculateInvoiceTotals({
      items: [{ quantity: 1.5, unitPrice: 33_333, taxRate: 0 }],
    });
    expect(res.lines[0].lineSubtotal).toBe(50_000);
    expect(res.total).toBe(50_000);
  });

  it("gère les taux décimaux comme 19,25% (Cameroun)", () => {
    const res = calculateInvoiceTotals({
      items: [{ quantity: 1, unitPrice: 100_001, taxRate: 19.25 }],
    });
    expect(res.taxAmount).toBe(19_250);
    expect(res.total).toBe(119_251);
  });

  it("sépare correctement les lignes mixtes 0% et 18%", () => {
    const res = calculateInvoiceTotals({
      items: [
        { quantity: 1, unitPrice: 200_000, taxRate: 0 },
        { quantity: 1, unitPrice: 100_000, taxRate: 18 },
      ],
    });
    expect(res.subtotal).toBe(300_000);
    expect(res.taxAmount).toBe(18_000);
    expect(res.total).toBe(318_000);
  });

  it("évite toute division par zéro quand toutes les lignes sont à 0 FCFA avec remise", () => {
    const res = calculateInvoiceTotals({
      items: [{ quantity: 1, unitPrice: 0, taxRate: 18 }],
      discountType: "percent",
      discountValue: 10,
    });
    expect(res.subtotal).toBe(0);
    expect(res.discountAmount).toBe(0);
    expect(res.taxAmount).toBe(0);
    expect(res.total).toBe(0);
  });

  it("plafonne une remise fixe supérieure au sous-total", () => {
    const res = calculateInvoiceTotals({
      items: [{ quantity: 1, unitPrice: 50_000, taxRate: 18 }],
      discountType: "fixed",
      discountValue: 80_000,
    });
    expect(res.discountAmount).toBe(50_000);
    expect(res.taxAmount).toBe(0);
    expect(res.total).toBe(0);
  });

  it("répartit une remise en pourcentage au prorata des taux de TVA", () => {
    const res = calculateInvoiceTotals({
      items: [
        { quantity: 1, unitPrice: 100_000, taxRate: 18 },
        { quantity: 1, unitPrice: 100_000, taxRate: 0 },
      ],
      discountType: "percent",
      discountValue: 10,
    });
    expect(res.subtotal).toBe(200_000);
    expect(res.discountAmount).toBe(20_000);
    expect(res.taxAmount).toBe(16_200);
    expect(res.total).toBe(196_200);
  });
});

describe("getInvoiceDisplayStatus", () => {
  it("calcule automatiquement 'overdue' si envoyée et échéance dépassée", () => {
    expect(
      getInvoiceDisplayStatus({
        status: "sent",
        dueDate: "2026-11-20",
        todayIso: "2026-11-27",
      })
    ).toBe("overdue");
  });

  it("calcule automatiquement 'overdue' si partiellement payée et échéance dépassée", () => {
    expect(
      getInvoiceDisplayStatus({
        status: "partial",
        dueDate: "2026-11-26",
        todayIso: "2026-11-27",
      })
    ).toBe("overdue");
  });

  it("n'est pas en retard le jour même de l'échéance", () => {
    expect(
      getInvoiceDisplayStatus({
        status: "sent",
        dueDate: "2026-11-27",
        todayIso: "2026-11-27",
      })
    ).toBe("sent");
  });

  it("ne passe jamais un brouillon, une facture payée ou annulée en retard", () => {
    expect(
      getInvoiceDisplayStatus({
        status: "draft",
        dueDate: "2026-01-01",
        todayIso: "2026-11-27",
      })
    ).toBe("draft");
    expect(
      getInvoiceDisplayStatus({
        status: "paid",
        dueDate: "2026-01-01",
        todayIso: "2026-11-27",
      })
    ).toBe("paid");
    expect(
      getInvoiceDisplayStatus({
        status: "cancelled",
        dueDate: "2026-01-01",
        todayIso: "2026-11-27",
      })
    ).toBe("cancelled");
  });
});
