# Plan d'implémentation — Faktoro

> SaaS de facturation pour entrepreneurs africains
> **Stack :** Next.js 16 (App Router) · Supabase (Postgres + Auth + Storage) · Tailwind CSS v4 · Vercel
> **Interface et URLs :** 100 % français · **Devise par défaut :** XOF (FCFA) · **TVA par défaut :** selon le pays (18 % au Bénin/Sénégal/Côte d'Ivoire)
> **Version du plan :** v3 — consolidation architecture, cas limites et conformité avant Phase 0

---

## 0. Décisions validées

| Sujet | Décision |
|---|---|
| Framework | **Next.js 16** (dernière version stable 16.x, épinglée à la version exacte en Phase 0) |
| Node.js | `"engines": { "node": "26.x" }` + `.nvmrc` → **Node 26 LTS**, version par défaut sur Vercel (disponibles : 26.x, 24.x, 22.x) et identique à la machine locale (v26.13.1) |
| Nom du produit | **Faktoro**, défini une seule fois dans `src/config/site.ts` |
| Devise | XOF par défaut ; XAF déduite du pays (zone CEMAC) |
| Numérotation | Attribuée **à l'émission**, séquentielle sans trou, par année |
| Langue | Interface **et** URLs en français ; code (variables, tables) en anglais |
| Facture émise | **Immuable.** Correction par **annulation + réémission** (v1) ou **avoir (v1.1)** |
| Environnement Supabase | Pas de Docker local → **projets cloud `faktoro-dev` et `faktoro-prod`** (région Paris) + **Supabase éphémère dans la CI** pour pgTAP et E2E |
| Onglets « Récurrente / Échelonnée » | **Masqués en v1** (pas de fonction factice dans un produit qui gère de l'argent). Le modèle de données prévoit un champ `kind` pour les ajouter plus tard |
| E-mails d'authentification | **SMTP personnalisé dès la Phase 4** (voir §10.2) |
| Fiscalité | Mention « Document de gestion, non certifié par la DGI » ; e-MECeF **préparé, non implémenté** (voir §11) |

---

## 1. Principes produit

| # | Principe | Conséquence technique |
|---|----------|-----------------------|
| 1 | **L'argent ne doit jamais être faux** | Montants en **entiers** (`bigint`, le FCFA n'a pas de centimes). Totaux **recalculés en base de données**, jamais repris du navigateur. Cas limites testés (§8.3). |
| 2 | **Une facture émise est un document légal** | Numéro séquentiel attribué atomiquement à l'émission ; coordonnées figées (snapshot) ; **aucune modification après émission** ; conservation 10 ans. |
| 3 | **Un seul chemin d'émission** | Seule la fonction `issue_invoice` peut faire sortir une facture du statut brouillon. Point d'extension unique pour la certification fiscale future. |
| 4 | **Mobile d'abord, réseau faible** | Server Components par défaut, PDF généré côté serveur, graphiques chargés à la demande, utilisable dès 360 px. |
| 5 | **Les réalités locales** | Paiements partiels, Orange Money / Wave / MTN MoMo / Moov Money, partage WhatsApp, IFU/NINEA/NCC/RCCM, TVA et fuseau horaire selon le pays. |
| 6 | **Sécurité en profondeur** | RLS sur toutes les tables, écritures sensibles uniquement via fonctions Postgres, vérification d'auth à 3 niveaux, lien public révocable et limité en débit. |

---

## 2. Analyse de la capture d'écran et design system

![Inspiration — écran de création de facture](./assets/inspiration-create-invoice.webp)

| Élément de la capture | Adaptation Faktoro |
|---|---|
| Sidebar (logo, recherche `⌘F`, menu, aide, paramètres, mode sombre, carte utilisateur) | Menu : **Tableau de bord, Factures, Clients, Produits & services, Paiements, Rapports**. Recherche rapide `⌘F` (palette factures/clients/actions). Bas : Aide, Paramètres, Mode sombre, carte utilisateur (profil, déconnexion). Mobile : tiroir + barre d'actions. |
| Fil d'Ariane | Sur toutes les pages internes. |
| Formulaire à gauche + **aperçu en direct** à droite, interrupteur « Show Preview » | Identique. L'aperçu est **le même composant** que la facture publique ; le PDF reprend la même structure. Mobile : aperçu dans un onglet. |
| Onglets Standard / Split / Recurring | **Masqués en v1** (décision §0). |
| Champs à label flottant dans la bordure, icône à gauche | Composant `FloatingField` (texte, select, date, montant). |
| Lignes d'articles repliables + « Add Items » | `useFieldArray` : ajouter, supprimer, replier, réordonner ; choix depuis le catalogue produits. |
| Remise | Globale, en % ou montant fixe. |
| Email / PDF, « Save as Draft », « Send Invoice » | « Enregistrer le brouillon », « Émettre la facture » → boîte de partage (WhatsApp, e-mail, copier le lien, PDF). |
| Aperçu : logo, n°, émetteur/destinataire, dates, tableau, totaux, note, paiement, signature | Identique + TVA détaillée, IFU/RCCM, coordonnées Mobile Money, **mention fiscale** (§11), zone réservée au futur QR code de certification. |

### Design tokens (Tailwind v4 — configuration en CSS)

Tailwind v4 (par défaut avec Next.js 16 et compatible shadcn/ui) se configure dans `globals.css` via `@theme`, sans `tailwind.config.ts` :

```css
@import "tailwindcss";

@theme {
  --color-background: #F4F5F7;   /* fond de l'app */
  --color-surface:    #FFFFFF;   /* cartes, panneaux */
  --color-border:     #E6E8EC;
  --color-muted:      #6B7280;
  --color-foreground: #111827;
  --color-primary:    #2F6FED;   /* bouton « Send Invoice » */
  --color-primary-hover: #245BD1;
  --color-primary-soft:  #EAF1FE;
  --color-success: #16A34A; --color-warning: #F59E0B; --color-danger: #DC2626;
  --radius-lg: 10px; --radius-xl: 14px; --radius-2xl: 18px;
  --font-sans: var(--font-inter);  /* next/font, auto-hébergée */
}
/* Mode sombre : surcharge des variables sous .dark (next-themes) */
```

Valeurs de départ, affinées avec les prochaines captures.

---

## 3. Stack et spécificités de Next.js 16

| Changement Next.js 16 | Ce que nous faisons |
|---|---|
| `middleware.ts` **renommé `proxy.ts`**, fonction exportée `proxy`, exécutée sur le **runtime Node.js** (Edge non pris en charge pour le proxy) | `src/proxy.ts` : rafraîchissement de session Supabase + redirections. Pas de `runtime = 'edge'` (déprécié sur Vercel). |
| `params`, `searchParams`, `cookies()`, `headers()` **uniquement asynchrones** | Tout est `await`é ; typage via les helpers générés `PageProps<'/factures/[id]'>` (`next typegen`). |
| **Turbopack** par défaut (`dev` et `build`) | Aucune config webpack personnalisée. |
| `next lint` **supprimé** | Script `"lint": "eslint ."` avec configuration ESLint « flat » (`eslint.config.mjs`). |
| Cache explicite (`cacheComponents`, `"use cache"`, `updateTag`, `refresh`) | **Non activé en v1** : toutes les pages applicatives dépendent des cookies (données par utilisateur). Mutations → `revalidatePath()` / `refresh()`. La landing reste statique. Réévaluation après la v1. |
| React **19.2** | `useActionState`, `useFormStatus`, `useOptimistic`. React Compiler **non activé** en v1 (compatibilité à vérifier avec `react-hook-form`). |
| Node ≥ 20.9, TypeScript ≥ 5.1 | Node 26.x, TypeScript 5.x récent, `strict: true`. |
| Documentation versionnée livrée dans `node_modules/next/dist/docs/` | **Consultée avant d'écrire du code Next.js** (et `AGENTS.md` généré par `next dev` en 16.3+). |

### Bibliothèques

| Besoin | Choix |
|---|---|
| UI | shadcn/ui (Radix) restylé, `lucide-react`, `sonner`, `next-themes` |
| Formulaires | `react-hook-form` + `zod` (v4) + `@hookform/resolvers` |
| Supabase | `@supabase/supabase-js` + `@supabase/ssr` ; clés **publishable / secret** (nouveau format) |
| PDF | `@react-pdf/renderer` (compatible React 19) dans un Route Handler Node (`serverExternalPackages` dans `next.config.ts`, polices Inter embarquées localement et logo lu côté serveur pour zéro dépendance réseau au rendu) |
| Graphiques | `recharts`, importé dynamiquement |
| Dates | `date-fns` + locale `fr`, `@date-fns/tz` pour le fuseau de l'entreprise |
| Tests | Vitest, Testing Library, Playwright, pgTAP |
| Limitation de débit | Vercel WAF + `@vercel/firewall` (`checkRateLimit`) |

---

## 4. Architecture

```mermaid
flowchart LR
  U["Navigateur / Mobile"] -->|HTTPS| WAF["Vercel Firewall<br/>limitation de débit"]
  WAF --> PX["proxy.ts<br/>session + redirections"]
  PX --> RSC["Server Components<br/>(lecture)"]
  PX --> SA["Server Actions<br/>(validation Zod)"]
  PX --> RH["Route Handlers<br/>(PDF, callbacks auth)"]
  SA --> SVC["Services serveur<br/>ex. issueInvoice()"]
  RSC --> SB["Client Supabase serveur<br/>(cookies, clé publishable)"]
  SVC --> SB
  RH --> SB
  SB -->|JWT utilisateur| PG[("Postgres<br/>RLS + fonctions RPC")]
  SB --> AUTH["Supabase Auth<br/>SMTP personnalisé"]
  SB --> ST["Storage (logos)"]
  SVC -.->|futur| FISC["Certificateur fiscal<br/>(e-MECeF)"]
  PUB["/facture/[token]"] --> RPC["get_public_invoice()<br/>security definer"] --> PG
```

| Sujet | Choix | Pourquoi |
|---|---|---|
| Écritures sur factures, lignes, paiements | **Uniquement via fonctions Postgres** (`save_invoice`, `issue_invoice`, `record_payment`, `cancel_invoice`…). Les utilisateurs n'ont que le droit `SELECT` sur ces tables | Transactions atomiques, règles métier impossibles à contourner (même en appelant l'API Supabase directement), **un seul chemin d'émission** |
| Clients, produits, paramètres | Écriture directe protégée par RLS | Données simples, pas d'invariant complexe |
| Source de vérité des calculs | SQL ; fonction TS identique pour l'aperçu ; **test de parité** | Totaux infalsifiables |
| Statut « en retard » | Dérivé dans une vue, selon le **fuseau de l'entreprise** | Toujours exact, aucun cron |
| Accès aux données | Interfaces de repository (`lib/data`) | Phase 2 en mémoire → Phase 3 Supabase sans toucher aux pages |
| Multi-tenant | `organizations` + `memberships` dès le départ | Équipes ajoutables plus tard sans migration lourde |
| Clé secrète Supabase | Utilisée **uniquement** dans `lib/supabase/admin.ts` (`import 'server-only'`), pour la suppression de compte | Surface minimale ; jamais exposée au client |

