import { useState, type FormEvent } from 'react'
import { formatEuro, goalProgress, round2 } from '../finance'
import type { Goal } from '../types'

interface Props {
  goals: Goal[]
  onAdd: (name: string, target: number) => void
  onAdjust: (id: string, delta: number) => void
  onRemove: (id: string) => void
}

function GoalRow({
  goal,
  onAdjust,
  onRemove,
}: {
  goal: Goal
  onAdjust: (id: string, delta: number) => void
  onRemove: (id: string) => void
}) {
  const [amount, setAmount] = useState('')
  const progress = goalProgress(goal)

  function adjust(sign: 1 | -1) {
    const value = Number(amount.replace(',', '.'))
    if (!Number.isFinite(value) || value <= 0) return
    onAdjust(goal.id, sign * round2(value))
    setAmount('')
  }

  return (
    <div className="item">
      <div className="item-head">
        <strong>{goal.name}</strong>
        <span className="item-amount mono">
          {formatEuro(goal.saved)} <span>/ {formatEuro(goal.target)}</span>
        </span>
      </div>
      <div className="progress">
        <span className={progress.reached ? 'done' : ''} style={{ width: `${progress.ratio * 100}%` }} />
      </div>
      <div className="item-foot">
        <span className={progress.reached ? 'done-text' : ''}>
          {progress.reached
            ? 'Objectif atteint'
            : `${Math.round(progress.ratio * 100)} % · reste ${formatEuro(progress.remaining)}`}
        </span>
        <div className="goal-actions">
          <input
            type="number"
            min="0.01"
            step="0.01"
            inputMode="decimal"
            value={amount}
            onChange={(event) => setAmount(event.target.value)}
            aria-label={`Montant pour ${goal.name}`}
            placeholder="Montant"
          />
          <button type="button" className="btn-quiet" onClick={() => adjust(1)}>
            Verser
          </button>
          <button type="button" className="btn-quiet" onClick={() => adjust(-1)}>
            Retirer
          </button>
          <button
            type="button"
            className="icon-btn"
            onClick={() => onRemove(goal.id)}
            aria-label={`Supprimer l’objectif ${goal.name}`}
            title="Supprimer"
          >
            ×
          </button>
        </div>
      </div>
    </div>
  )
}

export default function Goals({ goals, onAdd, onAdjust, onRemove }: Props) {
  const [name, setName] = useState('')
  const [target, setTarget] = useState('')

  function submit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault()
    const value = Number(target.replace(',', '.'))
    if (!name.trim() || !Number.isFinite(value) || value <= 0) return
    onAdd(name.trim(), round2(value))
    setName('')
    setTarget('')
  }

  return (
    <section className="panel" aria-labelledby="objectifs-titre">
      <div className="panel-head">
        <h2 id="objectifs-titre">Objectifs d’épargne</h2>
        <span className="panel-count">
          {goals.length} objectif{goals.length > 1 ? 's' : ''}
        </span>
      </div>

      {goals.length === 0 ? (
        <p className="empty">Aucun objectif pour l’instant.</p>
      ) : (
        <div className="items">
          {goals.map((goal) => (
            <GoalRow key={goal.id} goal={goal} onAdjust={onAdjust} onRemove={onRemove} />
          ))}
        </div>
      )}

      <form className="inline-form" onSubmit={submit}>
        <input
          className="grow"
          type="text"
          value={name}
          onChange={(event) => setName(event.target.value)}
          placeholder="Nom de l’objectif"
          aria-label="Nom de l’objectif"
          maxLength={40}
          required
        />
        <input
          className="mono"
          type="number"
          min="1"
          step="0.01"
          inputMode="decimal"
          value={target}
          onChange={(event) => setTarget(event.target.value)}
          placeholder="Cible €"
          aria-label="Montant cible en euros"
          required
        />
        <button type="submit" className="btn btn-small">
          Créer
        </button>
      </form>
    </section>
  )
}
