# GEMINI.md — Contexte & Guide du projet **Faktoro**

> **Slogan :** *Facturez. Gérez. Grandissez.*  
> **Dernière mise à jour :** Décembre 2026  
> **Plan d'architecture complet :** `docs/implementation-plan.md`

Ce document sert de **mémoire persistante** du projet **Faktoro**. Tout modèle IA ou développeur reprenant le projet doit le lire en priorité avant de modifier du code.

---

## 1. Ce que fait l'application

**Faktoro** est un SaaS de facturation moderne conçu pour les **entrepreneurs, freelances et PME d'Afrique francophone** (zone UEMOA / CEMAC, avec le Bénin par défaut et prise en charge multi-pays : BJ, SN, CI, TG, BF, ML, CM, etc.).

L'application permet de :
- Créer, éditer (en brouillon), émettre (avec numérotation séquentielle légale `FAC-AAAA-XXXX`), dupliquer, annuler ou *annuler et remplacer* des factures en **FCFA (XOF)** (entiers uniquement, jamais de centimes flottants).
- Gérer son portefeuille **Clients**, son catalogue **Produits & services**, ses **Paiements** (Wave, Orange Money, MTN MoMo, Moov Money, Virement, Espèces, Carte, Chèque) et ses **Rapports** mensuels/annuels.
- Partager une facture via un **lien public client** (`/facture/[token]`) ou **WhatsApp**, et la **télécharger directement en PDF (A4)** ou en **image PNG** (enregistrable directement dans la galerie sur mobile ou sur PC).
- Suivre l'activité en temps réel sur un **Tableau de bord** interactif (périodes, calendrier mensuel, KPI, statuts des factures + camembert en %, chiffre d'affaires mensuel/trimestriel/annuel, liste filtrable synchronisée).

### État actuel d'avancement
- **Phases 0, 1, 2 et 3 (Full-Stack Supabase) :** Terminées et vérifiées.
- **Stockage & Auth :** Connecté au projet Supabase **`prwwijopbnyonfxaxvvi`** (`eu-west-1`, PostgreSQL 17) :
  - **Authentification :** Supabase Auth (`/connexion`, `/inscription`, `/auth/callback`, `/bienvenue` onboarding, `src/proxy.ts` Next.js 16).
  - **Base de données PostgreSQL + RLS :** 10 tables (`profiles`, `organizations`, `memberships`, `clients`, `products`, `invoice_counters`, `invoices`, `invoice_items`, `payments`, `invoice_events`), RLS strict sur 100 % des tables (`is_org_member`), fonctions RPC atomiques (`create_organization`, `save_invoice`, `issue_invoice`, `duplicate_invoice`, `record_payment`, `mark_invoice_paid`, `cancel_invoice`, `set_public_link`, `rotate_public_token`, `get_public_invoice`), trigger `trg_payments_after_delete`.
  - **Storage :** Bucket `org-assets` pour les logos d'entreprise (PNG/JPEG/WebP ≤ 2 Mo).
  - **Repository :** `src/lib/data/supabase/repository.ts` + types générés dans `src/types/database.ts`.
  - *(Le store local `src/lib/data/mock/store.ts` n'est plus utilisé par l'application, uniquement conservé pour les tests unitaires Vitest.)*

---

## 2. Technologies utilisées

| Catégorie | Technologie & version | Notes |
| --- | --- | --- |
| **Framework** | **Next.js `16.4.6`** (App Router + Turbopack) | `PageProps<"/route">` via `next typegen` |
| **UI / Runtime** | **React `19.3.0`** / **Node `26.x`** (`.nvmrc`) | Composants Serveur + Client |
| **Style** | **Tailwind CSS `4.3.3`** (`@tailwindcss/turbopack`) | Mode clair / sombre via `next-themes` (`0.4.6`) |
| **Typographie** | **Inter Variable** auto-hébergée (`next/font/local`) | `src/app/fonts/inter-latin-wght-normal.woff2` (aucun appel réseau Google Fonts au build) |
| **Langage & Validation** | **TypeScript strict** + **Zod `4.6.7`** | Schémas dans `src/lib/validations/schemas.ts` |
| **Icônes & Notifications** | `lucide-react` `1.82.0`, `sonner` `2.0.8` | Toasts en français |
| **Export Factures** | `html-to-image` `1.11.13` + `jspdf` `4.2.1` | Import dynamique côté client (PNG galerie mobile / PC & PDF A4) |
| **Dates & Utilitaires** | `date-fns` `4.4.0`, `clsx` `2.1.1`, `tailwind-merge` `3.7.1` | Format français `dd/MM/yyyy` |
| **Tests & Qualité** | **Vitest `5.1.2`**, **ESLint 9** (`eslint-config-next` `16.4.6`) | 3 fichiers / 16 tests unitaires |

