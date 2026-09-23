import type { Category, FinanceData, Transaction } from '../types'
import { currentMonthKey, nextMonth, pad2, previousMonth } from '../utils/dates'

/**
 * Données de démonstration : un petit budget d'étudiant en alternance,
 * avec quelques mois d'historique pour que les graphiques soient parlants.
 * Les dates sont relatives au mois courant (l'application reste donc
 * intéressante quel que soit le jour du premier lancement).
 */

export const defaultCategories: Category[] = [
  { id: 'cat-salaire', name: 'Salaire', color: '#0d5c60', icon: 'wallet', type: 'income' },
  { id: 'cat-freelance', name: 'Freelance', color: '#2f7d6d', icon: 'briefcase', type: 'income' },
  { id: 'cat-logement', name: 'Logement', color: '#6b4fa0', icon: 'home', type: 'expense' },
  { id: 'cat-courses', name: 'Courses', color: '#b3543f', icon: 'cart', type: 'expense' },
  { id: 'cat-restaurants', name: 'Restaurants', color: '#c9722e', icon: 'utensils', type: 'expense' },
  { id: 'cat-transport', name: 'Transport', color: '#3b6ea5', icon: 'bus', type: 'expense' },
  { id: 'cat-abonnements', name: 'Abonnements', color: '#8a6d3b', icon: 'repeat', type: 'expense' },
  { id: 'cat-loisirs', name: 'Loisirs', color: '#5a7d2a', icon: 'gamepad', type: 'expense' },
  { id: 'cat-sante', name: 'Santé', color: '#a83a5e', icon: 'heart', type: 'expense' },
  { id: 'cat-informatique', name: 'Informatique', color: '#416b8f', icon: 'laptop', type: 'expense' },
]

/** yyyy-mm-dd dans un mois donné, avec garde-fou sur les jours qui n'existent pas. */
function dayIn(month: string, day: number): string {
  return `${month}-${pad2(Math.min(day, 28))}`
}

const currentMonth = currentMonthKey()
const previous1 = previousMonth(currentMonth)
const previous2 = previousMonth(previous1)
const previous3 = previousMonth(previous2)

