# Documentation Technique — Althea Systems

> Plateforme e-commerce de dispositifs médicaux certifiés  
> Version 1.0 — Mai 2026

---

## Table des matières

1. [Architecture générale](#1-architecture-générale)
2. [Modèles de données](#2-modèles-de-données)
3. [API REST](#3-api-rest)
4. [Authentification](#4-authentification)
5. [Paiement](#5-paiement)
6. [Emails transactionnels](#6-emails-transactionnels)
7. [Génération PDF](#7-génération-pdf)
8. [Sécurité](#8-sécurité)
9. [Variables d'environnement](#9-variables-denvironnement)
10. [Accessibilité](#10-accessibilité)
11. [Tests](#11-tests)

---

## 1. Architecture générale

```
┌─────────────────────────────────────────────────────────────┐
│                        CLIENT (port 3000)                    │
│                      Next.js 16 — React 19                   │
│                                                              │
│  ┌──────────┐  ┌──────────┐  ┌───────────┐  ┌───────────┐  │
│  │  /shop   │  │/checkout │  │ /account  │  │  /admin   │  │
│  └──────────┘  └──────────┘  └───────────┘  └───────────┘  │
└───────────────────────┬─────────────────────────────────────┘
                        │ HTTP / JSON (fetch)
                        │ Authorization: Bearer <JWT>
┌───────────────────────▼─────────────────────────────────────┐
│                        SERVER (port 3002)                    │
│                        Express 5 — REST API                  │
│                                                              │
│  ┌──────────┐  ┌──────────┐  ┌──────────┐  ┌────────────┐  │
│  │  /auth   │  │/products │  │ /orders  │  │  /admin    │  │
│  └──────────┘  └──────────┘  └──────────┘  └────────────┘  │
│                                                              │
│  ┌───────────────┐   ┌──────────────┐   ┌────────────────┐  │
│  │  Prisma ORM   │   │    Stripe    │   │     Resend     │  │
│  └───────┬───────┘   └──────────────┘   └────────────────┘  │
│          │                                                   │
│  ┌───────▼───────┐                                          │
│  │  SQLite DB    │                                          │
│  └───────────────┘                                          │
└─────────────────────────────────────────────────────────────┘
```

### Flux de données principaux

- **Authentification** : le client envoie email + mot de passe → le serveur retourne un JWT → stocké dans `localStorage` → envoyé dans chaque requête via `Authorization: Bearer`
- **Commande** : formulaire checkout → POST `/api/orders` → création en DB → email de confirmation envoyé via Resend avec facture PDF en pièce jointe
- **Paiement** : POST `/api/payment/create-payment-intent` → Stripe génère un `clientSecret` → confirmé côté client avec Stripe.js

---

## 2. Modèles de données

### Schéma de la base de données

```mermaid
erDiagram
    User {
        Int     id         PK
        String  email      "unique"
        String  password   "bcrypt"
        String  name
        String  role       "USER | ADMIN"
        DateTime createdAt
        DateTime updatedAt
    }

    Address {
        Int     id         PK
        Int     userId     FK
        String  firstName
        String  lastName
        String  street
        String  address2
        String  city
        String  region
        String  zip
        String  country    "défaut: France"
        String  phone
        Boolean isDefault
        DateTime createdAt
    }

    Product {
        Int     id          PK
        String  name
        String  description
        Float   price
        Int     stock
        String  category
        String  image       "nullable"
        Int     priority
        DateTime createdAt
        DateTime updatedAt
    }

    Order {
        Int     id               PK
        Int     userId           FK "nullable"
        Float   total
        String  status           "Processing | Shipped | Delivered"
        String  shippingAddress  "JSON sérialisé, nullable"
        String  stripePaymentId  "nullable"
        DateTime createdAt
    }

    OrderItem {
        Int     id        PK
        Int     orderId   FK
        Int     productId FK "nullable"
        String  name      "snapshot au moment de l'achat"
        Int     quantity
        Float   price
    }

    ContactMessage {
        Int     id        PK
        String  email
        String  subject
        String  message
        Boolean read
        DateTime createdAt
    }

    Review {
        Int     id        PK
        Int     productId FK
        Int     userId    FK "nullable"
        String  userName
        Int     rating    "1–5"
        String  comment
        DateTime createdAt
    }

    User      ||--o{ Address   : "possède"
    User      ||--o{ Order     : "passe"
    User      ||--o{ Review    : "rédige"
    Order     ||--o{ OrderItem : "contient"
    Product   ||--o{ OrderItem : "référencé dans"
    Product   ||--o{ Review    : "reçoit"
```

> **Base de données :** SQLite (fichier local) pilotée via **Prisma ORM**.  
> Fichier de schéma : `server/prisma/schema.prisma`

---

### User
| Champ | Type | Description |
|---|---|---|
| `id` | Int (PK) | Identifiant auto-incrémenté |
| `email` | String (unique) | Adresse email |
| `password` | String | Hash bcrypt |
| `name` | String | Nom complet |
| `role` | String | `USER` ou `ADMIN` |
| `twoFactorEnabled` | Boolean | 2FA TOTP activé (défaut: false) |
| `twoFactorSecret` | String? | Secret TOTP base32 (nullable) |
| `createdAt` | DateTime | Date de création |

### Product
| Champ | Type | Description |
|---|---|---|
| `id` | Int (PK) | Identifiant |
| `name` | String | Nom du produit |
| `description` | String | Description complète |
| `price` | Float | Prix TTC en euros |
| `stock` | Int | Quantité en stock |
| `category` | String | Catégorie (ex: Diagnostic) |
| `image` | String? | URL de l'image |
| `priority` | Int | Ordre d'affichage |

### Order
| Champ | Type | Description |
|---|---|---|
| `id` | Int (PK) | Identifiant |
| `userId` | Int? | Référence utilisateur (nullable) |
| `total` | Float | Montant total TTC |
| `status` | String | `Processing` / `Shipped` / `Delivered` |
| `shippingAddress` | String? | Adresse sérialisée en JSON |
| `stripePaymentId` | String? | ID du Payment Intent Stripe |
| `createdAt` | DateTime | Date de commande |

### OrderItem
| Champ | Type | Description |
|---|---|---|
| `id` | Int (PK) | Identifiant |
| `orderId` | Int | Référence commande |
| `productId` | Int? | Référence produit (nullable) |
| `name` | String | Nom du produit (snapshot) |
| `quantity` | Int | Quantité commandée |
| `price` | Float | Prix unitaire au moment de l'achat |

### Address
| Champ | Type | Description |
|---|---|---|
| `id` | Int (PK) | Identifiant |
| `userId` | Int | Référence utilisateur |
| `firstName` / `lastName` | String | Civilité |
| `street` / `address2` | String | Adresse |
| `city` / `zip` / `region` | String | Localisation |
| `country` | String | Pays (défaut: France) |
| `phone` | String | Téléphone |
| `isDefault` | Boolean | Adresse par défaut |

### ContactMessage
| Champ | Type | Description |
|---|---|---|
| `id` | Int (PK) | Identifiant |
| `email` | String | Email de l'expéditeur |
| `subject` | String | Sujet |
| `message` | String | Corps du message |
| `read` | Boolean | Lu/non lu |

### Review
| Champ | Type | Description |
|---|---|---|
| `id` | Int (PK) | Identifiant |
| `productId` | Int | Produit concerné |
| `userId` | Int? | Auteur (optionnel) |
| `userName` | String | Nom affiché |
| `rating` | Int | Note (1–5) |
| `comment` | String | Avis texte |

### CarouselSlide
| Champ | Type | Description |
|---|---|---|
| `id` | Int (PK) | Identifiant |
| `title` | String | Titre affiché |
| `subtitle` | String | Sous-titre (défaut: vide) |
| `image` | String? | URL de l'image de fond |
| `link` | String | Lien du bouton CTA (défaut: /shop) |
| `active` | Boolean | Affiché ou masqué |
| `position` | Int | Ordre d'affichage |
| `createdAt` | DateTime | Date de création |

---

## 3. API REST

Base URL : `http://localhost:3002/api`

### Authentification — `/auth`

| Méthode | Endpoint | Auth | Description |
|---|---|---|---|
| POST | `/auth/register` | ✗ | Créer un compte |
| POST | `/auth/login` | ✗ | Se connecter (retourne `requires2FA` si 2FA actif) |
| POST | `/auth/refresh` | Cookie | Rafraîchir le token d'accès |
| POST | `/auth/logout` | ✗ | Se déconnecter (efface cookies) |
| PUT | `/auth/profile` | JWT | Modifier profil / mot de passe |
| GET | `/auth/addresses` | JWT | Lister les adresses |
| POST | `/auth/addresses` | JWT | Ajouter une adresse |
| DELETE | `/auth/addresses/:id` | JWT | Supprimer une adresse |
| POST | `/auth/2fa/complete-login` | ✗ | Finaliser le login 2FA (OTP + tempToken) |
| GET | `/auth/2fa/status` | JWT | Vérifier si 2FA est activé |
| POST | `/auth/2fa/setup` | JWT | Générer secret + QR code |
| POST | `/auth/2fa/enable` | JWT | Activer la 2FA (confirmation OTP) |
| POST | `/auth/2fa/disable` | JWT | Désactiver la 2FA (confirmation OTP) |

**POST /auth/login**
```json
// Body
{ "email": "user@example.com", "password": "motdepasse", "rememberMe": true }

// Response 200 — login direct (2FA non activé)
{ "user": { "id": 1, "email": "...", "name": "...", "role": "USER" } }
// Les tokens sont envoyés en cookies HttpOnly (token 15min, refreshToken 7j ou 30j si rememberMe)

// Response 200 — 2FA requis
{ "requires2FA": true, "tempToken": "eyJ..." }
```

**POST /auth/2fa/complete-login**
```json
// Body
{ "tempToken": "eyJ...", "otp": "123456", "rememberMe": false }
// Response 200 : { "user": { ... } } + cookies auth
```

---

### Produits — `/products`

| Méthode | Endpoint | Auth | Description |
|---|---|---|---|
| GET | `/products` | ✗ | Lister les produits (filtres, tri, pagination) |
| GET | `/products/:id` | ✗ | Détail d'un produit |
| GET | `/products/recommendations` | ✗ | Produits recommandés |
| POST | `/products` | Admin | Créer un produit |
| PUT | `/products/:id` | Admin | Modifier un produit |
| DELETE | `/products/:id` | Admin | Supprimer un produit |

**GET /products — Query params**
| Param | Type | Exemple | Description |
|---|---|---|---|
| `category` | string | `Diagnostic` | Filtrer par catégorie |
| `search` | string | `tensiomètre` | Recherche textuelle |
| `sort` | string | `price_asc` | Tri : `price_asc`, `price_desc`, `name_asc` |
| `page` | number | `1` | Numéro de page |
| `limit` | number | `12` | Résultats par page |

---

### Commandes — `/orders`

| Méthode | Endpoint | Auth | Description |
|---|---|---|---|
| POST | `/orders` | JWT | Créer une commande |
| GET | `/orders/user/:userId` | JWT | Commandes d'un utilisateur |
| GET | `/orders/:id` | JWT | Détail d'une commande |
| GET | `/orders/:id/invoice` | JWT | Télécharger la facture PDF |

**POST /orders — Body**
```json
{
  "userId": 1,
  "items": [{ "id": 3, "name": "Tensiomètre", "price": 49.99, "quantity": 2 }],
  "total": 119.98,
  "shippingAddress": {
    "email": "user@example.com",
    "firstName": "Jean",
    "lastName": "Dupont",
    "address": "12 rue de la Paix",
    "city": "Paris",
    "zipCode": "75001"
  },
  "stripePaymentId": "pi_xxx"
}
```

---

### Paiement — `/payment`

| Méthode | Endpoint | Auth | Description |
|---|---|---|---|
| POST | `/payment/create-payment-intent` | ✗ | Créer un Payment Intent Stripe |

**POST /payment/create-payment-intent**
```json
// Body
{ "amount": 99.99 }

// Response (Stripe configuré)
{ "clientSecret": "pi_xxx_secret_xxx" }

// Response (mode démo)
{ "clientSecret": "mock_1234567890", "mock": true }
```

---

### Administration — `/admin` *(JWT Admin requis)*

| Méthode | Endpoint | Description |
|---|---|---|
| GET | `/admin/dashboard` | KPIs, ventes quotidiennes, top produits, messages récents |
| GET | `/admin/orders` | Toutes les commandes (paginées) |
| PUT | `/admin/orders/:id` | Modifier le statut (restaure le stock si Cancelled) |
| DELETE | `/admin/orders/:id` | Supprimer une commande |
| GET | `/admin/products` | Tous les produits (paginés, filtrables) |
| POST | `/admin/products` | Créer un produit |
| PUT | `/admin/products/:id` | Modifier un produit |
| DELETE | `/admin/products/:id` | Supprimer un produit |
| GET | `/admin/messages` | Messages de contact |
| PUT | `/admin/messages/:id/read` | Marquer comme lu |
| GET | `/admin/users` | Tous les utilisateurs |

### Carousel — `/carousel`

| Méthode | Endpoint | Auth | Description |
|---|---|---|---|
| GET | `/carousel` | ✗ | Slides actifs (homepage) |
| GET | `/carousel/all` | Admin | Tous les slides |
| POST | `/carousel` | Admin | Créer un slide |
| PUT | `/carousel/:id` | Admin | Modifier un slide |
| DELETE | `/carousel/:id` | Admin | Supprimer un slide |

---

### Contact & Avis

| Méthode | Endpoint | Description |
|---|---|---|
| POST | `/contact` | Envoyer un message de contact |
| GET | `/reviews/:productId` | Avis d'un produit |
| POST | `/reviews` | Poster un avis |

---

## 4. Authentification

Le système utilise deux **JSON Web Tokens (JWT)** en cookies HttpOnly :
- **Access token** : 15 minutes, cookie `token`
- **Refresh token** : 7 jours (ou 30 jours si "Se souvenir de moi"), cookie `refreshToken`

```
[Client] POST /auth/login { email, password, rememberMe }
    → [Serveur] vérifie bcrypt hash
    → si 2FA activé : retourne { requires2FA: true, tempToken (5min) }
    → sinon : issueTokens() — pose cookies httpOnly token + refreshToken
    → retourne { user }

[Client] n'a pas besoin de stocker le token — il est dans les cookies HttpOnly
[Navigateur] envoie automatiquement les cookies à chaque requête same-site
[Serveur] middleware authenticate() lit req.cookies.token et vérifie le JWT

[Client] POST /auth/refresh (automatique quand l'access token expire)
    → [Serveur] vérifie refreshToken cookie → émet un nouvel access token
```

### Flux 2FA (double facteur TOTP)

```
1. Login → serveur détecte twoFactorEnabled=true → retourne { requires2FA, tempToken }
2. Client affiche champ OTP → POST /auth/2fa/complete-login { tempToken, otp, rememberMe }
3. Serveur vérifie TOTP avec speakeasy.totp.verify() → émet tokens si valide
```

Les routes admin vérifient en plus `req.user.role === 'ADMIN'` via le middleware `requireAdmin`.

---

## 5. Paiement

### Mode Stripe (production)

1. Le client appelle `POST /payment/create-payment-intent` avec le montant
2. Le serveur crée un Payment Intent Stripe et retourne le `clientSecret`
3. Le client confirme le paiement avec `stripe.confirmCardPayment(clientSecret, { card })`
4. Si `paymentIntent.status === 'succeeded'`, la commande est créée en base

### Mode démo (sans clé Stripe)

Si `STRIPE_SECRET_KEY` est absent, le serveur retourne `{ clientSecret: "mock_...", mock: true }` et le frontend affiche un formulaire de carte HTML classique. Aucun vrai paiement n'est traité.

---

## 6. Emails transactionnels

Le service `server/services/email.js` utilise le SDK **Resend**.

| Événement | Destinataire | Contenu |
|---|---|---|
| Inscription | Nouvel utilisateur | Email de bienvenue, récap des fonctionnalités |
| Commande | Client | Confirmation + récapitulatif articles + **facture PDF en pièce jointe** |

Si `RESEND_API_KEY` n'est pas configuré, les erreurs sont loggées sans bloquer le flux principal.

---

## 7. Génération PDF

Les factures sont générées à la volée par **PDFKit** (format A4).

**Contenu de la facture :**
- En-tête Althea Systems + numéro de facture + date
- Adresse de facturation
- Tableau des articles (désignation, qté, prix unitaire, total HT)
- Sous-total HT / TVA 20% / Total TTC
- Pied de page légal (SIRET, TVA)

Accessible via :
- `GET /api/orders/:id/invoice` → téléchargement direct (auth JWT requise)
- Pièce jointe automatique dans l'email de confirmation de commande

---

## 8. Sécurité

| Mesure | Détail |
|---|---|
| **Rate limiting** | Actif uniquement en `NODE_ENV=production` — 100 req/15min global, 50 auth, 5 paiement |
| **Mots de passe** | Hashés avec bcrypt (coût 10) |
| **JWT HttpOnly** | Access token 15min + refresh token 7j/30j en cookies HttpOnly (protégé XSS) |
| **2FA TOTP** | `speakeasy` + QR code `qrcode`, fenêtre de ±1 step (tolérance horloge) |
| **Validation des entrées** | Email, longueur min/max, sanitisation XSS |
| **CORS** | Restreint à `CORS_ORIGIN` (défaut: localhost:3000) |
| **Variables sensibles** | Jamais en dur dans le code, toujours via `.env` |
| **Annulation commande** | Transaction Prisma atomique — restauration du stock garantie |

---

## 9. Variables d'environnement

Fichier : `server/.env`

```env
# Base de données
DATABASE_URL="file:./prisma/dev.db"

# Authentification
JWT_SECRET="votre_secret_jwt_complexe"
JWT_REFRESH_SECRET="votre_secret_refresh_complexe"

# Serveur
PORT=3002
NODE_ENV=development
CORS_ORIGIN="http://localhost:3000"

# Stripe (optionnel — mode démo si absent)
STRIPE_SECRET_KEY=sk_test_...

# Emails (requis au démarrage — placeholder suffisant en dev)
RESEND_API_KEY=re_...
```

> **Note dev :** en `NODE_ENV=development` le rate limiting est désactivé. En production, passer `NODE_ENV=production`.

---

## 10. Accessibilité

### Bouton AccessibilityToggle

Un composant `AccessibilityToggle` est intégré dans la barre de navigation du Header. Il permet à l'utilisateur d'activer ou désactiver le **mode accessible** en un clic.

- Au clic, la classe CSS `accessible-mode` est basculée sur l'élément `<body>`.
- L'état est persisté dans `localStorage` (clé `accessibleMode`) et restauré au chargement de la page.
- Le bouton est visible en permanence dans la navigation et ne requiert aucune authentification.

### Effets du mode accessible (`body.accessible-mode`)

| Propriété | Valeur en mode accessible |
|---|---|
| Taille de police de base | 18px |
| Hauteur de ligne | 1.85 |
| Liens | Soulignés (`text-decoration: underline`) |
| Contour de focus | 3px solid #FFD700 (jaune vif) |
| Taille des inputs et boutons | Padding et height augmentés |
| Labels de formulaire | `font-weight: bold` |
| Bordures des champs | Contraste renforcé |

### Composant SpeechReader

Un composant `SpeechReader` est injecté dans le layout global de l'application. Il n'est **actif que lorsque le mode accessible est activé**.

**Technologie :** Web Speech API native (`window.speechSynthesis`), sans dépendance externe. La langue est fixée à `fr-FR`.

**Déclencheurs :**
- `mouseover` sur un élément interactif ou de contenu
- `focusin` (navigation clavier)
- La lecture s'arrête sur `mouseout` et immédiatement lors de la désactivation du mode accessible.

**Résolution du texte lu (ordre de priorité) :**
1. `aria-label` de l'élément
2. Texte référencé par `aria-labelledby`
3. Attribut `alt` (images)
4. `<label for="...">` associé (champs de formulaire)
5. `textContent` de l'élément

### Fonctionnalités WCAG AA existantes

- **Skip link** : lien "Aller au contenu" en haut de page, visible au focus
- **Attributs ARIA** : `aria-label`, `aria-labelledby`, `aria-expanded`, `aria-current` sur les composants interactifs
- **Classes `sr-only`** : texte visible uniquement pour les lecteurs d'écran
- **Styles de focus** : outline visible sur tous les éléments interactifs (renforcé en mode accessible)

---

## 11. Tests

### Stack

| Outil | Rôle |
|---|---|
| **Jest** | Framework de tests (runner, assertions, mocks) |
| **Supertest** | Tests d'intégration HTTP (requêtes vers l'API Express) |

### Architecture

La séparation de l'application en deux fichiers est la clé de la testabilité :

- `server/app.js` — exporte l'application Express configurée **sans** appeler `.listen()`. Importé par les tests via Supertest.
- `server/server.js` — importe `app.js` et démarre le serveur (`.listen()`). N'est pas importé dans les tests.

**Base de données isolée :** la configuration Jest (`server/jest.config.js`) définit une variable `TEST_DATABASE_URL` pointant vers `prisma/test.db`. Un `globalSetup` crée la base via `prisma migrate deploy` avant la suite, et un `globalTeardown` supprime le fichier après.

**Mocks externes :** le SDK Resend est mocké via `jest.mock()` pour éviter tout envoi d'email réel pendant les tests.

### Suites de tests

| Fichier | Tests | Type | Couverture principale |
|---|---|---|---|
| `middleware.test.js` | 42 | Unitaire | `isValidEmail`, `isValidString`, `isValidNumber`, `sanitize` |
| `auth.test.js` | 18 | Intégration | Inscription, connexion, adresses, profil |
| `products.test.js` | 19 | Intégration | Pagination, filtres, CRUD, guards de rôle |
| `orders.test.js` | 12 | Intégration | Création commande, liste, détail, facture PDF |
| `admin.test.js` | 16 | Intégration | Dashboard, commandes, utilisateurs, messages |
| **Total** | **107** | | |

### Lancer les tests

```bash
cd server
npm test
```

### Patterns clés

- **`beforeAll` / `afterAll`** : chaque suite appelle `cleanDatabase()` pour repartir d'un état propre.
- **`generateToken(userId, role)`** : helper partagé pour créer un JWT de test sans passer par le endpoint de login.
- **Mock Resend** : défini en tête de fichier avec `jest.mock('../services/email')` pour que les appels à `sendEmail` soient silencieux.
