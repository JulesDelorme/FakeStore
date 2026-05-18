# Althea Systems — E-commerce médical

Plateforme e-commerce full-stack pour la vente de dispositifs médicaux certifiés.

---

## Stack technique

### Frontend — `client/`

| Technologie | Version | Rôle |
|---|---|---|
| **Next.js** | 16 | Framework React (App Router, SSR/CSR) |
| **React** | 19 | UI components |
| **Stripe.js** | 9 | Intégration paiement côté client |
| **@stripe/react-stripe-js** | 6 | Composants Stripe Elements |
| **NProgress** | 0.2 | Barre de progression entre les pages |
| **Web Speech API** | — | Synthèse vocale (mode accessible) |
| **ESLint** | 9 | Linting |
| **Node.js** | 25 (`.nvmrc`) | Runtime requis |

### Backend — `server/`

| Technologie | Version | Rôle |
|---|---|---|
| **Express** | 5 | Serveur HTTP / API REST |
| **Prisma** | 6 | ORM — accès base de données |
| **SQLite** | — | Base de données (fichier `prisma/dev.db`) |
| **bcryptjs** | 3 | Hashage des mots de passe |
| **jsonwebtoken** | 9 | Authentification JWT |
| **Stripe** | 22 | Paiement côté serveur (Payment Intents) |
| **Resend** | 6 | Envoi d'emails transactionnels |
| **PDFKit** | 0.18 | Génération de factures PDF |
| **Multer** | 2 | Upload de fichiers |
| **express-rate-limit** | 8 | Protection contre les abus (rate limiting) |
| **CORS** | 2 | Politique d'origines croisées |
| **dotenv** | 17 | Variables d'environnement |
| **nodemon** | 3 | Rechargement automatique en développement |
| **Jest** | — | Framework de tests |
| **Supertest** | — | Tests d'intégration HTTP |

---

## Architecture

```
FakeStore/
├── client/                  # Next.js (port 3000)
│   └── src/
│       └── app/
│           ├── page.js          # Accueil dynamique
│           ├── shop/            # Catalogue produits
│           ├── checkout/        # Tunnel d'achat + paiement
│           ├── account/         # Espace client (commandes, adresses, profil)
│           └── admin/           # Dashboard administration
│
└── server/                  # Express (port 3002)
    ├── server.js                # Point d'entrée
    ├── controllers/             # Logique métier
    │   ├── auth.js              # Inscription, connexion, profil
    │   ├── products.js          # Catalogue, filtres, CRUD
    │   ├── orders.js            # Commandes + factures PDF
    │   ├── admin.js             # Stats, gestion produits/commandes
    │   ├── payment.js           # Stripe Payment Intents
    │   ├── contact.js           # Formulaire de contact
    │   └── reviews.js           # Avis produits
    ├── services/
    │   └── email.js             # Emails (bienvenue + confirmation commande)
    ├── routes/                  # Définition des routes API
    ├── middleware/              # Auth JWT, validation, rate limiting
    └── prisma/
        ├── schema.prisma        # Modèles de données
        ├── seed.js              # Données initiales
        └── dev.db               # Base SQLite
```

---

## Lancement

### Prérequis

- Node.js 25 (`nvm use 25`)
- npm

### Installation

```bash
# Backend
cd server
npm install
npx prisma migrate dev
node prisma/seed.js   # Optionnel : injecter des données de test

# Frontend
cd client
npm install
```

### Démarrage

**Terminal 1 — Backend**
```bash
cd server
node server.js
# → http://localhost:3002
```

**Terminal 2 — Frontend**
```bash
cd client
node node_modules/.bin/next dev
# → http://localhost:3000
```

---

## Tests

```bash
cd server
npm test
```

5 suites, 107 tests : middleware (unitaires), auth, produits, commandes et admin (intégration).  
Les services externes (Resend) sont mockés et une base `test.db` isolée est créée puis détruite automatiquement.

---

## Variables d'environnement

Créer un fichier `.env` dans `server/` :

```env
DATABASE_URL="file:./prisma/dev.db"
JWT_SECRET="votre_secret_jwt"
CORS_ORIGIN="http://localhost:3000"
PORT=3002

# Paiement (optionnel — mode démo si absent)
STRIPE_SECRET_KEY=sk_test_...

# Emails transactionnels
RESEND_API_KEY=re_...
```

---

## Comptes de test

| Rôle | Email | Mot de passe |
|---|---|---|
| Admin | `admin@althea.com` | `admin123` |
| Client | `client@demo.com` | `client123` |

---

## Fonctionnalités

- **Catalogue** — filtres par catégorie, tri, pagination
- **Authentification** — inscription / connexion JWT, profil éditable
- **Panier** — persistant (Context API)
- **Checkout** — formulaire livraison + paiement Stripe (ou mode démo sans clé)
- **Emails** — confirmation d'inscription et de commande avec facture PDF en pièce jointe (Resend)
- **Espace client** — historique commandes, suivi livraison, adresses, téléchargement facture PDF
- **Admin** — dashboard KPIs + graphiques SVG, CRUD produits, gestion commandes & messages
- **Sécurité** — rate limiting, validation des entrées, mots de passe hashés bcrypt
- **Tests automatisés** — Jest + Supertest, 107 tests (unitaires + intégration)
- **Mode accessible** — bouton dans le header, taille de police augmentée, contraste renforcé, liens soulignés, focus visible
- **Synthèse vocale** — Web Speech API, lecture au survol et au focus (mode accessible uniquement, fr-FR)
