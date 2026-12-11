# Cely IA

Ton styliste personnel : application web de dressing intelligent assistée par IA.

- **Site vitrine** : `public/index.html`, servi sur `/`.
- **Application** : Next.js 16 (App Router) + Supabase (comptes, base de données, photos) + Claude (IA).

## Fonctionnalités (MVP du cahier des charges)

| Fonction | Où |
|---|---|
| Compte email / mot de passe, mot de passe oublié | `app/(auth)`, `app/reinitialiser`, `app/auth/confirm` |
| Questionnaire de style (styles, couleurs aimées/évitées, coupe, priorités, budget, morphologie) | `app/onboarding` |
| Dressing : ajout par photo (appareil photo, galerie, glisser-déposer) ou saisie manuelle | `app/(app)/dressing` |
| Reconnaissance IA : type, couleurs, saisons, styles, occasions, matière (modifiable) | `app/api/analyse`, `lib/ia.ts` |
| Classement par catégorie, recherche, fiche pièce, coût par porté | `app/(app)/dressing` |
| Génération de tenues selon occasion, météo du jour et profil de style | `app/api/tenues`, `app/(app)/tenues` |
| Planning de la semaine, « tenue portée » (met à jour les statistiques) | `app/(app)/planning` |
| Favoris | `app/(app)/favoris` |
| Pièces oubliées remises en avant | `app/(app)/accueil` |
| Freemium : 30 pièces gratuites (vérifié en base), compteur visible | `supabase/migrations`, `components/Quota.tsx` |
| Export des données et suppression du compte (RGPD) | `app/api/compte` |

## Sécurité (security by design)

- **Row Level Security** sur toutes les tables : chaque utilisatrice n'accède qu'à ses données.
- Photos dans un bucket **privé**, un dossier par utilisatrice, affichées via des URL signées d'une heure.
- Le statut **premium ne peut pas être modifié** par l'utilisatrice (droits par colonne) ; le **quota de 30 pièces** est appliqué par un trigger en base.
- Consentement explicite avant toute analyse de photo par l'IA, révocable dans le profil.
- Clés API uniquement côté serveur ; en-têtes de sécurité HTTP (HSTS, nosniff, frame deny…).
- Limitation du nombre d'appels IA par minute et par utilisatrice.
- Météo via Open-Meteo : seule la ville est transmise, aucune donnée personnelle.

## Installation

1. **Supabase** : crée un projet sur [supabase.com](https://supabase.com) en choisissant une **région UE** (Paris ou Francfort).
   - Dans *SQL Editor*, exécute `supabase/migrations/0001_init.sql`.
   - Dans *Authentication > URL Configuration*, mets l'URL du site en *Site URL* et ajoute `https://ton-domaine/auth/confirm` aux *Redirect URLs*.
   - Dans *Authentication > Providers > Email*, règle la longueur minimale des mots de passe à 8.
2. **Claude** : crée une clé API sur [platform.claude.com](https://platform.claude.com).
3. **Variables d'environnement** : copie `.env.example` en `.env.local` et remplis-le.
4. Lance :

```bash
npm install
npm run dev     # http://localhost:3000
```

En local, tu peux aussi utiliser `npx supabase start` (Docker requis), qui applique la migration automatiquement.

## Déploiement

Le plus simple : [Vercel](https://vercel.com) (région `cdg1` Paris ou `fra1`), avec les mêmes variables d'environnement.
Mets à jour `NEXT_PUBLIC_SITE_URL` et les URL de redirection Supabase avec le domaine final.

## Reste à faire

- **Paiement Premium** (3,99 €/mois) : brancher Stripe (web) puis RevenueCat (mobile). Le bouton affiche « Bientôt disponible » ;
  un webhook côté serveur devra passer `profiles.is_premium` à `true` avec la clé service role.
- Pages légales : mentions légales, politique de confidentialité, CGU, cookies.
- Version 2 : valise intelligente, chat avec l'IA, recommandations d'achat, scan code-barres, statistiques avancées.
- Limiteur d'appels partagé (Redis/Upstash) si l'app tourne sur plusieurs serveurs.
- Applications iOS / Android (React Native ou Flutter) branchées sur la même base Supabase.

## Coûts de l'IA

Les appels utilisent le modèle `claude-opus-5-5` (effort bas pour la reconnaissance, moyen pour les tenues ; le dressing est mis en cache entre deux demandes).
Le coût par utilisatrice active est à mesurer pendant la bêta pour valider le prix de 3,99 €/mois (cf. cahier des charges, section 10).