---

## 3. Toutes les fonctionnalités implémentées

### Navigation & Layout (`AppShell` + `SidebarNav`)
- Identité **Faktoro** : marque SVG tricolore « F » + wordmark bleu nuit + slogan (`FaktoroLogo`), favicon `src/app/icon.svg` uniforme desktop & mobile.
- Barre de recherche globale animée (`⌘F`) avec loupe animée.
- Badge dynamique du nombre de factures en attente dans la sidebar.
- Interrupteur **Mode sombre** (`next-themes`) + carte profil utilisateur animée en bas de la sidebar.
- Menu tiroir responsive sur mobile + fil d'Ariane (`Breadcrumbs`) sur chaque page.

### Tableau de bord (`/tableau-de-bord`)
- **Barre de période animée & responsive :** sélecteur **Calendrier** (portail permettant de choisir un mois précis), plus onglets *Ce mois*, *30 jours*, *Ce trimestre*, *Cette année*.
- **4 cartes KPI animées :** Nombre total de factures, Montant facturé, Montant payé (% encaissé), Montant en attente (et montant en retard).
- **Statuts des factures + Camembert interactif (%) :** placé **avant** le graphique de chiffre d'affaires ; affiche les 6 statuts (*Payée*, *Partiellement payée*, *Envoyée*, *En retard*, *Brouillon*, *Annulée*) avec barres de progression et camembert SVG interactif.
- **Chiffre d'affaires :** graphique en barres comparant *Facturé* vs *Encaissé* avec menu déroulant **Mensuel / Trimestriel / Annuel**.
- **Tableau « Factures » :** titre « Factures », **100 % synchronisé** avec la période ou le mois choisi dans la barre du haut, avec barre de recherche animée et filtres par statut animés.

### Factures (`/factures`, `/factures/nouvelle`, `/factures/[id]`, `/factures/[id]/modifier`)
- **Liste des factures (`/factures`) :** recherche avec loupe animée, menu déroulant de tri animé (*Plus récent d'abord*, etc.), filtres de statut uniformes (`FilterPill`), actions rapides.
- **Création & édition de brouillon (`/factures/nouvelle`, `/factures/[id]/modifier`) :**
  - Formulaire avec sélecteurs portail responsives mobile (`ResponsiveSelect` pour *Facturé à* et *Catalogue*, `ResponsiveDatePicker` pour *Date d'émission* et *Date d'échéance*).
  - Champs numériques sans bug de zéro initial (`NumberInput`).
  - Calculs temps réel : sous-total HT, remise (% ou montant fixe FCFA), TVA par ligne, total TTC, montant en toutes lettres en français (`amountToFrenchWordsFCFA`).
  - Aperçu temps réel (`InvoicePreview`) à droite.
- **Visualisation détaillée (`/factures/[id]`) :**
  - **Menu déroulant de changement de statut (`InvoiceStatusMenu`)** : permet de passer directement à *Envoyée*, *Partiellement payée* (ouvre la modale de paiement pré-remplie), *Payée* (enregistre automatiquement le solde) ou *Annulée* (motif obligatoire). **Synchronisé en temps réel** avec `/tableau-de-bord` (KPI, Statuts des factures, Camembert, tableau Factures) et `/paiements`.
  - **Menu « Télécharger ▾ » (`InvoiceDownloadMenu`) :**
    - **Télécharger en PDF (A4)** : génère et télécharge le PDF haute résolution.
    - **Enregistrer en image (PNG)** : sur mobile compatible, ouvre le partage natif (`navigator.share({ files })`) pour enregistrer directement dans la **galerie / Photos** (repli téléchargement direct) ; sur PC, télécharge directement le `.png`.
    - **Imprimer la facture**.
  - **Lien public client** : activer/désactiver, copier l'URL, régénérer le token (révoque l'ancien), bouton **Envoyer par WhatsApp** pré-rempli.
  - **Enregistrement / suppression de paiements**, duplication, **Annuler et remplacer**, chronologie d'audit (`events`).