---

## 5. Arborescence du projet

```text
faktoro/
├─ docs/
│  ├─ implementation-plan.md     # ce document
│  └─ assets/                    # captures d'inspiration UI
├─ src/
│  ├─ config/
│  │  ├─ site.ts                 # nom « Faktoro », slogan, URL, e-mail support, mentions
│  │  ├─ countries.ts            # pays → devise, TVA par défaut, fuseau, libellé ID fiscal
│  │  └─ fiscal.ts               # mention « Document de gestion, non certifié par la DGI »
│  ├─ app/
│  │  ├─ (marketing)/            # landing, tarifs
│  │  ├─ (legal)/                # cgu, confidentialite, mentions-legales
│  │  ├─ (auth)/                 # connexion, inscription, mot-de-passe-oublie, reinitialiser
│  │  ├─ auth/callback/route.ts · auth/confirm/route.ts
│  │  ├─ bienvenue/page.tsx      # onboarding (création de l'entreprise)
│  │  ├─ (app)/                  # zone authentifiée (sidebar)
│  │  │  ├─ tableau-de-bord/
│  │  │  ├─ factures/ · factures/nouvelle/ · factures/[id]/ · factures/[id]/modifier/
│  │  │  ├─ clients/ · clients/[id]/
│  │  │  ├─ produits/ · paiements/ · rapports/
│  │  │  └─ parametres/ (entreprise, facturation, compte)
│  │  ├─ facture/[token]/page.tsx          # facture publique
│  │  ├─ api/factures/[id]/pdf/route.ts
│  │  ├─ api/public/factures/[token]/pdf/route.ts
│  │  ├─ layout.tsx · globals.css · not-found.tsx · error.tsx · sitemap.ts · robots.ts
│  ├─ components/ (ui, layout, dashboard, invoices, clients, shared)
│  ├─ lib/
│  │  ├─ supabase/ (client.ts, server.ts, proxy.ts, admin.ts)
│  │  ├─ data/ (+ mock/)         # repositories
│  │  ├─ invoice/ (calculations.ts, status.ts, numbering.ts)
│  │  ├─ fiscal/                 # interface FiscalCertifier + NoopCertifier (v1)
│  │  ├─ validations/ · auth/ · money.ts · dates.ts · rate-limit.ts
│  ├─ server/
│  │  ├─ actions/                # Server Actions (entrée UI)
│  │  └─ services/invoicing.ts   # issueInvoice(), cancelAndReplace() — orchestration
│  ├─ pdf/InvoiceDocument.tsx
│  ├─ types/database.ts          # supabase gen types
│  └─ proxy.ts
├─ supabase/
│  ├─ config.toml · migrations/ · seed.sql
│  ├─ templates/                 # modèles d'e-mails d'auth en français (versionnés)
│  └─ tests/database/            # tests pgTAP
├─ scripts/seed-dev.ts           # crée l'utilisateur de démo sur faktoro-dev
├─ tests/ (unit/, e2e/)
├─ .github/workflows/ (ci.yml, migrate-dev.yml, migrate-prod.yml)
├─ .nvmrc · .env.example · eslint.config.mjs · next.config.ts · vercel.ts
```

