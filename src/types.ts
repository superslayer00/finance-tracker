export type TransactionType = 'income' | 'expense'

export interface Transaction {
  id: string
  label: string
  /** Toujours positif : c'est le type qui dit si c'est un revenu ou une dépense. */
  amount: number
  type: TransactionType
  category: string
  /** Date au format aaaa-mm-jj. */
  date: string
}

export interface Budget {
  category: string
  /** Plafond mensuel, positif. */
  limit: number
}

export interface Goal {
  id: string
  name: string
  target: number
  saved: number
}

export interface FinanceData {
  transactions: Transaction[]
  budgets: Budget[]
  goals: Goal[]
}

export type BudgetStatus = 'ok' | 'warning' | 'over'

export interface BudgetProgress {
  spent: number
  remaining: number
  /** Part du plafond consommée (0,85 = 85 %). Peut dépasser 1. */
  ratio: number
  status: BudgetStatus
}

export interface MonthSummary {
  income: number
  expense: number
  balance: number
}

export interface MonthPoint {
  month: string
  label: string
  balance: number
}

export interface GoalProgress {
  ratio: number
  remaining: number
  reached: boolean
}

export interface CategoryExpense {
  category: string
  amount: number
}
