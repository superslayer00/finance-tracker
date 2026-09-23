import { describe, expect, it } from 'vitest'

import type { Transaction } from '../types'
import {
  balanceOf,
  budgetProgress,
  budgetStatus,
  expenseOf,
  filterTransactions,
  goalProgress,
  incomeOf,
  monthlySeries,
  sortTransactions,
  totalBalance,
} from './finance'

function tx(partial: Partial<Transaction> & { id: string }): Transaction {
  return {
    type: 'expense',
    amount: 10,
    description: 'Test',
    categoryId: 'cat-1',
    date: '2025-06-15',
    ...partial,
  }
}

describe('calculs de base', () => {
  const transactions = [
    tx({ id: '1', type: 'income', amount: 1200, date: '2025-06-01' }),
    tx({ id: '2', type: 'expense', amount: 300, date: '2025-06-02' }),
    tx({ id: '3', type: 'expense', amount: 100.5, date: '2025-05-20' }),
  ]

  it('calcule les revenus', () => {
    expect(incomeOf(transactions)).toBe(1200)
  })

  it('calcule les dépenses', () => {
    expect(expenseOf(transactions)).toBe(400.5)
  })

  it('calcule le solde = revenus - dépenses', () => {
    expect(balanceOf(transactions)).toBe(799.5)
    expect(totalBalance(transactions)).toBe(799.5)
  })

  it('le montant d’une transaction reste positif, le type décide du sens', () => {
    expect(balanceOf([tx({ id: 'x', type: 'expense', amount: 50 })])).toBe(-50)
  })
})

describe('budgets', () => {
  it('renvoie les états ok / warning / over', () => {
    expect(budgetStatus(100, 400)).toBe('ok') // 25 %
    expect(budgetStatus(320, 400)).toBe('warning') // 80 %
    expect(budgetStatus(450, 400)).toBe('over') // > 100 %
    expect(budgetStatus(0, 0)).toBe('ok')
  })

  it('calcule la progression d’un budget à partir des vraies dépenses', () => {
    const budget = { id: 'b1', categoryId: 'courses', amount: 400, month: '2025-06' }
    const transactions = [
      tx({ id: '1', categoryId: 'courses', amount: 150, date: '2025-06-05' }),
      tx({ id: '2', categoryId: 'courses', amount: 126, date: '2025-06-10' }),
      // hors budget : autre catégorie, autre mois, ou revenu
      tx({ id: '3', categoryId: 'loisir', amount: 90, date: '2025-06-12' }),
      tx({ id: '4', categoryId: 'courses', amount: 500, date: '2025-05-30' }),
      tx({ id: '5', type: 'income', categoryId: 'courses', amount: 20, date: '2025-06-12' }),
    ]
    const progress = budgetProgress(budget, transactions)
    expect(progress.spent).toBe(276)
    expect(progress.remaining).toBe(124)
    expect(progress.status).toBe('ok')
  })
})

describe('objectifs', () => {
  it('calcule la progression et détecte un objectif atteint', () => {
    const goal = { id: 'g1', name: 'MacBook', targetAmount: 1200, currentAmount: 600, color: '#0d5c60' }
    const progress = goalProgress(goal, new Date(2025, 5, 15))
    expect(progress.ratio).toBeCloseTo(0.5)
    expect(progress.remaining).toBe(600)
    expect(progress.status).toBe('in-progress')
  })

  it('propose une épargne mensuelle quand il y a une date cible', () => {
    const goal = {
      id: 'g2',
      name: 'Voyage',
      targetAmount: 1200,
      currentAmount: 300,
      targetDate: '2025-12-01',
      color: '#b3543f',
    }
    const progress = goalProgress(goal, new Date(2025, 5, 15))
    expect(progress.monthsLeft).toBe(6)
    expect(progress.perMonthNeeded).toBe(150)
  })
})

describe('série mensuelle', () => {
  it('cumule le solde mois par mois en tenant compte de l’historique', () => {
    const transactions = [
      tx({ id: '1', type: 'income', amount: 1000, date: '2025-04-10' }),
      tx({ id: '2', type: 'expense', amount: 400, date: '2025-05-02' }),
      tx({ id: '3', type: 'income', amount: 300, date: '2025-06-08' }),
    ]
    const series = monthlySeries(transactions, '2025-06', 3)
    expect(series.map((p) => p.month)).toEqual(['2025-04', '2025-05', '2025-06'])
    expect(series[0].balance).toBe(1000)
    expect(series[1].balance).toBe(600)
    expect(series[2].balance).toBe(900)
    expect(series[2].income).toBe(300)
    expect(series[2].expense).toBe(0)
  })
})

describe('recherche et filtres', () => {
  const transactions = [
    tx({ id: '1', description: 'Courses Carrefour', date: '2025-06-02', amount: 45.2 }),
    tx({ id: '2', description: 'Abonnement Netflix', date: '2025-06-05', amount: 13.49 }),
    tx({ id: '3', description: 'Salaire', type: 'income', date: '2025-05-28', amount: 1100 }),
  ]

  it('recherche dans la description, la note et le moyen de paiement', () => {
    expect(filterTransactions(transactions, { search: 'carrefour', type: 'all', categoryId: 'all', month: 'all' })).toEqual([
      transactions[0],
    ])
  })

  it('combine filtres type + mois', () => {
    const result = filterTransactions(transactions, { search: '', type: 'income', categoryId: 'all', month: '2025-05' })
    expect(result).toEqual([transactions[2]])
  })

  it('filtre par catégorie', () => {
    const result = filterTransactions(transactions, { search: '', type: 'all', categoryId: 'cat-1', month: 'all' })
    expect(result).toHaveLength(3)
  })

  it('trie par date ou par montant', () => {
    expect(sortTransactions(transactions, 'date', 'desc').map((t) => t.id)).toEqual(['2', '1', '3'])
    expect(sortTransactions(transactions, 'amount', 'asc').map((t) => t.id)).toEqual(['2', '1', '3'])
  })
})