```ts
// src/config/site.ts — seule source du nom du produit
export const siteConfig = {
  name: 'Faktoro',
  tagline: 'La facturation simple pour les entrepreneurs africains',
  url: process.env.NEXT_PUBLIC_SITE_URL ?? 'http://localhost:3000',
  supportEmail: 'support@<domaine>',
} as const;
```

Le nom apparaît aussi dans les modèles d'e-mails Supabase (fichiers statiques) : ils sont versionnés dans `supabase/templates/` et une vérification CI échoue si le nom diffère de `siteConfig.name`.

---

## 6. Pages et routes (en français)

| Route | Accès | Contenu |
|---|---|---|
| `/` · `/tarifs` | Public | Landing page, tarifs |
| `/cgu` · `/confidentialite` · `/mentions-legales` | Public | Pages légales versionnées |
| `/connexion` · `/inscription` · `/mot-de-passe-oublie` · `/reinitialiser` | Public (redirige si connecté) | Authentification ; l'inscription exige l'acceptation des CGU et de la politique de confidentialité |
| `/bienvenue` | Connecté sans entreprise | Nom, **pays** (→ devise, TVA par défaut, fuseau, libellé IFU/NINEA/NCC), logo optionnel |
| `/tableau-de-bord` | Connecté | KPI : **nombre de factures, montant facturé, montant payé, montant en attente** + montant en retard ; CA mensuel (facturé vs encaissé) ; répartition par statut ; factures récentes et en retard ; filtre de période |
| `/factures` | Connecté | Onglets par statut, recherche, tri, pagination serveur via `searchParams` |
| `/factures/nouvelle` | Connecté | Formulaire + aperçu en direct ; `?client=` pour pré-remplir ; `?remplace=<id>` pour une réémission |
| `/factures/[id]` | Connecté | Aperçu, statut, actions (émettre, partager, enregistrer un paiement, dupliquer, PDF, annuler, annuler et remplacer, gérer le lien public), paiements, chronologie |
| `/factures/[id]/modifier` | Connecté | **Brouillons uniquement** (redirection sinon) |
| `/clients` · `/clients/[id]` | Connecté | Liste, création/édition en panneau, fiche avec totaux et factures |
| `/produits` | Connecté | Catalogue de produits et services |
| `/paiements` | Connecté | Encaissements (méthode, référence, facture) |
| `/rapports` | Connecté | CA par mois et par client, **TVA collectée par période** |
| `/parametres/entreprise` | Connecté | Nom, raison sociale, adresse, ville, pays, e-mail, téléphone, logo, IFU/NINEA/NCC, RCCM |
| `/parametres/facturation` | Connecté | Préfixe, prochain numéro (lecture seule), TVA par défaut, délai de paiement, notes/conditions, banque, **Mobile Money**, signature |
| `/parametres/compte` | Connecté | Profil, e-mail, mot de passe, export de mes données, **suppression du compte** |
| `/facture/[token]` | Public (token) | Facture en lecture seule, PDF, instructions de paiement |

---

## 7. Modèle de données

```mermaid
erDiagram
  auth_users ||--|| profiles : "1-1"
  auth_users ||--o{ memberships : ""
  organizations ||--o{ memberships : ""
  organizations ||--o{ clients : ""
  organizations ||--o{ products : ""
  organizations ||--o{ invoices : ""
  organizations ||--o{ invoice_counters : ""
  clients ||--o{ invoices : ""
  invoices ||--|{ invoice_items : ""
  invoices ||--o{ payments : ""
  invoices ||--o{ invoice_events : ""
  invoices |o--o| invoices : "remplace"
```

| Table | Colonnes principales | Remarques |
|---|---|---|
| `profiles` | `id`, `full_name`, `avatar_url`, `phone`, `terms_version`, `terms_accepted_at`, `anonymized_at` | Créé par trigger à l'inscription |
| `organizations` | `id`, `name`, `legal_name`, `email`, `phone`, `address`, `city`, `country_code`, `timezone`, `currency` (défaut `XOF`), `tax_id` (IFU/NINEA/NCC), `rccm`, `logo_path`, `default_tax_rate`, `invoice_prefix` (`FAC`), `default_payment_terms_days` (30), `default_notes`, `default_terms`, `payment_details jsonb`, `signature_path`, `archived_at`, `retention_until` | TVA, devise et fuseau pré-remplis depuis `config/countries.ts` |
| `memberships` | `org_id`, `user_id`, `role` (`owner`/`admin`/`member`) | |
| `clients` | `id`, `org_id`, `name`, `contact_name`, `email`, `phone` (E.164), `address`, `city`, `country_code`, `tax_id`, `notes`, `archived_at` | Archivage si référencé par une facture émise |
| `products` | `id`, `org_id`, `name`, `description`, `unit`, `unit_price`, `tax_rate`, `archived_at` | |
| `invoice_counters` | `org_id`, `year`, `last_number` | Verrouillé (`FOR UPDATE`) par `issue_invoice` |
| `invoices` | `id`, `org_id`, `client_id`, `kind` (`standard`), `number` (NULL en brouillon), `status`, `issue_date`, `due_date`, `currency`, `subtotal`, `discount_type`, `discount_value`, `discount_amount`, `tax_amount`, `total`, `amount_paid`, `notes`, `terms`, `client_snapshot`, `org_snapshot`, `replaces_invoice_id`, `cancellation_reason`, `public_token`, `public_link_enabled`, `public_token_rotated_at`, `issued_at`, `paid_at`, `cancelled_at`, `created_by` | `unique(org_id, number)`, `check (due_date >= issue_date)`, `check (amount_paid between 0 and total)` |
| `invoice_items` | `id`, `invoice_id`, `org_id`, `position`, `product_id`, `description`, `quantity numeric(12,2)`, `unit_price`, `tax_rate numeric(5,2)`, `line_subtotal`, `line_tax`, `line_total` | |
| `payments` | `id`, `org_id`, `invoice_id`, `amount > 0`, `paid_on`, `method` (`cash`, `bank_transfer`, `orange_money`, `wave`, `mtn_momo`, `moov_money`, `card`, `cheque`, `other`), `reference`, `note`, `created_by` | |
| `invoice_events` | `id`, `org_id`, `invoice_id`, `type` (`created`, `draft_updated`, `issued`, `shared`, `viewed`, `payment_recorded`, `payment_deleted`, `cancelled`, `replaced`, `link_disabled`, `link_rotated`), `payload`, `actor_id`, `created_at` | Piste d'audit, append-only |

