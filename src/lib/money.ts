import { format, parseISO } from "date-fns";
import { fr } from "date-fns/locale";

/**
 * Formate un montant entier en FCFA sans décimales ni espace fine insécable problématique.
 * Exemple : 1250000 -> "1 250 000 FCFA"
 */
export function formatFCFA(amount: number): string {
  const rounded = Math.round(amount);
  const sign = rounded < 0 ? "-" : "";
  const digits = Math.abs(rounded).toString();
  const grouped = digits.replace(/\B(?=(\d{3})+(?!\d))/g, " ");
  return `${sign}${grouped} FCFA`;
}

/**
 * Formate un montant entier sans le suffixe FCFA (utile dans les tableaux denses ou axes).
 */
export function formatAmountNumber(amount: number): string {
  const rounded = Math.round(amount);
  const sign = rounded < 0 ? "-" : "";
  const digits = Math.abs(rounded).toString();
  return `${sign}${digits.replace(/\B(?=(\d{3})+(?!\d))/g, " ")}`;
}

/**
 * Formate une date ISO (YYYY-MM-DD ou ISO timestamp) au format jour/mois/année (ex: 08/01/2026).
 */
export function formatDateFR(isoDate: string): string {
  const datePart = isoDate.slice(0, 10);
  const parsed = parseISO(datePart);
  return format(parsed, "dd/MM/yyyy", { locale: fr });
}

const UNITS = [
  "zéro",
  "un",
  "deux",
  "trois",
  "quatre",
  "cinq",
  "six",
  "sept",
  "huit",
  "neuf",
  "dix",
  "onze",
  "douze",
  "treize",
  "quatorze",
  "quinze",
  "seize",
  "dix-sept",
  "dix-huit",
  "dix-neuf",
];

const TENS = [
  "",
  "dix",
  "vingt",
  "trente",
  "quarante",
  "cinquante",
  "soixante",
  "soixante",
  "quatre-vingt",
  "quatre-vingt",
];

function convertUnder100(n: number, isEnd = true): string {
  if (n < 20) return UNITS[n];
  const ten = Math.floor(n / 10);
  const unit = n % 10;

  if (ten === 7 || ten === 9) {
    const base = TENS[ten];
    const sub = 10 + unit;
    if (ten === 7 && unit === 1) return `${base} et onze`;
    return `${base}-${UNITS[sub]}`;
  }

  if (ten === 8 && unit === 0) {
    return isEnd ? "quatre-vingts" : "quatre-vingt";
  }

  if (unit === 0) return TENS[ten];
  if (unit === 1 && ten !== 8) return `${TENS[ten]} et un`;
  return `${TENS[ten]}-${UNITS[unit]}`;
}

function convertUnder1000(n: number, isEnd = true): string {
  if (n < 100) return convertUnder100(n, isEnd);
  const hundreds = Math.floor(n / 100);
  const rest = n % 100;

  const hundredWord =
    hundreds === 1
      ? "cent"
      : rest === 0 && isEnd
        ? `${UNITS[hundreds]} cents`
        : `${UNITS[hundreds]} cent`;

  if (rest === 0) return hundredWord;
  return `${hundredWord} ${convertUnder100(rest, isEnd)}`;
}

function numberToFrenchWords(n: number): string {
  if (!Number.isFinite(n) || n < 0) {
    throw new RangeError("Le montant doit être un entier positif.");
  }
  const value = Math.round(n);
  if (value === 0) return "zéro";

  const parts: string[] = [];
  const milliards = Math.floor(value / 1_000_000_000);
  const millions = Math.floor((value % 1_000_000_000) / 1_000_000);
  const thousands = Math.floor((value % 1_000_000) / 1_000);
  const remainder = value % 1_000;

  if (milliards > 0) {
    const label = milliards === 1 ? "milliard" : "milliards";
    parts.push(`${convertUnder1000(milliards, false)} ${label}`);
  }

  if (millions > 0) {
    const label = millions === 1 ? "million" : "millions";
    parts.push(`${convertUnder1000(millions, false)} ${label}`);
  }

  if (thousands > 0) {
    if (thousands === 1) {
      parts.push("mille");
    } else {
      parts.push(`${convertUnder1000(thousands, false)} mille`);
    }
  }

  if (remainder > 0) {
    parts.push(convertUnder1000(remainder, true));
  }

  return parts.join(" ");
}

/**
 * Convertit un montant entier en toutes lettres suivi de "francs CFA".
 * Exemple : 590000 -> "Cinq cent quatre-vingt-dix mille francs CFA"
 */
export function amountToFrenchWordsFCFA(amount: number): string {
  const rounded = Math.round(amount);
  const words = numberToFrenchWords(rounded);
  const capitalized = words.charAt(0).toUpperCase() + words.slice(1);
  const unitLabel = rounded <= 1 ? "franc CFA" : "francs CFA";
  return `${capitalized} ${unitLabel}`;
}
