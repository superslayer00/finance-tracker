import { currentMonth, shiftMonth } from './finance'
import type { FinanceData, Transaction } from './types'

const STORAGE_KEY = 'finance-tracker'

export function newId(): string {
  return Date.now().toString(36) + Math.random().toString(36).slice(2, 7)
}

/** Lit les données du navigateur, ou charge les exemples au premier lancement. */
export function loadData(): FinanceData {
  try {
    const raw = localStorage.getItem(STORAGE_KEY)
    if (raw) {
      const data = JSON.parse(raw) as FinanceData
      if (Array.isArray(data.transactions) && Array.isArray(data.budgets) && Array.isArray(data.goals)) {
        return data
      }
    }
  } catch {
    // Données illisibles : on repart sur les exemples.
  }
  return sampleData()
}

export function saveData(data: FinanceData): void {
  localStorage.setItem(STORAGE_KEY, JSON.stringify(data))
}

/** Jeu de démonstration : douze mois de transactions, cinq plafonds, trois objectifs. */
export function sampleData(): FinanceData {
  const month = currentMonth()
  const transactions: Transaction[] = []
  const model: Array<[string, number, Transaction['type'], string, number]> = [
    ['Salaire', 2120, 'income', 'Salaire', 2],
    ['Loyer', 590, 'expense', 'Logement', 5],
    ['Courses', 88, 'expense', 'Alimentation', 6],
    ['Essence', 47, 'expense', 'Transport', 9],
    ['Abonnements', 32.99, 'expense', 'Abonnements', 12],
    ['Restaurant', 31.5, 'expense', 'Loisirs', 14],
    ['Pharmacie', 18.4, 'expense', 'Santé', 17],
    ['Boulangerie', 14.2, 'expense', 'Alimentation', 21],
  ]

  for (let index = 0; index < 12; index += 1) {
    const m = shiftMonth(month, -index)
    for (const [label, amount, type, category, day] of model) {
      transactions.push({
        id: newId(),
        label,
        amount,
        type,
        category,
        date: `${m}-${String(day).padStart(2, '0')}`,
      })
    }
    // Une mission freelance tous les deux mois, et deux dépenses ponctuelles.
    if (index % 2 === 0) {
      transactions.push({ id: newId(), label: 'Mission freelance', amount: 320, type: 'income', category: 'Freelance', date: `${m}-18` })
    }
    if (index % 4 === 1) {
      transactions.push({ id: newId(), label: 'Réparation vélo', amount: 65, type: 'expense', category: 'Transport', date: `${m}-15` })
    }
    if (index % 4 === 3) {
      transactions.push({ id: newId(), label: 'Concert', amount: 45, type: 'expense', category: 'Loisirs', date: `${m}-24` })
    }
  }

  return {
    transactions,
    budgets: [
      { category: 'Alimentation', limit: 130 },
      { category: 'Logement', limit: 600 },
      { category: 'Transport', limit: 100 },
      { category: 'Loisirs', limit: 60 },
      { category: 'Abonnements', limit: 30 },
    ],
    goals: [
      { id: newId(), name: "Fonds d'urgence", target: 3000, saved: 850 },
      { id: newId(), name: 'Voyage à Abidjan', target: 1200, saved: 420 },
      { id: newId(), name: 'Nouvel ordinateur', target: 900, saved: 900 },
    ],
  }
}
