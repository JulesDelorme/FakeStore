# Diagramme de Gantt — Althea Systems

> Planning du projet e-commerce  
> Durée totale : 14 semaines (Février → Mai 2026)

---

## Vue d'ensemble

```mermaid
gantt
    title Althea Systems — Planning du projet
    dateFormat  YYYY-MM-DD
    axisFormat  %d/%m

    section 📋 Cadrage
    Analyse des besoins          :done,    s1,  2026-02-02, 5d
    Document de cadrage          :done,    s2,  2026-02-02, 5d
    Choix de la stack technique  :done,    s3,  2026-02-09, 3d
    Maquettes UI/UX              :done,    s4,  2026-02-09, 7d

    section 🗄️ Backend — Fondations
    Initialisation Express + Prisma     :done,  b1,  2026-02-16, 3d
    Schéma de base de données           :done,  b2,  2026-02-16, 4d
    Authentification JWT                :done,  b3,  2026-02-19, 4d
    API Produits (CRUD)                 :done,  b4,  2026-02-23, 4d
    API Commandes                       :done,  b5,  2026-02-27, 4d
    Intégration Stripe                  :done,  b6,  2026-03-03, 3d
    Génération factures PDF             :done,  b7,  2026-03-06, 3d
    Emails transactionnels (Resend)     :done,  b8,  2026-03-09, 4d
    API Admin (dashboard + gestion)     :done,  b9,  2026-03-13, 5d

    section 🖥️ Frontend — Développement
    Initialisation Next.js + layout     :done,  f1,  2026-02-23, 3d
    Page d'accueil dynamique            :done,  f2,  2026-02-26, 4d
    Catalogue + filtres                 :done,  f3,  2026-03-02, 5d
    Fiche produit + avis                :done,  f4,  2026-03-07, 4d
    Panier (Context API)                :done,  f5,  2026-03-11, 3d
    Tunnel de checkout                  :done,  f6,  2026-03-14, 5d
    Formulaire paiement (Stripe + démo) :done,  f7,  2026-03-19, 4d
    Espace client (commandes, adresses) :done,  f8,  2026-03-23, 5d
    Dashboard admin (KPIs + graphiques) :done,  f9,  2026-03-28, 6d
    Mode accessible (toggle + CSS)      :done,  f10, 2026-04-03, 2d
    Synthèse vocale (SpeechReader)      :done,  f11, 2026-04-05, 1d

    section 🔒 Sécurité & Qualité
    Rate limiting + validation inputs   :done,  q1,  2026-04-06, 3d
    Tests manuels end-to-end            :done,  q2,  2026-04-09, 5d
    Corrections bugs                    :done,  q3,  2026-04-14, 5d
    Revue sécurité                      :done,  q4,  2026-04-19, 4d

    section 🧪 Tests automatisés
    Séparation app.js / server.js       :done,  t1,  2026-04-23, 1d
    Tests middleware (42 unitaires)     :done,  t2,  2026-04-24, 2d
    Tests auth + produits (37 intég.)   :done,  t3,  2026-04-26, 3d
    Tests commandes + admin (28 intég.) :done,  t4,  2026-04-29, 3d
    Configuration Jest + DB isolée      :done,  t5,  2026-04-29, 1d

    section 📧 Emails & PDF
    Service email Ethereal (dev)        :done,  e1,  2026-04-23, 2d
    Migration vers Resend               :done,  e2,  2026-04-25, 2d
    Template email commande + bienvenue :done,  e3,  2026-04-27, 3d

    section 📚 Documentation
    README                              :done,  d1,  2026-05-04, 1d
    Documentation technique API         :done,  d2,  2026-05-05, 2d
    Document de cadrage                 :done,  d3,  2026-05-07, 1d
    Diagramme de Gantt                  :done,  d4,  2026-05-08, 1d

    section 🚀 Déploiement
    Configuration environnement prod    :active, p1, 2026-05-11, 5d
    Migration PostgreSQL                :        p2, 2026-05-11, 4d
    Déploiement backend (Railway/VPS)   :        p3, 2026-05-15, 3d
    Déploiement frontend (Vercel)       :        p4, 2026-05-18, 2d
    Vérification domaine Resend         :        p5, 2026-05-18, 1d
    Tests de charge                     :        p6, 2026-05-20, 3d
    Mise en production                  :        p7, 2026-05-23, 1d
```

---

## Détail par phase

### Phase 1 — Cadrage *(semaines 1–2)*

