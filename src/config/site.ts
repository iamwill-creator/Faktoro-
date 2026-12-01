export const siteConfig = {
  name: "Faktoro",
  motto: "Facturez. Gérez. Grandissez.",
  tagline: "La facturation simple pour les entrepreneurs africains",
  url: process.env.NEXT_PUBLIC_SITE_URL ?? "http://localhost:3000",
  supportEmail: "support@faktoro.app",
} as const;