### Vue publique client (`/facture/[token]`)
- Accessible sans connexion si le lien public est actif.
- Affiche le montant restant dû, les coordonnées **Mobile Money** (Wave, Orange Money, MTN MoMo, Moov Money) avec bouton *Copier*, l'aperçu complet de la facture et le menu **Télécharger (PDF / PNG galerie mobile / Imprimer)**.

### Clients (`/clients`, `/clients/[id]`)
- Liste avec recherche/filtres, création/modification (sélecteur de pays responsive `ResponsiveSelect`), archivage intelligent (archive si des factures émises existent, supprime sinon).
- Fiche client détaillée (`/clients/[id]`) avec historique des factures et totaux.

### Produits & services (`/produits`)
- Catalogue avec animations d'apparition (`Reveal`), recherche, création/modification (`NumberInput`), archivage.

### Paiements (`/paiements`)
- Suivi de tous les encaissements, filtrage par méthode de paiement (`FilterPill`), suppression synchronisée avec le statut de la facture.

### Rapports (`/rapports`)
- Synthèse financière animée (CA facturé, encaissé, impayé, répartition par méthode et par mois).

### Paramètres (`/parametres/entreprise`, `/parametres/facturation`, `/parametres/compte`)
- Onglets animés et responsives (*Entreprise & Logo*, *Facturation & Mobile Money*, *Compte*).
- Upload de logo en Data URL, choix du pays (met à jour devise et fuseau horaire), coordonnées bancaires & Mobile Money, préfixe de numérotation, TVA par défaut, mentions légales, signature.

### Aide (`/aide`)
- Guide intégré sur le cycle de vie des factures, la conformité et le partage client.

---

## 4. Structure des fichiers

