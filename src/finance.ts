import type {
  Budget,
  BudgetProgress,
  BudgetStatus,
  CategoryExpense,
  Goal,
  GoalProgress,
  MonthPoint,
  MonthSummary,
  Transaction,
  TransactionType,
} from './types'

/** Catégories proposées dans le formulaire, selon le type de ligne. */
export const CATEGORIES: Record<TransactionType, string[]> = {
  expense: ['Alimentation', 'Logement', 'Transport', 'Loisirs', 'Santé', 'Abonnements', 'Autre'],
  income: ['Salaire', 'Freelance', 'Aide', 'Autre'],
}

/** Couleurs des parts du graphique (une par catégorie de dépense). */
export const CATEGORY_COLORS: Record<string, string> = {
  Alimentation: '#1e5b45',
  Logement: '#3f5f7a',
  Transport: '#a63b26',
  Loisirs: '#8a5e12',
  Santé: '#5c6b4f',
  Abonnements: '#7a4e3a',
  Autre: '#6b6357',
}

/* ---------- Dates et formats ---------- */

export function round2(value: number): number {
  return Math.round(value * 100) / 100
}

function pad2(value: number): string {
  return String(value).padStart(2, '0')
}

/** "2026-02-14" -> "2026-02" */
export function monthKey(date: string): string {
  return date.slice(0, 7)
}

export function todayISO(): string {
  const now = new Date()
  return `${now.getFullYear()}-${pad2(now.getMonth() + 1)}-${pad2(now.getDate())}`
}

/** Mois en cours, au format "aaaa-mm". */
export function currentMonth(): string {
  const now = new Date()
  return `${now.getFullYear()}-${pad2(now.getMonth() + 1)}`
}

/** Décale un mois "aaaa-mm" de delta mois (négatif = vers le passé). */
export function shiftMonth(month: string, delta: number): string {
  const [year, monthNumber] = month.split('-').map(Number)
  const date = new Date(year, monthNumber - 1 + delta, 1)
  return `${date.getFullYear()}-${pad2(date.getMonth() + 1)}`
}

/** "2026-12" -> "Décembre 2026" */
export function monthLabel(month: string): string {
  const [year, monthNumber] = month.split('-').map(Number)
  const label = new Date(year, monthNumber - 1, 1).toLocaleDateString('fr-FR', { month: 'long', year: 'numeric' })
  return label.charAt(0).toUpperCase() + label.slice(1)
}

/** "2026-12" -> "déc 26", pour l'axe du graphique. */
export function shortMonthLabel(month: string): string {
  const [year, monthNumber] = month.split('-').map(Number)
  const label = new Date(year, monthNumber - 1, 1).toLocaleDateString('fr-FR', { month: 'short' })
  return `${label.replace('.', '')} ${String(year).slice(2)}`
}

/** "2026-12-04" -> "4 déc.", pour le relevé. */
export function dayLabel(date: string): string {
  const [year, monthNumber, day] = date.split('-').map(Number)
  return new Date(year, monthNumber - 1, day).toLocaleDateString('fr-FR', { day: 'numeric', month: 'short' }).replace('.', '')
}

export function formatEuro(value: number): string {
  return new Intl.NumberFormat('fr-FR', { style: 'currency', currency: 'EUR' }).format(value)
}

/* ---------- Calculs ---------- */

export function transactionsInMonth(transactions: Transaction[], month: string): Transaction[] {
  return transactions.filter((transaction) => monthKey(transaction.date) === month)
}

export function sumByType(transactions: Transaction[], type: TransactionType): number {
  return round2(
    transactions
      .filter((transaction) => transaction.type === type)
      .reduce((total, transaction) => total + transaction.amount, 0),
  )
}

/** Solde total : revenus moins dépenses, sur toutes les transactions. */
export function totalBalance(transactions: Transaction[]): number {
  return round2(sumByType(transactions, 'income') - sumByType(transactions, 'expense'))
}

export function monthSummary(transactions: Transaction[], month: string): MonthSummary {
  const lines = transactionsInMonth(transactions, month)
  const income = sumByType(lines, 'income')
  const expense = sumByType(lines, 'expense')
  return { income, expense, balance: round2(income - expense) }
}

/** Dépenses du mois par catégorie, de la plus grosse à la plus petite. */
export function expensesByCategory(transactions: Transaction[], month: string): CategoryExpense[] {
  const totals = new Map<string, number>()
  for (const transaction of transactionsInMonth(transactions, month)) {
    if (transaction.type !== 'expense') continue
    totals.set(transaction.category, round2((totals.get(transaction.category) ?? 0) + transaction.amount))
  }
  return [...totals.entries()]
    .map(([category, amount]) => ({ category, amount }))
    .sort((a, b) => b.amount - a.amount)
}

/** ok sous 80 % du plafond, warning à partir de 80 %, over au-delà du plafond. */
export function budgetStatus(spent: number, limit: number): BudgetStatus {
  if (limit <= 0) return 'over'
  if (spent > limit) return 'over'
  if (spent / limit >= 0.8) return 'warning'
  return 'ok'
}

export function budgetProgress(budget: Budget, transactions: Transaction[], month: string): BudgetProgress {
  const spent = round2(
    transactionsInMonth(transactions, month)
      .filter((transaction) => transaction.type === 'expense' && transaction.category === budget.category)
      .reduce((total, transaction) => total + transaction.amount, 0),
  )
  const ratio = budget.limit > 0 ? spent / budget.limit : 1
  return { spent, remaining: round2(budget.limit - spent), ratio, status: budgetStatus(spent, budget.limit) }
}

/** Solde cumulé à la fin de chacun des 12 mois qui se terminent par endMonth. */
export function balanceSeries(transactions: Transaction[], endMonth: string): MonthPoint[] {
  const months = Array.from({ length: 12 }, (_, index) => shiftMonth(endMonth, index - 11))
  const firstDay = `${months[0]}-01`
  let balance = round2(
    transactions
      .filter((transaction) => transaction.date < firstDay)
      .reduce((total, transaction) => total + (transaction.type === 'income' ? transaction.amount : -transaction.amount), 0),
  )
  return months.map((month) => {
    const summary = monthSummary(transactions, month)
    balance = round2(balance + summary.income - summary.expense)
    return { month, label: shortMonthLabel(month), balance }
  })
}

export function goalProgress(goal: Goal): GoalProgress {
  const ratio = goal.target > 0 ? Math.min(goal.saved / goal.target, 1) : 1
  return { ratio, remaining: round2(Math.max(goal.target - goal.saved, 0)), reached: goal.saved >= goal.target }
}
