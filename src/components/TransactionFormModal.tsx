import { useEffect, useState } from 'react'
import type { FormEvent } from 'react'
import type { Transaction, TransactionType } from '../types'
import { useFinance } from '../context/FinanceContext'
import { useToast } from '../context/ToastContext'
import { Modal } from './Modal'
import { Button } from './Button'
import { SelectField, TextField, TextareaField } from './Field'
import { todayISO } from '../utils/dates'
import { round2 } from '../utils/finance'

interface TransactionFormModalProps {
  open: boolean
  onClose: () => void
  /** Transaction à modifier ; null (ou absent) pour une création. */
  initial?: Transaction | null
}

interface FormState {
  type: TransactionType
  amount: string
  description: string
  categoryId: string
  date: string
  paymentMethod: string
  note: string
}

const paymentMethods = ['Carte', 'Espèces', 'Virement', 'Prélèvement', 'Autre']

function initialState(transaction: Transaction | null | undefined, categoryPool: string[]): FormState {
  if (transaction) {
    return {
      type: transaction.type,
      amount: String(transaction.amount),
      description: transaction.description,
      categoryId: transaction.categoryId,
      date: transaction.date,
      paymentMethod: transaction.paymentMethod ?? '',
      note: transaction.note ?? '',
    }
  }
  return {
    type: 'expense',
    amount: '',
    description: '',
    categoryId: categoryPool[0] ?? '',
    date: todayISO(),
    paymentMethod: '',
    note: '',
  }
}

/**
 * Formulaire d'ajout / modification d'une transaction.
 * Validation minimale mais réelle : montant positif obligatoire,
 * description obligatoire, catégorie valide, date obligatoire.
 */
