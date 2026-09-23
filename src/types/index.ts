/**
 * Modèles de données de Finance Tracker.
 *
 * Convention importante : le montant d'une Transaction est toujours POSITIF.
 * C'est le champ `type` qui détermine s'il s'agit d'un revenu ou d'une dépense.
 * Cela évite les montants négatifs ambigus et les doubles sens de signe.
 */

export type TransactionType = 'income' | 'expense'

export type CategoryScope = 'income' | 'expense' | 'both'

/** yyyy-mm, ex. "2025-06" */
export type MonthKey = string

export interface Transaction {
  id: string
  type: TransactionType
  /** Toujours positif, en unités de la devise (pas en centimes). */
  amount: number
  description: string
  categoryId: string
  /** Date au format ISO `yyyy-mm-dd`. */
  date: string
  paymentMethod?: string
  note?: string
}

export interface Category {
  id: string
  name: string
  /** Couleur hexadécimale, ex. "#0d5c60". */
  color: string
  /** Nom d'icône interne, cf. src/components/CategoryIcon.tsx */
  icon: string
  type: CategoryScope
}

export interface Budget {
  id: string
  categoryId: string
  /** Montant mensuel du budget, positif. */
  amount: number
  /** Mois concerné, format "yyyy-mm". */
  month: MonthKey
}

export interface Goal {
  id: string
  name: string
  targetAmount: number
  currentAmount: number
  /** Date cible optionnelle, format ISO "yyyy-mm-dd". */
  targetDate?: string
  color: string
}

export type Theme = 'light' | 'dark'

export interface Settings {
  theme: Theme
  currency: CurrencyCode
}

export type CurrencyCode = 'EUR' | 'USD' | 'CHF' | 'GBP'

export interface FinanceData {
  transactions: Transaction[]
  categories: Category[]
  budgets: Budget[]
  goals: Goal[]
  settings: Settings
}
