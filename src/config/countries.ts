export type CountryCode =
  | "BJ"
  | "SN"
  | "CI"
  | "TG"
  | "BF"
  | "ML"
  | "NE"
  | "CM"
  | "GA"
  | "CG";

export type CurrencyCode = "XOF" | "XAF";

export interface CountryConfig {
  code: CountryCode;
  name: string;
  zone: "UEMOA" | "CEMAC";
  currency: CurrencyCode;
  defaultTaxRate: number;
  timezone: string;
  taxIdLabel: string;
  phoneDialCode: string;
}

export const COUNTRIES: Record<CountryCode, CountryConfig> = {
  BJ: {
    code: "BJ",
    name: "Bénin",
    zone: "UEMOA",
    currency: "XOF",
    defaultTaxRate: 18,
    timezone: "Africa/Porto-Novo",
    taxIdLabel: "IFU",
    phoneDialCode: "+229",
  },
  SN: {
    code: "SN",
    name: "Sénégal",
    zone: "UEMOA",
    currency: "XOF",
    defaultTaxRate: 18,
    timezone: "Africa/Dakar",
    taxIdLabel: "NINEA",
    phoneDialCode: "+221",
  },
  CI: {
    code: "CI",
    name: "Côte d'Ivoire",
    zone: "UEMOA",
    currency: "XOF",
    defaultTaxRate: 18,
    timezone: "Africa/Abidjan",
    taxIdLabel: "NCC",
    phoneDialCode: "+225",
  },
  TG: {
    code: "TG",
    name: "Togo",
    zone: "UEMOA",
    currency: "XOF",
    defaultTaxRate: 18,
    timezone: "Africa/Lome",
    taxIdLabel: "NIF",
    phoneDialCode: "+228",
  },
  BF: {
    code: "BF",
    name: "Burkina Faso",
    zone: "UEMOA",
    currency: "XOF",
    defaultTaxRate: 18,
    timezone: "Africa/Ouagadougou",
    taxIdLabel: "IFU",
    phoneDialCode: "+226",
  },
  ML: {
    code: "ML",
    name: "Mali",
    zone: "UEMOA",
    currency: "XOF",
    defaultTaxRate: 18,
    timezone: "Africa/Bamako",
    taxIdLabel: "NIF",
    phoneDialCode: "+223",
  },
  NE: {
    code: "NE",
    name: "Niger",
    zone: "UEMOA",
    currency: "XOF",
    defaultTaxRate: 19,
    timezone: "Africa/Niamey",
    taxIdLabel: "NIF",
    phoneDialCode: "+227",
  },
  CM: {
    code: "CM",
    name: "Cameroun",
    zone: "CEMAC",
    currency: "XAF",
    defaultTaxRate: 19.25,
    timezone: "Africa/Douala",
    taxIdLabel: "NIU",
    phoneDialCode: "+237",
  },
  GA: {
    code: "GA",
    name: "Gabon",
    zone: "CEMAC",
    currency: "XAF",
    defaultTaxRate: 18,
    timezone: "Africa/Libreville",
    taxIdLabel: "NIF",
    phoneDialCode: "+241",
  },
  CG: {
    code: "CG",
    name: "Congo",
    zone: "CEMAC",
    currency: "XAF",
    defaultTaxRate: 18.9,
    timezone: "Africa/Brazzaville",
    taxIdLabel: "NIU",
    phoneDialCode: "+242",
  },
};

export const DEFAULT_COUNTRY_CODE: CountryCode = "BJ";
