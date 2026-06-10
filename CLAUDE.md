# Althea Systems — Contexte projet

## Projet
E-commerce B2B de matériel médical — projet Bachelor CPI 2025-2026.
- **Jules** : backend (Express, Prisma, auth, paiement)
- **Marin** : frontend (Next.js, composants, pages)

## Stack
| Couche | Techno |
|---|---|
| Frontend | Next.js 15 App Router · React Context API · Stripe.js |
| Backend | Express.js 5 · Prisma ORM · SQLite (dev) |
| Auth | JWT httpOnly cookies · bcrypt · 2FA TOTP (speakeasy) |
| Paiement | Stripe PaymentIntent côté serveur |
| Email | Resend · retry exponentiel · pièce jointe PDF |
| PDF | PDFKit · génération en mémoire (Buffer) |
| Tests | Jest · Supertest (server) · Jest + RTL (client) |

## Structure
```
porjeteto/
├── client/          ← Next.js 15 (port 3000)
│   └── src/
│       ├── app/     ← routes (App Router)
│       ├── components/
│       ├── context/ ← Auth, Cart, Wishlist, ViewHistory, Lang
│       └── lib/     ← api.js (fetchAPI + refresh 401)
├── server/          ← Express.js (port 3002)
│   ├── controllers/
│   ├── routes/
│   ├── middleware/  ← auth.js, rateLimiter.js, validate.js
│   ├── services/    ← email.js (Resend + PDFKit)
│   ├── prisma/      ← schema.prisma, migrations, dev.db
│   └── utils/
├── docs/
└── presentation.html ← diapo HTML (28 slides)
```

## Règles de développement
- **RTK** : toujours router les commandes shell via RTK (`rtk git status`, etc.)
- **Prix** : toujours calculés côté serveur depuis la DB — jamais depuis le body client
- **Auth** : JWT en cookie httpOnly — jamais dans localStorage
- **Commits** : format `feat/fix/refactor/docs: description`
- **Pas de commentaires** sauf si le WHY est non-évident
- **Pas de duplication** : admin.js et products.js partagent la même logique CRUD

## Ce qui est fait ✅
- Auth complète : register, login, logout, 2FA TOTP, reset password, vérification email, refresh token
- Catalogue : filtres URL, pagination, recherche, recommandations
- Commande : transaction Prisma (stock check + création + décrémentation atomiques)
- Paiement Stripe : PaymentIntent server-side, montant recalculé depuis DB
- Back-office admin : CRUD produits/commandes/users, dashboard stats, carousel
- i18n FR/EN/AR avec RTL arabe
- Emails transactionnels (5 types) avec retry exponentiel et PDF en pièce jointe
- Accessibilité : skip link, aria-*, SpeechReader, ProgressBar, AccessibilityToggle
- Tests Jest : server (auth, orders, products, admin, reviews, middleware) + client

## Sécurité — bugs corrigés récemment
- **IDOR** : `getOrderById` et `downloadInvoice` ont maintenant un check ownership (403 si pas propriétaire)
- **Prix client** : `createOrder` et `createPaymentIntent` calculent le total depuis la DB

## Présentation (presentation.html)
32 slides — navigation : → / ←, N = notes, clic sommaire
Sections : Projet → Architecture → Fonctionnalités → **Frontend** → Démo live → Sécurité → Services → Back-office → **Gestion de projet** → Bilan
Alignée sur la trame de soutenance Sup de Vinci (30 min + 10 min questions, 5 phases)

## Prochaines tâches possibles
- [ ] Migration SQLite → PostgreSQL pour la prod
- [ ] Tests E2E (Playwright)
- [ ] Webhook Stripe pour confirmation de paiement fiable
- [ ] Deploy (Vercel + Railway)