function demoTransactions(): Transaction[] {
  const rows: Array<Omit<Transaction, 'id'>> = [
    // --- Salaire d'alternance, versé en début de mois ---
    { type: 'income', amount: 950, description: 'Salaire alternance', categoryId: 'cat-salaire', date: dayIn(currentMonth, 2), paymentMethod: 'Virement' },
    { type: 'income', amount: 950, description: 'Salaire alternance', categoryId: 'cat-salaire', date: dayIn(previous1, 2), paymentMethod: 'Virement' },
    { type: 'income', amount: 950, description: 'Salaire alternance', categoryId: 'cat-salaire', date: dayIn(previous2, 2), paymentMethod: 'Virement' },
    { type: 'income', amount: 930, description: 'Salaire alternance', categoryId: 'cat-salaire', date: dayIn(previous3, 2), paymentMethod: 'Virement' },

    // --- Petits revenus irréguliers ---
    { type: 'income', amount: 120, description: 'Mission freelance (site vitrine)', categoryId: 'cat-freelance', date: dayIn(previous1, 18), paymentMethod: 'Virement' },
    { type: 'income', amount: 60, description: 'Vente carte graphique', categoryId: 'cat-freelance', date: dayIn(currentMonth, 9), paymentMethod: 'Espèces' },

    // --- Logement ---
    { type: 'expense', amount: 480, description: 'Loyer', categoryId: 'cat-logement', date: dayIn(currentMonth, 3), paymentMethod: 'Virement', note: 'Chambre de 18 m², colocation' },
    { type: 'expense', amount: 480, description: 'Loyer', categoryId: 'cat-logement', date: dayIn(previous1, 3), paymentMethod: 'Virement' },
    { type: 'expense', amount: 480, description: 'Loyer', categoryId: 'cat-logement', date: dayIn(previous2, 3), paymentMethod: 'Virement' },
    { type: 'expense', amount: 480, description: 'Loyer', categoryId: 'cat-logement', date: dayIn(previous3, 3), paymentMethod: 'Virement' },
    { type: 'expense', amount: 46, description: 'Électricité', categoryId: 'cat-logement', date: dayIn(currentMonth, 6), paymentMethod: 'Prélèvement' },
    { type: 'expense', amount: 52, description: 'Électricité', categoryId: 'cat-logement', date: dayIn(previous2, 6), paymentMethod: 'Prélèvement' },
    { type: 'expense', amount: 29.99, description: 'Internet (fibre)', categoryId: 'cat-logement', date: dayIn(currentMonth, 5), paymentMethod: 'Prélèvement' },
    { type: 'expense', amount: 29.99, description: 'Internet (fibre)', categoryId: 'cat-logement', date: dayIn(previous1, 5), paymentMethod: 'Prélèvement' },
    { type: 'expense', amount: 29.99, description: 'Internet (fibre)', categoryId: 'cat-logement', date: dayIn(previous2, 5), paymentMethod: 'Prélèvement' },
    { type: 'expense', amount: 29.99, description: 'Internet (fibre)', categoryId: 'cat-logement', date: dayIn(previous3, 5), paymentMethod: 'Prélèvement' },

    // --- Courses ---
    { type: 'expense', amount: 42.35, description: 'Carrefour City', categoryId: 'cat-courses', date: dayIn(currentMonth, 4), paymentMethod: 'Carte' },
    { type: 'expense', amount: 28.6, description: 'Lidl', categoryId: 'cat-courses', date: dayIn(currentMonth, 8), paymentMethod: 'Carte' },
    { type: 'expense', amount: 51.2, description: 'Carrefour Market', categoryId: 'cat-courses', date: dayIn(currentMonth, 14), paymentMethod: 'Carte' },
    { type: 'expense', amount: 36.75, description: 'Marché du dimanche', categoryId: 'cat-courses', date: dayIn(previous1, 8), paymentMethod: 'Espèces' },
    { type: 'expense', amount: 47.9, description: 'Lidl', categoryId: 'cat-courses', date: dayIn(previous1, 15), paymentMethod: 'Carte' },
    { type: 'expense', amount: 39.4, description: 'Carrefour Market', categoryId: 'cat-courses', date: dayIn(previous1, 22), paymentMethod: 'Carte' },
    { type: 'expense', amount: 55.1, description: 'Courses de la semaine', categoryId: 'cat-courses', date: dayIn(previous2, 11), paymentMethod: 'Carte' },
    { type: 'expense', amount: 33.25, description: 'Lidl', categoryId: 'cat-courses', date: dayIn(previous2, 19), paymentMethod: 'Carte' },
    { type: 'expense', amount: 44.6, description: 'Carrefour City', categoryId: 'cat-courses', date: dayIn(previous3, 13), paymentMethod: 'Carte' },

    // --- Restaurants ---
    { type: 'expense', amount: 18.5, description: 'Le Petit Bistrot (déjeuner équipe)', categoryId: 'cat-restaurants', date: dayIn(currentMonth, 7), paymentMethod: 'Carte' },
    { type: 'expense', amount: 24.8, description: 'Pizzeria da Marco', categoryId: 'cat-restaurants', date: dayIn(currentMonth, 16), paymentMethod: 'Carte' },
    { type: 'expense', amount: 12.4, description: 'Kebab du coin', categoryId: 'cat-restaurants', date: dayIn(previous1, 9), paymentMethod: 'Espèces' },
    { type: 'expense', amount: 31.7, description: 'Resto avec Lucas et Sarah', categoryId: 'cat-restaurants', date: dayIn(previous1, 21), paymentMethod: 'Carte' },
    { type: 'expense', amount: 15.9, description: 'Café et baguette sandwich', categoryId: 'cat-restaurants', date: dayIn(previous2, 17), paymentMethod: 'Espèces' },
    { type: 'expense', amount: 27.3, description: 'Anniversaire de Julie', categoryId: 'cat-restaurants', date: dayIn(previous3, 24), paymentMethod: 'Carte' },

    // --- Transport ---
    { type: 'expense', amount: 38, description: 'Abonnement bus mensuel', categoryId: 'cat-transport', date: dayIn(currentMonth, 1), paymentMethod: 'Carte' },
    { type: 'expense', amount: 38, description: 'Abonnement bus mensuel', categoryId: 'cat-transport', date: dayIn(previous1, 1), paymentMethod: 'Carte' },
    { type: 'expense', amount: 38, description: 'Abonnement bus mensuel', categoryId: 'cat-transport', date: dayIn(previous2, 1), paymentMethod: 'Carte' },
    { type: 'expense', amount: 14.6, description: 'Uber (retour de soirée)', categoryId: 'cat-transport', date: dayIn(previous1, 27), paymentMethod: 'Carte' },
    { type: 'expense', amount: 11.2, description: 'Uber (aéroport)', categoryId: 'cat-transport', date: dayIn(previous2, 22), paymentMethod: 'Carte' },
    { type: 'expense', amount: 56, description: 'Billet TER week-end famille', categoryId: 'cat-transport', date: dayIn(previous3, 12), paymentMethod: 'Carte' },

    // --- Abonnements ---
    { type: 'expense', amount: 13.49, description: 'Netflix', categoryId: 'cat-abonnements', date: dayIn(currentMonth, 5), paymentMethod: 'Prélèvement' },
    { type: 'expense', amount: 10.99, description: 'Spotify Duo', categoryId: 'cat-abonnements', date: dayIn(currentMonth, 6), paymentMethod: 'Prélèvement' },
    { type: 'expense', amount: 13.49, description: 'Netflix', categoryId: 'cat-abonnements', date: dayIn(previous1, 5), paymentMethod: 'Prélèvement' },
    { type: 'expense', amount: 10.99, description: 'Spotify Duo', categoryId: 'cat-abonnements', date: dayIn(previous1, 6), paymentMethod: 'Prélèvement' },
    { type: 'expense', amount: 13.49, description: 'Netflix', categoryId: 'cat-abonnements', date: dayIn(previous2, 5), paymentMethod: 'Prélèvement' },
    { type: 'expense', amount: 10.99, description: 'Spotify Duo', categoryId: 'cat-abonnements', date: dayIn(previous2, 6), paymentMethod: 'Prélèvement' },
    { type: 'expense', amount: 13.49, description: 'Netflix', categoryId: 'cat-abonnements', date: dayIn(previous3, 5), paymentMethod: 'Prélèvement' },
    { type: 'expense', amount: 10.99, description: 'Spotify Duo', categoryId: 'cat-abonnements', date: dayIn(previous3, 6), paymentMethod: 'Prélèvement' },

    // --- Loisirs ---
    { type: 'expense', amount: 29.9, description: 'Cinéma UGC (2 places)', categoryId: 'cat-loisirs', date: dayIn(currentMonth, 11), paymentMethod: 'Carte' },
    { type: 'expense', amount: 19.99, description: 'Jeu vidéo en promo (Steam)', categoryId: 'cat-loisirs', date: dayIn(previous1, 14), paymentMethod: 'Carte' },
    { type: 'expense', amount: 45, description: 'Concert au Nouveau Casino', categoryId: 'cat-loisirs', date: dayIn(previous2, 20), paymentMethod: 'Carte' },
    { type: 'expense', amount: 22.5, description: 'Escalade (2 séances)', categoryId: 'cat-loisirs', date: dayIn(previous3, 16), paymentMethod: 'Espèces' },

    // --- Santé ---
    { type: 'expense', amount: 24, description: 'Pharmacie', categoryId: 'cat-sante', date: dayIn(currentMonth, 12), paymentMethod: 'Carte' },
    { type: 'expense', amount: 55, description: 'Consultation médecin (hors remboursement)', categoryId: 'cat-sante', date: dayIn(previous2, 8), paymentMethod: 'Carte' },

    // --- Informatique ---
    { type: 'expense', amount: 89.99, description: 'Clavier mécanique Keychron', categoryId: 'cat-informatique', date: dayIn(previous1, 11), paymentMethod: 'Carte', note: 'Remplacé mon vieux clavier' },
    { type: 'expense', amount: 129, description: 'Écran 24 pouces secondaire', categoryId: 'cat-informatique', date: dayIn(currentMonth, 15), paymentMethod: 'Carte' },
  ]

  return rows.map((row, index) => ({ ...row, id: `demo-tx-${index + 1}` }))
}

/** Données de démonstration complètes, chargées au tout premier lancement. */
export function buildDemoData(): FinanceData {
  const month = currentMonth
  return {
    transactions: demoTransactions(),
    categories: defaultCategories,
    budgets: [
      { id: 'demo-budget-1', categoryId: 'cat-courses', amount: 220, month },
      { id: 'demo-budget-2', categoryId: 'cat-restaurants', amount: 60, month },
      { id: 'demo-budget-3', categoryId: 'cat-transport', amount: 50, month },
      { id: 'demo-budget-4', categoryId: 'cat-abonnements', amount: 40, month },
    ],
    goals: [
      { id: 'demo-goal-1', name: 'MacBook pour la fin d’études', targetAmount: 1200, currentAmount: 480, targetDate: `${nextMonth(month, 6)}-15`, color: '#0d5c60' },
      { id: 'demo-goal-2', name: 'Voyage au Portugal', targetAmount: 800, currentAmount: 300, color: '#c9722e' },
      { id: 'demo-goal-3', name: 'Fonds d’urgence', targetAmount: 1500, currentAmount: 950, color: '#2f7d6d' },
    ],
    settings: { theme: 'light', currency: 'EUR' },
  }
}
