import { useMemo, useState } from 'react'
import type { FormEvent } from 'react'
import { useFinance } from '../context/FinanceContext'
import { useToast } from '../context/ToastContext'
import { PageHeader } from '../components/PageHeader'
import { Card } from '../components/Card'
import { Button } from '../components/Button'
import { Modal } from '../components/Modal'
import { SelectField, TextField } from '../components/Field'
import { ProgressBar } from '../components/ProgressBar'
import { EmptyState } from '../components/EmptyState'
import { ConfirmDialog } from '../components/ConfirmDialog'
import { budgetProgressForMonth } from '../utils/finance'
import { currentMonthKey, formatMonthLabel, nextMonth, previousMonth } from '../utils/dates'
import { formatAmount } from '../utils/format'
import type { BudgetStatus } from '../utils/finance'

/**
 * Page Budgets : un budget = une catégorie + un plafond mensuel.
 * Le « dépensé » est recalculé en direct depuis les transactions du mois.
 */
export function BudgetsPage() {
  const { transactions, categories, budgets, settings, setBudgetForCategory, deleteBudget } = useFinance()
  const { showToast } = useToast()

  const [month, setMonth] = useState(currentMonthKey)
  const [formOpen, setFormOpen] = useState(false)
  const [editingBudgetId, setEditingBudgetId] = useState<string | null>(null)
  const [formCategoryId, setFormCategoryId] = useState('')
  const [formAmount, setFormAmount] = useState('')
  const [formError, setFormError] = useState<string | null>(null)
  const [pendingDelete, setPendingDelete] = useState<string | null>(null)

  const progressList = useMemo(
    () => budgetProgressForMonth(budgets, transactions, month),
    [budgets, transactions, month],
  )

  const expenseCategories = categories.filter((c) => c.type === 'expense' || c.type === 'both')
  const budgetedCategoryIds = new Set(budgets.filter((b) => b.month === month && b.id !== editingBudgetId).map((b) => b.categoryId))
  const availableCategories = expenseCategories.filter((c) => !budgetedCategoryIds.has(c.id) || c.id === formCategoryId)

  const openCreate = () => {
    setEditingBudgetId(null)
    setFormCategoryId(availableCategories[0]?.id ?? '')
    setFormAmount('')
    setFormError(null)
    setFormOpen(true)
  }

  const openEdit = (budgetId: string, categoryId: string, amount: number) => {
    setEditingBudgetId(budgetId)
    setFormCategoryId(categoryId)
    setFormAmount(String(amount))
    setFormError(null)
    setFormOpen(true)
  }

  const handleSubmit = (event: FormEvent) => {
    event.preventDefault()
    const amount = Number(formAmount.replace(',', '.'))
    if (!formCategoryId) {
      setFormError('Choisissez une catégorie.')
      return
    }
    if (Number.isNaN(amount) || amount <= 0) {
      setFormError('Le montant doit être un nombre positif.')
      return
    }
    if (editingBudgetId) {
      setBudgetForCategory(formCategoryId, month, amount)
      showToast('Budget modifié')
    } else {
      setBudgetForCategory(formCategoryId, month, amount)
      showToast('Budget défini')
    }
    setFormOpen(false)
  }

  const budgetToDelete = budgets.find((b) => b.id === pendingDelete)
  const budgetToDeleteCategory = budgetToDelete && categories.find((c) => c.id === budgetToDelete.categoryId)

  const hasAnyBudget = budgets.length > 0

  const statusLabel: Record<BudgetStatus, string> = {
    ok: 'Dans le budget',
    warning: 'Attention, on approche de la limite',
    over: 'Budget dépassé',
  }

  return (
    <>
      <PageHeader
        title="Budgets"
        description="Un plafond de dépenses par catégorie et par mois."
        action={
          <div className="flex items-center gap-2">
            <div className="inline-flex items-center rounded-md border border-stone-300 bg-white dark:border-stone-600 dark:bg-stone-800">
              <button
                type="button"
                onClick={() => setMonth(previousMonth(month))}
                aria-label="Mois précédent"
                className="px-2.5 py-1.5 text-stone-500 hover:bg-stone-100 focus-visible:outline-2 dark:text-stone-400 dark:hover:bg-stone-700"
              >
                ‹
              </button>
              <span className="min-w-28 px-1 text-center text-sm font-medium tabular-nums dark:text-stone-200">
                {formatMonthLabel(month)}
              </span>
              <button
                type="button"
                onClick={() => setMonth(nextMonth(month, 1))}
                aria-label="Mois suivant"
                className="px-2.5 py-1.5 text-stone-500 hover:bg-stone-100 focus-visible:outline-2 dark:text-stone-400 dark:hover:bg-stone-700"
              >
                ›
              </button>
            </div>
            <Button onClick={openCreate}>+ Budget</Button>
          </div>
        }
      />

      {progressList.length === 0 ? (
        <EmptyState
          title={hasAnyBudget ? `Aucun budget pour ${formatMonthLabel(month).toLowerCase()}` : 'Aucun budget défini'}
          description={
            hasAnyBudget
              ? 'Les budgets sont définis mois par mois. Ajoutez-en un pour ce mois-ci.'
              : 'Un budget fixe un plafond mensuel par catégorie (ex. 220 € de courses). Il se remplit automatiquement à partir de vos dépenses réelles.'
          }
          action={<Button onClick={openCreate}>Définir un budget</Button>}
        />
      ) : (
        <div className="grid gap-4 sm:grid-cols-2">
          {progressList.map(({ budget, spent, remaining, ratio, status }) => {
            const category = categories.find((c) => c.id === budget.categoryId)
            return (
              <Card key={budget.id}>
                <div className="mb-3 flex items-start justify-between gap-2">
                  <div>
                    <h2 className="font-medium text-stone-900 dark:text-stone-100">{category?.name ?? 'Catégorie supprimée'}</h2>
                    <p className={`mt-0.5 text-xs ${statusLabelClass(status)}`}>{statusLabel[status]}</p>
                  </div>
                  <div className="flex gap-1">
                    <button
                      type="button"
                      onClick={() => openEdit(budget.id, budget.categoryId, budget.amount)}
                      aria-label={`Modifier le budget ${category?.name ?? ''}`}
                      className="rounded-md p-1.5 text-stone-400 hover:bg-stone-100 hover:text-stone-700 focus-visible:outline-2 dark:hover:bg-stone-700 dark:hover:text-stone-200"
                    >
                      <svg width="15" height="15" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.7" strokeLinecap="round" aria-hidden="true">
                        <path d="m14.5 5.5 4 4L8 20H4v-4L14.5 5.5Z" />
                      </svg>
                    </button>
                    <button
                      type="button"
                      onClick={() => setPendingDelete(budget.id)}
                      aria-label={`Supprimer le budget ${category?.name ?? ''}`}
                      className="rounded-md p-1.5 text-stone-400 hover:bg-red-50 hover:text-red-700 focus-visible:outline-2 dark:hover:bg-red-950/40 dark:hover:text-red-400"
                    >
                      <svg width="15" height="15" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.7" strokeLinecap="round" aria-hidden="true">
                        <path d="M4 7h16M9 7V5h6v2m-8 0 1 13h8l1-13" />
                      </svg>
                    </button>
                  </div>
                </div>

                <dl className="mb-3 grid grid-cols-3 gap-2 text-sm">
                  <div>
                    <dt className="text-xs text-stone-500 dark:text-stone-400">Budget</dt>
                    <dd className="font-medium tabular-nums dark:text-stone-200">{formatAmount(budget.amount, settings.currency)}</dd>
                  </div>
                  <div>
                    <dt className="text-xs text-stone-500 dark:text-stone-400">Dépensé</dt>
                    <dd className="font-medium tabular-nums dark:text-stone-200">{formatAmount(spent, settings.currency)}</dd>
                  </div>
                  <div>
                    <dt className="text-xs text-stone-500 dark:text-stone-400">Reste</dt>
                    <dd className={`font-medium tabular-nums ${statusLabelClass(status)}`}>
                      {remaining < 0 ? `−${formatAmount(Math.abs(remaining), settings.currency)}` : formatAmount(remaining, settings.currency)}
                    </dd>
                  </div>
                </dl>

                <ProgressBar ratio={ratio} status={status} label={`Progression du budget ${category?.name ?? ''}`} />
                <p className="mt-2 text-xs text-stone-500 dark:text-stone-400">
                  {Math.round(Math.min(ratio, 9.99) * 100)} % du budget utilisé
                </p>
              </Card>
            )
          })}
        </div>
      )}

      {/* Formulaire budget */}
      <Modal open={formOpen} title={editingBudgetId ? 'Modifier le budget' : 'Nouveau budget'} onClose={() => setFormOpen(false)}>
        <form onSubmit={handleSubmit} noValidate className="flex flex-col gap-4">
          <p className="text-sm text-stone-500 dark:text-stone-400">Mois concerné : {formatMonthLabel(month)}</p>
          <SelectField
            id="budget-category"
            label="Catégorie de dépense"
            value={formCategoryId}
            onChange={(e) => setFormCategoryId(e.target.value)}
          >
            {availableCategories.length === 0 && <option value="">Toutes les catégories ont déjà un budget</option>}
            {availableCategories.map((c) => (
              <option key={c.id} value={c.id}>
                {c.name}
              </option>
            ))}
          </SelectField>
          <TextField
            id="budget-amount"
            label="Montant mensuel"
            inputMode="decimal"
            placeholder="220"
            value={formAmount}
            onChange={(e) => setFormAmount(e.target.value)}
          />
          {formError && (
            <p role="alert" className="text-sm text-red-700 dark:text-red-400">
              {formError}
            </p>
          )}
          <div className="flex justify-end gap-2">
            <Button variant="secondary" onClick={() => setFormOpen(false)}>
              Annuler
            </Button>
            <Button type="submit">{editingBudgetId ? 'Enregistrer' : 'Définir'}</Button>
          </div>
        </form>
      </Modal>

      <ConfirmDialog
        open={pendingDelete !== null}
        title="Supprimer le budget"
        message={
          budgetToDelete
            ? `Supprimer le budget « ${budgetToDeleteCategory?.name ?? ''} » de ${formatMonthLabel(budgetToDelete.month)} ?`
            : ''
        }
        onConfirm={() => {
          if (pendingDelete) {
            deleteBudget(pendingDelete)
            setPendingDelete(null)
            showToast('Budget supprimé')
          }
        }}
        onCancel={() => setPendingDelete(null)}
      />
    </>
  )
}

function statusLabelClass(status: BudgetStatus): string {
  switch (status) {
    case 'ok':
      return 'text-teal-800 dark:text-teal-400'
    case 'warning':
      return 'text-amber-700 dark:text-amber-400'
    case 'over':
      return 'text-red-700 dark:text-red-400'
  }
}