| Tâche | Durée | Responsable |
|---|---|---|
| Analyse des besoins métier | 5 j | MOA + MOE |
| Rédaction document de cadrage | 5 j | MOE |
| Choix de la stack technique | 3 j | MOE |
| Maquettes UI/UX | 7 j | Designer |

---

### Phase 2 — Développement Backend *(semaines 3–7)*

| Tâche | Durée | Détail |
|---|---|---|
| Initialisation Express + Prisma | 3 j | Setup projet, configuration DB |
| Schéma de données | 4 j | User, Product, Order, Address, Review... |
| Authentification JWT | 4 j | Register, Login, middleware auth |
| API Produits | 4 j | CRUD, filtres, pagination, recherche |
| API Commandes | 4 j | Création, historique, détail |
| Intégration Stripe | 3 j | Payment Intent, mode démo |
| Génération PDF (PDFKit) | 3 j | Facture A4 avec tableau et TVA |
| Emails Resend | 4 j | Templates HTML, pièce jointe PDF |
| API Admin | 5 j | Dashboard, KPIs, gestion commandes & produits |

---

### Phase 3 — Développement Frontend *(semaines 4–9)*

| Tâche | Durée | Détail |
|---|---|---|
| Initialisation Next.js | 3 j | Layout, navigation, globals CSS |
| Page d'accueil | 4 j | Hero, catégories dynamiques, recommandations |
| Catalogue + filtres | 5 j | Grille produits, filtres, tri, pagination |
| Fiche produit | 4 j | Galerie, avis, produits similaires |
| Panier | 3 j | Context API, localStorage, totaux |
| Tunnel de checkout | 5 j | Formulaire livraison (step 1) |
| Formulaire paiement | 4 j | Stripe Elements + formulaire démo |
| Espace client | 5 j | Commandes, suivi, adresses, profil |
| Dashboard admin | 6 j | KPIs, graphiques SVG, CRUD produits |
| Mode accessible | 2 j | AccessibilityToggle, CSS body.accessible-mode, localStorage |
| Synthèse vocale | 1 j | SpeechReader, Web Speech API, fr-FR, mouseover/focusin |

---

### Phase 4 — Sécurité & Qualité *(semaines 10–11)*

| Tâche | Durée | Détail |
|---|---|---|
| Rate limiting | 3 j | 100 req/15min, protection brute force |
| Tests manuels E2E | 5 j | Parcours complet achat, admin, compte |
| Corrections de bugs | 5 j | Fixes post-tests |
| Revue sécurité | 4 j | Headers, injections, JWT, CORS |

---

### Phase 4b — Tests automatisés *(semaines 11–12)*

| Tâche | Durée | Détail |
|---|---|---|
| Séparation app.js / server.js | 1 j | Exportation de l'app Express sans `.listen()` |
| Tests middleware | 2 j | 42 tests unitaires (validation, sanitisation) |
| Tests auth + produits | 3 j | 37 tests d'intégration via Supertest |
| Tests commandes + admin | 3 j | 28 tests d'intégration (PDF, guards, dashboard) |
| Configuration Jest + DB isolée | 1 j | jest.config.js, globalSetup/Teardown, mock Resend |

---

### Phase 5 — Documentation *(semaine 12)*

| Livrable | Contenu |
|---|---|
| `README.md` | Guide démarrage, stack, comptes test |
| `documentation-technique.md` | Architecture, API, modèles, sécurité |
| `document-de-cadrage.md` | Contexte, périmètre, risques, livrables |
| `gantt.md` | Planning complet du projet |

---

### Phase 6 — Déploiement *(semaines 13–14)*

| Tâche | Durée | Détail |
|---|---|---|
| Configuration environnement prod | 5 j | Variables d'env, secrets, HTTPS |
| Migration PostgreSQL | 4 j | Remplacement SQLite |
| Déploiement backend | 3 j | Railway ou VPS OVH |
| Déploiement frontend | 2 j | Vercel, domaine personnalisé |
| Vérification domaine Resend | 1 j | SPF, DKIM, DNS |
| Tests de charge | 3 j | k6 ou Artillery |
| **Mise en production** | **1 j** | **Go live** |

---

## Récapitulatif

| Phase | Semaines | Statut |
|---|---|---|
| Cadrage | S1–S2 | ✅ Terminé |
| Backend | S3–S7 | ✅ Terminé |
| Frontend | S4–S9 | ✅ Terminé |
| Sécurité & Qualité | S10–S11 | ✅ Terminé |
| Documentation | S12 | ✅ Terminé |
| Déploiement | S13–S14 | 🔲 En cours |

**Durée totale : 14 semaines**  
**Mise en production prévue : 23 mai 2026**