**Statuts (`invoice_status`) :** `draft`, `sent`, `partial`, `paid`, `cancelled`. Le statut `pending_certification` (« en attente de validation ») est **réservé** pour la certification fiscale (§11) et ajouté seulement à ce moment-là.

**Clés étrangères vers `auth.users`** (`created_by`, `actor_id`) : `on delete set null`, pour que la suppression d'un compte ne supprime jamais une facture émise.

### Cycle de vie

```mermaid
stateDiagram-v2
  [*] --> Brouillon
  Brouillon --> Brouillon : modification libre
  Brouillon --> [*] : suppression
  Brouillon --> Envoyee : issue_invoice() — numéro, snapshots, verrouillage
  Envoyee --> Partielle : paiement partiel
  Envoyee --> Payee : paiement total
  Partielle --> Payee : solde réglé
  Envoyee --> Annulee : cancel_invoice() si aucun paiement
  Envoyee --> Annulee : remplacée lors de l'émission de la facture corrigée
  Partielle --> Annulee : remplacée (paiements transférés)
  Payee --> Annulee : remplacée si nouveau total ≥ déjà payé
  note right of Envoyee
    « En retard » est affiché (dérivé) si
    statut envoyée/partielle et échéance dépassée
    dans le fuseau de l'entreprise
  end note
```

**Règles :**
- **Brouillon** : seul état modifiable et supprimable. L'aperçu affiche le *prochain numéro prévu* (à titre indicatif, non réservé).
- **Émise (envoyée, partielle, payée)** : **aucune modification** du contenu. Seuls changent les paiements (via `record_payment`) et le lien public.
- **Corriger une facture émise, en v1 :**
  - *Annuler* (`cancel_invoice`) : motif obligatoire ; uniquement si aucun paiement n'est enregistré.
  - *Annuler et remplacer* : crée un brouillon pré-rempli lié par `replaces_invoice_id`. Quand ce brouillon est émis, `issue_invoice` annule l'originale **dans la même transaction**, transfère ses paiements à la nouvelle facture (qui passe directement en `paid` si `new_total = amount_paid`, ou `partial` si `new_total > amount_paid`), et les deux documents portent la mention « Annule et remplace FAC-2026-0003 » / « Remplacée par FAC-2026-0007 ». Refusé si les paiements dépassent le nouveau total (ce cas nécessitera un avoir).
- **Dupliquer** : crée un nouveau brouillon sans lien de remplacement, daté du jour avec échéance recalculée.
- **Avoirs (v1.1)** : document séparé, numérotation propre (`AV-2026-0001`), total ou partiel, émis par une fonction centrale `issue_credit_note` qui passera par le même point d'extension fiscal.
- **Annulée** : conservée, jamais supprimée, numéro jamais réutilisé.

### Fonctions Postgres (toutes avec `set search_path = ''`, contrôle d'appartenance explicite)

| Fonction | Rôle |
|---|---|
| `is_org_member(org_id)` / `has_org_role(org_id, role)` | Utilisées par toutes les politiques RLS |
| `handle_new_user()` | Trigger : crée le profil (avec version des CGU acceptée) |
| `create_organization(payload)` | Entreprise + adhésion `owner` (atomique) |
| `save_invoice(org_id, invoice_id?, payload)` | Brouillons uniquement : valide, **recalcule les totaux en SQL**, remplace les lignes, journalise |
| `delete_draft_invoice(invoice_id)` | Brouillons uniquement |
| **`issue_invoice(invoice_id)`** | **Seul chemin de sortie du brouillon.** Vérifie (client, ≥ 1 ligne, total > 0), verrouille le compteur, attribue le numéro, fige les snapshots, génère le token public, gère le remplacement, passe en `sent`, journalise |
| `record_payment(...)` / `delete_payment(...)` | Met à jour `amount_paid` et le statut ; refuse le trop-perçu ; interdit sur brouillon ou facture annulée |
| `cancel_invoice(invoice_id, reason)` | Annulation journalisée |
| `set_public_link(invoice_id, enabled)` / `rotate_public_token(invoice_id)` | Révocation / régénération du lien |
| `get_dashboard_stats(org_id, from, to)` | KPI + série mensuelle |
| `get_public_invoice(token)` | Accessible à `anon` : renvoie uniquement les champs publics d'une facture émise dont le lien est actif |
| Vue `invoices_view` (`security_invoker = true`) | `display_status` (dont `overdue`) et `balance_due` |

```sql
-- Exemple : lecture seule pour les membres, écritures via RPC uniquement
alter table public.invoices enable row level security;
create policy "Membres : lecture des factures" on public.invoices
  for select to authenticated using ((select public.is_org_member(org_id)));
revoke insert, update, delete on public.invoices from authenticated, anon;

-- invoice_counters : aucun accès direct client (modifié uniquement par issue_invoice)
alter table public.invoice_counters enable row level security;
revoke all on public.invoice_counters from authenticated, anon;
```
Toutes les tables mutables disposent d'un trigger `set_updated_at()` automatique.

**Storage :** bucket `org-assets` (lecture publique des logos, nécessaires au PDF et à la facture publique), écriture réservée aux membres via le préfixe `org_id/`. **PNG/JPEG uniquement, ≤ 2 Mo.**

---

## 8. Calculs (FCFA)

### 8.1 Règles

Implémentées en SQL (vérité) et en TypeScript (aperçu), avec **test de parité** sur les mêmes jeux de données.

1. `ligne_HT = arrondi(quantité × prix_unitaire)`
2. `sous_total = Σ ligne_HT`
3. `remise = 0` si `sous_total = 0` ou `discount_type = 'none'`, sinon `arrondi(sous_total × % / 100)` ou `min(montant_fixe, sous_total)`
4. `TVA = 0` si `sous_total = 0`, sinon `Σ par taux : arrondi(base_du_taux × (1 − remise / sous_total) × taux / 100)`
5. `total_TTC = sous_total − remise + TVA`
6. `reste_dû = total_TTC − montant_payé`