```text
Saas-facture/
├── AGENTS.md                           # Règles Next.js 16 (auto-généré par next dev)
├── Gemini.md                           # Ce fichier (mémoire projet pour l'IA)
├── package.json                        # Scripts & dépendances exactes (Node 26)
├── next.config.ts                      # Config Next.js 16 + Turbopack Tailwind
├── vitest.config.mts                   # Config Vitest
├── .nvmrc                              # Node 26
├── .env.example                        # Variables d'environnement prévues (Phase 3)
├── docs/
│   ├── implementation-plan.md          # Architecture validée v3 (Phases 0 à 4)
│   └── assets/                         # Visuels de référence (logo, wordmark, inspiration)
├── tests/unit/
│   ├── calculations.test.ts            # Tests calculs HT/remise/TVA/TTC
│   ├── money.test.ts                   # Tests formatFCFA, formatDateFR, montant en lettres
│   └── store.test.ts                   # Tests cycle de vie, immuabilité & sync statuts
└── src/
    ├── config/
    │   ├── site.ts                     # Nom ("Faktoro"), slogan, métadonnées
    │   ├── countries.ts                # Pays africains, devises, fuseaux horaires, TVA
    │   └── fiscal.ts                   # Mention légale obligatoire non-DGI
    ├── lib/
    │   ├── money.ts                    # formatFCFA, formatDateFR, amountToFrenchWordsFCFA
    │   ├── utils.ts                    # Helpers (cn, etc.)
    │   ├── invoice/
    │   │   ├── calculations.ts         # Moteur pur de calcul facture (entiers FCFA)
    │   │   ├── status.ts               # Calcul auto "overdue" + métadonnées 6 statuts
    │   │   └── download.ts             # Export PNG (galerie mobile/PC) & PDF A4
    │   ├── validations/
    │   │   └── schemas.ts              # Schémas Zod (factures, paiements, clients, etc.)
    │   └── data/
    │       ├── types.ts                # Types métier (Invoice, Payment, Client, Org...)
    │       └── mock/
    │           ├── store.ts            # Store serveur globalThis.__faktoroStore (v2)
    │           └── dashboard.ts        # Agrégations KPI, statuts, camembert, CA
    ├── server/actions/
    │   ├── invoices.ts                 # Server Actions factures, paiements & statuts
    │   ├── clients.ts                  # Server Actions clients
    │   ├── products.ts                 # Server Actions produits/services
    │   └── settings.ts                 # Server Actions entreprise & facturation
    ├── components/
    │   ├── layout/                     # app-shell, sidebar-nav, faktoro-logo
    │   ├── providers/                  # theme-provider (next-themes)
    │   ├── shared/                     # breadcrumbs, filter-pill, floating-field,
    │   │                               # number-input, responsive-select,
    │   │                               # responsive-date-picker, reveal
    │   ├── dashboard/                  # dashboard-view, stat-cards, revenue-overview,
    │   │                               # recent-invoices-table
    │   ├── invoices/                   # invoice-form, invoice-preview, invoice-detail-view,
    │   │                               # invoices-list-view, invoice-status-badge,
    │   │                               # invoice-status-menu, invoice-download-menu,
    │   │                               # public-invoice-view
    │   ├── clients/                    # clients-view
    │   ├── products/                   # products-view
    │   ├── payments/                   # payments-view
    │   ├── reports/                    # reports-view
    │   └── settings/                   # organization-settings-form, billing-settings-form
    └── app/
        ├── layout.tsx                  # Root layout + Inter locale + ThemeProvider + Toaster
        ├── globals.css                 # Tokens CSS clair/sombre + keyframes d'animation
        ├── icon.svg                    # Favicon SVG tricolore Faktoro
        ├── page.tsx                    # Redirection vers /tableau-de-bord
        ├── not-found.tsx               # Page 404 en français
        ├── facture/[token]/page.tsx    # Vue publique client (sans sidebar)
        └── (app)/                      # Routes authentifiées/internes avec AppShell
            ├── layout.tsx
            ├── tableau-de-bord/page.tsx
            ├── factures/page.tsx
            ├── factures/nouvelle/page.tsx
            ├── factures/[id]/page.tsx
            ├── factures/[id]/modifier/page.tsx
            ├── clients/page.tsx
            ├── clients/[id]/page.tsx
            ├── produits/page.tsx
            ├── paiements/page.tsx
            ├── rapports/page.tsx
            ├── parametres/{layout,entreprise,facturation,compte}/page.tsx
            └── aide/page.tsx
```

---

## 5. Décisions de design & conventions UI/UX

1. **Palette & surfaces (`src/app/globals.css`) :**
   - Clair : fond `#f4f5f7`, cartes `#ffffff`, primaire `#2f6fed`, bordures `#e6e8ec`, texte `#111827`.
   - Sombre : fond `#0b0f17`, cartes `#111827`, primaire `#3b82f6`, bordures `#1f2937`.
   - Nombres toujours alignés avec `tabular-nums`.
2. **Portails obligatoires pour tous les menus déroulants & calendriers :**
   - Les animations (`transform`, `animate-fade-up`) créent des *stacking contexts* CSS qui peuvent couper ou passer un popover en arrière-plan.
   - **Règle absolue :** tout dropdown, sélecteur ou calendrier (`ResponsiveSelect`, `ResponsiveDatePicker`, `InvoiceStatusMenu`, `InvoiceDownloadMenu`, calendrier du tableau de bord) DOIT utiliser `createPortal(..., document.body)` avec `z-[100]+` :
     - Sur desktop (`>= 640px`) : position `fixed` bornée dans le viewport.
     - Sur mobile (`< 640px`) : modale centrée avec fond semi-transparent flouté (`backdrop-blur`), aucun débordement horizontal.
3. **Champs numériques (`NumberInput`) :**
   - Ne jamais utiliser `<input type="number">` natif directement pour les quantités, prix ou montants : utiliser `src/components/shared/number-input.tsx` pour éviter le bug du zéro initial (`02`, `050`) lors de la saisie.
