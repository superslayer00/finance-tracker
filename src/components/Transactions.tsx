import { useState, type FormEvent } from 'react'
import { CATEGORIES, dayLabel, formatEuro, monthLabel, round2, todayISO } from '../finance'
import type { Transaction, TransactionType } from '../types'

interface Props {
  items: Transaction[]
  month: string
  onAdd: (line: Omit<Transaction, 'id'>) => void
  onDelete: (id: string) => void
}

const TYPES: TransactionType[] = ['expense', 'income']

export default function Transactions({ items, month, onAdd, onDelete }: Props) {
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
    <section className="panel" aria-labelledby="operations-titre">
      <div className="panel-head">
        <h2 id="operations-titre">Opérations</h2>
        <span className="panel-count">
          {items.length} ligne{items.length > 1 ? 's' : ''} en {monthLabel(month).toLowerCase()}
        </span>
      </div>

      <form className="tx-form" onSubmit={submit} noValidate>
        <p className="form-title">Nouvelle opération</p>

        <div className="form-row">
          <label className="field field-grow">
            <span className="field-label">Libellé</span>
            <input
              type="text"
              value={label}
              onChange={(event) => setLabel(event.target.value)}
              placeholder="Courses, loyer, salaire…"
              maxLength={60}
            />
          </label>
          <label className="field field-amount">
            <span className="field-label">Montant (€)</span>
            <input
              className="mono"
              type="number"
              inputMode="decimal"
              min="0.01"
              step="0.01"
              value={amount}
              onChange={(event) => setAmount(event.target.value)}
              placeholder="0,00"
            />
          </label>
          <label className="field field-date">
            <span className="field-label">Date</span>
            <input type="date" value={date} onChange={(event) => setDate(event.target.value)} />
          </label>
        </div>

        <div className="form-row">
          <fieldset className="field field-type">
            <legend className="field-label">Type</legend>
            <div className="segmented">
              {TYPES.map((option) => (
                <label key={option}>
                  <input
                    type="radio"
                    name="type"
                    className="sr-only"
                    value={option}
                    checked={type === option}
                    onChange={() => changeType(option)}
                  />
                  <span>{option === 'expense' ? 'Dépense' : 'Revenu'}</span>
                </label>
              ))}
            </div>
          </fieldset>

          <label className="field field-grow">
            <span className="field-label">Catégorie</span>
            <select value={category} onChange={(event) => setCategory(event.target.value)}>
              {CATEGORIES[type].map((item) => (
                <option key={item} value={item}>
                  {item}
                </option>
              ))}
            </select>
          </label>

          <button type="submit" className="btn">
            Ajouter
          </button>
        </div>

        {error ? (
          <p role="alert" className="form-error">
            {error}
          </p>
        ) : null}
      </form>

      {items.length === 0 ? (
        <p className="empty">Aucune opération en {monthLabel(month).toLowerCase()}.</p>
      ) : (
        <table className="tx-table">
          <thead>
            <tr>
              <th scope="col">Date</th>
              <th scope="col">Libellé</th>
              <th scope="col">Catégorie</th>
              <th scope="col" className="num">
                Montant
              </th>
              <th scope="col">
                <span className="sr-only">Supprimer</span>
              </th>
            </tr>
          </thead>
          <tbody>
            {items.map((item) => (
              <tr key={item.id}>
                <td className="tx-date mono">{dayLabel(item.date)}</td>
                <td className="tx-label">{item.label}</td>
                <td className="tx-cat">{item.category}</td>
                <td className={`tx-amount num mono${item.type === 'income' ? ' pos' : ''}`}>
                  {item.type === 'income' ? '+' : '−'} {formatEuro(item.amount)}
                </td>
                <td className="tx-del">
                  <button
                    type="button"
                    className="icon-btn"
                    onClick={() => onDelete(item.id)}
                    aria-label={`Supprimer ${item.label}`}
                    title="Supprimer"
                  >
                    ×
                  </button>
                </td>
              </tr>
            ))}
          </tbody>
        </table>
      )}
    </section>
  )
}