Arrondi au FCFA le plus proche, demi vers le haut. Exemple de référence : 2 × 250 000 = 500 000 HT · TVA 18 % = 90 000 · **TTC 590 000 FCFA**.

**Limites validées (Zod + contraintes SQL) :** quantité > 0 et ≤ 999 999,99 (2 décimales) ; prix unitaire ≥ 0 ; 1 à 100 lignes ; `discount_type` ∈ {`none`, `percent`, `fixed`} avec `discount_value ≥ 0` (et ≤ 100 si `%`) ; taux ∈ [0 ; 100] (2 décimales) ; total ≤ 999 999 999 999 FCFA (bien en deçà de la limite de précision des nombres JavaScript).

**Affichage et montant en lettres :** `formatFCFA(1250000)` → `1 250 000 FCFA` (formateur maison ; aucun caractère `U+202F` dans le PDF). `amountToFrenchWordsFCFA(590000)` → `Cinq cent quatre-vingt-dix mille francs CFA` (mention *« Arrêtée la présente facture à la somme de… »* affichée sur l'aperçu et le PDF, standard B2B en zone OHADA).

### 8.2 TVA par défaut selon le pays (`config/countries.ts`)

| Zone | Pays | Devise | TVA par défaut | Fuseau |
|---|---|---|---|---|
| UEMOA | **Bénin** | XOF | 18 % | Africa/Porto-Novo (UTC+1) |
| UEMOA | Sénégal | XOF | 18 % | Africa/Dakar (UTC+0) |
| UEMOA | Côte d'Ivoire | XOF | 18 % | Africa/Abidjan (UTC+0) |
| UEMOA | Burkina Faso, Mali, Togo | XOF | 18 % | UTC+0 |
| UEMOA | Niger | XOF | 19 % | Africa/Niamey (UTC+1) |
| CEMAC | Cameroun | XAF | 19,25 % | Africa/Douala (UTC+1) |
| CEMAC | Gabon | XAF | 18 % | Africa/Libreville (UTC+1) |
| CEMAC | Congo | XAF | 18,9 % | Africa/Brazzaville (UTC+1) |

> [!IMPORTANT]
> Ces taux sont des **valeurs par défaut indicatives**, à faire valider avant la commercialisation. L'utilisateur peut toujours les modifier (paramètres de l'entreprise et chaque ligne de facture). Les taux décimaux (19,25 %) sont pris en charge.

### 8.3 Cas limites testés (Vitest **et** pgTAP, mêmes jeux de données)

| Cas | Attendu |
|---|---|
| Quantité décimale : 1,5 × 33 333 | 49 999,5 → **50 000** |
| Arrondi exact au demi | arrondi vers le haut, identique TS/SQL |
| TVA 19,25 % sur 100 001 | 19 250,19 → **19 250** |
| Lignes mixtes 0 % et 18 % | TVA uniquement sur la base à 18 % |
| Remise 0 %, 100 %, et fixe supérieure au sous-total | 0 ; total 0 (émission refusée) ; remise plafonnée |
| Lignes toutes à 0 FCFA (`sous_total = 0`) + remise | aucune division par zéro, remise 0, TVA 0, total 0 (émission refusée) |
| Remise répartie sur plusieurs taux | pas d'écart d'arrondi > 1 FCFA par taux, total cohérent |
| Prix unitaire 0 (ligne offerte) | accepté, ligne à 0 |
| Quantité 0, prix négatif, taux > 100, 101 lignes | refusés (Zod et SQL) |
| Montant maximal | pas de dépassement ni de perte de précision |
| Montant en lettres (0, 1 000, 80, 1 000 000, 590 000) | orthographe française exacte (ex. « quatre-vingts », « mille ») |
| Paiements : exact, partiels cumulés, trop-perçu | `paid` ; `partial` puis `paid` ; refusé |
| Suppression d'un paiement sur facture payée | retour à `partial` ou `sent` |
| Échéance = date d'émission | autorisée ; en retard le lendemain |
| Retard au changement de jour | basé sur le fuseau de l'entreprise (Cotonou UTC+1 ≠ Dakar UTC+0) |
| Remplacement : paiements > nouveau total / paiements = nouveau total | refusé / nouvelle facture directement `paid` |

---

## 9. Stratégie de tests

| Niveau | Outil | Où ça tourne | Couverture |
|---|---|---|---|
| Unitaire | Vitest | Local + CI | Calculs et cas limites, formatage, statut dérivé, numérotation, schémas Zod, table des pays |
| Composants | Testing Library | Local + CI | Lignes dynamiques, totaux en direct, badges, mention fiscale présente |
| Base de données | **pgTAP** (`supabase test db`) | **CI** (Supabase éphémère sur le runner GitHub, Docker disponible) | Isolation RLS de chaque table et du Storage, interdiction des écritures directes, numérotation sans trou (y compris concurrence), immuabilité après émission, annulation / remplacement / transfert des paiements, révocation du lien, conservation à la suppression de compte, **parité des calculs** |
| Intégration | Vitest + Supabase | CI | Server Actions et services |
| E2E | Playwright (desktop + mobile 360 px) | CI (Supabase éphémère + **Mailpit** pour les e-mails) ; en local contre `faktoro-dev` avec des comptes de test dédiés | Inscription → bienvenue → client → facture → émission → lien public → paiements → tableau de bord ; redirections ; révocation du lien ; PDF ; suppression de compte |
| Smoke post-déploiement | Playwright | Contre l'URL Preview puis Production | Parcours critique |

---

## 10. Authentification, e-mails et sécurité

### 10.1 Authentification (Phase 4)
- `@supabase/ssr` (cookies). Dans `proxy.ts` : **`supabase.auth.getClaims()`** pour un contrôle JWT rapide sans latence réseau ; dans `requireUser()` et les actions sensibles (suppression de compte, changement de mot de passe) : **`supabase.auth.getUser()`** pour vérifier que le compte n'a pas été révoqué ; jamais `getSession()` pour une décision d'accès.
- E-mail + mot de passe, lien magique ; Google en option. Confirmation d'e-mail obligatoire.
- Inscription : case obligatoire « J'accepte les CGU et la politique de confidentialité » → `terms_version` + `terms_accepted_at`.

