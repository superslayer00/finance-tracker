# Finance Tracker

Un carnet de comptes personnel, simple et lisible : transactions, budgets mensuels, objectifs d'épargne et évolution du solde sur un an.

Démo en ligne : https://finance-martial.web.app/

![Aperçu de Finance Tracker](apercu.png)

## Ce que fait l'application

- **Relevé du mois** : ajout d'une ligne (dépense ou revenu, libellé, montant, catégorie, date) et suppression, avec navigation de mois en mois. En tête : solde total, revenus et dépenses du mois.
- **Budgets du mois** : un plafond par catégorie de dépense, avec la part consommée. Trois états : à l'aise, attention à partir de 80 % du plafond, dépassé.
- **Objectifs d'épargne** : montant cible, montant déjà mis de côté, versements et retraits, progression.
- **Sur un an** : courbe du solde cumulé sur 12 mois et répartition des dépenses du mois par catégorie.

Tout est recalculé à partir des transactions : aucun total n'est stocké en double. Les données restent dans le navigateur (localStorage) et un jeu d'exemple est chargé au premier lancement. Aucun compte, aucun serveur.

## Stack

- React 19, TypeScript, Vite
- Tailwind CSS 4
- Recharts pour les graphiques
- Vitest pour les tests des règles de calcul

## Lancer le projet

```bash
npm install
npm run dev       # serveur local
npm test          # tests Vitest
npm run build     # vérification TypeScript + build dans dist/
npm run preview   # aperçu du build
```

## Structure

```
index.html
public/favicon.svg
src/
  App.tsx                  # état, en-tête, mise en page, navigation par mois
  main.tsx
  index.css                # Tailwind, couleurs et polices
  types.ts                 # Transaction, Budget, Goal
  finance.ts               # dates, formats et calculs purs
  finance.test.ts          # tests des calculs
  storage.ts               # localStorage et données d'exemple
  components/
    TransactionForm.tsx    # formulaire d'ajout d'une ligne
    TransactionList.tsx    # relevé du mois
    Budgets.tsx            # plafonds et progression
    Goals.tsx              # objectifs d'épargne
    Charts.tsx             # courbe et répartition (Recharts)
```

## Règles de calcul testées

- `totalBalance` : revenus moins dépenses sur toutes les transactions.
- `monthSummary` : revenus, dépenses et solde d'un mois.
- `expensesByCategory` : dépenses du mois par catégorie, triées par montant.
- `budgetProgress` et `budgetStatus` : part du plafond consommée et état (ok, attention, dépassé).
- `balanceSeries` : solde cumulé à la fin de chacun des 12 derniers mois.
- `goalProgress` : progression et reste à épargner.
