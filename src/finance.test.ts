import { describe, expect, it } from 'vitest'
import {
  balanceSeries,
  budgetProgress,
  budgetStatus,
  expensesByCategory,
  goalProgress,
  monthLabel,
  monthSummary,
  shiftMonth,
  sumByType,
  totalBalance,
  transactionsInMonth,
} from './finance'
import type { Transaction } from './types'

const transactions: Transaction[] = [
  { id: '1', label: 'Salaire', amount: 2000, type: 'income', category: 'Salaire', date: '2026-01-02' },
  { id: '2', label: 'Loyer', amount: 600, type: 'expense', category: 'Logement', date: '2026-01-05' },
  { id: '3', label: 'Courses', amount: 120.5, type: 'expense', category: 'Alimentation', date: '2026-02-03' },
  { id: '4', label: 'Boulangerie', amount: 20, type: 'expense', category: 'Alimentation', date: '2026-02-10' },
  { id: '5', label: 'Essence', amount: 45, type: 'expense', category: 'Transport', date: '2026-02-12' },
  { id: '6', label: 'Freelance', amount: 300, type: 'income', category: 'Freelance', date: '2026-03-20' },
  { id: '7', label: 'Restaurant', amount: 30.5, type: 'expense', category: 'Loisirs', date: '2026-03-21' },
]

describe('totaux', () => {
  it('additionne les montants par type', () => {
    expect(sumByType(transactions, 'income')).toBe(2300)
    expect(sumByType(transactions, 'expense')).toBe(816)
  })

  it('calcule le solde total', () => {
    expect(totalBalance(transactions)).toBe(1484)
  })
})

describe('mois', () => {
  it('filtre les transactions d’un mois', () => {
    expect(transactionsInMonth(transactions, '2026-02')).toHaveLength(3)
  })

  it('résume un mois', () => {
    expect(monthSummary(transactions, '2026-02')).toEqual({ income: 0, expense: 185.5, balance: -185.5 })
  })

  it('décale les mois, y compris au changement d’année', () => {
    expect(shiftMonth('2026-01', -1)).toBe('2025-12')
    expect(shiftMonth('2026-12', 1)).toBe('2027-01')
    expect(shiftMonth('2026-03', -14)).toBe('2025-01')
  })

  it('écrit le nom du mois en français', () => {
    expect(monthLabel('2026-01')).toBe('Janvier 2026')
  })
})

describe('dépenses par catégorie', () => {
  it('trie de la plus grosse à la plus petite et ignore les revenus', () => {
    expect(expensesByCategory(transactions, '2026-02')).toEqual([
      { category: 'Alimentation', amount: 140.5 },
      { category: 'Transport', amount: 45 },
    ])
  })

  it('renvoie une liste vide sans dépense', () => {
    expect(expensesByCategory(transactions, '2025-06')).toEqual([])
  })
})

describe('budgets', () => {
  it('donne le bon état selon le plafond', () => {
    expect(budgetStatus(79, 100)).toBe('ok')
    expect(budgetStatus(80, 100)).toBe('warning')
    expect(budgetStatus(100, 100)).toBe('warning')
    expect(budgetStatus(100.01, 100)).toBe('over')
  })

  it('calcule la progression d’un budget', () => {
    const progress = budgetProgress({ category: 'Alimentation', limit: 150 }, transactions, '2026-02')
    expect(progress).toEqual({ spent: 140.5, remaining: 9.5, ratio: 140.5 / 150, status: 'warning' })
  })

  it('signale un dépassement', () => {
    const progress = budgetProgress({ category: 'Transport', limit: 40 }, transactions, '2026-02')
    expect(progress.status).toBe('over')
    expect(progress.remaining).toBe(-5)
  })
})

describe('série sur 12 mois', () => {
  it('produit 12 points qui finissent par le mois demandé', () => {
    const series = balanceSeries(transactions, '2026-03')
    expect(series).toHaveLength(12)
    expect(series[0].month).toBe('2025-04')
    expect(series[11].month).toBe('2026-03')
  })

  it('cumule les revenus et dépenses de toute l’histoire', () => {
    const series = balanceSeries(transactions, '2026-03')
    const january = series.find((point) => point.month === '2026-01')
    expect(january?.balance).toBe(1400)
    const march = series.find((point) => point.month === '2026-03')
    expect(march?.balance).toBe(1484)
    expect(series[11].balance).toBe(totalBalance(transactions))
  })

  it('ignore les opérations postérieures au mois demandé', () => {
    const series = balanceSeries(transactions, '2026-01')
    expect(series[11].balance).toBe(1400)
  })
})

describe('objectifs', () => {
  it('plafonne la progression à 100 %', () => {
    expect(goalProgress({ id: 'g', name: 'Apport', target: 1000, saved: 1250 })).toEqual({
      ratio: 1,
      remaining: 0,
      reached: true,
    })
  })

  it('calcule le reste à épargner', () => {
    const progress = goalProgress({ id: 'g', name: 'Voyage', target: 1000, saved: 400 })
    expect(progress.ratio).toBe(0.4)
    expect(progress.remaining).toBe(600)
    expect(progress.reached).toBe(false)
  })
})
