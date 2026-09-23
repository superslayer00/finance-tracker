import { createContext, useCallback, useContext, useEffect, useMemo, useState } from 'react'
import type { ReactNode } from 'react'
import type { Budget, Category, FinanceData, Goal, Settings, Transaction } from '../types'
import { buildDemoData } from '../data/demo'
import { clearFinanceData, loadFinanceData, saveFinanceData } from '../services/storage'

/**
 * FinanceContext : unique source de vérité de l'application.
 *
 * L'état contient les données brutes (transactions, catégories, budgets,
 * objectifs, réglages). Tout le reste — soldes, stats, progressions — est
 * recalculé à la demande via utils/finance.ts. On ne stocke jamais un
 * résultat calculé.
 */

interface FinanceContextValue {
  transactions: Transaction[]
  categories: Category[]
  budgets: Budget[]
  goals: Goal[]
  settings: Settings

  addTransaction: (tx: Omit<Transaction, 'id'>) => void
  updateTransaction: (tx: Transaction) => void
  deleteTransaction: (id: string) => void

  addCategory: (category: Omit<Category, 'id'>) => void
  updateCategory: (category: Category) => void
  /** Renvoie une erreur si la catégorie est encore utilisée. */
  deleteCategory: (id: string) => string | null

  setBudgetForCategory: (categoryId: string, month: string, amount: number) => void
  deleteBudget: (id: string) => void

  addGoal: (goal: Omit<Goal, 'id'>) => void
  updateGoal: (goal: Goal) => void
  deleteGoal: (id: string) => void
  contributeToGoal: (id: string, amount: number) => void

  updateSettings: (partial: Partial<Settings>) => void
  resetAllData: () => void
}

const FinanceContext = createContext<FinanceContextValue | null>(null)

function generateId(prefix: string): string {
  // crypto.randomUUID existe dans tous les navigateurs récents.
  return `${prefix}-${crypto.randomUUID().slice(0, 8)}`
}

export function FinanceProvider({ children }: { children: ReactNode }) {
  const [data, setData] = useState<FinanceData>(() => loadFinanceData())

  // Sauvegarde à chaque modification (et pas au chargement, où c'est déjà fait).
  useEffect(() => {
    saveFinanceData(data)
  }, [data])

  const addTransaction = useCallback((tx: Omit<Transaction, 'id'>) => {
    setData((prev) => ({ ...prev, transactions: [{ ...tx, id: generateId('tx') }, ...prev.transactions] }))
  }, [])

  const updateTransaction = useCallback((tx: Transaction) => {
    setData((prev) => ({
      ...prev,
      transactions: prev.transactions.map((t) => (t.id === tx.id ? tx : t)),
    }))
  }, [])

  const deleteTransaction = useCallback((id: string) => {
    setData((prev) => ({ ...prev, transactions: prev.transactions.filter((t) => t.id !== id) }))
  }, [])

  const addCategory = useCallback((category: Omit<Category, 'id'>) => {
    setData((prev) => ({ ...prev, categories: [...prev.categories, { ...category, id: generateId('cat') }] }))
  }, [])

  const updateCategory = useCallback((category: Category) => {
    setData((prev) => ({
      ...prev,
      categories: prev.categories.map((c) => (c.id === category.id ? category : c)),
    }))
  }, [])

  const deleteCategory = useCallback(
    (id: string): string | null => {
      const usedByTransaction = data.transactions.some((t) => t.categoryId === id)
      const usedByBudget = data.budgets.some((b) => b.categoryId === id)
      if (usedByTransaction || usedByBudget) {
        return 'Impossible de supprimer cette catégorie : des transactions ou des budgets l’utilisent encore.'
      }
      setData((prev) => ({ ...prev, categories: prev.categories.filter((c) => c.id !== id) }))
      return null
    },
    [data.transactions, data.budgets],
  )

  const setBudgetForCategory = useCallback((categoryId: string, month: string, amount: number) => {
    setData((prev) => {
      const existing = prev.budgets.find((b) => b.categoryId === categoryId && b.month === month)
      if (existing) {
        return {
          ...prev,
          budgets: prev.budgets.map((b) => (b.id === existing.id ? { ...b, amount } : b)),
        }
      }
      const budget: Budget = { id: generateId('budget'), categoryId, amount, month }
      return { ...prev, budgets: [...prev.budgets, budget] }
    })
  }, [])

  const deleteBudget = useCallback((id: string) => {
    setData((prev) => ({ ...prev, budgets: prev.budgets.filter((b) => b.id !== id) }))
  }, [])

  const addGoal = useCallback((goal: Omit<Goal, 'id'>) => {
    setData((prev) => ({ ...prev, goals: [...prev.goals, { ...goal, id: generateId('goal') }] }))
  }, [])

  const updateGoal = useCallback((goal: Goal) => {
    setData((prev) => ({ ...prev, goals: prev.goals.map((g) => (g.id === goal.id ? goal : g)) }))
  }, [])

  const deleteGoal = useCallback((id: string) => {
    setData((prev) => ({ ...prev, goals: prev.goals.filter((g) => g.id !== id) }))
  }, [])

  const contributeToGoal = useCallback((id: string, amount: number) => {
    setData((prev) => ({
      ...prev,
      goals: prev.goals.map((g) =>
        g.id === id ? { ...g, currentAmount: Math.max(0, g.currentAmount + amount) } : g,
      ),
    }))
  }, [])

  const updateSettings = useCallback((partial: Partial<Settings>) => {
    setData((prev) => ({ ...prev, settings: { ...prev.settings, ...partial } }))
  }, [])

  const resetAllData = useCallback(() => {
    clearFinanceData()
    setData(buildDemoData())
  }, [])

  const value = useMemo<FinanceContextValue>(
    () => ({
      transactions: data.transactions,
      categories: data.categories,
      budgets: data.budgets,
      goals: data.goals,
      settings: data.settings,
      addTransaction,
      updateTransaction,
      deleteTransaction,
      addCategory,
      updateCategory,
      deleteCategory,
      setBudgetForCategory,
      deleteBudget,
      addGoal,
      updateGoal,
      deleteGoal,
      contributeToGoal,
      updateSettings,
      resetAllData,
    }),
    [
      data,
      addTransaction,
      updateTransaction,
      deleteTransaction,
      addCategory,
      updateCategory,
      deleteCategory,
      setBudgetForCategory,
      deleteBudget,
      addGoal,
      updateGoal,
      deleteGoal,
      contributeToGoal,
      updateSettings,
      resetAllData,
    ],
  )

  return <FinanceContext.Provider value={value}>{children}</FinanceContext.Provider>
}

export function useFinance(): FinanceContextValue {
  const context = useContext(FinanceContext)
  if (!context) {
    throw new Error('useFinance doit être utilisé dans <FinanceProvider>')
  }
  return context
}