### 10.2 SMTP personnalisé (dès la Phase 4)
Le SMTP par défaut de Supabase est réservé aux tests (envoi limité aux membres de l'équipe, très faible débit) : il est inutilisable pour de vrais utilisateurs.
- Fournisseur choisi via la découverte Vercel Marketplace (catégorie e-mail) au début de la Phase 4 ; Resend est l'option attendue (SMTP + API, réutilisable pour l'envoi des factures en v1.1).
- **Domaine vérifié** (SPF, DKIM, DMARC), expéditeur `Faktoro <no-reply@<domaine>>`.
- Configuration SMTP dans Supabase Auth (`faktoro-dev` puis `faktoro-prod`), limites de débit des e-mails relevées en conséquence.
- **Modèles en français** (confirmation, lien magique, réinitialisation, changement d'e-mail) versionnés dans `supabase/templates/`, flux `token_hash` → `/auth/confirm`.
- Test de délivrabilité : Gmail, Outlook, Yahoo + une adresse d'un fournisseur local.

### 10.3 Défense en profondeur

| Couche | Rôle |
|---|---|
| Vercel Firewall | DDoS (automatique), limitation de débit sur les routes publiques |
| `proxy.ts` | Session, redirections `/connexion?suivant=…` |
| Layouts + Server Actions | `requireUser()` / `requireOrg()` partout (le proxy seul ne suffit jamais) |
| Postgres | RLS + écritures via RPC uniquement |

### 10.4 Lien public de facture (`/facture/[token]`)
- Token de 32 octets aléatoires ; aucune facture brouillon exposée.
- **Expérience client locale** : affichage clair des instructions de paiement (Mobile Money — Wave, Orange Money, MTN MoMo, Moov Money — ou RIB) avec bouton « Copier le numéro / le montant », et téléchargement PDF en un clic. Partage WhatsApp pré-rempli depuis l'espace entrepreneur (`wa.me` avec numéro client E.164 si renseigné).
- **Révocation** : « Désactiver le lien » (immédiat) et « Régénérer le lien » (l'ancien meurt instantanément) ; journalisés. Facture annulée → bandeau « Facture annulée ».
- **Limitation de débit** : règles WAF Vercel sur `/facture/*` (ex. 60 req/min/IP) et `/api/public/*` (ex. 10 req/min/IP, génération PDF coûteuse), déployées progressivement (journalisation → Preview → Production) ; `checkRateLimit` de `@vercel/firewall` dans le Route Handler PDF (ou Upstash Redis via Marketplace selon l'offre Vercel retenue).
- En-têtes : `X-Robots-Tag: noindex`, `Referrer-Policy: no-referrer` (le token ne fuit pas vers des sites tiers), `Cache-Control: private, no-store`.
- Consultation journalisée au plus une fois par heure par facture.

### 10.5 Checklist sécurité
- [ ] RLS activée et testée sur chaque table et sur le Storage ; écritures directes révoquées sur les tables de facturation
- [ ] Clé secrète limitée à `lib/supabase/admin.ts` (`server-only`), absente des Preview si inutile
- [ ] Validation Zod de toutes les entrées ; contrôle d'appartenance avant chaque écriture
- [ ] En-têtes de sécurité (CSP, `X-Frame-Options`, `Referrer-Policy`, `Permissions-Policy`)
- [ ] Redirection `suivant=` limitée aux chemins internes
- [ ] Protection contre les mots de passe compromis et limites Auth activées dans Supabase
- [ ] Next.js 16 à la dernière version de patch, `npm audit` en CI, Dependabot

---

## 11. Conformité fiscale

### 11.1 Situation actuelle (projet de test)
Faktoro **n'est pas** un système de facturation certifié. Jusqu'à l'intégration d'une certification :
- La mention **« Document de gestion, non certifié par la DGI »** figure sur l'**aperçu**, le **PDF** et la **facture publique**. Le texte vient de `src/config/fiscal.ts` ; son affichage dépend de l'absence de certification, il disparaîtra donc automatiquement sur les factures certifiées.
- Un test de composant et un test E2E vérifient que la mention est présente sur les trois supports.

### 11.2 Contexte Bénin (commercialisation envisagée)
Au Bénin, les assujettis à la TVA doivent émettre des **factures normalisées**, certifiées par la DGI via **e-MECeF** (API) ou un boîtier MECeF. Une facture normalisée comporte notamment des éléments renvoyés par la DGI : code de certification, identifiant de la machine (NIM), compteurs, date et heure, **QR code**. Le dispositif utilise des **groupes de taxation** et peut impliquer l'AIB.

> [!WARNING]
> Ces éléments sont donnés à titre indicatif. Les spécifications exactes de l'API e-MECeF, les mentions obligatoires et les règles applicables aux non-assujettis (régime TPS) seront vérifiées dans la documentation officielle de la DGI et avec un expert-comptable au moment de l'intégration.

### 11.3 Ce que nous préparons dès maintenant (sans implémenter e-MECeF)

| Préparation | Pourquoi |
|---|---|
| **Émission centralisée** : `issue_invoice` (SQL) est la seule fonction qui fait sortir une facture du brouillon ; elle n'est appelée que par le service serveur `issueInvoice()` (`server/services/invoicing.ts`) | Un seul endroit où brancher la certification |
| Interface `FiscalCertifier` dans `lib/fiscal/` avec une implémentation **`NoopCertifier`** en v1 | Brancher plus tard un `EmecefCertifier` (et d'autres pays) sans toucher au reste |
| Immuabilité après émission + avoirs comme seul outil de correction (v1.1) | Exigence de base de toute facture normalisée |
| IFU de l'entreprise et du client déjà présents ; taux de TVA par ligne | Données nécessaires à la future requête de certification |
| Zone réservée dans le gabarit PDF/aperçu (QR code + références fiscales) | Pas de refonte du document le moment venu |
| Snapshots figés et journal d'événements | Traçabilité exigible en cas de contrôle |

### 11.4 Architecture cible (future — non implémentée)

```mermaid
sequenceDiagram
  participant UI as Interface
  participant SVC as issueInvoice()
  participant DB as Postgres
  participant DGI as e-MECeF (DGI)
  UI->>SVC: Émettre la facture
  SVC->>DB: issue_invoice() — numéro, snapshots, statut « en attente de validation »
  SVC->>DGI: Soumission de la facture
  DGI-->>SVC: Références fiscales, code de contrôle, QR code
  SVC->>DB: record_certification() — statut « envoyée »
  Note over SVC,DB: En cas d'échec : statut maintenu « en attente », nouvelle tentative, alerte
```

L'appel HTTP à la DGI ne se fait pas depuis Postgres : il se fait dans le service serveur, encadré par deux fonctions SQL transactionnelles (`issue_invoice` puis `record_certification`). Prévu à ce moment-là : statut `pending_certification`, table `invoice_certifications` (fournisseur, statut, références, code, QR, réponse brute, horodatage), activation par entreprise (`fiscal_certification_enabled`), stockage chiffré du jeton e-MECeF.

### 11.5 Autres pays
D'autres pays de la zone mettent en place des dispositifs similaires de facture normalisée électronique (à vérifier pays par pays). L'adaptateur `FiscalCertifier` permet de les ajouter un par un.

---

## 12. Conservation légale et données personnelles

### 12.1 Conservation des factures
- Les pièces comptables doivent être conservées **10 ans** dans l'espace OHADA (durée à confirmer pour chaque pays de commercialisation).
- Une facture émise (même annulée), ses lignes, paiements, snapshots et événements ne sont **jamais supprimés** pendant cette durée.

### 12.2 Suppression de compte = anonymisation + archivage
Depuis `/parametres/compte` (confirmation en retapant l'e-mail, export CSV proposé avant) :
1. Si l'utilisateur est le seul propriétaire : l'entreprise passe en `archived_at` avec `retention_until = date + 10 ans` ; brouillons supprimés ; clients non référencés par une facture émise supprimés ; liens publics désactivés.
2. Profil anonymisé (`full_name`, `phone`, `avatar_url` effacés, `anonymized_at` renseigné), adhésions supprimées.
3. Compte d'authentification supprimé (API admin, via `lib/supabase/admin.ts`).
4. Les factures émises restent intactes grâce aux snapshots ; les références `created_by` passent à `NULL`.
5. **Purge** : tâche `pg_cron` mensuelle qui supprime les entreprises archivées dont `retention_until` est dépassée.

### 12.3 Pages légales
- **CGU**, **Politique de confidentialité** (données collectées, finalités, hébergement UE (Paris) et transferts, durées de conservation, droits, contact), **Mentions légales**.
- Versionnées (`terms_version`), acceptation enregistrée à l'inscription ; nouvelle acceptation demandée si la version change.
- Uniquement des cookies strictement nécessaires (session) et une mesure d'audience sans cookie → pas de bandeau de consentement requis ; à réévaluer si des outils tiers sont ajoutés.

> [!CAUTION]
> Les textes légaux fournis seront des **modèles** à faire relire par un juriste avant toute commercialisation (ex. au Bénin : loi sur la protection des données personnelles et éventuelles formalités auprès de l'APDP).

---

## 13. Environnements et déploiement

| Environnement | Application | Base Supabase | E-mails |
|---|---|---|---|
| Local (votre machine) | `next dev` | **`faktoro-dev`** (cloud, Paris) | SMTP personnalisé (à partir de la Phase 4) |
| CI (GitHub Actions) | `next build` + Playwright | **Supabase éphémère** (`supabase start` sur le runner) | Mailpit |
| Preview Vercel | déploiement par PR | `faktoro-dev` | SMTP personnalisé |
| Production Vercel | branche `main` | **`faktoro-prod`** (cloud, Paris) | SMTP personnalisé |

### Flux des migrations (sans Docker local)
- Migrations écrites à la main : `supabase migration new <nom>` → fichiers SQL versionnés dans `supabase/migrations/`.
- **Jamais de modification de schéma depuis le tableau de bord Supabase** (pas de dérive entre le code et la base).
- Validation : chaque PR lance en CI `supabase start` → application de toutes les migrations sur une base vierge → `supabase test db` (pgTAP) → E2E.
- Application : workflow `migrate-dev` (`supabase db push` vers `faktoro-dev` après fusion) ; workflow `migrate-prod` **manuel avec approbation** (environnement GitHub protégé).
- Types : `supabase gen types typescript --project-id <dev>` → `src/types/database.ts` (vérifié en CI).
- Commandes nécessitant Docker (`db diff`, `db reset` local) : non utilisées en local. Tests pgTAP en local contre `faktoro-dev` possibles en option, s'ils sont pris en charge par la version du CLI (les tests s'exécutent dans une transaction annulée).

### Vercel
- Configuration typée dans **`vercel.ts`** (`@vercel/config/v1`) : région des fonctions **`cdg1` (Paris)**, au plus près de la base ; `engines.node = 26.x`. En-têtes de sécurité et redirections centralisés.
- Variables d'environnement :

| Variable | Client ? | Environnements |
|---|---|---|
| `NEXT_PUBLIC_SITE_URL` | Oui | tous |
| `NEXT_PUBLIC_SUPABASE_URL` | Oui | tous |
| `NEXT_PUBLIC_SUPABASE_PUBLISHABLE_KEY` | Oui | tous |
| `SUPABASE_SECRET_KEY` | **Non** | Production (+ Preview uniquement si la suppression de compte doit y être testée) |
| `RESEND_API_KEY` (v1.1) | Non | Preview, Production |

- Supabase Auth : Site URL de production + URLs de redirection Preview (`https://*-<équipe>.vercel.app/**`).
- Projet Supabase gratuit : il se met en pause après une semaine d'inactivité ; prévoir l'offre payante avant toute mise en production réelle.

---

## 14. Plan par phases

```mermaid
flowchart LR
  P0["Phase 0<br/>Fondations"] --> P1["Phase 1<br/>UI depuis les captures"]
  P1 --> P2["Phase 2<br/>Interactivité + données locales"]
  P2 --> P3["Phase 3<br/>Supabase cloud + tests en CI"]
  P3 --> P4["Phase 4<br/>Auth + SMTP"]
  P4 --> P5["Phase 5<br/>Landing + pages légales"]
  P5 --> P6["Phase 6<br/>Recette, sécurité, déploiement"]
```

### Phase 0 — Fondations
- [ ] Résoudre la dernière version stable de Next.js 16.x et l'épingler (versions exactes dans `package.json`)
- [ ] `create-next-app` : TypeScript strict, App Router, `src/`, Tailwind v4, ESLint flat config, alias `@/`
- [ ] `engines.node = "26.x"`, `.nvmrc`, scripts `dev`, `build`, `lint` (`eslint .`), `typecheck`, `test`, `test:e2e`
- [ ] Lecture de la doc embarquée `node_modules/next/dist/docs/` (proxy, APIs asynchrones, Route Handlers)
- [ ] `src/config/site.ts`, `countries.ts`, `fiscal.ts`
- [ ] shadcn/ui, `lucide-react`, `next-themes`, `sonner` ; tokens `@theme` ; police Inter via `next/font`
- [ ] Vitest, Testing Library, Playwright ; `.env.example` ; dépôt git + README
- [ ] **Cœur métier d'abord** : `lib/money.ts`, `lib/invoice/calculations.ts`, `status.ts` avec **tous les cas limites du §8.3**
- [ ] CI GitHub minimale (lint, typecheck, unitaires, build)

**Fin de phase :** `npm run lint && npm run typecheck && npm test && npm run build` passent localement et en CI.

### Phase 1 — UI à partir des captures
- [ ] Shell : Sidebar fidèle à la capture, Topbar, fil d'Ariane, navigation mobile, mode sombre
- [ ] Composants : `FloatingField`, `MoneyInput`, `DatePicker`, `Combobox`, `StatusBadge`, `StatCard`, `DataTable`, `EmptyState`, `Sheet`, `Dialog`, skeletons
- [ ] Toutes les pages applicatives du §6 avec données statiques
- [ ] `InvoicePreview` partagé, avec **mention fiscale** et zone réservée aux références fiscales
- [ ] États chargement / vide / erreur / 404 ; responsive 360 → 1440 px

**Fin de phase :** toutes les pages sont navigables, cohérentes avec les captures, sans erreur console, en clair et en sombre.

### Phase 2 — Interactivité avec données locales
- [ ] Repositories + store en mémoire côté serveur, seed réaliste (Cotonou, Dakar, Abidjan, Douala ; `+229`, `+221`, `+225` ; montants FCFA crédibles)
- [ ] Server Actions + service `issueInvoice()` avec les **mêmes règles que la future base** : brouillon modifiable, émission numérotée, immuabilité, annulation, annuler et remplacer, paiements partiels
- [ ] Formulaire de facture complet (lignes dynamiques, catalogue, TVA du pays, remise, totaux en direct, Zod)
- [ ] Listes filtrables via `searchParams`, tableau de bord calculé, paramètres (logo en aperçu local)
- [ ] PDF + facture publique `/facture/[token]` (désactivation et régénération du lien)
- [ ] Tests de composants + E2E de navigation et du parcours principal

**Fin de phase :** toutes les routes fonctionnent ; le parcours « client → facture → émission → paiement » met à jour le tableau de bord ; une facture émise ne peut plus être modifiée.

### Phase 3 — Supabase (cloud) et tests
- [ ] Créer le projet `faktoro-dev` (région Paris) ; `supabase login` et `supabase link`
- [ ] Migrations versionnées : tables, enums, index, contraintes, RLS, révocation des écritures directes, fonctions RPC, vue, Storage
- [ ] `supabase db push` vers `faktoro-dev` ; `scripts/seed-dev.ts` crée l'utilisateur de démo et les données
- [ ] Types générés ; implémentation Supabase des repositories (les pages ne changent pas)
- [ ] Clients `@supabase/ssr` + `proxy.ts` (rafraîchissement de session)
- [ ] Connexion automatique de l'utilisateur de démo **en développement uniquement** (`NODE_ENV` + variable dédiée), supprimée en Phase 4. **La RLS n'est jamais désactivée**
- [ ] Tests pgTAP (§9) + intégration + **parité des calculs** ; workflow CI avec Supabase éphémère ; workflow `migrate-dev`
- [ ] Upload réel du logo

**Fin de phase :** la CI applique toutes les migrations sur une base vierge et les tests pgTAP passent ; l'application tourne sur `faktoro-dev` ; les E2E de la Phase 2 restent verts.

### Phase 4 — Authentification et SMTP
- [ ] **SMTP personnalisé** (§10.2) : fournisseur, domaine vérifié, configuration Supabase, modèles français
- [ ] Pages connexion / inscription (acceptation des CGU) / mot de passe oublié / réinitialisation
- [ ] `auth/callback`, `auth/confirm` ; protection par `proxy.ts` + `requireUser`/`requireOrg`
- [ ] `/bienvenue` : création de l'entreprise, pays → devise, TVA, fuseau
- [ ] Menu utilisateur, page compte, **export des données et suppression du compte** (§12.2)
- [ ] Pages légales provisoires (liées depuis l'inscription)
- [ ] Suppression de la connexion automatique de démo
- [ ] E2E : inscription avec e-mail (Mailpit en CI), connexion, redirections, isolation entre deux comptes, suppression de compte avec factures conservées

**Fin de phase :** aucune page ni donnée accessible sans session ; deux comptes ne se voient jamais ; les e-mails arrivent en boîte de réception.

### Phase 5 — Landing page et pages légales
- [ ] Hero, problèmes résolus, fonctionnalités (FCFA, TVA, Mobile Money, WhatsApp, PDF), 3 étapes, témoignages, tarifs, FAQ, CTA, pied de page légal
- [ ] Contenu des CGU, de la politique de confidentialité et des mentions légales (modèles à faire relire)
- [ ] SEO : `metadata` (nom issu de `siteConfig`), Open Graph, `sitemap.ts`, `robots.ts` ; Lighthouse mobile ≥ 95

### Phase 6 — Recette, sécurité, déploiement
- [ ] Revue de la checklist sécurité (§10.5) et des politiques RLS ; `npm audit`
- [ ] Suite E2E complète desktop + mobile, accessibilité (axe), performance
- [ ] Créer `faktoro-prod` ; `migrate-prod` avec approbation ; SMTP et modèles en production
- [ ] Projet Vercel (région `cdg1`, variables par environnement, URLs de redirection Auth)
- [ ] Règles WAF du lien public : journalisation → Preview → Production
- [ ] Déploiement Preview → smoke tests → Production → smoke tests ; Vercel Analytics / Speed Insights

---

## 15. Définition de « terminé » (chaque fonctionnalité)
- TypeScript strict sans `any` ; lint et typecheck verts
- Validation Zod côté serveur ; erreurs claires en français
- États chargement / vide / erreur traités ; utilisable au clavier ; fonctionne à 360 px
- Tests ajoutés au bon niveau (unitaire, pgTAP, E2E)
- Aucune chaîne « Faktoro » en dur hors de `siteConfig` (et des modèles d'e-mails vérifiés en CI)

---

## 16. Feuille de route après la v1

| Version | Contenu |
|---|---|
| **v1** | Tout ce qui précède, dont **annulation + réémission** des factures émises |
| **v1.1** | **Avoirs** (totaux / partiels, numérotation `AV-`, via `issue_credit_note`) ; envoi des factures par e-mail avec PDF ; relances manuelles ; export CSV/Excel complet |
| **v1.2** | **Devis** et conversion en facture ; factures récurrentes et échelonnées (réactivation des onglets) via Vercel Schedules |
| **v2** | **Certification fiscale e-MECeF (Bénin)** via `FiscalCertifier` ; paiement en ligne (agrégateurs locaux) avec rapprochement automatique ; équipes et rôles ; autres devises ; relances automatiques ; PWA hors ligne ; abonnement payant |

---

## 17. Prérequis avant ou pendant les phases

| Prérequis | Nécessaire pour | Statut |
|---|---|---|
| Compte **GitHub** + dépôt (privé) | CI (pgTAP, E2E) à partir de la Phase 0 | À fournir |
| Compte **Supabase** (projets dev puis prod) | Phase 3 / Phase 6 | À créer |
| **Nom de domaine** | SMTP personnalisé (Phase 4), production | À fournir |
| Compte **Vercel** | Previews, Phase 6 | À créer ou relier |
