# Diagramme de Gantt — Althea Systems

> Planning du projet e-commerce  
> Durée totale : 28 semaines (Novembre 2025 → Juin 2026)  
> Soutenance Bachelor CPI : **9 juin 2026**

---

## Vue d'ensemble

```mermaid
gantt
    title Althea Systems — Planning Bachelor CPI 2025-2026
    dateFormat  YYYY-MM-DD
    axisFormat  %d/%m

    section 📋 Cadrage
    Analyse des besoins            :done,  s1,  2025-11-25, 5d
    Document de cadrage            :done,  s2,  2025-11-25, 5d
    Choix de la stack technique    :done,  s3,  2025-12-01, 3d
    Maquettes UI/UX                :done,  s4,  2025-12-01, 7d

    section 🗄️ Backend — Fondations
    Initialisation Express + Prisma      :done,  b1,  2025-12-08, 3d
    Schéma de base de données            :done,  b2,  2025-12-08, 4d
    Authentification JWT + bcrypt        :done,  b3,  2025-12-11, 5d
    API Produits (CRUD + filtres)        :done,  b4,  2026-01-05, 5d
    API Commandes                        :done,  b5,  2026-01-12, 4d
    Intégration Stripe (Payment Intents) :done,  b6,  2026-01-19, 4d
    Génération factures PDF (PDFKit)     :done,  b7,  2026-02-02, 3d
    Emails transactionnels (Resend)      :done,  b8,  2026-02-02, 4d
    API Admin (dashboard + gestion)      :done,  b9,  2026-01-26, 5d

    section 🖥️ Frontend — Développement
    Initialisation Next.js + layout      :done,  f1,  2025-12-15, 3d
    Page d'accueil dynamique             :done,  f2,  2026-01-05, 4d
    Catalogue + filtres URL params       :done,  f3,  2026-01-12, 5d
    Fiche produit + avis clients         :done,  f4,  2026-01-19, 4d
    Panier (Context API + localStorage)  :done,  f5,  2026-01-22, 3d
    Tunnel de checkout (3 étapes)        :done,  f6,  2026-01-26, 5d
    Formulaire paiement Stripe + démo    :done,  f7,  2026-02-02, 4d
    Espace client (commandes, adresses)  :done,  f8,  2026-02-09, 5d
    Dashboard admin (KPIs + graphiques)  :done,  f9,  2026-02-16, 6d
    Mode accessible (toggle + CSS)       :done,  f10, 2026-02-24, 2d
    Synthèse vocale (Web Speech API)     :done,  f11, 2026-02-26, 1d

    section 🔒 Sécurité & Qualité
    Rate limiting + validation inputs    :done,  q1,  2026-03-09, 3d
    Tests manuels end-to-end             :done,  q2,  2026-03-12, 5d
    Corrections de bugs                  :done,  q3,  2026-03-26, 5d
    Revue sécurité (JWT, CORS, headers)  :done,  q4,  2026-04-02, 4d

    section 🧪 Tests automatisés
    Séparation app.js / server.js        :done,  t1,  2026-03-19, 1d
    Tests middleware (42 unitaires)      :done,  t2,  2026-03-20, 2d
    Tests auth + produits (37 intég.)    :done,  t3,  2026-03-22, 3d
    Tests commandes + admin (28 intég.)  :done,  t4,  2026-03-25, 3d
    Configuration Jest + DB isolée       :done,  t5,  2026-03-19, 1d

    section 📧 Emails & PDF
    Service email dev (Ethereal)         :done,  e1,  2026-02-02, 2d
    Migration vers Resend                :done,  e2,  2026-02-04, 2d
    Template email commande + bienvenue  :done,  e3,  2026-02-06, 3d

    section 📚 Documentation
    README                               :done,  d1,  2026-04-07, 1d
    Documentation technique API          :done,  d2,  2026-04-08, 2d
    Document de cadrage                  :done,  d3,  2026-04-10, 1d
    Diagramme de Gantt                   :done,  d4,  2026-04-11, 1d

    section 🎓 Soutenance
    Tests de régression finaux           :done,    p1, 2026-04-20, 5d
    Corrections post-recette             :done,    p2, 2026-04-27, 5d
    Préparation slides présentation      :done,    p3, 2026-05-04, 7d
    Guide technique PDF (annexe)         :done,    p4, 2026-05-13, 3d
    Répétitions & ajustements finaux     :active,  p5, 2026-05-19, 14d
    🎓 Soutenance Bachelor CPI           :milestone, m1, 2026-06-09, 0d
```

---

## Détail par phase

### Phase 1 — Cadrage *(S1–S2 : 25 nov. → 7 déc. 2025)*

| Tâche | Durée | Responsable |
|---|---|---|
| Analyse des besoins métier | 5 j | MOA + MOE |
| Rédaction document de cadrage | 5 j | MOE |
| Choix de la stack technique | 3 j | MOE |
| Maquettes UI/UX | 7 j | Designer |