export function TransactionFormModal({ open, onClose, initial = null }: TransactionFormModalProps) {
  const { categories, addTransaction, updateTransaction } = useFinance()
  const { showToast } = useToast()

  const [form, setForm] = useState<FormState>(() => initialState(initial, []))
  const [errors, setErrors] = useState<Partial<Record<keyof FormState, string>>>({})

  const relevantCategories = categories.filter((c) => c.type === form.type || c.type === 'both')

  // Réinitialise le formulaire à chaque ouverture.
  useEffect(() => {
    if (open) {
      setForm(initialState(initial, relevantCategories.map((c) => c.id)))
      setErrors({})
    }
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [open, initial])

  const set = <K extends keyof FormState>(key: K, value: FormState[K]) => {
    setForm((prev) => ({ ...prev, [key]: value }))
    setErrors((prev) => ({ ...prev, [key]: undefined }))
  }

  /** Quand on change de type, la catégorie doit rester compatible. */
  const handleTypeChange = (type: TransactionType) => {
    const compatible = categories.filter((c) => c.type === type || c.type === 'both')
    setForm((prev) => ({
      ...prev,
      type,
      categoryId: compatible.some((c) => c.id === prev.categoryId)
        ? prev.categoryId
        : (compatible[0]?.id ?? ''),
    }))
    setErrors({})
  }

  const validate = (): boolean => {
    const next: Partial<Record<keyof FormState, string>> = {}
    const amount = Number(form.amount.replace(',', '.'))
    if (!form.amount.trim()) {
      next.amount = 'Le montant est obligatoire.'
    } else if (Number.isNaN(amount) || amount <= 0) {
      next.amount = 'Le montant doit être un nombre positif.'
    }
    if (!form.description.trim()) next.description = 'La description est obligatoire.'
    if (!relevantCategories.some((c) => c.id === form.categoryId)) {
      next.categoryId = 'Choisissez une catégorie valide.'
    }
    if (!form.date) next.date = 'La date est obligatoire.'
    setErrors(next)
    return Object.keys(next).length === 0
  }

  const handleSubmit = (event: FormEvent) => {
    event.preventDefault()
    if (!validate()) return

    const payload = {
      type: form.type,
      amount: round2(Number(form.amount.replace(',', '.'))),
      description: form.description.trim(),
      categoryId: form.categoryId,
      date: form.date,
      ...(form.paymentMethod ? { paymentMethod: form.paymentMethod } : {}),
      ...(form.note.trim() ? { note: form.note.trim() } : {}),
    }

    if (initial) {
      updateTransaction({ ...payload, id: initial.id })
      showToast('Transaction modifiée')
    } else {
      addTransaction(payload)
      showToast('Transaction ajoutée')
    }
    onClose()
  }

  return (
    <Modal open={open} title={initial ? 'Modifier la transaction' : 'Nouvelle transaction'} onClose={onClose}>
      <form onSubmit={handleSubmit} noValidate className="flex flex-col gap-4">
        {/* Type : revenu ou dépense */}
        <fieldset>
          <legend className="mb-1.5 text-sm font-medium text-stone-700 dark:text-stone-300">Type</legend>
          <div className="grid grid-cols-2 gap-2" role="radiogroup" aria-label="Type de transaction">
            {(['expense', 'income'] as const).map((type) => (
              <button
                key={type}
                type="button"
                role="radio"
                aria-checked={form.type === type}
                onClick={() => handleTypeChange(type)}
                className={`rounded-md border px-3 py-2 text-sm font-medium transition-colors focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-teal-800 ${
                  form.type === type
                    ? type === 'expense'
                      ? 'border-orange-900 bg-orange-900/10 text-orange-900 dark:border-orange-400 dark:bg-orange-400/10 dark:text-orange-400'
                      : 'border-teal-800 bg-teal-800/10 text-teal-900 dark:border-teal-400 dark:bg-teal-400/10 dark:text-teal-300'
                    : 'border-stone-300 text-stone-600 hover:bg-stone-100 dark:border-stone-600 dark:text-stone-300 dark:hover:bg-stone-800'
                }`}
              >
                {type === 'expense' ? 'Dépense' : 'Revenu'}
              </button>
            ))}
          </div>
        </fieldset>

        <div className="grid grid-cols-2 gap-4">
          <TextField
            id="tx-amount"
            label="Montant"
            inputMode="decimal"
            placeholder="24,90"
            value={form.amount}
            onChange={(e) => set('amount', e.target.value)}
            error={errors.amount}
          />
          <TextField
            id="tx-date"
            label="Date"
            type="date"
            value={form.date}
            onChange={(e) => set('date', e.target.value)}
            error={errors.date}
          />
        </div>

        <TextField
          id="tx-description"
          label="Description"
          placeholder="Ex. Courses Carrefour"
          value={form.description}
          onChange={(e) => set('description', e.target.value)}
          error={errors.description}
        />

        <SelectField
          id="tx-category"
          label="Catégorie"
          value={form.categoryId}
          onChange={(e) => set('categoryId', e.target.value)}
          error={errors.categoryId}
        >
          {relevantCategories.map((category) => (
            <option key={category.id} value={category.id}>
              {category.name}
            </option>
          ))}
        </SelectField>

        <div className="grid grid-cols-2 gap-4">
          <SelectField
            id="tx-payment"
            label="Moyen de paiement"
            optional
            value={form.paymentMethod}
            onChange={(e) => set('paymentMethod', e.target.value)}
          >
            <option value="">—</option>
            {paymentMethods.map((method) => (
              <option key={method} value={method}>
                {method}
              </option>
            ))}
          </SelectField>
          <TextareaField
            id="tx-note"
            label="Note"
            optional
            rows={1}
            placeholder="Détail facultatif…"
            value={form.note}
            onChange={(e) => set('note', e.target.value)}
          />
        </div>

        <div className="mt-1 flex justify-end gap-2">
          <Button variant="secondary" onClick={onClose}>
            Annuler
          </Button>
          <Button type="submit">{initial ? 'Enregistrer' : 'Ajouter'}</Button>
        </div>
      </form>
    </Modal>
  )
}
