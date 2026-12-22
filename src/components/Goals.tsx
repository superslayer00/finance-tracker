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
    <li>
      <div className="flex items-baseline justify-between gap-4">
        <span className="text-[0.97rem] font-medium">{goal.name}</span>
        <span className="text-sm tabular-nums">
          {formatEuro(goal.saved)} <span className="text-muted">/ {formatEuro(goal.target)}</span>
        </span>
      </div>
      <div className="mt-2 h-1.5 w-full bg-line">
        <div
          className={`h-full ${progress.reached ? 'bg-forest' : 'bg-ink'}`}
          style={{ width: `${progress.ratio * 100}%` }}
        />
      </div>
      <div className="mt-2 flex flex-wrap items-center justify-between gap-x-4 gap-y-2 text-xs">
        <span className={progress.reached ? 'font-medium text-forest' : 'text-muted'}>
          {progress.reached
            ? 'Objectif atteint'
            : `${Math.round(progress.ratio * 100)} % · reste ${formatEuro(progress.remaining)}`}
        </span>
        <div className="flex items-center gap-2">
          <input
            type="number"
            min="0.01"
            step="0.01"
            inputMode="decimal"
            value={amount}
            onChange={(event) => setAmount(event.target.value)}
            aria-label={`Montant pour ${goal.name}`}
            placeholder="Montant"
            className="field w-20 text-right tabular-nums"
          />
          <button type="button" onClick={() => adjust(1)} className="underline underline-offset-4 hover:text-forest">
            Verser
          </button>
          <button type="button" onClick={() => adjust(-1)} className="underline underline-offset-4 hover:text-brick">
            Reprendre
          </button>
          <button
            type="button"
            onClick={() => onRemove(goal.id)}
            aria-label={`Supprimer l'objectif ${goal.name}`}
            title="Supprimer"
            className="text-base leading-none text-muted hover:text-brick"
          >
            ×
          </button>
        </div>
      </div>
    </li>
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
    <section aria-labelledby="objectifs">
      <div className="flex items-baseline justify-between gap-4 border-b border-ink pb-2">
        <h2 id="objectifs" className="font-display text-2xl font-semibold">
          Objectifs d’épargne
        </h2>
        <span className="text-xs text-muted">
          {goals.length} objectif{goals.length > 1 ? 's' : ''}
        </span>
      </div>

      {goals.length === 0 ? (
        <p className="mt-5 text-sm text-muted">Aucun objectif. Ajoutez-en un ci-dessous.</p>
      ) : (
        <ul className="mt-6 space-y-6">
          {goals.map((goal) => (
            <GoalRow key={goal.id} goal={goal} onAdjust={onAdjust} onRemove={onRemove} />
          ))}
        </ul>
      )}

      <form onSubmit={submit} className="mt-7 border-t border-line pt-5">
        <p className="label">Nouvel objectif</p>
        <div className="mt-3 grid grid-cols-[minmax(0,1fr)_6rem_auto] items-end gap-3">
          <label className="block min-w-0">
            <span className="sr-only">Nom de l’objectif</span>
            <input
              className="field"
              type="text"
              value={name}
              onChange={(event) => setName(event.target.value)}
              placeholder="Nom de l’objectif"
              maxLength={40}
              required
            />
          </label>
          <label className="block min-w-0">
            <span className="sr-only">Montant cible en euros</span>
            <input
              className="field tabular-nums"
              type="number"
              min="1"
              step="0.01"
              inputMode="decimal"
              value={target}
              onChange={(event) => setTarget(event.target.value)}
              placeholder="Cible €"
              required
            />
          </label>
          <button type="submit" className="btn-quiet">
            Créer
          </button>
        </div>
      </form>
    </section>
  )
}
