import { useState } from 'react'
import type { FormEvent } from 'react'
import { useFinance } from '../context/FinanceContext'
import { useToast } from '../context/ToastContext'
import { PageHeader } from '../components/PageHeader'
import { Card } from '../components/Card'
import { Button } from '../components/Button'
import { Modal } from '../components/Modal'
import { TextField } from '../components/Field'
import { ProgressBar } from '../components/ProgressBar'
import { EmptyState } from '../components/EmptyState'
import { ConfirmDialog } from '../components/ConfirmDialog'
import { goalProgress } from '../utils/finance'
import { formatDate } from '../utils/dates'
import { formatAmount } from '../utils/format'
import type { Goal } from '../types'

/**
 * Page Objectifs : épargner pour un projet (MacBook, voyage, permis…).
 * La progression = montant actuel / montant cible.
 */
export function GoalsPage() {
  const { goals, settings, addGoal, updateGoal, deleteGoal, contributeToGoal } = useFinance()
  const { showToast } = useToast()

  const [formOpen, setFormOpen] = useState(false)
  const [editing, setEditing] = useState<Goal | null>(null)
  const [form, setForm] = useState({ name: '', targetAmount: '', currentAmount: '', targetDate: '' })
  const [formError, setFormError] = useState<string | null>(null)

  const [contributing, setContributing] = useState<Goal | null>(null)
  const [contributionAmount, setContributionAmount] = useState('')
  const [contributionError, setContributionError] = useState<string | null>(null)
  const [pendingDelete, setPendingDelete] = useState<string | null>(null)

  const openCreate = () => {
    setEditing(null)
    setForm({ name: '', targetAmount: '', currentAmount: '', targetDate: '' })
    setFormError(null)
    setFormOpen(true)
  }

  const openEdit = (goal: Goal) => {
    setEditing(goal)
    setForm({
      name: goal.name,
      targetAmount: String(goal.targetAmount),
      currentAmount: String(goal.currentAmount),
      targetDate: goal.targetDate ?? '',
    })
    setFormError(null)
    setFormOpen(true)
  }

  const handleSubmit = (event: FormEvent) => {
    event.preventDefault()
    const targetAmount = Number(form.targetAmount.replace(',', '.'))
    const currentAmount = Number(form.currentAmount.replace(',', '.') || '0')

    if (!form.name.trim()) return setFormError('Le nom est obligatoire.')
    if (Number.isNaN(targetAmount) || targetAmount <= 0) return setFormError('Le montant cible doit être un nombre positif.')
    if (Number.isNaN(currentAmount) || currentAmount < 0) return setFormError('Le montant actuel doit être positif ou nul.')

    const payload = {
      name: form.name.trim(),
      targetAmount,
      currentAmount,
      targetDate: form.targetDate || undefined,
      color: editing?.color ?? GOAL_COLORS[goals.length % GOAL_COLORS.length],
    }

    if (editing) {
      updateGoal({ ...payload, id: editing.id })
      showToast('Objectif modifié')
    } else {
      addGoal(payload)
      showToast('Objectif créé')
    }
    setFormOpen(false)
  }

  const handleContribution = (event: FormEvent) => {
    event.preventDefault()
    const amount = Number(contributionAmount.replace(',', '.'))
    if (Number.isNaN(amount) || amount === 0) {
      setContributionError('Saisissez un montant non nul (négatif pour retirer).')
      return
    }
    if (contributing && contributing.currentAmount + amount < 0) {
      setContributionError('Le montant actuel ne peut pas devenir négatif.')
      return
    }
    contributeToGoal(contributing!.id, amount)
    showToast(amount > 0 ? 'Contribution ajoutée' : 'Retrait effectué')
    setContributing(null)
    setContributionAmount('')
    setContributionError(null)
  }

  const goalToDelete = goals.find((g) => g.id === pendingDelete)

  return (
    <>
      <PageHeader
        title="Objectifs"
        description="Épargner pour un projet, un achat ou une sécurité."
        action={<Button onClick={openCreate}>+ Objectif</Button>}
      />

      {goals.length === 0 ? (
        <EmptyState
          title="Aucun objectif pour le moment"
          description="Créez un objectif (voyage, MacBook, fonds d'urgence…) et suivez sa progression au fil de vos contributions."
          action={<Button onClick={openCreate}>Créer un objectif</Button>}
        />
      ) : (
        <div className="grid gap-4 sm:grid-cols-2">
          {goals.map((goal) => {
            const progress = goalProgress(goal)
            const reached = progress.status === 'reached'
            return (
              <Card key={goal.id}>
                <div className="mb-3 flex items-start justify-between gap-2">
                  <div className="flex min-w-0 items-center gap-2.5">
                    <span className="h-3 w-3 shrink-0 rounded-full" style={{ backgroundColor: goal.color }} aria-hidden="true" />
                    <h2 className="truncate font-medium text-stone-900 dark:text-stone-100">{goal.name}</h2>
                  </div>
                  <div className="flex shrink-0 gap-1">
                    <button
                      type="button"
                      onClick={() => openEdit(goal)}
                      aria-label={`Modifier l'objectif ${goal.name}`}
                      className="rounded-md p-1.5 text-stone-400 hover:bg-stone-100 hover:text-stone-700 focus-visible:outline-2 dark:hover:bg-stone-700 dark:hover:text-stone-200"
                    >
                      <svg width="15" height="15" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.7" strokeLinecap="round" aria-hidden="true">
                        <path d="m14.5 5.5 4 4L8 20H4v-4L14.5 5.5Z" />
                      </svg>
                    </button>
                    <button
                      type="button"
                      onClick={() => setPendingDelete(goal.id)}
                      aria-label={`Supprimer l'objectif ${goal.name}`}
                      className="rounded-md p-1.5 text-stone-400 hover:bg-red-50 hover:text-red-700 focus-visible:outline-2 dark:hover:bg-red-950/40 dark:hover:text-red-400"
                    >
                      <svg width="15" height="15" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.7" strokeLinecap="round" aria-hidden="true">
                        <path d="M4 7h16M9 7V5h6v2m-8 0 1 13h8l1-13" />
                      </svg>
                    </button>
                  </div>
                </div>

                <div className="mb-2 flex items-baseline justify-between gap-2">
                  <p className="text-lg font-semibold tabular-nums dark:text-stone-100">
                    {formatAmount(goal.currentAmount, settings.currency)}
                    <span className="ml-1 text-sm font-normal text-stone-400 dark:text-stone-500">
                      / {formatAmount(goal.targetAmount, settings.currency)}
                    </span>
                  </p>
                  <span className={`text-sm font-medium ${reached ? 'text-teal-800 dark:text-teal-400' : 'text-stone-500 dark:text-stone-400'}`}>
                    {Math.round(progress.ratio * 100)} %
                  </span>
                </div>

                <ProgressBar ratio={progress.ratio} status={reached ? 'ok' : 'ok'} label={`Progression de ${goal.name}`} />

                <p className="mt-2 text-xs text-stone-500 dark:text-stone-400">
                  {reached ? (
                    'Objectif atteint, bravo !'
                  ) : (
                    <>
                      Reste {formatAmount(progress.remaining, settings.currency)}
                      {goal.targetDate && ` · échéance le ${formatDate(goal.targetDate)}`}
                      {progress.perMonthNeeded !== null && ` · ≈ ${formatAmount(progress.perMonthNeeded, settings.currency)} / mois`}
                    </>
                  )}
                </p>

                <div className="mt-4 flex gap-2">
                  <Button size="sm" variant="secondary" onClick={() => {
                    setContributing(goal)
                    setContributionAmount('')
                    setContributionError(null)
                  }}>
                    Ajouter une contribution
                  </Button>
                </div>
              </Card>
            )
          })}
        </div>
      )}

      {/* Formulaire objectif */}
      <Modal open={formOpen} title={editing ? "Modifier l'objectif" : 'Nouvel objectif'} onClose={() => setFormOpen(false)}>
        <form onSubmit={handleSubmit} noValidate className="flex flex-col gap-4">
          <TextField
            id="goal-name"
            label="Nom"
            placeholder="Ex. Permis de conduire"
            value={form.name}
            onChange={(e) => setForm({ ...form, name: e.target.value })}
          />
          <div className="grid grid-cols-2 gap-4">
            <TextField
              id="goal-target"
              label="Montant cible"
              inputMode="decimal"
              placeholder="1200"
              value={form.targetAmount}
              onChange={(e) => setForm({ ...form, targetAmount: e.target.value })}
            />
            <TextField
              id="goal-current"
              label="Déjà épargné"
              inputMode="decimal"
              placeholder="0"
              value={form.currentAmount}
              onChange={(e) => setForm({ ...form, currentAmount: e.target.value })}
            />
          </div>
          <TextField
            id="goal-date"
            label="Date cible"
            type="date"
            optional
            value={form.targetDate}
            onChange={(e) => setForm({ ...form, targetDate: e.target.value })}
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
            <Button type="submit">{editing ? 'Enregistrer' : 'Créer'}</Button>
          </div>
        </form>
      </Modal>

      {/* Contribution */}
      <Modal
        open={contributing !== null}
        title={contributing ? `Contribution — ${contributing.name}` : ''}
        onClose={() => setContributing(null)}
      >
        {contributing && (
          <form onSubmit={handleContribution} noValidate className="flex flex-col gap-4">
            <p className="text-sm text-stone-500 dark:text-stone-400">
              Actuellement : {formatAmount(contributing.currentAmount, settings.currency)} sur{' '}
              {formatAmount(contributing.targetAmount, settings.currency)}. Une contribution négative retire de l'argent.
            </p>
            <TextField
              id="contribution-amount"
              label="Montant"
              inputMode="decimal"
              placeholder="50"
              value={contributionAmount}
              onChange={(e) => setContributionAmount(e.target.value)}
              error={contributionError ?? undefined}
            />
            <div className="flex justify-end gap-2">
              <Button variant="secondary" onClick={() => setContributing(null)}>
                Annuler
              </Button>
              <Button type="submit">Ajouter</Button>
            </div>
          </form>
        )}
      </Modal>

      <ConfirmDialog
        open={pendingDelete !== null}
        title="Supprimer l'objectif"
        message={goalToDelete ? `Supprimer l'objectif « ${goalToDelete.name} » ? Cette action est définitive.` : ''}
        onConfirm={() => {
          if (pendingDelete) {
            deleteGoal(pendingDelete)
            setPendingDelete(null)
            showToast('Objectif supprimé')
          }
        }}
        onCancel={() => setPendingDelete(null)}
      />
    </>
  )
}

const GOAL_COLORS = ['#0d5c60', '#c9722e', '#2f7d6d', '#6b4fa0', '#b3543f', '#3b6ea5']