4. **Animations uniformes :**
   - Boutons de filtrage uniformes sur toutes les pages via `FilterPill`.
   - Apparition des sections via `Reveal` (sans laisser de `transform` ou `will-change-transform` persistant une fois visible, afin de ne pas casser les portails/positions).
   - Loupes animées (`loupe-idle` / `loupe-scan`) sur les barres de recherche.
5. **Règles spécifiques de l'aperçu facture (`src/components/invoices/invoice-preview.tsx`) — exigences validées par l'utilisateur :**
   - **Ne PAS afficher** le numéro de téléphone du fournisseur dans le bloc *« Émis par »* en haut à gauche (les numéros Mobile Money figurent déjà dans les modalités de paiement).
   - **Ne PAS afficher** de ligne de soulignement sous la signature.
   - **Ne PAS afficher** de cercle monogramme par défaut (ex. « AB ») quand aucun logo n'est téléversé : afficher le logo uniquement s'il existe.
   - **Toujours afficher** la mention obligatoire : *« Document de gestion, non certifié par la DGI »* (`src/config/fiscal.ts`).
   - Toujours encapsuler `<InvoicePreview />` dans un conteneur blanc (`bg-white`) avec `ref` lors des exports PNG/PDF (`html-to-image`).

---

## 6. Règles métier & invariants critiques

- **Langue :** 100 % en **français** (UI, URLs, messages d'erreur, toasts, réponses).
- **Montants :** entiers FCFA uniquement (`Math.round`), jamais de virgules flottantes. Formatage via `formatFCFA()`.
- **Dates :** stockage ISO `YYYY-MM-DD`, affichage français `dd/MM/yyyy` via `formatDateFR()`.
- **Statut « En retard » (`overdue`) :** **jamais stocké en base et jamais sélectionnable manuellement**. Toujours calculé dynamiquement dans `getInvoiceDisplayStatus()` si `status ∈ {"sent", "partial"}` et `dueDate < todayIso` dans le fuseau horaire de l'organisation.
- **Immuabilité légale :** une facture émise (`status !== "draft"`) ne peut plus être modifiée dans son contenu. Pour corriger une erreur : *Annuler* (si `amountPaid === 0`, motif obligatoire) ou *Annuler et remplacer*.
- **Synchronisation Temps Réel :** toutes les pages sous `src/app/(app)/` déclarent `export const dynamic = "force-dynamic"`. Toute Server Action modifiant les factures ou paiements appelle `revalidateAll()` (`/tableau-de-bord`, `/factures`, `/paiements`, `/rapports`, `/clients`) + `revalidatePath("/factures/[id]")`, et le composant client appelle `router.refresh()`.

---

## 7. Instructions pour un futur modèle IA

1. **Lire `AGENTS.md` et `node_modules/next/dist/docs/`** en cas de doute sur une API Next.js 16 (version avec breaking changes).
2. **Ne pas toucher à `next.config.ts`** pour réactiver `cacheComponents` ou `partialPrefetching` (volontairement retirés pour compatibilité avec les routes dynamiques).
3. **Règles ESLint React 19 strictes :**
   - Ne jamais muter une variable locale dans un `.map()` pendant le rendu (`react-hooks/immutability`).
   - Ne jamais appeler `setState` de façon synchrone dans le corps d'un `useEffect` (`react-hooks/set-state-in-effect`) : calculer les positions dans le gestionnaire `onClick` et réserver `useEffect` aux abonnements d'événements (`resize`, `scroll`, `keydown`, `mousedown`).
   - Ne jamais placer `<title>` directement dans un `<circle>` SVG côté SSR (risque d'erreur d'hydratation React 19) : utiliser `aria-label`.
4. **Environnement Windows PowerShell 5.1 :**
   - Ne pas utiliser `&&` pour chaîner des commandes ; utiliser `; if ($?) { ... }`.
   - Commande de vérification complète à exécuter après chaque modification :
     ```powershell
     npm run lint; if ($?) { npm run typecheck }; if ($?) { npm test }; if ($?) { npm run build }
     ```
5. **Ne pas démarrer la Phase 3 (Supabase / Auth / Vercel)** tant que l'utilisateur ne l'a pas explicitement demandé.
6. **Tests :** maintenir la couverture dans `tests/unit/` à chaque ajout de logique métier dans `src/lib/`.
