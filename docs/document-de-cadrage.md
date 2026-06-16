# Document de Cadrage — Althea Systems

> Projet : Plateforme e-commerce de dispositifs médicaux  
> Version : 1.1  
> Date : Juin 2026  
> Statut : **En cours de développement** — MVP fonctionnel, durcissement sécurité et déploiement en cours

---

## 1. Contexte et enjeux

Althea Systems est une société spécialisée dans la distribution de dispositifs médicaux certifiés CE à destination des professionnels de santé et du grand public. Jusqu'ici, la prise de commande passait exclusivement par téléphone et email : un processus manuel, chronophage pour les équipes commerciales, et source d'erreurs (ressaisie des commandes, suivi de stock approximatif, factures produites à la main). Face à une demande croissante de commande en ligne — et à l'absence de toute solution digitale interne — la société a initié la création d'une plateforme e-commerce sur-mesure plutôt que l'achat d'une solution clé en main (Shopify, PrestaShop…), afin de garder la maîtrise totale des données clients et de pouvoir intégrer des contraintes spécifiques au secteur médical (conformité CE, mentions légales obligatoires, etc.).

**Enjeux identifiés :**
- Digitaliser le processus de vente actuellement réalisé par téléphone et email, pour réduire la charge de saisie manuelle et le risque d'erreur humaine
- Offrir une expérience d'achat moderne, rassurante et conforme aux attentes du secteur médical (un acheteur de matériel médical doit pouvoir vérifier la certification, lire des avis, contacter facilement le support)
- Centraliser la gestion des commandes, des clients et des stocks dans un seul back-office, pour donner à l'équipe Althea une vision en temps réel de l'activité (au lieu de tableurs dispersés)

---

## 2. Objectifs du projet

### Objectifs principaux (MVP)
- ✅ Permettre aux clients de parcourir le catalogue et d'acheter en ligne
- ✅ Proposer un paiement sécurisé par carte bancaire (Stripe)
- ✅ Générer automatiquement des factures PDF conformes
- ✅ Envoyer des emails de confirmation de commande avec facture jointe
- ✅ Donner aux clients un espace pour suivre leurs commandes
- ✅ Fournir à l'équipe Althea un back-office de gestion complet

### Objectifs secondaires (évolutions)
- 🔲 Gestion des stocks avec alertes de rupture
- 🔲 Programme de fidélité / codes promo
- 🔲 Intégration d'un CRM (HubSpot, Salesforce)
- 🔲 Export comptable (FEC, CSV)
- 🔲 Application mobile

---

## 3. Périmètre fonctionnel

### Inclus dans le projet

