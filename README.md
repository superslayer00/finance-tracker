# Finance Tracker

Un carnet de comptes personnel simple : opérations du mois, budgets par catégorie, objectifs d'épargne et solde sur 12 mois.

Démo en ligne : https://finance-martial.web.app/

![Aperçu de Finance Tracker](apercu.png)

## Ce que fait l'application

- **Opérations** : ajout d'une ligne (dépense ou revenu, libellé, montant, catégorie, date) et suppression, avec navigation de mois en mois. En tête : solde total, revenus et dépenses du mois.
- **Budgets du mois** : un plafond par catégorie de dépense, avec la part utilisée. Trois états : à l'aise, attention à partir de 80 % du plafond, dépassé.
- **Objectifs d'épargne** : montant cible, montant mis de côté, versements et retraits, progression.
- **Solde sur 12 mois** : solde cumulé à la fin de chaque mois, et dépenses du mois par catégorie.

Tout est recalculé à partir des transactions : aucun total n'est stocké en double. Les données restent dans le navigateur (localStorage) et un jeu d'exemple est chargé au premier lancement. Aucun compte, aucun serveur.

## Stack

- React 19, TypeScript, Vite
- CSS écrit à la main (polices système, aucun framework CSS)
- Graphiques en HTML et CSS, sans bibliothèque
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
  App.tsx                  # état, navigation par mois, mise en page
  main.tsx
  index.css                # styles et adaptation mobile
  types.ts                 # Transaction, Budget, Goal
  finance.ts               # dates, formats et calculs purs
  finance.test.ts          # tests des calculs
  storage.ts               # localStorage et données d'exemple
  components/
    Transactions.tsx       # formulaire d'ajout et tableau des opérations
    Budgets.tsx            # plafonds et progression
    Goals.tsx              # objectifs d'épargne
    Overview.tsx           # solde sur 12 mois et dépenses par catégorie
```

## Règles de calcul testées

- `totalBalance` : revenus moins dépenses sur toutes les transactions.
- `monthSummary` : revenus, dépenses et solde d'un mois.
- `expensesByCategory` : dépenses du mois par catégorie, triées par montant.
- `budgetProgress` et `budgetStatus` : part du plafond consommée et état (ok, attention, dépassé).
- `balanceSeries` : solde cumulé à la fin de chacun des 12 derniers mois.
- `goalProgress` : progression et reste à épargner.
