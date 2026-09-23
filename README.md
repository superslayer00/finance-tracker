# Finance Tracker

Application web de gestion de finances personnelles : suivi des transactions, budgets mensuels, objectifs d'épargne et statistiques. Interface en français, données stockées localement dans le navigateur (aucun compte, aucun serveur).

🔗 **[Essayer la démo en ligne](https://superslayer00.github.io/finance-tracker/)** — aucune installation nécessaire.

[![Déploiement GitHub Pages](https://github.com/superslayer00/finance-tracker/actions/workflows/deploy.yml/badge.svg)](https://github.com/superslayer00/finance-tracker/actions/workflows/deploy.yml)

> Projet personnel réalisé dans le cadre de ma 3e année de développement web, pour pratiquer React et TypeScript sur une application complète.

## Pourquoi ce projet ?

Ce projet a été conçu pour m'entraîner à construire une application React complète, de la modélisation des données jusqu'au design responsive :

- **React + TypeScript** : composants typés, contexte global typé, validation stricte (`strict: true`);
- **gestion d'état** : un seul contexte comme source de vérité, recalcul de toutes les statistiques à partir des transactions (aucune donnée dérivée stockée) ;
- **logique métier** : soldes, progressions de budgets, séries mensuelles, filtres — isolée dans des fonctions pures et **couvertes par des tests unitaires** (Vitest) ;
- **visualisation de données** : graphiques Recharts (barres, ligne, donut) alimentés par ces fonctions ;
- **persistance locale** : localStorage avec données de démonstration au premier lancement ;
- **UI/UX et responsive** : sidebar sur desktop, navigation basse sur mobile, formulaires validés, confirmations de suppression, dark mode.

## Fonctionnalités

- **Tableau de bord** : solde total, revenus et dépenses du mois, évolution du solde (6 mois), répartition des dépenses, aperçu des budgets et dernières transactions. Navigation mois par mois.
- **Transactions** : ajout, modification, suppression (avec confirmation), recherche texte, filtres combinables (type, catégorie, mois), tri par date ou montant. Tableau sur desktop, cartes sur mobile.
- **Budgets** : plafond mensuel par catégorie, progression calculée en direct depuis les transactions, trois états (normal / attention à 80 % / dépassé).
- **Objectifs d'épargne** : montant cible, progression, date cible facultative avec estimation de l'épargne mensuelle nécessaire, contributions (+/−).
- **Analyse** : revenus vs dépenses, évolution du solde cumulé, répartition des dépenses par catégorie — sur 1, 3, 6 ou 12 mois.
- **Paramètres** : thème clair/sombre, devise, gestion des catégories (création, édition, suppression protégée si utilisée), réinitialisation des données avec confirmation.

## Technologies

- [React 19](https://react.dev) + [TypeScript](https://www.typescriptlang.org)
- [Vite](https://vite.dev)
- [Tailwind CSS 4](https://tailwindcss.com)
- [React Router 7](https://reactrouter.com)
- [Recharts](https://recharts.org) pour les graphiques
- [Vitest](https://vitest.dev) pour les tests unitaires

## Installation

```bash
npm install
npm run dev
```

Puis ouvrir http://localhost:5173.

Autres commandes :

```bash
npm run build   # build de production (dans dist/)
npm run preview # prévisualiser le build
npm test        # tests unitaires (logique métier)
```

## Structure du projet

```text
src/
├── components/   # composants réutilisables (Button, Card, Modal, formulaires…)
├── charts/       # wrappers Recharts (barres, ligne, donut)
├── pages/        # une page par route
├── layouts/      # AppLayout : sidebar desktop + navigation mobile
├── context/      # FinanceContext (état global) et ToastContext (feedback)
├── services/     # storage.ts : lecture/écriture localStorage
├── utils/        # calculs métier, filtres, dates, format + tests
├── data/         # données de démonstration (premier lancement)
├── types/        # modèles TypeScript
└── styles/       # Tailwind + thème (variables clair/sombre)
```

## Choix techniques (et pourquoi)

Quelques décisions que j'ai prises, avec leur raison :

- **Context API plutôt que Redux ou Zustand** : l'app est petite, il n'y a qu'un seul arbre de données. Ajouter une lib d'état aurait complexifié le projet sans bénéfice réel.
- **Montants toujours positifs + un champ `type`** : au départ je stockais des montants négatifs pour les dépenses, et je me suis embrouillé avec les signes dans les calculs. Séparer le sens (type) de la valeur (montant positif) a supprimé toute une catégorie de bugs.
- **Statistiques jamais stockées** : mon premier réflexe était de sauvegarder le solde dans localStorage. Je me suis rendu compte que ça se désynchronisait dès que je modifiais une transaction, donc tout est recalculé depuis les transactions.
- **Dates en chaînes ISO `yyyy-mm-dd`** : construire des `Date` en JS m'a joué des tours avec les fuseaux horaires (`new Date('2025-06-01')` n'est pas le 1er juin partout). Comparer des chaînes est plus simple et sans surprise.
- **Tests seulement sur la logique pure** : je voulais comprendre *pourquoi* on teste, pas cocher une case de couverture. Les calculs (soldes, budgets, filtres) sont isolés dans `utils/finance.ts`, donc faciles à tester sans React.
- **HashRouter** : ça permet de déployer le build sur GitHub Pages sans configurer le serveur pour le routing.

## Ce que j'ai appris et ce qui m'a posé problème

- Le **dark mode complet** (graphiques inclus) a pris plus de temps que prévu : il ne suffit pas d'inverser les couleurs, chaque niveau (fond, surface, bordure, texte) doit garder son rôle.
- Le **responsive des tableaux** : afficher un tableau de 6 colonnes sur mobile ne marche pas, j'ai dû repenser la ligne en carte compacte plutôt que de juste réduire.
- Penser à **protéger la suppression d'une catégorie** encore utilisée par des transactions — c'est le genre de cas limite qu'on ne voit qu'en testant vraiment l'app.

Ce que je ferais différemment à la prochaine itération : tester les composants avec React Testing Library, découper le formulaire de transaction qui reste dense, et ajouter des transactions récurrentes (loyer, abonnements) pour éviter la saisie manuelle.

## Données

Au premier lancement, l'application charge des **données de démonstration réalistes** (budget d'étudiant en alternance) pour que le dashboard soit immédiatement lisible. Elles sont ensuite stockées dans le `localStorage` du navigateur et conservées après un refresh. La page Paramètres permet de tout réinitialiser.

Aucune donnée ne quitte le navigateur : pas de compte, pas de serveur, pas de traqueur.

## Captures d'écran

**Tableau de bord** — solde, mois en cours, évolution du solde et répartition des dépenses :

![Tableau de bord (thème clair)](screenshots/dashboard-light.png)

La même page en **thème sombre** :

![Tableau de bord (thème sombre)](screenshots/dashboard-dark.png)

**Transactions** — recherche, filtres et édition :

![Page Transactions](screenshots/transactions.png)

**Analyse** — comparaison mensuelle et tendance du solde :

![Page Analyse](screenshots/analytics.png)

## Améliorations possibles

Pistes que je n'ai pas implémentées dans cette première version :

- backend + authentification (comptes utilisateurs, synchronisation multi-appareils) ;
- base de données (ex. Supabase, SQLite côté serveur) ;
- import / export CSV ;
- transactions récurrentes automatiques (prélèvements mensuels) ;
- comparaison mois par mois avec le mois précédent ;
- synchronisation bancaire (via un agrégateur type Bridge ou Tink).

## Licence

Projet réalisé à des fins pédagogiques et de portfolio.
