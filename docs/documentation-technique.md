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

### User
| Champ | Type | Description |
|---|---|---|
| `id` | Int (PK) | Identifiant auto-incrémenté |
| `email` | String (unique) | Adresse email |
| `password` | String | Hash bcrypt |
| `name` | String | Nom complet |
| `role` | String | `USER` ou `ADMIN` |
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

---

## 3. API REST

Base URL : `http://localhost:3002/api`

### Authentification — `/auth`

| Méthode | Endpoint | Auth | Description |
|---|---|---|---|
| POST | `/auth/register` | ✗ | Créer un compte |
| POST | `/auth/login` | ✗ | Se connecter |
| PUT | `/auth/profile` | JWT | Modifier profil / mot de passe |
| GET | `/auth/addresses` | JWT | Lister les adresses |
| POST | `/auth/addresses` | JWT | Ajouter une adresse |
| DELETE | `/auth/addresses/:id` | JWT | Supprimer une adresse |

**POST /auth/register**
```json
// Body
{ "email": "user@example.com", "name": "Jean Dupont", "password": "motdepasse" }

// Response 200
{ "token": "eyJ...", "user": { "id": 1, "email": "...", "name": "...", "role": "USER" } }
```

**POST /auth/login**
```json
// Body
{ "email": "user@example.com", "password": "motdepasse" }

// Response 200
{ "token": "eyJ...", "user": { "id": 1, "email": "...", "name": "...", "role": "USER" } }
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
| GET | `/admin/dashboard` | KPIs, ventes quotidiennes, top produits |
| GET | `/admin/orders` | Toutes les commandes |
| PUT | `/admin/orders/:id` | Modifier le statut d'une commande |
| GET | `/admin/products` | Tous les produits (paginés) |
| POST | `/admin/products` | Créer un produit |
| PUT | `/admin/products/:id` | Modifier un produit |
| DELETE | `/admin/products/:id` | Supprimer un produit |
| GET | `/admin/messages` | Messages de contact |
| PUT | `/admin/messages/:id/read` | Marquer comme lu |
| GET | `/admin/users` | Tous les utilisateurs |

---

### Contact & Avis

| Méthode | Endpoint | Description |
|---|---|---|
| POST | `/contact` | Envoyer un message de contact |
| GET | `/reviews/:productId` | Avis d'un produit |
| POST | `/reviews` | Poster un avis |

---

## 4. Authentification

Le système utilise des **JSON Web Tokens (JWT)** avec une durée de validité de 7 jours.

```
[Client] POST /auth/login { email, password }
    → [Serveur] vérifie bcrypt hash
    → génère JWT signé avec JWT_SECRET
    → retourne { token, user }

[Client] stocke token dans localStorage
[Client] envoie Authorization: Bearer <token> dans chaque requête protégée
[Serveur] middleware authenticate() décode le JWT et injecte req.user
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
| **Rate limiting** | 100 req/15 min par IP (express-rate-limit) |
| **Mots de passe** | Hashés avec bcrypt (coût 10) |
| **JWT** | Signés avec secret, expiration 7 jours |
| **Validation des entrées** | Email, longueur min/max, sanitisation XSS |
| **CORS** | Restreint à `CORS_ORIGIN` (défaut: localhost:3000) |
| **Variables sensibles** | Jamais en dur dans le code, toujours via `.env` |

---

## 9. Variables d'environnement

Fichier : `server/.env`

```env
# Base de données
DATABASE_URL="file:./prisma/dev.db"

# Authentification
JWT_SECRET="votre_secret_jwt_complexe"

# Serveur
PORT=3002
CORS_ORIGIN="http://localhost:3000"

# Stripe (optionnel — mode démo si absent)
STRIPE_SECRET_KEY=sk_test_...

# Emails (optionnel — erreur loggée si absent)
RESEND_API_KEY=re_...
```
