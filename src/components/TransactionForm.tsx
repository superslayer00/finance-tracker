import { useState, type FormEvent } from 'react'
import { CATEGORIES, round2, todayISO } from '../finance'
import type { Transaction, TransactionType } from '../types'

interface Props {
  onAdd: (line: Omit<Transaction, 'id'>) => void
}

const TYPES: TransactionType[] = ['expense', 'income']

export default function TransactionForm({ onAdd }: Props) {
  const [type, setType] = useState<TransactionType>('expense')
  const [label, setLabel] = useState('')
  const [amount, setAmount] = useState('')
  const [category, setCategory] = useState(CATEGORIES.expense[0])
  const [date, setDate] = useState(todayISO())
  const [error, setError] = useState('')

  function changeType(next: TransactionType) {
    setType(next)
    setCategory(CATEGORIES[next][0])
  }

  function submit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault()
    const value = Number(amount.replace(',', '.'))
    if (!label.trim()) {
      setError('Indiquez un libellé.')
      return
    }
    if (!Number.isFinite(value) || value <= 0) {
      setError('Le montant doit être supérieur à 0.')
      return
    }
    if (!date) {
      setError('Choisissez une date.')
      return
    }
    onAdd({ label: label.trim(), amount: round2(value), type, category, date })
    setLabel('')
    setAmount('')
    setError('')
  }

  return (
    <form onSubmit={submit} noValidate className="mt-6 border border-line bg-[#f2ecdf] p-4 sm:p-5">
      <p className="label">Ajouter une ligne</p>
      <div className="mt-4 grid gap-x-5 gap-y-4 sm:grid-cols-6">
        <fieldset className="min-w-0 sm:col-span-2">
          <legend className="label">Type</legend>
          <div className="mt-2 inline-flex border border-line">
            {TYPES.map((option) => (
              <label key={option} className="cursor-pointer">
                <input
                  type="radio"
                  name="type"
                  value={option}
                  checked={type === option}
                  onChange={() => changeType(option)}
                  className="peer sr-only"
                />
                <span className="block px-3.5 py-1.5 text-sm text-muted transition-colors peer-checked:bg-ink peer-checked:text-paper peer-focus-visible:outline-2 peer-focus-visible:outline-offset-2 peer-focus-visible:outline-ink">
                  {option === 'expense' ? 'Dépense' : 'Revenu'}
                </span>
              </label>
            ))}
          </div>
        </fieldset>

        <label className="block min-w-0 sm:col-span-4">
          <span className="label">Libellé</span>
          <input
            className="field mt-1.5"
            type="text"
            value={label}
            onChange={(event) => setLabel(event.target.value)}
            placeholder="Courses, loyer, salaire…"
            maxLength={60}
          />
        </label>

        <label className="block min-w-0 sm:col-span-2">
          <span className="label">Montant (€)</span>
          <input
            className="field mt-1.5 tabular-nums"
            type="number"
            inputMode="decimal"
            min="0.01"
            step="0.01"
            value={amount}
            onChange={(event) => setAmount(event.target.value)}
            placeholder="0,00"
          />
        </label>

        <label className="block min-w-0 sm:col-span-2">
          <span className="label">Catégorie</span>
          <select className="field mt-1.5" value={category} onChange={(event) => setCategory(event.target.value)}>
            {CATEGORIES[type].map((item) => (
              <option key={item} value={item}>
                {item}
              </option>
            ))}
          </select>
        </label>

        <label className="block min-w-0 sm:col-span-2">
          <span className="label">Date</span>
          <input
            className="field mt-1.5 tabular-nums"
            type="date"
            value={date}
            onChange={(event) => setDate(event.target.value)}
          />
        </label>

        <div className="flex flex-wrap items-center gap-4 sm:col-span-6">
          <button type="submit" className="btn">
            Ajouter la ligne
          </button>
          {error ? (
            <p role="alert" className="text-sm text-brick">
              {error}
            </p>
          ) : null}
        </div>
      </div>
    </form>
  )
}
