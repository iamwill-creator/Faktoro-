export type LandingIconName =
  | "sparkles"
  | "checkCircle"
  | "check"
  | "fileWarning"
  | "calculator"
  | "walletAlert"
  | "bolt"
  | "percent"
  | "activity"
  | "users"
  | "mobileMoney"
  | "pdfDoc"
  | "whatsappShare"
  | "shieldCheck"
  | "eye"
  | "userPlus"
  | "fileCheck"
  | "send";

export interface NavLinkItem {
  label: string;
  href: string;
}

export interface TrustItem {
  label: string;
  icon: LandingIconName;
}

export interface FloatingBadgeItem {
  id: string;
  title: string;
  subtitle: string;
  icon: LandingIconName;
  tone: "primary" | "emerald" | "amber" | "indigo";
  position: "topLeft" | "topRight" | "bottomLeft" | "bottomRight";
}

export interface ProblemItem {
  id: string;
  title: string;
  description: string;
  icon: LandingIconName;
  tone: "danger" | "warning" | "primary";
}

export interface FeatureItem {
  id: string;
  title: string;
  description: string;
  highlight: string;
  icon: LandingIconName;
}

export interface StepItem {
  id: string;
  stepNumber: string;
  badgeNumber: string;
  title: string;
  description: string;
  icon: LandingIconName;
}

export interface TestimonialItem {
  id: string;
  initials: string;
  author: string;
  role: string;
  quote: string;
  rating: number;
}

export interface PricingPlanItem {
  id: string;
  name: string;
  description: string;
  price: string;
  period: string;
  features: string[];
  ctaLabel: string;
  ctaHref: string;
  popular?: boolean;
  popularLabel?: string;
}

export const NAV_LINKS: NavLinkItem[] = [
  { label: "Fonctionnalités", href: "#fonctionnalites" },
  { label: "Comment ça marche", href: "#comment-ca-marche" },
  { label: "Témoignages", href: "#temoignages" },
  { label: "Tarifs", href: "#tarifs" },
];

export const HERO_TRUST_ITEMS: TrustItem[] = [
  { label: "Sans carte bancaire", icon: "checkCircle" },
  { label: "Conforme OHADA / TVA", icon: "checkCircle" },
  { label: "Mobile Money & FCFA natif", icon: "checkCircle" },
];

export const HERO_FLOATING_BADGES: FloatingBadgeItem[] = [
  {
    id: "momo",
    title: "+331 000 FCFA reçus",
    subtitle: "Wave · MTN · Orange Money",
    icon: "mobileMoney",
    tone: "emerald",
    position: "topLeft",
  },
  {
    id: "tva",
    title: "TVA 18 % calculée",
    subtitle: "Zéro erreur d'arrondi FCFA",
    icon: "shieldCheck",
    tone: "primary",
    position: "topRight",
  },
  {
    id: "pdf",
    title: "Export PDF A4 & PNG",
    subtitle: "Prêt pour galerie & impression",
    icon: "pdfDoc",
    tone: "indigo",
    position: "bottomLeft",
  },
  {
    id: "whatsapp",
    title: "Partage WhatsApp 1 clic",
    subtitle: "Lien client sécurisé instantané",
    icon: "whatsappShare",
    tone: "amber",
    position: "bottomRight",
  },
];

export const PROBLEM_ITEMS: ProblemItem[] = [
  {
    id: "word-excel",
    title: "Factures non professionnelles",
    description:
      "Documents sous Word ou Excel sans suivi ni rigueur, donnant une image peu professionnelle à vos clients et partenaires.",
    icon: "fileWarning",
    tone: "danger",
  },
  {
    id: "manual-vat",
    title: "Calculs de TVA à la main",
    description:
      "Erreurs fréquentes lors des calculs de taxes, pertes de temps sur les taux et complexité accrue lors des déclarations.",
    icon: "calculator",
    tone: "warning",
  },
  {
    id: "payment-tracking",
    title: "Suivi des paiements impossible",
    description:
      "Impossibilité de savoir rapidement qui a payé, combien reste dû, et relances clients gérées de manière totalement désorganisée.",
    icon: "walletAlert",
    tone: "primary",
  },
];