| Domaine | Fonctionnalités |
|---|---|
| **Catalogue** | Affichage produits, filtres par catégorie, recherche (priorité exacte → préfixe → contenu), tri, pagination |
| **Fiche produit** | Description, prix, stock, avis clients, produits similaires |
| **Panier** | Ajout/suppression, calcul TVA, livraison gratuite, persistance localStorage |
| **Checkout** | Formulaire livraison, paiement Stripe, checkout invité (sans compte) |
| **Compte client** | Inscription, connexion, profil, historique commandes filtrable, re-commander, adresses |
| **Suivi commande** | Tracker de livraison (5 étapes), téléchargement facture PDF |
| **Emails** | Bienvenue, confirmation commande + facture PDF, changement de statut, reset mot de passe |
| **Back-office admin** | Dashboard KPIs, graphiques, CRUD produits + commandes (bulk delete), gestion carousel homepage, messages |
| **Authentification** | JWT HttpOnly cookies, refresh token, Remember me (30j), 2FA TOTP (speakeasy + QR code) |
| **Internationalisation** | FR / EN / AR avec support RTL automatique, sélecteur de langue dans le header |
| **Accessibilité** | Mode accessible (font 18px, contraste, focus #FFD700), synthèse vocale Web Speech API (fr-FR) |

### Hors périmètre

- Gestion multi-devises
- Livraison express / calcul de frais de port dynamique
- Retours et remboursements automatisés
- Marketplace multi-vendeurs

---

## 4. Parties prenantes

| Rôle | Responsabilité |
|---|---|
| **Maîtrise d'ouvrage (MOA)** | Althea Systems — définit les besoins métier, valide les livrables |
| **Maîtrise d'œuvre (MOE)** | Équipe technique — conception, développement, déploiement |
| **Clients finaux** | Professionnels de santé et particuliers — utilisateurs de la plateforme |
| **Administrateurs** | Équipe Althea — gestion quotidienne via le back-office |

---

## 5. Architecture technique retenue

| Couche | Technologie | Justification |
|---|---|---|
| **Frontend** | Next.js 16 + React 19 | SSR/CSR hybride, SEO, performance |
| **Backend** | Express 5 (Node.js) | Léger, rapide, écosystème riche |
| **Base de données** | SQLite via Prisma ORM | Zero config pour le dev, migration vers PostgreSQL possible |
| **Paiement** | Stripe | Standard du secteur, conformité PCI DSS |
| **Emails** | Resend | API moderne, deliverability élevée, templates HTML |
| **PDF** | PDFKit | Génération serveur sans dépendances externes |
| **Auth** | JWT (jsonwebtoken) | Stateless, scalable |
| **Hébergement cible** | Vercel (frontend) + VPS ou Railway (backend) | |

---

## 6. Contraintes

### Techniques
- Node.js ≥ 25 requis pour Next.js 16
- La base SQLite doit être migrée vers PostgreSQL avant la mise en production à fort trafic
- Le domaine expéditeur Resend doit être vérifié pour envoyer des emails à n'importe quelle adresse

### Réglementaires
- Les dispositifs médicaux vendus doivent être certifiés CE
- Mentions légales et CGV obligatoires avant toute vente
- Conformité RGPD : consentement, droit à l'oubli, hébergement des données en UE
- Factures conformes aux obligations fiscales françaises (mentions obligatoires, TVA)

### Sécurité
- Aucune donnée de carte bancaire stockée (Stripe gère la tokenisation)
- Mots de passe hashés bcrypt, jamais stockés en clair
- Communication HTTPS obligatoire en production
- Le prix d'un produit est systématiquement recalculé côté serveur depuis la base de données : un client ne peut jamais imposer un prix ou un montant de paiement différent de celui réellement en base
- Contrôle de propriété sur les commandes (un client authentifié ne peut consulter ou télécharger que ses propres commandes/factures, jamais celles d'un autre client) — voir [`documentation-technique.md`](./documentation-technique.md#8-sécurité) pour le détail technique

---

## 7. Risques identifiés

| Risque | Probabilité | Impact | Mitigation |
|---|---|---|---|
| Non-conformité réglementaire (dispositifs médicaux) | Moyenne | Fort | Validation juridique des fiches produit |
| Faille de sécurité sur les données clients | Faible | Fort | Audit sécurité avant mise en prod, HTTPS, rate limiting |
| Scalabilité SQLite à fort volume | Élevée | Moyen | Migration PostgreSQL planifiée |
| Déliverabilité emails en spam | Moyenne | Moyen | Vérification domaine Resend, SPF/DKIM |
| Taux de conversion faible | Faible | Moyen | Tests utilisateurs, optimisation UX |

---

## 8. Livrables

| Livrable | Description | Statut |
|---|---|---|
| Application web (frontend) | Next.js — i18n FR/EN/AR, RTL, carousel, filtres compte | ✅ Développé |
| API REST (backend) | Express + Prisma + SQLite — 9 domaines | ✅ Développé |
| Back-office admin | Dashboard + CRUD + carousel + bulk actions | ✅ Développé |
| Authentification avancée | JWT HttpOnly + 2FA TOTP + Remember me | ✅ Développé |
| Système d'emails | Bienvenue, confirmation, statut, reset MDP | ✅ Développé |
| Génération factures PDF | Téléchargement + pièce jointe | ✅ Développé |
| Documentation technique | Architecture, API, modèles | ✅ Ce document |
| Diagramme de Gantt | Planning du projet | ✅ `gantt.md` |
| README | Guide de démarrage rapide | ✅ `README.md` |
| Tests automatisés | Jest + Supertest — 125 tests (6 suites), incluant les tests de contrôle d'accès (IDOR) | ✅ Réalisé |
| Déploiement production | CI/CD, HTTPS, domaine | 🔲 À planifier |

---

## 9. Budget estimatif

| Poste | Coût mensuel estimé |
|---|---|
| Hébergement frontend (Vercel Pro) | ~20 €/mois |
| Hébergement backend (Railway ou VPS) | ~10–30 €/mois |
| Base de données (PostgreSQL managé) | ~15 €/mois |
| Emails (Resend) | Gratuit jusqu'à 3 000/mois, puis ~20 €/mois |
| Stripe | 1,5% + 0,25 € par transaction |
| Domaine | ~15 €/an |
| **Total infrastructure** | **~65–85 €/mois** |

---

## 10. Critères de succès

- Taux de disponibilité ≥ 99,5%
- Temps de chargement page < 2 secondes
- Zéro incident de sécurité sur les données clients
- Taux de conversion panier → commande ≥ 3%
- Satisfaction client (NPS) ≥ 7/10