---

### Phase 2 — Développement Backend *(S3–S10 : 8 déc. 2025 → 6 fév. 2026)*

> ⚠️ Pause vacances de Noël : 22 déc. 2025 → 4 jan. 2026 (2 semaines)

| Tâche | Durée | Détail |
|---|---|---|
| Initialisation Express + Prisma | 3 j | Setup projet, configuration SQLite |
| Schéma de données | 4 j | User, Product, Order, Address, Review, tokens |
| Authentification JWT + bcrypt | 5 j | Register, Login, refresh token, middleware |
| API Produits | 5 j | CRUD, filtres, pagination, recherche |
| API Commandes | 4 j | Création (Prisma), historique, détail, annulation |
| Intégration Stripe | 4 j | Payment Intent, mode démo sans clé |
| Génération PDF (PDFKit) | 3 j | Facture A4 avec tableau, TVA, SIRET |
| Emails Resend | 4 j | Templates HTML, pièce jointe PDF |
| API Admin | 5 j | Dashboard KPIs, graphiques SVG, CRUD produits & commandes |

---

### Phase 3 — Développement Frontend *(S4–S14 : 15 déc. 2025 → 27 fév. 2026)*

| Tâche | Durée | Détail |
|---|---|---|
| Initialisation Next.js | 3 j | App Router, layout, globals CSS, proxy rewrites |
| Page d'accueil dynamique | 4 j | Hero, catégories, recommandations dynamiques |
| Catalogue + filtres URL | 5 j | Grille produits, URL search params, tri, pagination |
| Fiche produit + avis | 4 j | Galerie, étoiles, produits similaires |
| Panier (Context API) | 3 j | Context, localStorage, totaux, TVA |
| Tunnel de checkout | 5 j | Formulaire livraison (step 1 sur 3) |
| Formulaire paiement | 4 j | Stripe Elements + formulaire démo (IS_DEMO) |
| Espace client | 5 j | Commandes, suivi livraison, adresses, profil |
| Dashboard admin | 6 j | KPIs, graphiques SVG, CRUD produits, modération avis |
| Mode accessible | 2 j | Toggle header, font 18px, contraste, focus #FFD700 |
| Synthèse vocale | 1 j | Web Speech API, fr-FR, mouseover/focusin |

---

### Phase 4 — Sécurité & Qualité *(S15–S18 : 9 mar. → 9 avr. 2026)*

| Tâche | Durée | Détail |
|---|---|---|
| Rate limiting | 3 j | 4 limiteurs : api/auth/payment/contact |
| Tests manuels E2E | 5 j | Parcours complet achat, admin, compte |
| Tests automatisés (Jest) | 8 j | 107 tests : middleware, auth, produits, commandes, admin |
| Corrections de bugs | 5 j | Persistance commandes Prisma, clearCart, erreurs auth |
| Revue sécurité | 4 j | JWT, CORS, headers, injections, validations |

---

### Phase 5 — Documentation *(S19–S20 : 7–11 avr. 2026)*

| Livrable | Contenu |
|---|---|
| `README.md` | Guide démarrage, stack, comptes test, variables d'env |
| `documentation-technique.md` | Architecture, API, modèles, sécurité, tests |
| `document-de-cadrage.md` | Contexte, périmètre, risques, livrables |
| `gantt.md` | Planning complet du projet |

---

### Phase 6 — Soutenance *(S21–S28 : 20 avr. → 9 juin 2026)*

| Tâche | Durée | Détail |
|---|---|---|
| Tests de régression finaux | 5 j | Vérification de tous les parcours |
| Corrections post-recette | 5 j | Fixes identifiés lors des tests |
| Préparation slides (présentation.html) | 7 j | 17 slides, notes orateur, ERD, code exemples |
| Guide technique PDF (présentation-guide.html) | 3 j | 12 sections : CORS, JWT, Prisma, Stripe… |
| Répétitions & ajustements | 14 j | Répétitions avec timer, Q&A simulé |
| **🎓 Soutenance Bachelor CPI** | **—** | **9 juin 2026** |

---

## Récapitulatif

| Phase | Période | Durée | Statut |
|---|---|---|---|
| Cadrage | Nov 25 → Déc 7 | 2 sem. | ✅ Terminé |
| Backend | Déc 8 → Fév 6 | 6 sem. eff. | ✅ Terminé |
| Frontend | Déc 15 → Fév 27 | 8 sem. eff. | ✅ Terminé |
| Sécurité & Tests | Mar 9 → Avr 9 | 4 sem. | ✅ Terminé |
| Documentation | Avr 7 → Avr 11 | 1 sem. | ✅ Terminé |
| Préparation Soutenance | Avr 20 → Juin 9 | 7 sem. | 🔵 En cours |

**Durée totale : 28 semaines**  
**🎓 Soutenance Bachelor CPI : 9 juin 2026**