export const FEATURE_ITEMS: FeatureItem[] = [
  {
    id: "fast-invoices",
    title: "Factures professionnelles en 2 clics",
    description:
      "Génération instantanée de factures impeccables au format PDF ou image PNG, personnalisées avec votre logo et vos informations légales.",
    highlight: "PDF A4 & Image HD",
    icon: "bolt",
  },
  {
    id: "auto-vat",
    title: "TVA calculée automatiquement",
    description:
      "Application automatique du taux de TVA (18 % par défaut), facilement modifiable selon vos spécificités sectorielles ou nationales.",
    highlight: "Entiers FCFA garantis",
    icon: "percent",
  },
  {
    id: "live-payments",
    title: "Suivi des paiements en temps réel",
    description:
      "Visualisez instantanément les règlements partiels (Mobile Money, virement, espèces) et les statuts clés : brouillon, envoyée, payée ou en retard.",
    highlight: "Statuts synchronisés",
    icon: "activity",
  },
  {
    id: "client-crm",
    title: "Gestion simplifiée des clients",
    description:
      "Répertoire centralisé de tous vos clients avec l'historique complet des factures et des encaissements associés.",
    highlight: "Portefeuille 360°",
    icon: "users",
  },
];

export const STEP_ITEMS: StepItem[] = [
  {
    id: "step-1",
    stepNumber: "01",
    badgeNumber: "1",
    title: "Inscrivez-vous en 30 secondes",
    description:
      "Créez votre compte instantanément avec votre email, configurez votre entreprise et votre devise en toute simplicité.",
    icon: "userPlus",
  },
  {
    id: "step-2",
    stepNumber: "02",
    badgeNumber: "2",
    title: "Créez votre première facture",
    description:
      "Ajoutez vos articles ou services, sélectionnez votre client et laissez Faktoro calculer automatiquement les totaux et taxes.",
    icon: "fileCheck",
  },
  {
    id: "step-3",
    stepNumber: "03",
    badgeNumber: "3",
    title: "Partagez et suivez",
    description:
      "Envoyez la facture en PDF par WhatsApp ou email, puis suivez les règlements en un clin d'œil depuis votre tableau de bord.",
    icon: "send",
  },
];

export const TESTIMONIAL_ITEMS: TestimonialItem[] = [
  {
    id: "aminata",
    initials: "AK",
    author: "Aminata K.",
    role: "Consultante, Abidjan",
    quote:
      "Faktoro m'a fait gagner un temps précieux. Fini les erreurs de calcul sur mes factures en FCFA. Mes clients apprécient le professionnalisme des documents.",
    rating: 5,
  },
  {
    id: "kossi",
    initials: "KM",
    author: "Kossi M.",
    role: "Agence Web, Dakar",
    quote:
      "Le suivi des paiements partiels est une révolution pour mon agence. Je sais exactement qui me doit quoi sans effort. Interface ultra fluide !",
    rating: 5,
  },
  {
    id: "fatou",
    initials: "FD",
    author: "Fatou D.",
    role: "E-commerce, Douala",
    quote:
      "Super intuitif ! J'ai pu créer ma première facture et l'envoyer par WhatsApp à mon client en moins de deux minutes. Je recommande à 100%.",
    rating: 5,
  },
];

export const PRICING_PLANS: PricingPlanItem[] = [
  {
    id: "free",
    name: "Gratuit",
    description: "Pour débuter et tester l'outil sans engagement.",
    price: "0 FCFA",
    period: "/ mois",
    features: [
      "5 factures / mois",
      "1 utilisateur",
      "Fonctionnalités de base",
    ],
    ctaLabel: "Commencer gratuitement",
    ctaHref: "/inscription",
  },
  {
    id: "pro",
    name: "Pro",
    description: "Pour les entrepreneurs et indépendants actifs.",
    price: "15 000 FCFA",
    period: "/ mois",
    features: [
      "Factures illimitées",
      "TVA automatique",
      "Suivi des paiements",
      "Support prioritaire",
    ],
    ctaLabel: "Choisir Pro",
    ctaHref: "/inscription",
    popular: true,
    popularLabel: "Le plus populaire",
  },
  {
    id: "business",
    name: "Business",
    description: "Pour les PME en forte croissance.",
    price: "30 000 FCFA",
    period: "/ mois",
    features: [
      "Multi-utilisateurs",
      "Exports comptables avancés",
      "Accompagnement personnalisé",
    ],
    ctaLabel: "Choisir Business",
    ctaHref: "/inscription",
  },
];

export const FOOTER_LINKS: NavLinkItem[] = [
  { label: "Mentions légales", href: "#mentions-fiscales" },
  { label: "Politique de confidentialité", href: "#mentions-fiscales" },
  { label: "Support", href: "mailto:support@faktoro.app" },
  { label: "Contact", href: "mailto:support@faktoro.app" },
];
