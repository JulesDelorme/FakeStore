# Matrice RACI — Althea Systems

> Projet Bachelor CPI — Développement 2025-2026

---

## Légende

| Lettre | Rôle | Définition |
|---|---|---|
| **R** | *Responsible* | Réalise la tâche |
| **A** | *Accountable* | Responsable final, valide le livrable |
| **C** | *Consulted* | Consulté, donne son avis avant/pendant |
| **I** | *Informed* | Informé du résultat |

---

## Intervenants

| Identifiant | Prénom | Périmètre principal |
|---|---|---|
| **J** | Jules | Backend — API, BDD, Auth, Paiement, Tests |
| **M** | Marin | Frontend — Next.js, UI, Contextes React, Accessibilité |

---

## Matrice

### 📋 Cadrage & Architecture

| Tâche | Jules | Marin |
|---|:---:|:---:|
| Analyse des besoins métier | R/A | R/A |
| Rédaction du document de cadrage | R/A | C |
| Choix de la stack technique | R/A | C |
| Définition de l'architecture globale (client/serveur) | R/A | C |
| Maquettes UI/UX | I | R/A |

---

### 🗄️ Backend — Base de données & API

| Tâche | Jules | Marin |
|---|:---:|:---:|
| Modélisation du schéma Prisma (User, Order, Product…) | R/A | I |
| Initialisation Express.js + configuration serveur | R/A | I |
| API Authentification (register, login, logout, refresh) | R/A | I |
| Middleware JWT (`authenticate`, `requireAdmin`) | R/A | I |
| Rate limiting (4 limiteurs express-rate-limit) | R/A | I |
| API Produits (CRUD, filtres, pagination, recherche) | R/A | I |
| API Commandes (création, historique, détail, annulation) | R/A | I |
| Intégration Stripe (Payment Intents côté serveur) | R/A | C |
| Génération de factures PDF (PDFKit) | R/A | I |
| Emails transactionnels — bienvenue + commande (Resend) | R/A | I |
| API Admin (dashboard KPIs, gestion produits & commandes) | R/A | I |
| API Avis produits (CRUD, modération) | R/A | I |
| API Contact (formulaire) | R/A | I |
| Utilitaires partagés (`orderUtils.js` — prix, TVA) | R/A | I |
| Seeder base de données (25 produits, comptes test) | R/A | I |

---

### 🖥️ Frontend — Next.js & Interface

| Tâche | Jules | Marin |
|---|:---:|:---:|
| Initialisation Next.js 15 + App Router | C | R/A |
| Layout global (Header, Footer, navigation) | I | R/A |
| Page d'accueil dynamique (hero, catégories) | I | R/A |
| Page Catalogue + filtres (URL search params) | C | R/A |
| Page Fiche produit + avis clients | I | R/A |
| Panier (CartContext, localStorage, totaux TVA) | I | R/A |
| Tunnel de checkout — étape 1 (formulaire livraison) | I | R/A |
| Formulaire de paiement Stripe Elements | C | R/A |
| Mode démo paiement (DemoPaymentForm, IS_DEMO) | C | R/A |
| Espace client (historique commandes, adresses, profil) | I | R/A |
| Dashboard admin frontend (KPIs, graphiques SVG) | I | R/A |
| Mode accessible (toggle, font 18px, contraste) | I | R/A |
| Synthèse vocale (Web Speech API, fr-FR) | I | R/A |
| Contextes React (AuthContext, CartContext, Wishlist…) | C | R/A |
| Proxy Next.js → Express (rewrites `next.config.mjs`) | C | R/A |

---

### 🔗 Intégration Frontend ↔ Backend

| Tâche | Jules | Marin |
|---|:---:|:---:|
| Définition des contrats d'API (endpoints, formats JSON) | R/A | C |
| Client HTTP (`fetchAPI`, gestion token, erreurs 401) | C | R/A |
| Intégration paiement Stripe côté client (`stripe.confirmCardPayment`) | C | R/A |
| Gestion session utilisateur (AuthContext ↔ JWT) | C | R/A |
| Appels API commandes depuis le checkout | C | R/A |
| Création des commandes après paiement (`createOrder`) | R/A | C |

---

### 🔒 Sécurité & Qualité

| Tâche | Jules | Marin |
|---|:---:|:---:|
| Hashage des mots de passe (bcrypt, rounds=10) | R/A | I |
| Validation & sanitisation des entrées serveur | R/A | I |
| Configuration CORS restrictive | R/A | I |
| Revue sécurité globale (injections, JWT, headers) | R/A | C |
| Tests manuels end-to-end (parcours complet) | C | R/A |
| Tests automatisés Jest/Supertest (107 tests) | R/A | I |
| Corrections de bugs identifiés | R/A | R/A |

---

### 📚 Documentation

| Tâche | Jules | Marin |
|---|:---:|:---:|
| README (guide démarrage, stack, comptes test) | R/A | C |
| Documentation technique API | R/A | C |
| Document de cadrage | R/A | C |
| Diagramme de Gantt | R/A | I |
| Matrice RACI | R/A | I |

---

### 🎓 Présentation & Soutenance

| Tâche | Jules | Marin |
|---|:---:|:---:|
| Slides de présentation (présentation.html) | R/A | C |
| Guide technique PDF (présentation-guide.html) | R/A | C |
| Préparation des démonstrations live | R/A | R/A |
| Soutenance Bachelor CPI — 9 juin 2026 | R/A | R/A |

---

## Récapitulatif par intervenant

| Domaine | Jules | Marin |
|---|---|---|
| **Backend / API** | R/A sur 15 tâches | I ou C |
| **Frontend / UI** | I ou C | R/A sur 15 tâches |
| **Intégration** | R/A ou C | R/A ou C |
| **Sécurité & Tests** | R/A principal | C ou I |
| **Documentation** | R/A principal | C |
| **Soutenance** | R/A | R/A |
