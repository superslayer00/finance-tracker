/**
 * Logique métier de Finance Tracker.
 *
 * Principe central : toutes les statistiques (solde, revenus du mois,
 * dépenses par catégorie, progression des budgets…) sont RECALCULÉES à partir
 * des transactions. Rien n'est stocké en double, ce qui garantit la cohérence.
 */

import type {
  Budget,
  Category,
  Goal,
  MonthKey,
  Transaction,
  TransactionType,
} from '../types'
import { lastMonths, firstDayOfMonth, monthKeyOf } from './dates'

/* ---------------------------------- Soldes --------------------------------- */

export function sumByType(transactions: Transaction[], type: TransactionType): number {
  return round2(transactions.filter((t) => t.type === type).reduce((sum, t) => sum + t.amount, 0))
}

export function incomeOf(transactions: Transaction[]): number {
  return sumByType(transactions, 'income')
}

export function expenseOf(transactions: Transaction[]): number {
  return sumByType(transactions, 'expense')
}

/** Solde = revenus - dépenses (sur les transactions fournies). */
export function balanceOf(transactions: Transaction[]): number {
  return round2(incomeOf(transactions) - expenseOf(transactions))
}

/** Solde total (toutes périodes). */
export function totalBalance(transactions: Transaction[]): number {
  return balanceOf(transactions)
}

export function round2(n: number): number {
  return Math.round(n * 100) / 100
}

/* ------------------------------ Périodes / mois ----------------------------- */

export function transactionsInMonth(transactions: Transaction[], month: MonthKey): Transaction[] {
  return transactions.filter((t) => monthKeyOf(t.date) === month)
}

/** Transactions dont la date est comprise dans [from, to] (bornes incluses). */
export function transactionsBetween(
  transactions: Transaction[],
  from: string,
  to: string,
): Transaction[] {
  return transactions.filter((t) => t.date >= from && t.date <= to)
}

/* --------------------------------- Budgets --------------------------------- */

/** Montant dépensé dans le mois pour la catégorie du budget. */
export function spentForBudget(transactions: Transaction[], budget: Budget): number {
  return expenseOf(
    transactions.filter((t) => t.type === 'expense' && t.categoryId === budget.categoryId && monthKeyOf(t.date) === budget.month),
  )
}

export type BudgetStatus = 'ok' | 'warning' | 'over'

/**
 * État d'un budget :
 * - over    : limite dépassée (ratio > 1)
 * - warning : on approche de la limite (80 % <= ratio <= 100 %)
 * - ok      : en dessous de 80 %
 */
export function budgetStatus(spent: number, amount: number): BudgetStatus {
  if (amount <= 0) return spent > 0 ? 'over' : 'ok'
  const ratio = spent / amount
  if (ratio > 1) return 'over'
  if (ratio >= 0.8) return 'warning'
  return 'ok'
}

export interface BudgetProgress {
  budget: Budget
  spent: number
  remaining: number
  /** Ratio dépensé / budget, peut dépasser 1 si dépassé. */
  ratio: number
  status: BudgetStatus
}

export function budgetProgress(budget: Budget, transactions: Transaction[]): BudgetProgress {
  const spent = spentForBudget(transactions, budget)
  const ratio = budget.amount > 0 ? spent / budget.amount : spent > 0 ? Infinity : 0
  return {
    budget,
    spent,
    remaining: round2(budget.amount - spent),
    ratio,
    status: budgetStatus(spent, budget.amount),
  }
}

export function budgetProgressForMonth(
  budgets: Budget[],
  transactions: Transaction[],
  month: MonthKey,
): BudgetProgress[] {
  return budgets
    .filter((b) => b.month === month)
    .map((b) => budgetProgress(b, transactions))
    .sort((a, b) => b.ratio - a.ratio)
}

/* -------------------------------- Objectifs -------------------------------- */

export type GoalStatus = 'in-progress' | 'reached'

export interface GoalProgress {
  goal: Goal
  ratio: number
  remaining: number
  status: GoalStatus
  /** Mois restants avant la date cible (null si pas de date). */
  monthsLeft: number | null
  /** Épargne mensuelle idéale pour atteindre l'objectif à temps (null si atteint ou sans date). */
  perMonthNeeded: number | null
}

