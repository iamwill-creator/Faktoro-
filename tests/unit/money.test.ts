import { describe, expect, it } from "vitest";
import {
  amountToFrenchWordsFCFA,
  formatDateFR,
  formatFCFA,
} from "@/lib/money";

describe("money & date formatting", () => {
  it("formate les montants en FCFA entiers sans décimales", () => {
    expect(formatFCFA(0)).toBe("0 FCFA");
    expect(formatFCFA(250_000)).toBe("250 000 FCFA");
    expect(formatFCFA(1_250_000)).toBe("1 250 000 FCFA");
  });

  it("formate les dates au format jour/mois/année", () => {
    expect(formatDateFR("2026-01-08")).toBe("08/01/2026");
    expect(formatDateFR("2026-11-27T14:30:00Z")).toBe("27/11/2026");
  });

  it("convertit les montants FCFA en lettres françaises exactes", () => {
    expect(amountToFrenchWordsFCFA(0)).toBe("Zéro franc CFA");
    expect(amountToFrenchWordsFCFA(80)).toBe("Quatre-vingts francs CFA");
    expect(amountToFrenchWordsFCFA(1_000)).toBe("Mille francs CFA");
    expect(amountToFrenchWordsFCFA(590_000)).toBe(
      "Cinq cent quatre-vingt-dix mille francs CFA"
    );
    expect(amountToFrenchWordsFCFA(1_000_000)).toBe("Un million francs CFA");
  });
});