export function goalProgress(goal: Goal, today: Date = new Date()): GoalProgress {
  const ratio = goal.targetAmount > 0 ? Math.min(goal.currentAmount / goal.targetAmount, 1) : 1
  const status: GoalStatus = goal.currentAmount >= goal.targetAmount ? 'reached' : 'in-progress'

  let monthsLeft: number | null = null
  let perMonthNeeded: number | null = null
  if (goal.targetDate && status === 'in-progress') {
    const [y, m, d] = goal.targetDate.split('-').map(Number)
    const target = new Date(y, m - 1, d)
    monthsLeft = Math.max(
      0,
      (target.getFullYear() - today.getFullYear()) * 12 + (target.getMonth() - today.getMonth()),
    )
    perMonthNeeded = monthsLeft > 0 ? round2((goal.targetAmount - goal.currentAmount) / monthsLeft) : null
  }

  return { goal, ratio, remaining: round2(Math.max(goal.targetAmount - goal.currentAmount, 0)), status, monthsLeft, perMonthNeeded }
}

/* ------------------------------- Catégories -------------------------------- */

/** Dépenses par catégorie sur les transactions fournies, triées par montant décroissant. */
export function expensesByCategory(
  transactions: Transaction[],
  categories: Category[],
): Array<{ category: Category; total: number }> {
  const totals = new Map<string, number>()
  for (const t of transactions) {
    if (t.type !== 'expense') continue
    totals.set(t.categoryId, (totals.get(t.categoryId) ?? 0) + t.amount)
  }
  const byId = new Map(categories.map((c) => [c.id, c]))
  return [...totals.entries()]
    .map(([categoryId, total]) => ({ category: byId.get(categoryId)!, total: round2(total) }))
    .filter((row) => row.category !== undefined)
    .sort((a, b) => b.total - a.total)
}

/* ------------------------------- Séries / stats ----------------------------- */

export interface MonthlyPoint {
  month: MonthKey
  income: number
  expense: number
  /** Solde cumulé à la fin du mois (démarre avant le 1er mois demandé). */
  balance: number
}

/**
 * Série mensuelle (revenus, dépenses, solde cumulé) sur les N derniers mois.
 * Le solde cumulé tient compte de tout l'historique antérieur au 1er mois.
 */
export function monthlySeries(
  transactions: Transaction[],
  endMonth: MonthKey,
  count: number,
): MonthlyPoint[] {
  const months = lastMonths(endMonth, count)
  const startBalance = balanceOf(
    transactions.filter((t) => t.date < firstDayOfMonth(months[0])),
  )

  const points: MonthlyPoint[] = []
  let balance = startBalance
  for (const month of months) {
    const inMonth = transactionsInMonth(transactions, month)
    const income = incomeOf(inMonth)
    const expense = expenseOf(inMonth)
    balance = round2(balance + income - expense)
    points.push({ month, income, expense, balance })
  }
  return points
}

/* --------------------------- Séries pour Analytics -------------------------- */

/** Revenus vs dépenses sur N mois (pour le graphique en barres). */
export function incomeExpenseSeries(transactions: Transaction[], endMonth: MonthKey, count: number) {
  return monthlySeries(transactions, endMonth, count).map((p) => ({
    month: p.month,
    Revenus: p.income,
    Dépenses: p.expense,
  }))
}

/** Évolution du solde cumulé sur N mois (pour le graphique en ligne). */
export function balanceSeries(transactions: Transaction[], endMonth: MonthKey, count: number) {
  return monthlySeries(transactions, endMonth, count).map((p) => ({
    month: p.month,
    Solde: p.balance,
  }))
}

/* --------------------------------- Filtres --------------------------------- */

export interface TransactionFilters {
  search: string
  type: TransactionType | 'all'
  categoryId: string | 'all'
  /** Mois précis "yyyy-mm", ou "all". */
  month: MonthKey | 'all'
}

export const defaultFilters: TransactionFilters = {
  search: '',
  type: 'all',
  categoryId: 'all',
  month: 'all',
}

export function filterTransactions(
  transactions: Transaction[],
  filters: TransactionFilters,
): Transaction[] {
  const search = filters.search.trim().toLowerCase()
  return transactions.filter((t) => {
    if (filters.type !== 'all' && t.type !== filters.type) return false
    if (filters.categoryId !== 'all' && t.categoryId !== filters.categoryId) return false
    if (filters.month !== 'all' && monthKeyOf(t.date) !== filters.month) return false
    if (search) {
      const haystack = `${t.description} ${t.note ?? ''} ${t.paymentMethod ?? ''}`.toLowerCase()
      if (!haystack.includes(search)) return false
    }
    return true
  })
}

export type SortField = 'date' | 'amount'
export type SortDirection = 'asc' | 'desc'

export function sortTransactions(
  transactions: Transaction[],
  field: SortField = 'date',
  direction: SortDirection = 'desc',
): Transaction[] {
  const sorted = [...transactions].sort((a, b) => {
    if (field === 'amount') return a.amount - b.amount
    return a.date.localeCompare(b.date)
  })
  return direction === 'desc' ? sorted.reverse() : sorted
}
